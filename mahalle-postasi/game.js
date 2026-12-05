import { DeliveryEffects, Narrator } from "./audio.js?v=postaci-erkek-1";
import { DeliveryFlow, readStored, settingsKey, store } from "./flow.js";
import { WritingSurface, modelDuration } from "./handwriting.js";
import { assessWriting, traceDirection } from "./assessment.js";
import {
  basaraContextCues, basaraContextWords, basaraCourseCue, basaraGroupContextCues, basaraGroupsCue, basaraSounds,
  common, courseCue, curriculum, initialSounds, letters, paths, pictureOptions, practiceCues, practiceSounds,
  prompts, sentenceCues, softGCues, sounds, wordCues, writingCues
} from "./lesson.js";
import { activityView, icon, instruction, menuView } from "./view.js?v=ogretmen-2";
import { badge, courseView, studentPicker, teacherView } from "./student-view.js?v=ogretmen-2";
import { NeighborhoodTour, readTour, saveTour } from "./tour.js";
import { tourView } from "./tour-view.js?v=ogretmen-2";
import {
  addObservation, assignmentSkills, assignTask, createStudent, followupTask, helpDelay,
  readRecord, recordSpeed, reinforcementTask, repeatTask, replayableDeliveries,
  saveRecord, selectTask, startBasaraGroups, students, taskLesson, teachingLevels, writingGap
} from "./students.js?v=ogretmen-2";

const game = document.querySelector("#game");
const muteControl = document.querySelector("#mute");
const effectsControl = document.querySelector("#effects");
const motionControl = document.querySelector("#motion");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const saved = readStored(settingsKey);
const narrator = new Narrator(speaking => { document.documentElement.dataset.speaking = String(speaking); });
const effects = new DeliveryEffects();
const flow = new DeliveryFlow();
const entry = new URL(location.href);
const oldPreviewLink = entry.searchParams.get("pilot") === "1";
if (oldPreviewLink) {
  entry.searchParams.delete("pilot");
  history.replaceState(history.state, "", entry);
}
const idleDelay = 24000;
const transitions = { opening: 530, label: 1070, delivery: 2750, feedback: 1550 };
const idlePhases = new Set(["parcel", "intro", "model", "trace", "write", "card-demo", "combine", "combined", "match"]);
const resumablePhases = new Set([...idlePhases, "opening", "feedback"]);
const demos = { order: prompts.demoOrder, text: prompts.demoPick, sound: prompts.demoSound };

let reduced = typeof saved.reduced === "boolean" ? saved.reduced : motionPreference.matches;
let surface;
let label;
let now = performance.now();
let simulated = false;
let phaseDeadline = Infinity;
let idleDeadline = Infinity;
let followupAt = Infinity;
let modelStarted = Infinity;
let hadInk = false;
let resumingDraft = false;
let needsFollowup = false;
let learner = null;
let tour = null;
let tourPreview = null;
let panel = oldPreviewLink ? "teacher" : "home";
let pickerPath;
let teacherMessage = "";
const teacher = { id: oldPreviewLink ? "" : null, path: "sound", level: "a", target: "a", skill: "writing" };
let armIdle = false;
let responseAt = null;
let responseMs = 0;
let pendingEffects = [];
let nextEffectAt = Infinity;
let lastTourTap;

document.querySelector(".brand-mark").innerHTML = icon("mail");
document.documentElement.dataset.speaking = "false";
narrator.setMuted(saved.muted === true);
effects.setMuted(saved.effectsMuted === true);
updateSettings();
render();
requestAnimationFrame(frame);

function updateSettings() {
  document.documentElement.dataset.reduced = String(reduced);
  motionControl.setAttribute("aria-pressed", String(reduced));
  motionControl.setAttribute("aria-label", "Hareketi azalt");
  motionControl.innerHTML = `${icon(reduced ? "calm" : "motion")}<span>${reduced ? "Az hareket" : "Hareket"}</span>`;
  muteControl.setAttribute("aria-label", "Konuşmayı kapat");
  muteControl.setAttribute("aria-pressed", String(narrator.muted));
  muteControl.innerHTML = `${icon(narrator.muted ? "muted" : "volume")}<span>${narrator.muted ? "Konuşma kapalı" : "Konuşma açık"}</span>`;
  effectsControl.setAttribute("aria-label", "Teslimat efektlerini kapat");
  effectsControl.setAttribute("aria-pressed", String(effects.muted));
  effectsControl.innerHTML = `${icon(effects.muted ? "silent" : "bell")}<span>${effects.muted ? "Efekt kapalı" : "Efekt açık"}</span>`;
}

function taskSound(target) {
  const alternate = flow.task?.variant === "label";
  const contextual = flow.lesson?.contextAudio?.[target]?.[Number(alternate)];
  if (contextual) return contextual;
  if (flow.path === "basara") {
    if (target === "ğa") return basaraContextWords[Number(alternate)].audio;
    if (target === "ga" && flow.lesson.contextTarget === "ğa") return basaraContextCues.foils[Number(alternate)];
    if (basaraSounds[target]) return basaraSounds[target];
  }
  return letters[target]?.intro?.sound?.contexts?.[Number(alternate)]?.audio
    ?? letters[target]?.identify ?? (alternate ? practiceSounds : sounds)[target]
    ?? pictureOptions[target]?.audio ?? (alternate ? pictureOptions.nine.audio : pictureOptions.nar.audio);
}
const finishCue = (path, expanded) => path === "basara" ? expanded ? basaraGroupsCue : basaraCourseCue : courseCue;

function dictation() {
  if (flow.lesson.contextAudio) return [basaraGroupContextCues.write, taskSound(flow.lesson.target)];
  if (flow.lesson.target === "ğa") return [basaraContextCues.write, taskSound("ğa")];
  if (flow.lesson.breve) return [flow.lesson.lower ? softGCues.upper : softGCues.lower, taskSound(flow.lesson.target)];
  if (flow.lesson.form) return [flow.lesson.form];
  const initial = initialSounds[flow.lesson.target];
  if (initial) return [initial.write];
  return [writingCues.dictate, taskSound(flow.lesson.target)];
}

function cues() {
  if (panel === "tour") return tour.narration();
  const { phase, path, lesson } = flow;
  switch (phase) {
    case "opening": return [common.parcel];
    case "label": return [common.delivery];
    case "intro": {
      const intro = lesson.intro[path];
      const examples = intro.audioExamples ?? (intro.examples ?? intro.contexts)?.map(example => example.audio) ?? [];
      return [intro.cue, ...examples, ...(intro.sound ? [intro.sound] : []), common.next];
    }
    case "card-demo": return [demos[lesson.demo], common.next];
    case "combine":
      if (lesson.sentence) return [sentenceCues.build];
      return lesson.word ? [wordCues.build, lesson.sound] : [prompts.combine, flow.partsUsed ? common.otherCard : common.orderHelp];
    case "combined":
      if (lesson.reviewOf) return [practiceCues.review, lesson.sound, common.next];
      if (lesson.word === "teach" && lesson.sentence) return [sentenceCues.teach, lesson.sound, common.next];
      if (path === "basara" && lesson.sentence) return [common.next];
      return [lesson.word ? wordCues.built : prompts.combined, lesson.sound, common.next];
    case "model": return [lesson.model, common.next];
    case "trace": return surface?.hasInk ? [common.trace, common.next] : [common.trace];
    case "write":
      if (resumingDraft) return dictation();
      if (surface?.hasInk) return [common.send];
      if (flow.notice === "retry") return [writingCues.retry, ...dictation().slice(-1)];
      if (flow.notice === "empty") return [writingCues.area, ...dictation().slice(-1)];
      return dictation();
    case "match":
      if (lesson.sentence) return [sentenceCues.read];
      if (lesson.word) return [wordCues.read];
      if (lesson.contextAudio) {
        return lesson.match === "sound" ? [basaraGroupContextCues.sound] : [basaraGroupContextCues.pick, taskSound(flow.matchTarget)];
      }
      if (lesson.contextTarget === "ğa") {
        return lesson.match === "sound" ? [basaraContextCues.sound] : [basaraContextCues.pick, taskSound("ğa")];
      }
      if (lesson.contextTarget) return [letters[flow.matchTarget].lower ? softGCues.pickUpper : softGCues.pickLower, taskSound(flow.matchTarget)];
      if (lesson.match === "text" && initialSounds[flow.matchTarget]) return [initialSounds[flow.matchTarget].listen];
      if (letters[flow.matchTarget]?.identify) return [taskSound(flow.matchTarget)];
      if (flow.task?.variant === "label") {
        return lesson.match === "sound" ? [practiceCues.labelSound] : [practiceCues.labelText, taskSound(flow.matchTarget)];
      }
      return lesson.match === "sound" ? [prompts.matchSound] : [prompts.matchText, taskSound(flow.matchTarget)];
    case "feedback":
      if (lesson.sentence) return [flow.round.result === "matched" ? common.matched : sentenceCues.retry];
      if (lesson.word) return [flow.round.result === "matched" ? common.matched : wordCues.retry];
      return flow.round.result === "matched" ? [common.matched]
        : (lesson.contextTarget === "ğa" || lesson.contextAudio) && lesson.match === "sound"
          ? [common.retry] : [common.retry, taskSound(flow.matchTarget)];
    case "quiz-done": return [!flow.task && !flow.hasNextLesson ? finishCue(path, true) : common.quizDone];
    case "done": return [!flow.task && !flow.hasNextLesson ? finishCue(path, true) : common.done];
    default: return common[phase] ? [common[phase]] : [];
  }
}

function pauseResponse() {
  if (responseAt === null) return;
  responseMs += now - responseAt;
  responseAt = null;
}

function say(...items) {
  pauseResponse();
  stopEffects();
  narrator.speak(...items);
}

function stopEffects() {
  effects.stop();
  pendingEffects = [];
  nextEffectAt = Infinity;
}

function queueEffects(phase) {
  if (effects.muted) return;
  if (phase === "delivery") pendingEffects = ["arac", "kapi"];
  else if (phase === "result" || phase === "done") pendingEffects = ["teslim"];
  else return;
  nextEffectAt = now + 160;
}

function speak() {
  say(...cues());
}

function resetIdle() {
  if (panel === "tour") {
    idleDeadline = Infinity;
    return;
  }
  if (learner) {
    armIdle = idlePhases.has(flow.phase);
    idleDeadline = Infinity;
    return;
  }
  idleDeadline = idlePhases.has(flow.phase) ? now + idleDelay : Infinity;
}

function timeLearner() {
  if (document.hidden || narrator.playing || modelStarted !== Infinity) {
    pauseResponse();
    return;
  }
  const timed = ["match", "write"].includes(flow.phase);
  if (timed && responseAt === null) responseAt = now;
  if (!armIdle) return;
  armIdle = false;
  idleDeadline = now + (timed ? helpDelay(learner.record, flow.task.skill) : idleDelay);
}

function suggest() {
  const activity = game.querySelector(".activity");
  if (!activity) return;
  activity.classList.remove("suggest");
  void activity.offsetWidth;
  activity.classList.add("suggest");
}

function guideCards() {
  suggest();
  const guide = flow.lesson.sentence ? sentenceCues[flow.phase === "combine" ? "build" : "read"]
    : flow.lesson.word ? flow.phase === "combine" ? wordCues.build : wordCues.read
    : flow.phase === "combine" ? prompts.demoOrder
    : flow.lesson.match === "sound" ? common.soundHelp : common.pickHelp;
  markHelp("usage");
  say(guide);
}

function onInkChange(restored = false, strayTap = false) {
  const { hasInk, active } = surface;
  const ready = hasInk && !active;
  const writing = flow.phase === "write";
  const wasResumingDraft = resumingDraft;
  resumingDraft = writing && hasInk && (restored || wasResumingDraft && !active);
  if (writing && learner && active && !flow.inkGap) flow.inkGap = writingGap(learner.record);
  game.querySelector('[data-action="undo"]').disabled = !ready;
  game.querySelector('[data-action="clear"]').disabled = !ready;
  const forward = game.querySelector(writing ? '[data-action="send"]' : '[data-action="next"]');
  forward.disabled = writing ? Boolean(active) : !ready;
  resetIdle();

  followupAt = Infinity;
  if (hadInk !== hasInk || wasResumingDraft !== resumingDraft) {
    hadInk = hasInk;
    needsFollowup = hasInk && !resumingDraft;
    if (writing) {
      game.querySelector("#screen-title").innerHTML = instruction(cues()[0], flow.lesson.target);
      if (hasInk) narrator.stop();
    }
    if (!hasInk) speak();
  }
  game.querySelector(".activity").classList.toggle("can-send", writing && ready && !resumingDraft);
  if (active && hasInk) narrator.stop();
  if (ready && needsFollowup) followupAt = now + 1200;
  if (!active && !restored) checkpoint();
  if (strayTap && writing) showWritingArea();
}

function showWritingArea() {
  flow.notice = "empty";
  game.querySelector("#screen-title").textContent = writingCues.area.text;
  suggest();
  speak();
  checkpoint();
}

function render(focusHeading = false) {
  surface?.dispose();
  surface = null;
  const { phase, lesson } = flow;
  game.dataset.phase = phase === "menu" && panel !== "home" ? panel : phase;
  if (panel === "tour") game.innerHTML = tourView(tour, tourPreview ? "" : badge(learner.student), tourPreview);
  else if (phase !== "menu") game.innerHTML = activityView(flow, cues()[0], label?.ink,
    learner ? badge(learner.student) : "", panel === "teacher-preview");
  else if (panel === "students") game.innerHTML = studentPicker(pickerPath, students());
  else if (panel === "teacher") game.innerHTML = teacherView(students(), teacher, teacherMessage);
  else if (panel === "course-complete" || panel === "course-replay") {
    const { student, path, record } = learner;
    game.innerHTML = courseView(student, path, finishCue(path, record.basaraExpanded).text,
      panel === "course-replay" ? replayableDeliveries(record, path) : null, path === "basara" && !record.basaraExpanded);
  }
  else game.innerHTML = menuView();
  const canvas = game.querySelector("canvas");
  if (canvas) {
    const savedTask = flow.task?.checkpoint;
    const draft = savedTask?.phase === phase ? savedTask.draft : undefined;
    surface = new WritingSurface(canvas, lesson, phase === "intro" ? "card" : phase, onInkChange, draft);
    if (draft?.length) {
      onInkChange(true);
    }
  }
  if (phase === "label") positionLabel();
  if (phase === "model") startModel();
  if (focusHeading) game.querySelector("#screen-title")?.focus({ preventScroll: true });
  if (phase === "parcel" || phase === "card-demo") suggest();
}

function startModel() {
  modelStarted = reduced ? Infinity : now;
  surface.showModel(reduced ? modelDuration : 0);
}

function positionLabel() {
  const artwork = game.querySelector(".label-flight");
  const address = game.querySelector(".parcel-address");
  const from = label.bounds;
  const to = address.getBoundingClientRect();
  const desk = artwork.parentElement.getBoundingClientRect();
  artwork.style.width = `${to.width}px`;
  artwork.style.height = `${to.height}px`;
  artwork.style.left = `${to.left - desk.left}px`;
  artwork.style.top = `${to.top - desk.top}px`;
  if (reduced) return;

  artwork.animate([
    {
      transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width},${from.height / to.height})`,
      boxShadow: "0 12px 28px #453c2a33"
    },
    { transform: "none" }
  ], { duration: 720, easing: "cubic-bezier(.34,.62,.24,1)", fill: "both" });
}

function enter(focusHeading, repeated = false, preface = []) {
  narrator.stop();
  stopEffects();
  phaseDeadline = Infinity;
  followupAt = Infinity;
  modelStarted = Infinity;
  hadInk = false;
  resumingDraft = false;
  needsFollowup = false;
  responseAt = null;
  responseMs = 0;
  render(focusHeading);
  checkpoint();
  resetIdle();
  if (!repeated && !["menu", "opening", "label"].includes(flow.phase)) say(...preface, ...cues());
  queueEffects(flow.phase);
  const duration = transitions[flow.phase];
  if (duration) {
    const shortened = flow.phase === "delivery" ? 1600 : 150;
    phaseDeadline = now + (reduced && flow.phase !== "feedback" ? shortened : duration);
  }
}

function start(path, focusHeading) {
  if (!Object.hasOwn(paths, path)) return;
  if (students().length) {
    pickerPath = path;
    panel = "students";
    enter(focusHeading);
    return;
  }
  startGuest(path, focusHeading);
}

function startGuest(path, focusHeading) {
  panel = "home";
  label = null;
  flow.start(path, curriculum[path]);
  enter(focusHeading);
}

function checkpoint() {
  if (!learner || !resumablePhases.has(flow.phase) && !(flow.lesson?.word && flow.phase === "delivery")) return;
  const { phase, round, partsUsed, partHint, task } = flow;
  task.checkpoint = { phase, round, partsUsed, partHint, partOrder: flow.partOrder, sentenceHinted: flow.sentenceHinted,
    help: [...learner.help], draft: surface?.strokes,
    writingHelp: flow.writingHelp, writingAttempt: flow.writingAttempt, inkGap: flow.inkGap, notice: flow.notice };
  learner.record.current = task;
  saveLearner();
}

function saveLearner() {
  saveRecord(learner.student.id, flow.path, learner.record);
}

function markHelp(kind) {
  if (!learner || learner.help.has(kind)) return;
  learner.help.add(kind);
  checkpoint();
}

function beginLearnerTask(path, task, focusHeading) {
  if (!task) {
    flow.menu();
    panel = "course-complete";
    enter(focusHeading);
    say(finishCue(path, learner.record.basaraExpanded));
    return;
  }
  const lesson = taskLesson(path, task);
  const resumed = task.checkpoint;
  label = null;
  learner.help = new Set(resumed?.help ?? []);
  learner.record.current = task;
  flow.start(path, [lesson], task);
  if (resumed) flow.resume(resumed);
  else if (lesson.match && !lesson.word && learner.record.demonstrations.includes(task.skill)) flow.phase = "match";
  enter(focusHeading, false, task.review && !resumed ? [practiceCues.review] : []);
}

function chooseStudent(id, path, focusHeading, assignment) {
  const student = students().find(item => item.id === id);
  if (!student) return;
  const record = readRecord(id, path);
  const activeTour = !assignment && !record.current && readTour(id, path).draft;
  if (activeTour && activeTour.phase !== "finished") {
    learner = { student, path, record, help: new Set() };
    openTour(path, null, focusHeading);
    return;
  }
  const task = assignment ? assignTask(record, path, assignment.target, assignment.skill, { direct: true })
    : record.current ?? selectTask(record, path);
  if (!task && assignment) return;
  learner = { student, path, record, help: new Set() };
  panel = "home";
  beginLearnerTask(path, task, focusHeading);
}

function previewTeacherLesson(focusHeading) {
  const { path, target, skill } = teacher;
  const sampleRecord = { opened: [], introduced: [], observations: {} };
  const task = assignTask(sampleRecord, path, target, skill, { direct: true });
  if (!task) return;
  learner = null;
  panel = "teacher-preview";
  label = null;
  flow.start(path, [taskLesson(path, task)], task);
  enter(focusHeading);
}

function openTour(path, preview, focusHeading) {
  if (!Object.hasOwn(paths, path)) return;
  flow.menu();
  tourPreview = preview;
  tour = new NeighborhoodTour(path, preview ? { draft: null, attempts: [] } : readTour(learner.student.id, path));
  lastTourTap = null;
  panel = "tour";
  showTour(focusHeading);
}

function showTour(focusHeading, speech = tour.narration(true)) {
  if (!tourPreview) saveTour(learner.student.id, tour.path, tour.record);
  phaseDeadline = tour.draft.phase === "delivery" ? now + (reduced ? 1600 : transitions.delivery) : Infinity;
  render(focusHeading);
  say(...speech);
  if (!tour.draft.retry && !tour.draft.hint) queueEffects(tour.draft.phase);
}

function handleTour(action, control, focusHeading) {
  switch (action) {
    case "tour-listen": say(...tour.narration(tour.draft.phase === "vocab")); return;
    case "tour-note":
      tour.draft.noteOpen = !tour.draft.noteOpen;
      if (!tourPreview) saveTour(learner.student.id, tour.path, tour.record);
      game.querySelector("#tour-note").hidden = !tour.draft.noteOpen;
      control.setAttribute("aria-expanded", String(tour.draft.noteOpen));
      control.querySelector("span").textContent = tour.draft.noteOpen ? "Notu gizle" : "Notu göster";
      return;
    case "tour-hint":
      tour.hint();
      showTour(focusHeading, [tour.hintAudio()]);
      return;
    case "tour-choice":
      if (!tour.choose(control.dataset.tourOption)) return;
      break;
    case "tour-next": tour.next(); break;
    case "tour-exit":
      panel = tourPreview ?? "course-complete";
      tour = null;
      tourPreview = null;
      enter(focusHeading);
      return;
    default: return;
  }
  showTour(focusHeading);
}

function recordMatchAnswer() {
  if (!learner) return;
  pauseResponse();
  const { task, round } = flow;
  const correct = round.result === "matched";
  const taught = round.taught || round.hinted || flow.sentenceHinted;
  addObservation(learner.record, task, {
    attempt: round.attempt,
    outcome: correct ? taught ? "practice" : "correct" : "incorrect",
    answer: correct ? "correct" : "incorrect",
    help: [...learner.help]
  });
  if (responseMs > 0) recordSpeed(learner.record, task.skill, responseMs);
}

function markMilestone(list, value) {
  if (!list.includes(value)) list.push(value);
}

function observeWriting(kind, detail) {
  if (!learner) return;
  addObservation(learner.record, flow.task, {
    attempt: `${kind}-${flow.writingAttempt}`, help: [...learner.help], ...detail
  });
}

function newSheet(phase, guided, notice, focusHeading) {
  flow.writingAttempt++;
  flow.inkGap = null;
  flow.writingHelp = guided;
  flow.notice = notice;
  flow.phase = phase;
  if (flow.task) delete flow.task.checkpoint;
  if (guided) learner?.help.add("teaching");
  else learner?.help.clear();
  enter(focusHeading);
}

function submitWriting(focusHeading) {
  if (flow.phase !== "write" || surface.active) return;
  const assessment = assessWriting(flow.lesson, surface.strokes);
  if (assessment === "empty") return showWritingArea();
  pauseResponse();
  if (learner && responseMs > 0) recordSpeed(learner.record, "writing", responseMs);
  // A restored stage-three draft may have shown the written answer.
  const guided = flow.writingHelp || (learner && !flow.task.assessmentVersion);
  const outcome = guided ? "practice" : { verified: "correct", uncertain: "uncertain", reteach: "incorrect" }[assessment];
  if (learner && outcome === "correct") {
    // A sent label has one durable identity even if a stale tab resubmits it.
    addObservation(learner.record, flow.task, { attempt: "verified", assessment, outcome,
      gap: flow.inkGap ?? writingGap(learner.record), help: [...learner.help] });
  } else {
    observeWriting("sheet", { assessment, outcome });
  }
  if (assessment !== "verified") {
    return newSheet(assessment === "reteach" ? "model" : "write", assessment === "reteach", "retry", focusHeading);
  }
  label = { ink: surface.labelImage(), bounds: surface.canvas.getBoundingClientRect() };
  flow.writingHelp = Boolean(guided);
  if (learner) {
    learner.record.current = guided ? { ...repeatTask(flow.task), brief: true, assessmentVersion: 1 } : null;
    saveLearner();
  }
  next(focusHeading);
}

function next(focusHeading = false) {
  const previous = flow.phase;
  if (previous === "trace" && surface?.hasInk && !surface.active) {
    const direction = traceDirection(flow.lesson, surface.strokes);
    observeWriting("trace", { outcome: "practice", direction });
    if (direction === "revisit" && flow.notice !== "direction") {
      newSheet("model", flow.writingHelp, "direction", focusHeading);
      return;
    }
    flow.notice = null;
    learner?.help.clear();
    if (flow.writingHelp) learner?.help.add("teaching");
  }
  const repeated = previous === "feedback" && flow.round.result === "retry";
  if (!flow.next(surface?.hasInk && !surface.active)) return;
  if (learner) {
    const { record } = learner;
    const { task, round } = flow;
    if (previous === "combined" && flow.lesson.word === "teach") {
      addObservation(record, task, { attempt: 1, outcome: "practice" });
    }
    if (previous === "intro" || previous === "combined" && !flow.lesson.word) markMilestone(record.introduced, task.target);
    if (previous === "model") markMilestone(record.modeled, task.target);
    if (previous === "card-demo" && round) markMilestone(record.demonstrations, task.skill);
    if (repeated && !flow.lesson.word) learner.help.add("teaching");
    if (flow.phase === "done" && flow.lesson.word) {
      record.current = flow.sentenceHinted ? repeatTask(task) : null;
      if (record.current && round) record.current.options = [...round.options].reverse();
      saveLearner();
    }
    if (flow.phase === "quiz-done") {
      if (round.taught || round.hinted) {
        beginLearnerTask(flow.path, followupTask(task, round.options), focusHeading);
        return;
      }
      record.current = null;
      saveLearner();
    }
  }
  enter(focusHeading, repeated);
}

function frame(timestamp) {
  if (!simulated) advance(timestamp);
  requestAnimationFrame(frame);
}

function advance(timestamp) {
  now = timestamp;
  if (now >= nextEffectAt && now < phaseDeadline && !narrator.playing && !document.hidden) {
    effects.play(pendingEffects.shift());
    nextEffectAt = pendingEffects.length ? now + 360 : Infinity;
  }
  if (panel === "tour") {
    if (now >= phaseDeadline) {
      tour.next();
      showTour(false);
    }
    return;
  }
  if (now >= phaseDeadline && (flow.phase !== "feedback" || !narrator.playing || now >= phaseDeadline + 1700)) next();
  if (now >= modelStarted) {
    const elapsed = now - modelStarted;
    surface.showModel(elapsed);
    if (elapsed >= modelDuration) modelStarted = Infinity;
  }
  if (now >= followupAt) {
    followupAt = Infinity;
    needsFollowup = false;
    if (!document.hidden) {
      suggest();
      say(flow.phase === "write" ? common.send : common.next);
    }
  }
  if (learner) timeLearner();
  if (now >= idleDeadline && !surface?.active && !narrator.playing && !document.hidden
    && (!learner || modelStarted === Infinity)) {
    idleDeadline = Infinity;
    if (["combine", "match"].includes(flow.phase)) guideCards();
    else {
      markHelp("usage");
      suggest();
      speak();
    }
  }
}

game.addEventListener("click", event => {
  const control = event.target.closest("[data-action]");
  if (!control || control.disabled) return;
  const focusHeading = event.detail === 0;
  if (panel === "tour") {
    const action = control.dataset.action;
    if (!focusHeading && (action === "tour-choice" || action === "tour-next")) {
      if (lastTourTap?.action === action && event.detail > 1 && event.timeStamp - lastTourTap.time < 200
        && Math.hypot(event.clientX - lastTourTap.x, event.clientY - lastTourTap.y) < 12) return;
      const protect = action === "tour-choice" || tour.draft.phase === "delivery";
      lastTourTap = protect ? { action, time: event.timeStamp, x: event.clientX, y: event.clientY } : null;
    }
    handleTour(action, control, focusHeading);
    return;
  }
  const option = Number(control.dataset.option);
  switch (control.dataset.action) {
    case "start": start(control.dataset.path, focusHeading); break;
    case "guest": startGuest(pickerPath, focusHeading); break;
    case "select-student": chooseStudent(control.dataset.student, pickerPath, focusHeading); break;
    case "teacher":
      panel = "teacher";
      teacher.id ??= students()[0]?.id;
      teacherMessage = "";
      enter(focusHeading);
      break;
    case "assign": chooseStudent(teacher.id, teacher.path, focusHeading, teacher); break;
    case "lesson-preview": previewTeacherLesson(focusHeading); break;
    case "preview": say(paths[control.dataset.path].menu); break;
    case "course-tour": openTour(learner.path, null, focusHeading); break;
    case "tour-teacher": openTour(control.dataset.path, "teacher", focusHeading); break;
    case "tour-guest": openTour(flow.path, "home", focusHeading); break;
    case "course-complete":
    case "course-replay":
      panel = control.dataset.action;
      enter(focusHeading);
      break;
    case "course-delivery": {
      const lessonId = game.querySelector("[data-course-delivery]").value;
      beginLearnerTask(learner.path, reinforcementTask(learner.record, lessonId, learner.path), focusHeading);
      break;
    }
    case "basara-groups": {
      const task = startBasaraGroups(learner.record);
      if (task) beginLearnerTask("basara", task, focusHeading);
      break;
    }
    case "course-review":
      beginLearnerTask("sound", reinforcementTask(learner.record), focusHeading);
      break;
    case "menu":
      checkpoint();
      flow.menu();
      learner = null;
      panel = panel === "teacher-preview" ? "teacher" : "home";
      label = null;
      enter(focusHeading);
      break;
    case "next": next(focusHeading); break;
    case "next-lesson": {
      if (flow.phase === "done" && flow.sentenceHinted) {
        if (learner) beginLearnerTask(flow.path, learner.record.current, focusHeading);
        else {
          const options = flow.round && [...flow.round.options].reverse();
          flow.restart();
          if (options) flow.round.options = options;
          enter(focusHeading);
        }
        break;
      }
      if (flow.phase === "done" && flow.writingHelp) {
        if (learner) beginLearnerTask(flow.path, learner.record.current, focusHeading);
        else newSheet("write", false, null, focusHeading);
        break;
      }
      if (learner) {
        beginLearnerTask(flow.path, selectTask(learner.record, flow.path), focusHeading);
        break;
      }
      if (flow.nextLesson()) {
        label = null;
        enter(focusHeading);
      }
      break;
    }
    case "example": {
      const intro = flow.lesson.intro[flow.path];
      say((intro.examples ?? intro.contexts)[option].audio);
      resetIdle();
      break;
    }
    case "part": {
      const result = flow.choosePart(option);
      if (result === "combined") {
        if (learner && flow.lesson.word === "build") {
          const outcome = flow.lesson.sentence && !flow.sentenceHinted ? "correct" : "practice";
          addObservation(learner.record, flow.task, { attempt: 1, outcome, help: [...learner.help] });
        }
        enter(focusHeading);
      }
      if (result === "continue") {
        render();
        checkpoint();
        if (focusHeading) game.querySelector('[data-action="part"]:not(:disabled)')?.focus();
        say(flow.lesson.sentence ? sentenceCues.build : flow.lesson.word ? wordCues.build : common.otherCard);
      }
      if (result === "retry") guideCards();
      resetIdle();
      break;
    }
    case "sound-option": {
      const target = flow.previewSound(option);
      if (!target) break;
      render();
      checkpoint();
      if (focusHeading) game.querySelector(`[data-action="answer"][data-option="${option}"]`)?.focus();
      say(taskSound(target));
      resetIdle();
      break;
    }
    case "answer":
      if (flow.answer(option)) {
        recordMatchAnswer();
        enter(focusHeading);
      }
      break;
    case "help":
      guideCards();
      resetIdle();
      break;
    case "hint":
      if (flow.phase === "combine") flow.partHint = true;
      else flow.round.hinted = true;
      if (flow.lesson.sentence) flow.sentenceHinted = true;
      markHelp("teaching");
      checkpoint();
      render();
      if (focusHeading) game.querySelector('[data-action="hint"]')?.focus();
      if (flow.lesson.sentence) say(flow.lesson.sound);
      else if (flow.phase === "match") say(taskSound(flow.matchTarget));
      else say(flow.lesson.word ? wordCues.build : flow.partsUsed ? common.otherCard : common.orderHelp);
      resetIdle();
      break;
    case "undo": surface.undo(); break;
    case "clear": surface.clear(); break;
    case "show-model":
      if (flow.phase !== "write" || surface.active) break;
      learner?.help.add("teaching");
      observeWriting("model-request", { outcome: "practice" });
      newSheet("model", true, null, focusHeading);
      break;
    case "send": submitWriting(focusHeading); break;
    case "replay":
      if (learner) {
        beginLearnerTask(flow.path, repeatTask(flow.task), focusHeading);
        break;
      }
      label = null;
      flow.restart();
      enter(focusHeading);
      break;
    case "listen":
      markHelp("usage");
      if (flow.phase === "write") say(...dictation());
      else speak();
      suggest();
      if (flow.phase === "model") startModel();
      if (["trace", "write"].includes(flow.phase) && surface.hasInk) {
        needsFollowup = false;
        followupAt = Infinity;
      }
      resetIdle();
      break;
  }
});

game.addEventListener("submit", event => {
  if (event.target.dataset.form !== "student") return;
  event.preventDefault();
  const data = new FormData(event.target);
  const student = createStudent(data.get("name"), data.get("avatar"));
  if (!student) {
    game.querySelector(".teacher-message").textContent = "Kart kaydedilemedi. Farklı bir kısa ad dene ve tarayıcı saklamasını kontrol et.";
    return;
  }
  teacher.id = student.id;
  teacherMessage = "Öğrenci kartı oluşturuldu.";
  render();
  game.querySelector('[data-teacher="id"]')?.focus();
});

game.addEventListener("change", event => {
  const field = event.target.dataset.teacher;
  if (!field) return;
  teacher[field] = event.target.value;
  const levels = teachingLevels(teacher.path);
  const level = field === "path" ? levels[0] : levels.find(item => item.id === teacher.level);
  teacher.level = level.id;
  const lesson = level.lessons.find(item => item.id === teacher.target) ?? level.lessons[0];
  teacher.target = lesson.id;
  const record = teacher.id ? readRecord(teacher.id, teacher.path) : { introduced: [] };
  const skills = assignmentSkills(teacher.path, lesson, record);
  if (!skills.includes(teacher.skill)) teacher.skill = skills[0];
  render();
  game.querySelector(`[data-teacher="${field}"]`)?.focus();
});

document.addEventListener("visibilitychange", () => {
  if (!learner) return;
  pauseResponse();
  resetIdle();
});

function saveSettings() {
  store(settingsKey, { muted: narrator.muted, reduced, effectsMuted: effects.muted });
  updateSettings();
}

muteControl.addEventListener("click", () => {
  narrator.setMuted(!narrator.muted);
  saveSettings();
  if (!narrator.muted) speak();
  resetIdle();
});

motionControl.addEventListener("click", () => {
  reduced = !reduced;
  saveSettings();
  if (flow.phase === "model") startModel();
  if (reduced && ["opening", "label"].includes(flow.phase)) next();
});

effectsControl.addEventListener("click", () => {
  effects.setMuted(!effects.muted);
  if (effects.muted) stopEffects();
  saveSettings();
});

motionPreference.addEventListener("change", event => {
  if (typeof readStored(settingsKey).reduced === "boolean") return;
  reduced = event.matches;
  updateSettings();
  if (flow.phase === "model") startModel();
});

document.addEventListener("keydown", event => {
  if (event.key.toLowerCase() !== "f" || event.repeat || !document.fullscreenEnabled) return;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen().catch(() => {});
});

window.render_game_to_text = () => JSON.stringify({
  phase: flow.phase === "menu" && panel !== "home" ? panel : flow.phase,
  path: panel === "tour" ? tour.path : flow.path,
  lesson: flow.lesson?.id,
  target: flow.lesson?.target,
  instruction: cues()[0]?.text,
  strokes: surface?.strokes.length ?? 0,
  canSend: flow.phase === "write" && surface.hasInk && !surface.active,
  completions: flow.completions,
  teacherPreview: panel === "teacher-preview",
  student: learner?.student.id,
  assignment: flow.task && { id: flow.task.id, skill: flow.task.skill, variant: flow.task.variant, review: flow.task.review },
  partsUsed: flow.lesson?.parts && flow.partsUsed,
  match: flow.round && {
    target: flow.matchTarget,
    options: flow.round.options,
    attempt: flow.round.attempt,
    turn: flow.round.turn,
    heard: flow.round.heard,
    hinted: flow.round.hinted,
    result: flow.round.result
  },
  recognition: flow.recognition,
  tour: panel === "tour" ? { ...tour.draft, ...tour.attempt } : undefined,
  muted: narrator.muted,
  effectsMuted: effects.muted,
  speaking: narrator.speaking,
  reducedMotion: reduced
});

window.advanceTime = milliseconds => {
  simulated = true;
  advance(now + milliseconds);
};
