import { readStored, store } from "./flow.js";

const cue = (text, name) => ({ text, spoken: text, file: `tur-${name}` });
export const tourCues = {
  vocab: cue("Sözcüklere bak", "sozcukler"),
  note: cue("Notu oku", "notu-oku"),
  package: cue("Paketi seç", "paketi-sec"),
  address: cue("Kapıyı seç", "kapiyi-sec"),
  delivery: cue("Teslimat yapılıyor", "yolda"),
  result: cue("Tur tamamlandı", "tur-tamam"),
  introDone: cue("Tanıtım tamamlandı", "tanitim-tamam"),
  finished: cue("Mahalle turunu bitirdin!", "bitis"),
  practice: cue("Kısa bir alıştırma yapalım", "alistirma"),
  again: cue("Yeni bir notla dene", "yeni-not"),
  retry: cue("Nota tekrar bak", "nota-bak")
};

export const parcels = {
  parcel: { title: "Paket", form: "Paketi", icon: "mail" },
  letter: { title: "Mektup", form: "Mektubu", icon: "mail" },
  bag: { title: "Çanta", form: "Çantayı", icon: "card" }
};
export const doors = {
  ela: { title: "Ela", form: "Ela’ya", name: "Ela’nın kapısı" },
  ali: { title: "Ali", form: "Ali’ye", name: "Ali’nin kapısı" },
  baba: { title: "Baba", form: "babaya", name: "Babanın kapısı" }
};

const stop = (item, door) => ({ item, door });
const introduction = { id: "intro", stops: [stop("parcel", "ela")] };
const pairedRoutes = {
  sound: [
    [["parcel", "ela", "letter", "ali"], ["letter", "baba", "parcel", "ela"]],
    [["letter", "ela", "parcel", "baba"], ["parcel", "ali", "letter", "ela"]],
    [["parcel", "baba", "letter", "ali"], ["letter", "baba", "parcel", "ali"]]
  ],
  basara: [
    [["letter", "ela", "parcel", "ali"], ["parcel", "baba", "letter", "ela"]],
    [["parcel", "ela", "letter", "baba"], ["letter", "ali", "parcel", "ela"]],
    [["letter", "baba", "parcel", "ali"], ["parcel", "baba", "letter", "ali"]]
  ]
};
export const tourRoutes = Object.fromEntries(Object.entries(pairedRoutes).map(([path, pairs]) => [path,
  pairs.map((pair, round) => pair.map(([item, door, nextItem, nextDoor], variant) => ({
    id: `${path}-${round + 1}-${variant + 1}`, round, variant, stops: [stop(item, door), stop(nextItem, nextDoor)]
  })))]));

function noteLine({ item, door }, index, total) {
  const ordered = total > 1;
  const opener = ordered ? index === 0 ? "Önce " : "Sonra " : "";
  const object = ordered ? parcels[item].form.toLocaleLowerCase("tr") : parcels[item].form;
  return cue(`${opener}${object} ${doors[door].form} ver.`,
    `cumle-${item}-${door}${ordered ? index === 0 ? "-once" : "-sonra" : ""}`);
}

export function tourNoteClips() {
  return Object.keys(parcels).filter(item => item !== "bag").flatMap(item => Object.keys(doors).flatMap(door => {
    const entry = stop(item, door);
    return [noteLine(entry, 0, 1), noteLine(entry, 0, 2), noteLine(entry, 1, 2)];
  }));
}
export const tourVocabulary = [
  { item: "parcel", audio: cue("Paket. Paketi.", "paket-sozcuk") },
  { item: "letter", audio: cue("Mektup. Mektubu.", "mektup-sozcuk") },
  { item: "bag", audio: cue("Çanta.", "canta-sozcuk") },
  { door: "ela", audio: cue("Ela. Ela’ya.", "ela") },
  { door: "ali", audio: cue("Ali. Ali’ye.", "ali") },
  { door: "baba", audio: cue("Baba. Babaya.", "baba") },
  { title: "ver", icon: "mail", audio: cue("Ver. Paketi teslim et.", "ver") },
  { title: "1. Önce → 2. Sonra", icon: "arrow", audio: cue("Önce birinci kapıya git. Sonra ikinci kapıya git.", "sira") }
];

const tourKey = (student, path) => `mahalle-postasi.tour.v1:${student}:${path}`;
export const readTour = (student, path) => ({ draft: null, attempts: [], ...readStored(tourKey(student, path)) });
export const saveTour = (student, path, record) => store(tourKey(student, path), record);

function shuffle(keys) {
  for (let i = keys.length - 1; i > 0; i--) {
    const index = Math.floor(Math.random() * (i + 1));
    [keys[index], keys[i]] = [keys[i], keys[index]];
  }
  return keys;
}

const modes = ["package", "address"];
export class NeighborhoodTour {
  constructor(path, record) {
    this.path = path;
    this.record = record;
    if (!record.draft) this.start(introduction, "intro", "vocab");
  }

  get draft() { return this.record.draft; }
  get attempt() { return this.record.attempts[this.draft.attempt]; }
  get stops() { return this.attempt.stops; }
  get current() { return this.stops[this.draft.stop]; }

  start(route, mode, phase) {
    const attempt = this.record.attempts.push({ route: route.id, stops: route.stops, mode, round: route.round,
      variant: route.variant, hinted: false, decisions: [], delivered: [] }) - 1;
    this.record.draft = {
      attempt, phase, stop: 0, word: 0, noteOpen: true,
      packages: shuffle(Object.keys(parcels)), addresses: shuffle(Object.keys(doors))
    };
  }

  next() {
    const d = this.draft;
    if (d.phase === "vocab") {
      if (d.word === tourVocabulary.length - 1) d.phase = "note";
      else d.word++;
    } else if (d.phase === "note") {
      d.phase = "package";
    } else if (d.phase === "delivery") {
      if (d.stop + 1 === this.stops.length) {
        d.phase = "result";
        this.attempt.result = this.attempt.mode !== "independent" || this.attempt.hinted
          || this.attempt.decisions.some(entry => !entry.correct) ? "assisted" : "independent";
      } else {
        d.stop++;
        d.phase = "package";
      }
    } else if (d.phase === "result") {
      this.continueFromResult();
    } else if (d.phase === "finished") {
      this.start(tourRoutes[this.path][0][0], "independent", "note");
    }
    this.draft.hint = false;
    this.draft.retry = false;
  }

  continueFromResult() {
    const attempt = this.attempt;
    const routes = tourRoutes[this.path];
    if (attempt.mode === "intro") {
      this.start(routes[0][0], "independent", "note");
    } else if (attempt.mode === "practice") {
      this.start(routes[attempt.round][1 - attempt.variant], "independent", "note");
    } else if (attempt.result === "assisted") {
      const focus = attempt.decisions.find(entry => !entry.correct) ?? attempt.help;
      const stops = focus.skill === "order" ? attempt.stops : [attempt.stops[focus.stop]];
      this.start({ id: `${attempt.route}-practice`, round: attempt.round, variant: attempt.variant, stops }, "practice", "note");
    } else if (attempt.round + 1 < routes.length) {
      this.start(routes[attempt.round + 1][0], "independent", "note");
    } else {
      this.draft.phase = "finished";
    }
  }

  choose(option) {
    const { phase, stop } = this.draft;
    if (!modes.includes(phase)) return false;
    const item = phase === "package";
    if (!Object.hasOwn(item ? parcels : doors, option)) return false;
    const events = this.attempt.decisions;
    if (this.draft.retry && events.at(-1)?.option === option) return false;
    const field = item ? "item" : "door";
    const correct = this.current[field] === option;
    const outOfOrder = !correct && this.stops.slice(stop + 1).some(other => other[field] === option);
    events.push({ stop, skill: outOfOrder ? "order" : phase, correct, option, assisted: this.attempt.hinted });
    if (item && correct && this.stops.length > 1) events.push({ stop, skill: "order", correct, assisted: this.attempt.hinted });
    this.draft.retry = !correct;
    if (!correct) {
      this.draft.noteOpen = true;
      return true;
    }
    if (!item) (this.attempt.delivered ??= []).push(stop);
    this.draft.hint = false;
    this.draft.phase = item ? "address" : "delivery";
    return true;
  }

  hint() {
    if (!modes.includes(this.draft.phase)) return;
    this.attempt.hinted = true;
    this.attempt.help ??= { stop: this.draft.stop, skill: this.draft.phase };
    this.draft.hint = true;
    this.draft.noteOpen = true;
    this.draft.retry = false;
  }

  note() {
    return this.stops.map((entry, index) => noteLine(entry, index, this.stops.length));
  }

  voice() {
    const { phase, retry } = this.draft;
    if (retry) return tourCues.retry;
    if (phase === "result") {
      if (this.attempt.mode === "intro") return tourCues.introDone;
      if (this.attempt.mode === "practice") return tourCues.again;
      if (this.attempt.mode === "independent" && this.attempt.result === "assisted") return tourCues.practice;
    }
    return tourCues[phase] ?? tourCues.result;
  }

  narration(example = false) {
    const { phase, word } = this.draft;
    const instruction = this.voice();
    if (!example) return [instruction];
    if (phase === "vocab") return [instruction, tourVocabulary[word].audio];
    if (phase === "note" && this.attempt.mode !== "independent") return [instruction, ...this.note()];
    return [instruction];
  }

  hintAudio() {
    return this.note()[this.draft.stop];
  }
}

export function tourSummary(record) {
  return Object.fromEntries(["package", "address", "order"].map(skill => {
    const totals = { correct: 0, errors: 0, assisted: 0 };
    for (const attempt of record.attempts) for (const decision of attempt.decisions) {
      if (decision.skill !== skill) continue;
      if (!decision.correct) totals.errors++;
      else if (attempt.mode !== "independent" || attempt.hinted || attempt.result === "assisted") totals.assisted++;
      else if (attempt.result === "independent") totals.correct++;
    }
    return [skill, totals];
  }));
}
