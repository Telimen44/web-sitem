import { readStored, store } from "./flow.js";
import { curriculum, starterMatch } from "./lesson.js";

const rosterKey = "mahalle-postasi.students.v1";
const recordKey = (id, path) => `mahalle-postasi.student.v1:${id}:${path}`;
const reviewAfter = 2 * 24 * 60 * 60 * 1000;

export const avatars = {
  sun: { symbol: "☀️", name: "Güneş" },
  leaf: { symbol: "🍃", name: "Yaprak" },
  cat: { symbol: "🐱", name: "Kedi" },
  boat: { symbol: "⛵", name: "Yelkenli" },
  balloon: { symbol: "🎈", name: "Balon" },
  moon: { symbol: "🌙", name: "Ay" }
};

export const skillNames = {
  writing: "Yazma",
  "sound-to-text": "Dinle ve bul",
  "text-to-sound": "Yazıdan sese",
  "word-recognition": "Sözcük içinde tanıma",
  "word-to-picture": "Oku ve resmi seç",
  "whole-word": "Bütün sözcük çalışması",
  "syllable-review": "Hece hatırlatma",
  "sentence-model": "Cümle örneği",
  "word-building": "Sözcüğü kur",
  "sentence-reading": "Cümleyi anlama",
  "sentence-building": "Cümle kurma"
};

const skillByMode = { text: "sound-to-text", sound: "text-to-sound", context: "word-recognition" };
export const matchSkill = lesson => skillByMode[lesson.match];
const newId = () => Array.from(crypto.getRandomValues(new Uint32Array(3)), number => number.toString(36)).join("-");

function browserSession() {
  try {
    const key = "mahalle-postasi.session.v1";
    const id = sessionStorage.getItem(key) || newId();
    sessionStorage.setItem(key, id);
    return id;
  } catch {
    // The intervening-task rule still works with session storage disabled.
    return "local";
  }
}

export function students() {
  return Object.values(readStored(rosterKey));
}

export function createStudent(name, avatar) {
  name = name.trim();
  if (!name || name.length > 24 || !Object.hasOwn(avatars, avatar)) return null;
  const roster = readStored(rosterKey);
  if (Object.values(roster).some(student => student.name.toLocaleLowerCase("tr") === name.toLocaleLowerCase("tr"))) return null;
  const student = { id: newId(), name, avatar };
  return store(rosterKey, { ...roster, [student.id]: student }) ? student : null;
}

export function readRecord(id, path) {
  return {
    focus: "a", opened: [], introduced: [], modeled: [], demonstrations: [],
    observations: {}, speeds: {}, current: null, basaraExpanded: false,
    ...readStored(recordKey(id, path))
  };
}

export function saveRecord(id, path, record) {
  const existing = readRecord(id, path);
  const merged = {
    ...record,
    basaraExpanded: existing.basaraExpanded || record.basaraExpanded,
    opened: [...new Set([...existing.opened, ...record.opened])],
    introduced: [...new Set([...existing.introduced, ...record.introduced])],
    modeled: [...new Set([...existing.modeled, ...record.modeled])],
    demonstrations: [...new Set([...existing.demonstrations, ...record.demonstrations])],
    observations: { ...record.observations, ...existing.observations }
  };
  Object.assign(record, merged);
  return store(recordKey(id, path), merged);
}

export const deliveryLessons = path => curriculum[path].filter(lesson => !lesson.match || lesson.word);

export function teachingLevels(path) {
  const lessons = deliveryLessons(path);
  const boundaries = path === "sound" ? [
    ["a", "1. harf grubu · a, n, e, t, i, l"],
    ["o", "2. harf grubu · o, k, u, r, ı, m"],
    ["ü", "3. harf grubu · ü, s, ö, y, d, z"],
    ["ç", "4. harf grubu · ç, b, g, c, ş"],
    ["p", "5. harf grubu · p, h, v, ğ, f, j"]
  ] : [
    ["a", "Ünlüler · a–ü"], ["ba", "Temel heceler · ba–ğa"],
    ...lessons.filter((lesson, index) => lesson.basaraGroup && lesson.basaraGroup !== lessons[index - 1]?.basaraGroup)
      .map(lesson => [lesson.id, `${lesson.basaraGroup} hece grubu`])
  ];
  const indexes = boundaries.map(([id]) => lessons.findIndex(lesson => lesson.id === id));
  return boundaries.map(([id, name], index) => ({
    id, name, lessons: lessons.slice(indexes[index], indexes[index + 1])
  }));
}

export function matchingLessons(path, target, record) {
  const fixed = curriculum[path].filter(lesson => (lesson.contextTarget ?? lesson.focusTarget) === target);
  if (fixed.length) return !record || record.introduced.includes(target) ? fixed : [];
  const compared = curriculum[path].filter(lesson => !lesson.word && lesson.choices?.includes(target)
    && !lesson.contextTarget && !lesson.focusTarget
    && (!record || lesson.choices.every(choice => record.introduced.includes(choice))));
  if (compared.length || !record?.introduced.includes(target)) return compared;
  const form = deliveryLessons(path).find(lesson => lesson.id === target);
  const known = deliveryLessons(path).filter(lesson => !lesson.word && !lesson.lower
    && lesson.target !== target && record.introduced.includes(lesson.target));
  const foil = form?.lower ?? (form?.parts && known.find(lesson => lesson.parts))?.target ?? known[0]?.target ?? "nar";
  return (path === "basara" ? ["text", "sound"] : ["text"]).map(mode => starterMatch(target, mode, foil));
}

export function historyFor(record, target, skill) {
  return Object.values(record.observations)
    .filter(item => item.target === target && (!skill || item.skill === skill))
    .sort((a, b) => a.at - b.at);
}

export function evidence(record, target, skill) {
  return new Set(historyFor(record, target, skill)
    .filter(item => item.outcome === "correct" && (skill !== "writing" || item.assessment === "verified" && item.gap))
    .map(item => skill === "writing" ? item.gap : item.question).filter(Boolean));
}

export function writingGap(record) {
  const other = Object.values(record.observations).filter(item => item.skill !== "writing"
    && ["practice", "correct"].includes(item.outcome)).sort((a, b) => b.at - a.at);
  return `${browserSession()}:${other[0]?.task ?? "initial"}`;
}

function matchCount(record, target, lesson) {
  return [...evidence(record, target, skillByMode[lesson.match])]
    .filter(key => key.startsWith(lesson.id + ":")).length;
}

function writingTask(lesson, review = false, brief = false) {
  return { id: newId(), assessmentVersion: 1, lesson: lesson.id, target: lesson.target, skill: "writing", review, brief };
}

export function wordSkill(lesson) {
  if (lesson.reviewOf) return "syllable-review";
  if (lesson.word === "teach") return lesson.sentence ? "sentence-model" : "whole-word";
  if (lesson.sentence) return lesson.word === "build" ? "sentence-building" : "sentence-reading";
  return lesson.word === "build" ? "word-building" : "word-to-picture";
}

function wordTask(lesson) {
  return { id: newId(), lesson: lesson.id, target: lesson.target,
    skill: wordSkill(lesson), variant: lesson.word };
}

function matchTask(lesson, target, record, review = false) {
  const skill = skillByMode[lesson.match];
  const recent = historyFor(record, target, skill).at(-1);
  const variant = recent?.variant === "card" ? "label" : "card";
  const familiar = lesson.focusTarget ? record.introduced.filter(value => value !== target).slice(-2).reverse() : [];
  const foil = familiar[variant === "label" ? 1 : 0] ?? familiar[0] ?? lesson.choices.find(value => value !== target);
  const needsPicture = (lesson.contextTarget || lesson.focusTarget) && !record.introduced.includes(foil);
  const options = familiar.length ? (Math.random() < 0.5 ? [target, foil] : [foil, target])
    : needsPicture ? (variant === "card" ? [target, "nar"] : ["nine", target]) : undefined;
  return { id: newId(), lesson: lesson.id, target, skill, variant, review,
    ...(options ? { options } : {}),
    ...(lesson.starter ? { foil: variant === "label" && foil === "nar" ? "nine" : foil } : {}) };
}

export function taskLesson(path, task) {
  return curriculum[path].find(lesson => lesson.id === task.lesson)
    ?? (task.foil && starterMatch(task.target, task.skill === "sound-to-text" ? "text" : "sound", task.foil));
}

export function repeatTask(task) {
  return { ...task, id: newId(), checkpoint: undefined };
}

export function followupTask(task, options) {
  return {
    ...repeatTask(task),
    variant: task.variant === "card" ? "label" : "card",
    options: [...options].reverse()
  };
}

function directMatches(path, target, record) {
  const matches = matchingLessons(path, target, record);
  if (matches.length) return matches;
  const curriculumMatches = matchingLessons(path, target);
  return curriculumMatches.length ? curriculumMatches
    : matchingLessons(path, target, { ...record, introduced: [...record.introduced, target] });
}

export function assignmentSkills(path, lesson, record) {
  return lesson.word ? [wordSkill(lesson)]
    : ["writing", ...new Set(directMatches(path, lesson.target, record).map(matchSkill))];
}

export function assignTask(record, path, target, skill, { direct = false } = {}) {
  const lesson = deliveryLessons(path).find(item => item.id === target);
  if (!lesson) return null;
  if (!direct && !canAssign(record, path, lesson)) return null;
  let task;
  if (lesson.word) task = wordTask(lesson);
  else if (skill === "writing") task = writingTask(lesson);
  else {
    const matches = direct ? directMatches(path, target, record) : matchingLessons(path, target, record);
    const match = matches.find(item => skillByMode[item.match] === skill);
    if (!match) return null;
    task = matchTask(match, target, record);
  }
  if ((lesson.word || skill === "writing" || direct) && !record.opened.includes(target)) record.opened.push(target);
  record.focus = target;
  if (!direct) return task;
  record.teacherStart = target;
  if (lesson.basaraGroup) record.basaraExpanded = true;
  const key = item => `${item.target}:${item.skill}`;
  const drafts = record.bookmarkedTasks ??= {};
  if (record.current?.checkpoint) drafts[key(record.current)] = record.current;
  const saved = drafts[key(task)];
  delete drafts[key(task)];
  return saved ?? task;
}

export function canAssign(record, path, lesson) {
  return !(lesson.sentence || lesson.requiresKnownLetters)
    || readyTarget(record, path, deliveryLessons(path), lesson) === lesson;
}

export function selectTask(record, path, now = Date.now()) {
  const all = deliveryLessons(path);
  const start = all.findIndex(lesson => lesson.id === record.teacherStart);
  const available = start > 0 ? all.slice(start) : all;
  const lessons = path === "basara" && !record.basaraExpanded
    ? available.filter(lesson => !lesson.basaraGroup || lesson.id === record.focus) : available;
  const focus = lessons.find(lesson => lesson.id === record.focus) ?? lessons[0];
  if (path === "basara" && focus === lessons.at(-1) && lessons.every(lesson => completed(record, path, lesson))) return null;
  const earlier = lessons.slice(0, lessons.indexOf(focus));
  const missingCapital = earlier.find(lesson => lesson.lower && record.introduced.includes(lesson.lower)
    && !completed(record, path, lesson));
  const current = missingCapital ?? focus;
  if (current.word) {
    let index = lessons.indexOf(current);
    while (lessons[index]?.word && completed(record, path, lessons[index])) index++;
    const next = lessons[index] ?? lessons.find(lesson => !(path === "sound"
      ? earnedSoundDelivery(record, lesson) : completed(record, path, lesson)));
    if (!next) return null;
    const needed = !next.sentence && !next.requiresKnownLetters && next.id === focus.id && record.opened.includes(next.id)
      ? next : readyTarget(record, path, available, next);
    record.focus = needed.id;
    return needed.word ? wordTask(needed) : selectTask(record, path, now);
  }
  const open = lessons.filter(lesson => !lesson.word
    && (lesson === current || record.opened.includes(lesson.id) || record.introduced.includes(lesson.target)));
  const wrote = lesson => historyFor(record, lesson.target, "writing").some(item => !item.direction);
  if (!record.introduced.includes(current.target)) return writingTask(current);

  const due = open.filter(lesson => record.introduced.includes(lesson.target) && wrote(lesson))
    .map(lesson => ({ lesson, last: historyFor(record, lesson.target).at(-1)?.at ?? now }))
    .filter(item => now - item.last >= reviewAfter)
    .sort((a, b) => a.last - b.last)[0];
  const lesson = due?.lesson ?? current;
  const { target } = lesson;
  const matches = matchingLessons(path, target, record).map(match => {
    const skill = skillByMode[match.match];
    const last = historyFor(record, target, skill).at(-1);
    const support = last?.outcome === "incorrect" || last?.outcome === "practice";
    return { match, support, count: matchCount(record, target, match) };
  }).sort((a, b) => Number(b.support) - Number(a.support) || a.count - b.count);
  const check = matches[0];
  const written = evidence(record, target, "writing");
  const needsBreak = written.has(writingGap(record));
  if (check && (due || check.support || needsBreak && written.size < 2 || written.size >= 2 && check.count < 2)) {
    return matchTask(check.match, target, record, Boolean(due));
  }
  if (written.size >= 2 && matches.length && matches.every(item => item.count >= 2)) {
    if (missingCapital && lesson === missingCapital) return selectTask(record, path, now);
    if (path === "sound" && target === "le") {
      const pending = open.find(item => matchingLessons(path, item.target, record)
        .some(m => !m.starter && matchCount(record, item.target, m) < 2));
      if (pending) {
        const match = matchingLessons(path, pending.target, record).find(m => !m.starter && matchCount(record, pending.target, m) < 2);
        return matchTask(match, pending.target, record);
      }
    }
    const following = lessons[lessons.indexOf(lesson) + 1];
    if (following && !due) {
      const next = readyTarget(record, path, available, following);
      for (const item of [lesson, next]) if (!record.opened.includes(item.id)) record.opened.push(item.id);
      record.focus = next.id;
      return selectTask(record, path, now);
    }
    // Revisit comparisons newly made possible by the final introduction.
    const pending = open.find(item => matchingLessons(path, item.target, record).some(m => matchCount(record, item.target, m) < 2));
    if (pending) {
      const m = matchingLessons(path, pending.target, record).find(m => matchCount(record, pending.target, m) < 2);
      return matchTask(m, pending.target, record);
    }
    if (path === "basara" && !following && !due) {
      const unfinished = lessons.find(item => !completed(record, path, item));
      if (!unfinished) return null;
      record.focus = unfinished.id;
      return selectTask(record, path, now);
    }
  }
  return writingTask(lesson, Boolean(due), record.modeled.includes(target) || wrote(lesson));
}

function earnedSoundDelivery(record, lesson) {
  if (lesson.word) return completed(record, "sound", lesson);
  const recognition = lesson.breve ? "word-recognition" : "sound-to-text";
  // Previously earned starter and contrast answers both remain evidence.
  return evidence(record, lesson.target, "writing").size >= 2 && evidence(record, lesson.target, recognition).size >= 2;
}

export function startBasaraGroups(record) {
  const lessons = deliveryLessons("basara");
  const start = Math.max(0, lessons.findIndex(lesson => lesson.id === record.teacherStart));
  if (record.basaraExpanded || lessons.slice(start).some(lesson => !lesson.basaraGroup && !completed(record, "basara", lesson))) return null;
  record.basaraExpanded = true;
  record.focus = "review-ra";
  return selectTask(record, "basara");
}

export function replayableDeliveries(record, path = "sound") {
  return deliveryLessons(path).filter(lesson => (path === "basara" ? !lesson.reviewOf : lesson.word)
    && completed(record, path, lesson)).reverse();
}

export function reinforcementTask(record, lessonId, path = "sound") {
  if (lessonId) {
    const lesson = replayableDeliveries(record, path).find(item => item.id === lessonId);
    return lesson && (lesson.word ? wordTask(lesson) : writingTask(lesson, true));
  }
  const oldest = deliveryLessons("sound").filter(lesson => !lesson.word && record.introduced.includes(lesson.target))
    .map(lesson => ({ lesson, last: historyFor(record, lesson.target).at(-1)?.at ?? 0 }))
    .sort((a, b) => a.last - b.last)[0];
  return oldest && writingTask(oldest.lesson, true, true);
}

function readyTarget(record, path, lessons, lesson) {
  const missingSkill = lesson.requiresMastery?.map(id => lessons.find(item => item.id === id))
    .find(item => item && !(path === "sound" ? earnedSoundDelivery(record, item) : completed(record, path, item)));
  if (missingSkill) return readyTarget(record, path, lessons, missingSkill);
  const prerequisites = lesson.word ? [...lesson.target, ...(lesson.parts ?? [])] : [...(lesson.parts ?? [])];
  if (lesson.lower) prerequisites.push(lesson.lower);
  if (lesson.after) prerequisites.push(lesson.after);
  const prerequisite = lessons.find(item => prerequisites.includes(item.id) && !record.introduced.includes(item.target));
  if (prerequisite) return readyTarget(record, path, lessons, prerequisite);
  if (lesson.word === "read" && !lesson.sentence) {
    const build = lessons.find(item => item.word === "build" && item.target === lesson.target);
    if (build && !historyFor(record, build.target, "word-building").some(item => item.outcome === "practice")) return build;
  }
  return lesson;
}

function completed(record, path, lesson) {
  if (lesson.word === "teach") return historyFor(record, lesson.target, wordSkill(lesson)).some(item => item.outcome === "practice");
  if (lesson.sentence) return evidence(record, lesson.target, wordSkill(lesson)).size > 0;
  if (lesson.word === "read") return evidence(record, lesson.target, "word-to-picture").size > 0;
  if (lesson.word === "build") return historyFor(record, lesson.target, "word-building").some(item => item.outcome === "practice");
  const matches = matchingLessons(path, lesson.target, record);
  return evidence(record, lesson.target, "writing").size >= 2
    && matches.length && matches.every(match => matchCount(record, lesson.target, match) >= 2);
}

export function questionKey(task) {
  return `${task.lesson}:${task.target}:${task.variant}`;
}

export function addObservation(record, task, detail) {
  const { attempt, ...outcome } = detail;
  const id = `${task.id}:${attempt}`;
  if (Object.hasOwn(record.observations, id)) return;
  record.observations[id] = {
    task: task.id, target: task.target, skill: task.skill,
    question: task.variant ? questionKey(task) : null, variant: task.variant ?? null,
    at: Date.now(), ...outcome
  };
}

export function recordSpeed(record, skill, elapsed) {
  if (!Number.isFinite(elapsed) || elapsed < 0) return;
  record.speeds[skill] = [...(record.speeds[skill] ?? []), Math.min(elapsed, 60000)].slice(-5);
}

export function helpDelay(record, skill) {
  const samples = record.speeds[skill] ?? [];
  if (samples.length < 3) return 24000;
  const ordered = [...samples].sort((a, b) => a - b);
  return Math.max(18000, Math.min(42000, 12000 + 2 * ordered[Math.floor(ordered.length / 2)]));
}
