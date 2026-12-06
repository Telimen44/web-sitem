export type Skill =
  | "same"
  | "single"
  | "match"
  | "count"
  | "make"
  | "symbol"
  | "read"
  | "label"
  | "transfer"
  | "write"
export type Phase = "model" | "guided" | "independent"
export interface Goal {
  id: Skill
  name: string
  requires: Skill[]
}
export const goals: Goal[] = [
  { id: "same", name: "Aynı nesneyi eşleme", requires: [] },
  { id: "single", name: "Bir tane ve birden fazla", requires: ["same"] },
  { id: "match", name: "Bire bir eşleme", requires: ["same"] },
  { id: "count", name: "Nesneyi bir kez sayma", requires: ["single", "match"] },
  { id: "make", name: "Bir tane oluşturma", requires: ["count"] },
  { id: "symbol", name: "1 işaretini tanıma", requires: ["count"] },
  { id: "read", name: "Rakamdan miktara", requires: ["make", "symbol"] },
  { id: "label", name: "Miktardan rakama", requires: ["symbol", "make"] },
  {
    id: "transfer",
    name: "Farklı nesnelerle genelleme",
    requires: ["read", "label"],
  },
  { id: "write", name: "1 yazımı", requires: ["symbol"] },
]
export type Item = "apple" | "pear" | "seedling"
export type Mode = "auto" | "teach" | "review" | "assess" | "free"
export interface Settings {
  criterion: number
  choices: number
  writing: boolean
  tolerance: number
  reduced: boolean
  quality: string
  speed: number
  volume: number[]
  mode: Mode
  target: Skill | "auto"
  hintLimit: number
}
export const defaults: Settings = {
  criterion: 9,
  choices: 2,
  writing: true,
  tolerance: 0.12,
  reduced: false,
  quality: "auto",
  speed: 1,
  volume: [1, 0.9, 0.28, 0.38, 0.65],
  mode: "auto",
  target: "auto",
  hintLimit: 5,
}
export interface Task {
  id: number
  skill: Skill
  phase: Phase
  item: Item
  options: number[]
  variant: number
  example: string
  selected: number[]
  paired: number[]
  held: number | null
  first: boolean | null
  hint: number
  misses: string[]
  strokes: number[][][]
  inkStage: number
  review: boolean
  welcome?: boolean
  preview?: boolean
}
export interface Trial {
  id: number
  skill: Skill
  first: boolean
  correct: boolean
  independent: boolean
  hint: number
  example: string
  block: number
  at: number
  review: boolean
  phase: Phase
  errors: string[]
}
export interface Learner {
  version: 1
  id: string
  alias: string
  seed: number
  seq: number
  history: Trial[]
  task: Task | null
  settings: Settings
  scene: "home" | "game"
  lastSkill: Skill | null
  welcomeStep?: number
}
export function createLearner(
  id: string,
  alias: string,
  seed: number,
): Learner {
  return {
    version: 1,
    id,
    alias,
    seed,
    seq: 0,
    history: [],
    task: null,
    settings: { ...defaults, volume: [...defaults.volume] },
    scene: "home",
    lastSkill: null,
  }
}
export function random(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
}
const day = 86400000
export function skillStatus(p: Learner, id: Skill, now = Date.now()) {
  const all = p.history.filter((t) => t.skill === id),
    assessed = all.filter((t) => t.phase === "independent"),
    recent = assessed.slice(-10)
  const passed = recent.filter((t) => t.independent),
    blocks = new Set(passed.map((t) => t.block))
  if (
    all.at(-1)?.phase === "independent" &&
    assessed.at(-1)?.review &&
    !assessed.at(-1)?.independent
  )
    return "Yeniden öğretim"
  if (
    all.at(-1)?.phase !== "independent" &&
    assessed.at(-1)?.review &&
    !assessed.at(-1)?.independent
  )
    return all.at(-1)?.phase === "model"
      ? "Rehberli uygulama"
      : "Bağımsız uygulama"
  if (
    recent.length === 10 &&
    passed.length >= p.settings.criterion &&
    blocks.size >= 2 &&
    new Set(passed.map((t) => t.example)).size >= 2
  )
    return now - recent.at(-1)!.at >= 2 * day
      ? "Kalıcılık kontrolü"
      : "Öğrenildi"
  if (!all.length) return "Başlanmadı"
  if (
    recent.slice(-2).length === 2 &&
    recent.slice(-2).every((t) => !t.first) &&
    all.at(-1)?.phase === "independent"
  )
    return "Yeniden öğretim"
  return all.at(-1)?.phase === "model"
    ? "Rehberli uygulama"
    : "Bağımsız uygulama"
}
export function recommend(p: Learner, now = Date.now()) {
  const available = goals.filter(
    (g) =>
      (p.settings.writing || g.id !== "write") &&
      g.requires.every((id) =>
        ["Öğrenildi", "Kalıcılık kontrolü"].includes(skillStatus(p, id, now)),
      ),
  )
  const requested = goals.find(
    (g) =>
      g.id === p.settings.target && (p.settings.writing || g.id !== "write"),
  )
  const target =
    p.settings.mode === "teach"
      ? requested
      : available.find((g) => g.id === p.settings.target)
  const learned = available
    .filter((g) => skillStatus(p, g.id, now) === "Öğrenildi")
    .sort(
      (a, b) =>
        (p.history.filter((t) => t.skill === a.id).at(-1)?.at ?? 0) -
        (p.history.filter((t) => t.skill === b.id).at(-1)?.at ?? 0),
    )
  const due = available.find(
    (g) => skillStatus(p, g.id, now) === "Kalıcılık kontrolü",
  )
  const open = available.filter(
    (g) => skillStatus(p, g.id, now) !== "Öğrenildi",
  )
  const active =
    open.find((g) => g.id !== p.lastSkill && g.id !== "write") ?? open[0]
  const goal =
    target ??
    due ??
    (p.settings.mode === "review" ? learned[0] : undefined) ??
    active ??
    available.find((g) => g.id === "transfer") ??
    available[0]
  return {
    goal,
    reason:
      due?.id === goal.id
        ? "Aralıklı kalıcılık kontrolü"
        : target
          ? "Öğretmen ataması"
          : open.length
            ? "Ön koşulları karşılanan beceri"
            : "Öğrenilenleri pekiştirme",
  }
}
export function nextTask(p: Learner, now = Date.now()): Task {
  if (p.task) return p.task
  const welcome =
    (p.welcomeStep ?? (p.history.length ? 2 : 0)) < 2 &&
    p.settings.target === "auto" &&
    p.settings.mode === "auto"
  const skill = welcome ? "make" : recommend(p, now).goal.id
  const status = skillStatus(p, skill, now),
    hist = p.history.filter((t) => t.skill === skill),
    last = hist.at(-1)
  let phase: Phase =
    !last || status === "Yeniden öğretim"
      ? "model"
      : last.phase === "model"
        ? "guided"
        : "independent"
  if (p.settings.mode === "teach" && phase === "independent") phase = "guided"
  if (p.settings.mode === "free" && last) phase = "guided"
  if (
    skill === "write" &&
    hist.filter((t) => t.phase === "guided").length < 3 &&
    last &&
    phase !== "model"
  )
    phase = "guided"
  if (welcome) phase = (p.welcomeStep ?? 0) === 0 ? "model" : "guided"
  if (p.settings.mode === "assess" && last) phase = "independent"
  const n = ++p.seq,
    rand = random((p.seed ^ Math.imul(n, 2654435761)) >>> 0)
  const item = welcome
    ? "apple"
    : (["apple", "pear", "seedling"] as Item[])[
        (hist.length + (p.seed % 3)) % 3
      ]
  const count = p.settings.choices,
    options = Array.from({ length: count }, (_, i) => i)
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[options[i], options[j]] = [options[j], options[i]]
  }
  const variant = skill === "write" ? hist.length % 4 : Math.floor(rand() * 4)
  p.task = {
    id: n,
    skill,
    phase,
    item,
    welcome,
    options,
    variant,
    example:
      skill === "write"
        ? "etiket-" + (variant % 2)
        : skill === "symbol"
          ? "işaret-" + variant
          : item + "-" + options.join(""),
    selected: [],
    paired: [],
    held: null,
    first: null,
    hint: 0,
    misses: [],
    strokes: [],
    inkStage:
      skill === "write"
        ? Math.min(3, hist.filter((t) => t.phase === "guided").length)
        : 0,
    review: status === "Kalıcılık kontrolü" || status === "Öğrenildi",
  }
  return p.task
}
export function help(t: Task, limit = 5) {
  t.hint = Math.min(limit, t.hint + 1)
}
export function pick(t: Task, index: number) {
  if (index >= 0 && index < 3 && !t.selected.includes(index))
    t.selected.push(index)
}
export function removeItem(t: Task, index: number) {
  t.selected = t.selected.filter((i) => i !== index)
}
export function respond(
  p: Learner,
  correct: boolean,
  error: string,
  now = Date.now(),
) {
  const t = p.task
  if (!t) return "closed"
  if (t.first === null) t.first = correct
  if (!correct) {
    if (t.misses.includes(error)) return "repeat"
    t.misses.push(error)
    help(t, p.settings.hintLimit)
    return "support"
  }
  if (t.welcome) {
    p.welcomeStep = t.phase === "model" ? 1 : 2
    p.task = null
    return "complete"
  }
  const block = Math.floor(
    p.history.filter((x) => x.skill === t.skill && x.phase === "independent")
      .length / 5,
  )
  p.history.push({
    id: t.id,
    skill: t.skill,
    first: t.first,
    correct,
    independent: t.phase === "independent" && t.first && t.hint === 0,
    hint: t.hint,
    example: t.example,
    block,
    at: now,
    review: t.review,
    phase: t.phase,
    errors: [...t.misses],
  })
  p.lastSkill = t.skill
  p.task = null
  return "complete"
}
export function writing(
  strokes: number[][][],
  tolerance: number,
  guide: boolean,
) {
  const lines = strokes.filter((s) => s.length >= 2),
    pts = lines.flat()
  if (!pts.length || lines.length > 3) return false
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]),
    top = Math.min(...ys),
    bottom = Math.max(...ys),
    h = bottom - top
  if (h < 0.32 || Math.max(...xs) - Math.min(...xs) > h * 0.66) return false
  const end = pts.at(-1)!,
    start = pts[0]
  if (end[1] < bottom - 0.12 * h || start[1] > top + 0.35 * h) return false
  const x = pts
    .filter((p) => p[1] > top + 0.42 * h)
    .map((p) => p[0])
    .sort((a, b) => a - b)
  const axis = x[Math.floor(x.length / 2)]
  if (
    guide &&
    (Math.abs(axis - 0.54) > 0.09 + tolerance ||
      Math.abs(top - 0.19) > 0.09 + tolerance ||
      Math.abs(bottom - 0.83) > 0.09 + tolerance)
  )
    return false
  let length = 0,
    back = 0,
    side = 0
  for (const line of lines)
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i]
      length += Math.hypot(b[0] - a[0], b[1] - a[1])
      if (a[1] > top + 0.36 * h) back += Math.max(0, a[1] - b[1])
      if (b[1] > top + 0.36 * h) side = Math.max(side, Math.abs(b[0] - axis))
    }
  const covered = Array.from(
    { length: 10 },
    (_, i) => top + (h * (i + 0.5)) / 10,
  ).filter((y) =>
    lines.some((line) =>
      line.some(
        (b, i) =>
          i > 0 &&
          Math.min(line[i - 1][1], b[1]) <= y &&
          Math.max(line[i - 1][1], b[1]) >= y,
      ),
    ),
  ).length
  return (
    covered >= 9 &&
    side <= h * tolerance &&
    back < h * (0.12 + tolerance) &&
    length < h * (1.85 + tolerance)
  )
}
