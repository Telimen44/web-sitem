import {
  goals,
  skillStatus,
  recommend,
  type Learner,
  type Settings,
} from "./learning.ts"
import { list, save, newProfile } from "./storage.ts"
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, txt = "") => {
  const e = document.createElement(tag)
  e.textContent = txt
  return e
}
export async function teacher(
  panel: HTMLElement,
  p: Learner,
  switchTo: (p: Learner) => void,
  changed: (key: keyof Settings) => void,
) {
  panel.replaceChildren(el("h2", "Öğretmen paneli"))
  const profiles = await list(),
    row = el("div")
  row.className = "profile-row"
  const select = el("select")
  select.ariaLabel = "Öğrenci"
  for (const item of profiles) {
    const o = new Option(item.alias, item.id)
    select.add(o)
  }
  select.value = p.id
  select.onchange = () => {
    const chosen = profiles.find((x) => x.id === select.value)
    if (chosen) switchTo(chosen)
  }
  const alias = el("input")
  alias.placeholder = "Takma ad"
  alias.maxLength = 28
  alias.ariaLabel = "Yeni öğrenci takma adı"
  const add = el("button", "Profil ekle")
  add.className = "secondary"
  add.onclick = async () => {
    const q = newProfile(
      alias.value.trim() || "Yardımcı " + (profiles.length + 1),
    )
    await save(q)
    switchTo(q)
  }
  row.append(select, alias, add)
  panel.append(row)
  const settings = el("div")
  settings.className = "settings"
  panel.append(settings)
  function option(
    key: keyof Settings,
    title: string,
    opts: [string, string][],
    numeric = false,
  ) {
    const label = el("label", title),
      s = el("select")
    for (const [v, n] of opts) s.add(new Option(n, v))
    s.value = String(p.settings[key])
    s.onchange = () => {
      Object.assign(p.settings, { [key]: numeric ? Number(s.value) : s.value })
      changed(key)
    }
    label.append(s)
    settings.append(label)
  }
  option("target", "Öğretim hedefi", [
    ["auto", "Otomatik seçim"],
    ...goals.map((g) => [g.id, g.name] as [string, string]),
  ])
  option("mode", "Çalışma biçimi", [
    ["auto", "Otomatik öğretim"],
    ["teach", "Rehberli öğretim"],
    ["review", "Pekiştirme"],
    ["assess", "Bağımsız değerlendirme"],
    ["free", "Serbest alıştırma"],
  ])
  option(
    "criterion",
    "10 bağımsız denemede gereken doğru",
    ["7", "8", "9", "10"].map((x) => [x, x]),
    true,
  )
  option(
    "choices",
    "Seçenek sayısı",
    ["2", "3", "4"].map((x) => [x, x]),
    true,
  )
  option(
    "hintLimit",
    "İpucu desteği",
    [
      ["2", "Sınırlı"],
      ["3", "Orta"],
      ["5", "Model dahil"],
    ],
    true,
  )
  option(
    "tolerance",
    "Yazım toleransı",
    [
      ["0.08", "Dar"],
      ["0.12", "Standart"],
      ["0.2", "Geniş"],
    ],
    true,
  )
  option("quality", "Grafik kalitesi", [
    ["auto", "Otomatik"],
    ["low", "Düşük"],
    ["medium", "Orta"],
    ["high", "Yüksek"],
  ])
  option(
    "speed",
    "Konuşma hızı",
    [
      ["0.8", "Yavaş"],
      ["1", "Doğal"],
      ["1.15", "Hızlı"],
    ],
    true,
  )
  for (const [key, title] of [
    ["writing", "Yazma hedefi"],
    ["reduced", "Sadeleştirilmiş öğretim"],
  ] as const) {
    const label = el("label", title),
      c = el("input")
    c.type = "checkbox"
    c.checked = p.settings[key]
    c.onchange = () => {
      p.settings[key] = c.checked
      changed(key)
    }
    label.append(c)
    settings.append(label)
  }
  panel.append(
    el("h3", "Ses kanalları"),
    el(
      "p",
      "Bu önizlemede müzik ve oyun efektleri etkin. Türkçe anlatıcı kayıtları hazırlanmayı bekliyor.",
    ),
  )
  const channels = el("div")
  channels.className = "settings"
  panel.append(channels)
  ;["Öğretici", "Karakter", "Müzik", "Çevre", "Etkileşim"].forEach(
    (name, i) => {
      const l = el("label", name),
        v = el("input")
      v.type = "range"
      v.min = "0"
      v.max = "1"
      v.step = ".05"
      v.value = String(p.settings.volume[i])
      v.onchange = () => {
        p.settings.volume[i] = Number(v.value)
        changed("volume")
      }
      l.append(v)
      channels.append(l)
    },
  )
  panel.append(
    el("h3", "Beceri gelişimi"),
    el(
      "p",
      "Sonraki hedef · " + recommend(p).goal.name + " · " + recommend(p).reason,
    ),
  )
  const table = el("table")
  table.className = "report"
  const head = table.insertRow()
  for (const t of ["Beceri", "Durum", "Bağımsız doğru", "Destekli doğru"])
    head.append(el("th", t))
  for (const g of goals) {
    const h = p.history.filter((t) => t.skill === g.id),
      r = table.insertRow()
    for (const val of [
      g.name,
      skillStatus(p, g.id),
      h.filter((t) => t.independent).length,
      h.filter((t) => t.phase !== "model" && !t.independent).length,
    ])
      r.insertCell().textContent = String(val)
  }
  panel.append(table)
  const details = el("details"),
    summary = el("summary", "Son denemeler ve hata örüntüleri")
  details.append(summary)
  for (const trial of p.history.slice(-16).reverse()) {
    details.append(
      el(
        "p",
        goals.find((g) => g.id === trial.skill)!.name +
          " · " +
          trial.phase +
          " · ilk yanıt " +
          (trial.first ? "doğru" : "hatalı") +
          " · ipucu " +
          trial.hint +
          (trial.errors.length ? " · " + trial.errors.join(", ") : ""),
      ),
    )
  }
  panel.append(details)
}
