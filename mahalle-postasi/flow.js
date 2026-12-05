const nextStep = {
  parcel: "opening",
  opening: "intro",
  intro: "model",
  combined: "model",
  model: "trace",
  trace: "write",
  write: "label",
  label: "delivery",
  delivery: "done"
};

export const completionKey = "mahalle-postasi.completions.v1";
export const recognitionKey = "mahalle-postasi.recognition.v1";
export const settingsKey = "mahalle-postasi.settings.v1";

export function readStored(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

export function store(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function increment(count) {
  return (Number.isSafeInteger(count) && count >= 0 ? count : 0) + 1;
}

const shuffledPair = pair => Math.random() < 0.5 ? [...pair] : [...pair].reverse();

function mixedParts(parts) {
  const order = parts.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.every((index, i) => index === i)) order.reverse();
  return order;
}

export class DeliveryFlow {
  phase = "menu";
  path = null;
  lessons = [];
  index = 0;
  partsUsed = 0;
  partHint = false;
  partOrder = null;
  sentenceHinted = false;
  round = null;
  task = null;
  writingHelp = false;
  writingAttempt = 0;
  inkGap = null;
  notice = null;
  completions = readStored(completionKey);
  recognition = readStored(recognitionKey);

  get lesson() {
    return this.lessons[this.index];
  }

  get hasNextLesson() {
    return this.index + 1 < this.lessons.length;
  }

  get matchTarget() {
    return this.round?.targets[this.round.turn];
  }

  start(path, lessons, task = null) {
    this.path = path;
    this.lessons = lessons;
    this.index = 0;
    this.task = task;
    this.restart();
  }

  restart() {
    const { lesson } = this;
    this.writingHelp = false;
    this.writingAttempt = 0;
    this.inkGap = null;
    this.notice = null;
    this.partsUsed = 0;
    this.partHint = false;
    this.sentenceHinted = false;
    this.partOrder = lesson.word === "build" ? mixedParts(lesson.parts) : null;
    const question = this.task && lesson.match;
    this.round = lesson.match ? {
      targets: lesson.word || lesson.contextTarget || lesson.focusTarget ? [lesson.contextTarget ?? lesson.focusTarget ?? lesson.target]
        : question ? [this.task.target] : shuffledPair(lesson.choices),
      options: question && this.task.options ? [...this.task.options] : shuffledPair(lesson.choices),
      attempt: 1,
      turn: 0,
      heard: null,
      hinted: false,
      taught: false,
      result: null
    } : null;
    this.phase = lesson.match && !lesson.word ? "card-demo" : this.task?.brief ? "write" : "parcel";
  }

  resume(checkpoint) {
    const { phase, round, partsUsed, partHint } = checkpoint;
    this.phase = phase;
    this.round = round;
    this.partsUsed = partsUsed;
    this.partHint = partHint;
    this.sentenceHinted = checkpoint.sentenceHinted ?? false;
    this.partOrder = checkpoint.partOrder ?? this.partOrder;
    this.writingHelp = checkpoint.writingHelp ?? false;
    this.writingAttempt = checkpoint.writingAttempt ?? 0;
    this.inkGap = checkpoint.inkGap ?? null;
    this.notice = checkpoint.notice ?? null;
  }

  nextLesson(lessons = this.lessons) {
    if (!["done", "quiz-done"].includes(this.phase) || this.index + 1 >= lessons.length
      || lessons[this.index] !== this.lesson) return false;
    this.lessons = lessons;
    this.index += 1;
    this.restart();
    return true;
  }

  next(hasInk) {
    const { phase, lesson } = this;
    if (phase === "feedback") return this.resumeMatch();
    let next = nextStep[phase];
    if (phase === "opening" && lesson.word === "read") next = "match";
    if (phase === "opening" && lesson.word === "teach") next = "combined";
    if (phase === "opening" && lesson.parts && !lesson.intro) next = lesson.demo ? "card-demo" : "combine";
    if (phase === "combined" && lesson.word) next = "delivery";
    if (phase === "card-demo") next = lesson.match ? "match" : "combine";
    if (!next || (["trace", "write"].includes(phase) && !hasInk)) return false;
    this.phase = next;

    if (next === "done" && !this.task) {
      const key = `${lesson.id}:${this.path}`;
      this.completions[key] = increment(this.completions[key]);
      store(completionKey, this.completions);
    }
    return true;
  }

  choosePart(index) {
    if (this.phase !== "combine" || index < this.partsUsed) return;
    if (index !== this.partsUsed) {
      const { parts } = this.lesson;
      if (!this.partOrder || parts[index] !== parts[this.partsUsed]) return "retry";
      // Identical cards can be placed in either order. Keep the chosen card
      // in the used position so the visible card is disabled after the tap.
      this.partOrder = this.partOrder.map(card => card === index ? this.partsUsed : card === this.partsUsed ? index : card);
    }
    this.partsUsed += 1;
    this.partHint = false;
    if (this.partsUsed < this.lesson.parts.length) return "continue";
    this.phase = this.lesson.word === "build" && !this.lesson.showBuilt ? "delivery" : "combined";
    return "combined";
  }

  previewSound(index) {
    if (this.phase !== "match" || this.lesson.match !== "sound") return;
    const sound = this.round.options[index];
    if (!sound) return;
    this.round.heard = sound;
    return sound;
  }

  answer(index) {
    if (this.phase !== "match") return false;
    const { round, lesson } = this;
    const answer = round.options[index];
    if (!answer || (lesson.match === "sound" && round.heard !== answer)) return false;
    round.result = answer === this.matchTarget ? "matched" : "retry";
    if (!this.task) {
      const assisted = round.hinted || this.sentenceHinted;
      this.recordMatch(round.result === "retry" ? "incorrect" : assisted ? "assisted" : "correct");
    }
    this.phase = "feedback";
    return true;
  }

  resumeMatch() {
    const { round } = this;
    if (round.result === "matched") {
      round.turn += 1;
      if (round.turn === round.targets.length) {
        this.phase = this.lesson.word ? "delivery" : "quiz-done";
        if (!this.task) this.recordMatch("completed");
        return true;
      }
      round.attempt = 1;
    } else {
      round.attempt += 1;
      if (this.task && !this.lesson.word) round.taught = true;
    }
    round.options.reverse();
    round.heard = null;
    round.hinted = false;
    this.phase = "match";
    return true;
  }

  recordMatch(field) {
    const key = `${this.lesson.id}:${this.path}`;
    const record = { ...this.recognition[key] };
    record[field] = increment(record[field]);
    this.recognition[key] = record;
    store(recognitionKey, this.recognition);
  }

  menu() {
    this.phase = "menu";
    this.path = null;
    this.lessons = [];
    this.index = 0;
    this.round = null;
    this.task = null;
  }
}
