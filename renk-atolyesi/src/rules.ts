export const colors = {
  kirmizi: ["Kırmızı", "#e63c40"],
  mavi: ["Mavi", "#297bd1"],
  sari: ["Sarı", "#f7c932"],
  yesil: ["Yeşil", "#279858"],
  turuncu: ["Turuncu", "#f27e26"],
  mor: ["Mor", "#8a53bb"],
  pembe: ["Pembe", "#ee83ae"],
  siyah: ["Siyah", "#22272c"],
  beyaz: ["Beyaz", "#fbfaf5"],
  kahverengi: ["Kahverengi", "#805033"],
  gri: ["Gri", "#858a91"],
} as const;
export type Color = keyof typeof colors;
export const colorKeys = Object.keys(colors) as Color[];
export const modes = {
  learn: ["Renkleri Öğren", "Renkleri oyuncaklarla tanı.", "rings", "book"],
  find: ["Rengi Bul", "Dinle, doğru rengi bul.", "car", "search"],
  match: [
    "Renkleri Eşleştir",
    "Aynı renkleri bir araya getir.",
    "match",
    "layers",
  ],
  basket: [
    "Renk Sepetleri",
    "Oyuncakları sepetlere yerleştir.",
    "filled",
    "basket",
  ],
} as const;
export type Mode = keyof typeof modes;
export interface Settings {
  colors: Color[];
  mode: Mode;
  level: number;
  count: number;
  adaptive: boolean;
  window: number;
  criterion: number;
  errors: number;
  hint: "guided" | "light";
  volume: number;
  reduced: boolean;
  oralOnly: boolean;
}
export const defaults: Settings = {
  colors: colorKeys.slice(0, 7),
  mode: "learn",
  level: 1,
  count: 10,
  adaptive: true,
  window: 5,
  criterion: 4,
  errors: 2,
  hint: "guided",
  volume: 80,
  oralOnly: false,
  reduced:
    globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ??
    false,
};
export function read<T>(key: string, fallback: T): T {
  try {
    return (
      JSON.parse(localStorage.getItem("renk-atolyesi." + key) ?? "null") ??
      fallback
    );
  } catch {
    return fallback;
  }
}
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem("renk-atolyesi." + key, JSON.stringify(value));
  } catch {
    /* Classroom browsers can disable storage. */
  }
}
const limit = (x: unknown, min: number, max: number, base: number) =>
  typeof x === "number" && Number.isFinite(x)
    ? Math.min(max, Math.max(min, Math.round(x)))
    : base;
export function settings(): Settings {
  const raw = read<Partial<Settings>>("settings", {}),
    d = defaults;
  const chosen = colorKeys.filter((c) => raw.colors?.includes?.(c));
  const window = limit(raw.window, 2, 12, 5);
  return {
    colors: chosen.length ? chosen : [...d.colors],
    mode: raw.mode && Object.hasOwn(modes, raw.mode) ? raw.mode : d.mode,
    level: limit(raw.level, 1, 5, 1),
    count: limit(raw.count, 0, 100, 10),
    adaptive: raw.adaptive !== false,
    window,
    criterion: limit(raw.criterion, 1, window, Math.min(4, window)),
    errors: limit(raw.errors, 2, 5, 2),
    hint: raw.hint === "light" ? "light" : "guided",
    volume: limit(raw.volume, 0, 100, 80),
    oralOnly: raw.oralOnly === true,
    reduced: typeof raw.reduced === "boolean" ? raw.reduced : d.reduced,
  };
}
export function shuffle<T>(values: readonly T[]): T[] {
  const a = [...values];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const shapes = [
  "ball",
  "cube",
  "star",
  "car",
  "apple",
  "balloon",
  "gift",
  "train",
] as const;
export type Shape = (typeof shapes)[number];
export interface Item {
  color: Color;
  shape: Shape;
  shade: number;
}
export interface Tally {
  corrected?: number;
  solo: number;
  help: number;
  wrong: number;
  seen: number;
  trials: number;
}
export type Report = Partial<Record<Color, Tally>>;
export function tally(report: Report, c: Color): Tally {
  const row = (report[c] ??= {
    solo: 0,
    help: 0,
    wrong: 0,
    seen: 0,
    trials: 0,
  });
  row.trials ??= row.solo + row.help;
  return row;
}
export const stages = [
  "Rengi tanı",
  "Örnekleri keşfet",
  "Birlikte bul",
  "Kendin bul",
  "Farklı oyuncaklarda bul",
] as const;
export type Step = 0 | 1 | 2 | 3 | 4;
export interface Skill {
  step: Step;
  level: number;
  first: number;
  wrong: number;
  assisted: number;
  corrected: number;
  delayed: number;
  general: number;
  attempts: number;
  recent: boolean[];
  levelHistory: boolean[];
  lastTime: number;
  lastShape?: Shape;
  example?: Shape;
  intervening: boolean;
  needsReview: boolean;
  guideWins: number;
}
export type Learner = Partial<Record<Mode, Partial<Record<Color, Skill>>>>;
export function skillFor(
  learner: Learner,
  mode: Mode,
  color: Color,
  initial: number,
): Skill {
  const rows = (learner[mode] ??= {});
  return (rows[color] ??= {
    step: 0,
    level: initial,
    first: 0,
    wrong: 0,
    assisted: 0,
    corrected: 0,
    delayed: 0,
    general: 0,
    attempts: 0,
    recent: [],
    levelHistory: [],
    lastTime: 0,
    intervening: false,
    needsReview: false,
    guideWins: 0,
  });
}
export function standing(row: Skill | undefined, cfg: Settings) {
  if (!row?.lastTime) return "Henüz çalışılmadı";
  if (row.needsReview) return "Tekrar gerekli";
  const recent = row.recent.slice(-cfg.window);
  if (
    recent.length === cfg.window &&
    recent.filter(Boolean).length >= cfg.criterion &&
    row.delayed > 0 &&
    row.general > 0
  )
    return "Belirlenen öğrenme ölçütü karşılandı";
  return row.first ? "Bağımsız başarı gelişiyor" : "Öğretim aşamasında";
}
// Each variant stays in the same named colour category, including grey, white and black.
const variants: Record<Color, readonly [string, string]> = {
  kirmizi: ["#cd3539", "#e94e50"],
  mavi: ["#266cc0", "#3789da"],
  sari: ["#e8b91a", "#f8d54a"],
  yesil: ["#21814b", "#35a260"],
  turuncu: ["#e76f19", "#f58d37"],
  mor: ["#7745a9", "#9866c6"],
  pembe: ["#df75a2", "#f399b9"],
  siyah: ["#191b20", "#2a2c32"],
  beyaz: ["#f1f1ec", "#ffffff"],
  kahverengi: ["#70452e", "#915e40"],
  gri: ["#747b82", "#989ba0"],
};
export const pigment = (i: Item) =>
  i.shade < 0
    ? variants[i.color][0]
    : i.shade > 0
      ? variants[i.color][1]
      : colors[i.color][1];
const contrast: Record<Color, Color[]> = {
  kirmizi: ["mavi", "yesil", "beyaz"],
  mavi: ["sari", "turuncu", "beyaz"],
  sari: ["mavi", "mor", "siyah"],
  yesil: ["pembe", "mor", "sari"],
  turuncu: ["mavi", "mor", "siyah"],
  mor: ["sari", "yesil", "beyaz"],
  pembe: ["yesil", "mavi", "siyah"],
  siyah: ["beyaz", "sari", "pembe"],
  beyaz: ["siyah", "kahverengi", "mavi"],
  kahverengi: ["beyaz", "sari", "mavi"],
  gri: ["sari", "mavi", "kirmizi"],
};
export class Session {
  report: Report = {};
  done = 0;
  wrong = 0;
  target!: Color;
  items: Item[] = [];
  sample!: Item;
  correction = false;
  delayed = false;
  firstTaken = false;
  forcedHelp = false;
  private immediate = false;
  private hold = false;
  private bag: Color[] = [];
  private previousIndex = -1;
  private guideReturn = false;
  private owedGeneral = false;
  remediations = 0;
  basketContents: { color: Color; shape: Shape; paint: string }[] = [];
  private basketColors: Color[] = [];
  readonly mode: Mode;
  readonly config: Settings;
  readonly learner: Learner;
  constructor(mode: Mode, config: Settings, learner: Learner = {}) {
    this.mode = mode;
    this.config = config;
    this.learner = learner;
    this.next();
  }
  get skill() {
    return skillFor(this.learner, this.mode, this.target, this.config.level);
  }
  get step() {
    return this.skill.step;
  }
  get availableLevels() {
    return [
      1,
      ...(this.config.colors.length >= 3 ? [2] : []),
      ...(this.config.colors.length >= 4 ? [3] : []),
      4,
      5,
    ];
  }
  get level() {
    const requested = this.config.adaptive
      ? this.skill.level
      : this.config.level;
    return this.availableLevels.filter((n) => n <= requested).at(-1)!;
  }
  get teaching() {
    return this.mode === "learn" && this.step < 2;
  }
  get guided() {
    return this.mode === "learn" && this.step === 2;
  }
  get generalizing() {
    return this.mode === "learn" ? this.step === 4 : this.level === 5;
  }
  get complete() {
    return (
      this.config.count > 0 &&
      this.done >= this.config.count &&
      !this.immediate &&
      !this.guideReturn &&
      !this.owedGeneral
    );
  }
  setStep(step: Step) {
    this.owedGeneral = false;
    this.skill.step = step;
    this.skill.guideWins = 0;
    this.guideReturn = false;
    this.correction = false;
    this.immediate = false;
    this.makeRound();
  }
  next() {
    const previous = this.target;
    this.correction = this.immediate;
    this.immediate = false;
    if (!this.correction && !this.hold) {
      if (!this.bag.length) {
        this.bag = shuffle(this.config.colors);
        if (this.bag.length > 1 && this.bag.at(-1) === previous)
          this.bag.unshift(this.bag.pop()!);
      }
      const batch =
        this.mode === "basket" &&
        this.basketContents.length > 0 &&
        this.basketContents.length < 3;
      const nextInBatch = batch
        ? this.bag.findIndex(
            (c) =>
              this.basketColors.includes(c) &&
              c !== previous &&
              (this.config.adaptive
                ? (this.learner.basket?.[c]?.level ?? this.config.level)
                : this.config.level) >= 4,
          )
        : -1;
      this.target =
        nextInBatch < 0 ? this.bag.pop()! : this.bag.splice(nextInBatch, 1)[0];
    }
    if (previous !== this.target) this.remediations = 0;
    this.hold = false;
    this.makeRound();
  }
  private makeRound() {
    const row = this.skill,
      prior = row.lastTime;
    this.delayed =
      row.attempts > 0 &&
      !this.correction &&
      (row.intervening || (prior > 0 && Date.now() - prior >= 86400000));
    this.wrong = 0;
    this.firstTaken = false;
    this.forcedHelp = false;
    const shape = shuffle(
      shapes.filter((s) => s !== row.lastShape && s !== row.example),
    )[0];
    const level = this.level,
      isLesson = this.mode === "learn";
    const varied = isLesson
      ? this.step === 4 || (this.step === 3 && level >= 4)
      : level >= 4;
    const forms = shuffle(
      this.generalizing || (this.mode === "match" && level >= 4)
        ? shapes.slice(3)
        : shapes,
    );
    const count = this.guided ? 2 : [2, 3, 4, 4, 6][level - 1];
    let others = shuffle(this.config.colors.filter((c) => c !== this.target));
    if (isLesson) {
      const contrastColor =
        contrast[this.target].find((c) => others.includes(c)) ??
        others[0] ??
        contrast[this.target][0];
      others = [contrastColor, ...others.filter((c) => c !== contrastColor)];
    }
    let choices = shuffle([this.target, ...others.slice(0, count - 1)]);
    if (this.mode === "basket" && level >= 4) {
      if (
        !this.basketColors.includes(this.target) ||
        this.basketContents.length >= 3 ||
        this.basketColors.length !== choices.length
      ) {
        this.basketContents = [];
        this.basketColors = choices;
      } else choices = this.basketColors;
    } else {
      this.basketContents = [];
      this.basketColors = [];
    }
    if (
      isLesson &&
      this.step === 3 &&
      this.previousIndex >= 0 &&
      choices.indexOf(this.target) === this.previousIndex
    )
      choices.unshift(choices.pop()!);
    this.previousIndex = choices.indexOf(this.target);
    this.items = this.teaching
      ? this.step === 0
        ? []
        : shuffle(shapes)
            .slice(0, 3)
            .map((s) => ({ color: this.target, shape: s, shade: 0 }))
      : choices.map((color, i) => ({
          color,
          shape: varied ? forms[i % forms.length] : shape,
          shade:
            this.generalizing || (isLesson && this.step === 3 && level === 5)
              ? Math.random() < 0.5
                ? -1
                : 1
              : 0,
        }));
    const correct = this.items.find((i) => i.color === this.target);
    if (
      correct &&
      varied &&
      (correct.shape === row.lastShape || correct.shape === row.example)
    ) {
      correct.shape = forms.find(
        (x) => x !== row.lastShape && x !== row.example,
      )!;
    }
    if (correct) row.example = correct.shape;
    this.sample = {
      color: this.target,
      shape:
        this.mode === "match" && level >= 3
          ? shuffle(
              (level >= 4 ? shapes.slice(3) : shapes).filter(
                (s) => s !== correct?.shape,
              ),
            )[0]
          : shape,
      shade: 0,
    };
    row.lastTime = Date.now();
  }
  explore() {
    if (!this.teaching) return;
    if (this.step === 1) tally(this.report, this.target).seen++;
    this.setStep((this.step + 1) as Step);
  }
  private firstResponse(ok: boolean) {
    if (this.firstTaken) return;
    this.firstTaken = true;
    const row = this.skill;
    row.lastTime = Date.now();
    if (this.guided || this.forcedHelp || this.correction) return;
    row.attempts++;
    tally(this.report, this.target).trials++;
    for (const [color, other] of Object.entries(this.learner[this.mode] ?? {}))
      if (color !== this.target) other.intervening = true;
    row.intervening = false;
    row.lastShape = this.items.find((i) => i.color === this.target)?.shape;
    row.recent = [...row.recent, ok].slice(-12);
    row.levelHistory = [...row.levelHistory, ok].slice(-this.config.window);
    if (ok) {
      row.first++;
      if (this.delayed) row.delayed++;
      if (this.generalizing) row.general++;
    }
    row.needsReview = !ok;
  }
  miss() {
    if (this.guided) this.guideReturn = true;
    this.firstResponse(false);
    this.wrong++;
    this.skill.wrong++;
    this.skill.needsReview = true;
    tally(this.report, this.target).wrong++;
    if (this.config.adaptive && this.wrong === this.config.errors) {
      const levels = this.availableLevels;
      this.skill.level = levels[Math.max(0, levels.indexOf(this.level) - 1)];
      this.skill.levelHistory = [];
    }
  }
  returnToGuide() {
    this.remediations++;
    this.done++;
    this.owedGeneral = false;
    this.guideReturn = true;
    this.skill.step = 2;
    this.skill.guideWins = 0;
    this.skill.needsReview = true;
    this.correction = false;
    this.makeRound();
  }
  skip() {
    this.done++;
    this.owedGeneral = false;
    this.guideReturn = false;
    this.immediate = false;
    this.hold = false;
    if (this.mode === "learn") this.skill.step = 2;
    if (!this.complete) this.next();
  }
  finish() {
    const row = this.skill,
      t = tally(this.report, this.target),
      assisted = this.guided || this.wrong > 0 || this.forcedHelp;
    this.firstResponse(!assisted);
    if (!this.guided) this.done++;
    if (assisted) {
      row.assisted++;
      t.help++;
    } else if (this.correction) {
      row.corrected++;
      t.corrected = (t.corrected ?? 0) + 1;
    } else t.solo++;
    if (this.mode === "basket" && this.level >= 4)
      this.basketContents.push({
        color: this.target,
        shape: this.sample.shape,
        paint: pigment(this.sample),
      });
    if (
      this.config.adaptive &&
      !assisted &&
      !this.correction &&
      row.levelHistory.length === this.config.window &&
      row.levelHistory.filter(Boolean).length >= this.config.criterion
    ) {
      const levels = this.availableLevels;
      row.level =
        levels[Math.min(levels.length - 1, levels.indexOf(this.level) + 1)];
      row.levelHistory = [];
    }
    if (this.mode === "learn") {
      if (this.guided) {
        row.guideWins = this.wrong ? 0 : row.guideWins + 1;
        if (row.guideWins >= 2) {
          row.step = 3;
          this.immediate = this.guideReturn;
          this.guideReturn = false;
        }
        this.hold = true;
      } else if (this.wrong) {
        row.step = 2;
        this.guideReturn = true;
        this.hold = true;
      } else if (this.step === 3) {
        this.owedGeneral = true;
        row.step = 4;
        this.hold = true;
      } else {
        this.owedGeneral = false;
        row.step = 3;
        this.hold = false;
      }
    } else if (assisted && !this.correction) this.immediate = true;
  }
}
