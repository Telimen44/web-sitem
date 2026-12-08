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
  reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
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
export class Session {
  report: Report = {};
  level: number;
  done = 0;
  wrong = 0;
  history: boolean[] = [];
  target!: Color;
  items: Item[] = [];
  sample!: Item;
  private bag: Color[] = [];
  retry = false;
  constructor(
    public mode: Mode,
    public config: Settings,
  ) {
    this.level = config.level;
    this.next();
  }
  next() {
    if (!this.retry) {
      if (!this.bag.length) this.bag = shuffle(this.config.colors);
      this.target = this.bag.pop()!;
    }
    this.retry = false;
    this.wrong = 0;
    const shape = shuffle(shapes)[0];
    const forms = shuffle(this.level === 5 ? shapes.slice(3) : shapes);
    const size = [2, 3, 4, 4, 6][this.level - 1];
    const candidates = shuffle([
      this.target,
      ...shuffle(this.config.colors.filter((c) => c !== this.target)).slice(
        0,
        size - 1,
      ),
    ]);
    this.items =
      this.mode === "learn"
        ? shuffle(shapes)
            .slice(0, 3)
            .map((s) => ({ color: this.target, shape: s, shade: 0 }))
        : candidates.map((color, i) => ({
            color,
            shape: this.level < 4 ? shape : forms[i % forms.length],
            shade: this.level === 5 ? Math.random() * 0.065 - 0.032 : 0,
          }));
    this.sample = {
      color: this.target,
      shape:
        this.level < 4
          ? shape
          : shuffle(
              shapes.filter(
                (s) =>
                  s !== this.items.find((i) => i.color === this.target)?.shape,
              ),
            )[0],
      shade: 0,
    };
  }
  miss() {
    const row = tally(this.report, this.target);
    if (!this.wrong) row.trials++;
    this.wrong++;
    row.wrong++;
  }
  finish() {
    const row = tally(this.report, this.target);
    this.done++;
    if (this.mode === "learn") {
      row.seen++;
      return;
    }
    const independent = this.wrong === 0;
    if (independent) row.trials++;
    row[independent ? "solo" : "help"]++;
    this.retry = !independent;
    if (!this.config.adaptive) return;
    this.history.push(independent);
    this.history = this.history.slice(-this.config.window);
    if (this.wrong >= this.config.errors) {
      this.level = Math.max(1, this.level - 1);
      this.history = [];
    } else if (
      this.history.length === this.config.window &&
      this.history.filter(Boolean).length >= this.config.criterion
    ) {
      this.level = Math.min(5, this.level + 1);
      this.history = [];
    }
  }
  get complete() {
    return (
      this.config.count > 0 && this.done >= this.config.count && !this.retry
    );
  }
}
