import {
  createLearner,
  nextTask,
  respond,
  help,
  pick,
  removeItem,
  writing,
  type Task,
  type Learner,
  type Item,
} from "./learning.ts"
import { initialize, save, list, newProfile, StaleProfile } from "./storage.ts"
import { fixed, cue, names } from "./cues.ts"
import { Sound } from "./audio.ts"
import { icon } from "./icons.ts"
import { motion, water, fly } from "./world.ts"
import { mountPaper } from "./writing.ts"
import { teacher } from "./teacher.ts"
const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T
const button = (id: string, ico: string, text = "", label = text) => {
  const b = $(id)
  b.innerHTML = icon(ico) + (text ? "<span>" + text + "</span>" : "")
  b.setAttribute("aria-label", label)
}
button("volume", "speaker", "", "Sesi kapat")
button("full", "full", "", "Tam ekran")
button("teacher", "teacher", "Öğretmen paneli")
button("close", "close", "", "Kapat")
button("pause", "pause", "", "Mola ver")
button("listen", "speaker", "", "Yönergeyi tekrar dinle")
button("help", "help", "Yardım")
$("pondIcon").innerHTML = icon("duck")
$("workshopIcon").innerHTML = icon("pencil")
document.querySelectorAll(".lock").forEach((e) => {
  e.innerHTML = icon("lock")
  e.setAttribute("aria-label", "Geliştirme aşamasında")
})
const dialog = $<HTMLDialogElement>("dialog"),
  snd = new Sound()
let p: Learner,
  local = true,
  inGame = false,
  busy = false,
  epoch = 0,
  modelDone = false,
  noticeTimer = 0,
  modal = "",
  dragId: number | null = null
let modelTimer = 0,
  autosave = 0,
  blinkTimer = 0,
  eyesTimer = 0
const ada = document.querySelector<HTMLImageElement>(".ada")!
function pose(name = "ada") {
  ada.src = "./assets/" + name + ".webp"
}
function stopBlink() {
  clearInterval(blinkTimer)
  clearTimeout(eyesTimer)
  pose()
}
function blink() {
  stopBlink()
  if (
    p.settings.reduced ||
    matchMedia("(prefers-reduced-motion:reduce)").matches
  )
    return
  blinkTimer = window.setInterval(() => {
    if (busy || dialog.open || document.hidden) return
    pose("ada-blink")
    eyesTimer = window.setTimeout(() => pose(), 135)
  }, 4100)
}
const activity = $("activity"),
  feedback = $("feedback")
const image = (name: string, alt = "") =>
  '<img draggable="false" src="./assets/' + name + '.webp" alt="' + alt + '">'
const showNotice = (s: string) => {
  $("notice").textContent = s
  clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => {
    $("notice").textContent = ""
  }, 4200)
}
function persist() {
  if (local)
    void save(p).catch((error) => {
      local = false
      showNotice(
        error instanceof StaleProfile
          ? "Profil başka bir sekmede güncellendi. Kayda devam etmek için bu sayfayı yenile."
          : "Bu cihaz ilerlemeyi kaydedemedi. Oyun bu oturumda açık.",
      )
    })
}
function settings() {
  document.body.classList.toggle("simple", p.settings.reduced)
  const low =
    p.settings.quality === "low" ||
    (p.settings.quality === "auto" && navigator.hardwareConcurrency <= 4)
  document.body.classList.toggle("quality-low", low)
  snd.levels = p.settings.volume
  snd.speed = p.settings.speed
  motion(!inGame && !dialog.open, p.settings.reduced || low)
  snd.scene(inGame && !dialog.open, p.settings.reduced)
}
function stopModel() {
  epoch++
  clearTimeout(modelTimer)
  snd.stop()
  busy = false
  modelDone = false
  dragId = null
}
function home() {
  stopModel()
  stopBlink()
  inGame = false
  p.scene = "home"
  $("main").hidden = false
  $("game").hidden = true
  button("play", "play", p.task ? "Oyuna devam et" : "Maceraya başla")
  settings()
  persist()
}
function begin() {
  if (!p) return
  snd.unlock()
  blink()
  stopModel()
  inGame = true
  p.scene = "game"
  $("main").hidden = true
  $("game").hidden = false
  settings()
  turn()
}
function read(id: string) {
  snd.speak(id)
}
function turn() {
  stopModel()
  const t = nextTask(p)
  persist()
  feedback.textContent = ""
  render(t)
  const id =
    t.phase === "model" && ["make", "transfer", "read"].includes(t.skill)
      ? "model-" + t.item
      : cue(t)
  $("prompt").textContent = fixed[id]
  read(id)
  if (t.phase === "model") demonstrate(t)
  else pose()
}
function emptyButton(
  c: string,
  act: string,
  i: number,
  inside: string,
  alt: string,
  extra = "",
) {
  return (
    '<button class="' +
    c +
    '" data-do="' +
    act +
    '" data-id="' +
    i +
    '" aria-label="' +
    alt +
    '" ' +
    extra +
    ">" +
    inside +
    "</button>"
  )
}
const kinds: Item[] = ["apple", "pear", "seedling"]
function specimen(t: Task) {
  return kinds.indexOf(t.item)
}
function chooses(t: Task) {
  const choices = t.options
    .map((n) => {
      if (t.skill === "single")
        return emptyButton(
          "bundle",
          "answer",
          n,
          image(t.item).repeat(n === 0 ? 1 : n + 1),
          n === 0 ? "Tek nesneli grup" : "Nesne grubu",
        )
      if (t.skill === "same") {
        const item = kinds[(specimen(t) + n) % 3]
        return emptyButton(
          "bundle",
          "answer",
          n,
          n === 3 ? icon("water") : image(item),
          n === 3 ? "Su" : names[item],
        )
      }
      return emptyButton(
        "sign",
        "answer",
        n,
        n === 0
          ? "1"
          : icon(["leaf", "duck", "water"][(n - 1 + t.variant) % 3]),
        n === 0 ? "Bir rakamı" : "Bahçe resmi",
      )
    })
    .join("")
  const example =
    t.skill === "same" || t.skill === "label"
      ? '<span class="example token">' + image(t.item) + "</span>"
      : ""
  return example + '<div class="choices">' + choices + "</div>"
}
function shelf(t: Task) {
  const count = t.skill === "count" ? 1 : 3
  const items = Array.from({ length: count }, (_, i) =>
    emptyButton(
      "token" + (t.selected.includes(i) ? " taken" : ""),
      "pick",
      i,
      image(t.item),
      names[t.item],
      'data-held="' + (t.held === i) + '"',
    ),
  ).join("")
  return (
    (t.skill === "read" ? '<span class="goal-mark">1</span>' : "") +
    '<div class="shelf ' +
    (t.item === "seedling" ? "nursery" : "harvest") +
    '">' +
    items +
    "</div>" +
    emptyButton(
      "basket",
      "place",
      0,
      image("basket") +
        '<span class="contents">' +
        t.selected.map(() => image(t.item)).join("") +
        "</span>",
      "Sepete yerleştir",
    ) +
    (t.selected.length && t.skill !== "count"
      ? emptyButton("tool", "undo", 0, icon("undo"), "Son nesneyi geri al")
      : "")
  )
}
function render(t: Task) {
  if (t.skill === "write")
    activity.innerHTML =
      '<canvas class="writing" aria-label="Bir rakamını yazma alanı"></canvas><div class="pen-tools">' +
      emptyButton("tool", "erase", 0, icon("undo"), "Çizimi temizle") +
      "</div>"
  else if (t.skill === "match") {
    const num = 2 + (t.variant % 2)
    activity.innerHTML =
      emptyButton(
        "drop",
        "water",
        0,
        icon("water"),
        "Suyu seç",
        'data-held="' + (t.held === 0) + '"',
      ) +
      '<div class="pot-row">' +
      Array.from({ length: num }, (_, i) =>
        emptyButton(
          "token" + (t.paired.includes(i) ? " watered" : ""),
          "plant",
          i,
          image("seedling"),
          "Fidan " + (i + 1),
        ),
      ).join("") +
      "</div>"
  } else if (["same", "single", "symbol", "label"].includes(t.skill))
    activity.innerHTML = chooses(t)
  else activity.innerHTML = shelf(t)
  if (t.skill === "write")
    mountPaper(
      activity.querySelector("canvas")!,
      t,
      () => {
        clearTimeout(autosave)
        autosave = window.setTimeout(persist, 100)
      },
      t.phase === "model",
    )
  const making = [
    "make",
    "transfer",
    "read",
    "count",
    "write",
    "match",
  ].includes(t.skill)
  $("action").hidden = t.phase !== "model" && !making
  activity.dataset.variant = String(t.variant)
  button(
    "action",
    t.phase === "model" ? "play" : "check",
    t.phase === "model" ? "Sıra bende" : "Hazır",
  )
  $<HTMLButtonElement>("action").disabled = t.phase === "model" && !modelDone
  $("help").hidden = t.phase === "model"
  activity.style.pointerEvents = t.phase === "model" ? "none" : ""
  if (t.phase === "guided" || t.hint >= 2) mark(t)
  activity.dataset.skill = t.skill
  activity.dataset.phase = t.phase
  const earned = new Set(
    p.history.filter((row) => row.independent).map((row) => row.skill),
  ).size
  $("growth").replaceChildren(
    ...Array.from({ length: Math.min(5, earned) }, () => {
      const plant = new Image()
      plant.src = "./assets/seedling.webp"
      plant.alt = ""
      return plant
    }),
  )
}
function mark(t: Task) {
  activity
    .querySelectorAll(".pointing")
    .forEach((e) => e.classList.remove("pointing"))
  const sel =
    t.skill === "write"
      ? "canvas"
      : t.skill === "match"
        ? t.held === 0
          ? ".pot-row button:not(.watered)"
          : ".drop"
        : ["same", "single", "symbol", "label"].includes(t.skill)
          ? '[data-do=answer][data-id="0"]'
          : t.held !== null
            ? ".basket"
            : ".token:not(.taken)"
  activity.querySelector(sel)?.classList.add("pointing")
}
function later(fn: () => void, ms: number) {
  const version = epoch
  modelTimer = window.setTimeout(() => {
    if (version === epoch && !dialog.open) fn()
  }, ms)
}
function demonstrate(t: Task, assisted = false) {
  const version = epoch
  busy = true
  modelDone = false
  clearTimeout(eyesTimer)
  pose("ada-reach")
  if (!assisted) {
    feedback.textContent = ""
    $<HTMLButtonElement>("action").disabled = true
  }
  later(async () => {
    if (t.skill === "write") {
      const c = activity.querySelector("canvas")!,
        ctx = c.getContext("2d")!,
        start = performance.now()
      const trace = (now: number) => {
        if (epoch !== version || dialog.open) return
        const f = Math.min(1, (now - start) / 780)
        ctx.beginPath()
        ctx.strokeStyle = "#417258"
        ctx.lineWidth = 0.028
        ctx.moveTo(0.39, 0.34)
        if (f < 0.25) ctx.lineTo(0.39 + 0.15 * f * 4, 0.34 - 0.15 * f * 4)
        else {
          ctx.lineTo(0.54, 0.19)
          ctx.lineTo(0.54, 0.19 + (0.64 * (f - 0.25)) / 0.75)
        }
        ctx.stroke()
        if (f < 1) requestAnimationFrame(trace)
      }
      requestAnimationFrame(trace)
    } else if (["make", "transfer", "count", "read"].includes(t.skill)) {
      const a = activity.querySelector<HTMLElement>(".token:not(.taken)"),
        b = activity.querySelector<HTMLElement>(".basket")
      if (a && b) {
        await fly(a, b, p.settings.reduced)
        if (epoch !== version) return
        snd.effect("drop")
        b.querySelector(".contents")!.innerHTML = image(t.item)
        a.classList.add("taken")
        b.insertAdjacentHTML("beforeend", '<span class="total-tag">1</span>')
        read("one")
      }
    } else if (t.skill === "match") {
      const b = activity.querySelectorAll<HTMLElement>(".pot-row button")
      for (const pot of b) {
        if (epoch !== version) return
        await fly(activity.querySelector(".drop")!, pot, p.settings.reduced)
        if (epoch !== version) return
        pot.classList.add("watered")
        snd.effect("water")
      }
    } else {
      activity.querySelector('[data-id="0"]')?.classList.add("pointing")
    }
    if (epoch !== version) return
    later(
      () => {
        busy = false
        modelDone = true
        pose()
        if (assisted) {
          t.held = null
          t.selected = []
          t.paired = []
          render(t)
          feedback.textContent = fixed.next
        } else {
          $<HTMLButtonElement>("action").disabled = false
          feedback.textContent = fixed.next
        }
      },
      t.skill === "write" ? 900 : 450,
    )
  }, 350)
}
function finish(t: Task) {
  if (!p.task) return
  respond(p, true, "")
  snd.effect("finish")
  read(t.skill === "match" ? "paired" : "correct")
  persist()
  busy = true
  feedback.textContent = t.skill === "match" ? fixed.paired : fixed.correct
  activity.style.pointerEvents = "none"
  $<HTMLButtonElement>("action").disabled = true
  later(turn, 850)
}
function wrong(t: Task, kind: string) {
  const result = respond(p, false, kind)
  if (result === "repeat") {
    if (t.hint < 2) help(t, p.settings.hintLimit)
    mark(t)
    persist()
    return
  }
  const key =
    kind === "fazla nesne"
      ? "over"
      : kind === "boş sepet"
        ? "empty"
        : t.skill === "write"
          ? "writingHint"
          : t.skill === "same"
            ? "sameHint"
            : t.skill === "single"
              ? "singleHint"
              : t.skill === "match"
                ? "matchHint"
                : "symbolHint"
  feedback.textContent = fixed[key]
  read(key)
  if (t.hint >= 2) mark(t)
  persist()
  if (t.hint >= 4) demonstrate(t, true)
}
function hint(t: Task) {
  help(t, p.settings.hintLimit)
  persist()
  if (t.hint === 1) {
    read(cue(t))
    feedback.textContent = fixed[cue(t)]
  } else if (t.hint < 4) {
    mark(t)
    const key =
      t.skill === "write"
        ? "writingHint"
        : t.skill === "match"
          ? "matchHint"
          : t.skill === "same"
            ? "sameHint"
            : t.skill === "single"
              ? "singleHint"
              : t.skill === "symbol" || t.skill === "label"
                ? "symbolHint"
                : "take"
    feedback.textContent = fixed[key]
    read(key)
  } else {
    feedback.textContent = fixed.helpModel
    read("helpModel")
    demonstrate(t, true)
  }
}
async function interact(act: string, i: number) {
  const t = p.task
  if (!t || busy || t.phase === "model" || dialog.open) return
  if (act === "answer") {
    if (i === 0) finish(t)
    else wrong(t, "seçim " + i)
    return
  }
  if (act === "erase") {
    t.strokes = []
    render(t)
    persist()
    return
  }
  if (act === "undo") {
    removeItem(t, t.selected.at(-1) ?? -1)
    render(t)
    persist()
    return
  }
  if (act === "water") {
    t.held = 0
    snd.effect("step")
  }
  if (act === "plant") {
    if (t.held !== 0) {
      feedback.textContent = "Önce suyu seç."
      return
    }
    if (t.paired.includes(i)) return
    const v = epoch
    busy = true
    await fly(
      activity.querySelector(".drop")!,
      activity.querySelector('[data-do=plant][data-id="' + i + '"]')!,
      p.settings.reduced,
    )
    if (v !== epoch) return
    busy = false
    t.paired.push(i)
    t.held = null
    snd.effect("water")
  }
  if (act === "pick") {
    if (t.selected.includes(i)) return
    t.held = i
    snd.effect("pluck")
    if (t.skill === "count") {
      pick(t, i)
      t.held = null
      read("one")
      feedback.textContent = "Bir. Burada bir tane var."
    }
  }
  if (act === "place") {
    if (t.held === null) {
      feedback.textContent = fixed.take
      return
    }
    const v = epoch,
      id = t.held
    busy = true
    await fly(
      activity.querySelector('[data-do=pick][data-id="' + id + '"]')!,
      activity.querySelector(".basket")!,
      p.settings.reduced,
    )
    if (v !== epoch) return
    busy = false
    pick(t, id)
    t.held = null
    snd.effect("drop")
    if (t.selected.length === 1) read("one")
  }
  render(t)
  persist()
}
const secondaryPointers = new Set<number>()
activity.onclick = (e) => {
  if (e instanceof PointerEvent && secondaryPointers.delete(e.pointerId)) return
  const b = (e.target as Element).closest<HTMLButtonElement>("[data-do]")
  if (b) void interact(b.dataset.do!, Number(b.dataset.id))
}
activity.onpointerdown = (e) => {
  if (!e.isPrimary) {
    secondaryPointers.add(e.pointerId)
    e.preventDefault()
    return
  }
  secondaryPointers.delete(e.pointerId)
  if (e.button !== 0 || busy) return
  const b = (e.target as Element).closest<HTMLElement>(
    "[data-do=pick],[data-do=water]",
  )
  if (!b) return
  dragId = e.pointerId
  b.setPointerCapture(e.pointerId)
}
activity.onpointerup = async (e) => {
  if (dragId !== e.pointerId) return
  dragId = null
  const src = (e.target as Element).closest<HTMLElement>("[data-do]"),
    dst = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-do]")
  if (!src || !dst) return
  if (
    (src.dataset.do === "pick" && dst.dataset.do === "place") ||
    (src.dataset.do === "water" && dst.dataset.do === "plant")
  ) {
    await interact(src.dataset.do, Number(src.dataset.id))
    await interact(dst.dataset.do!, Number(dst.dataset.id))
  }
}
activity.onpointercancel = () => {
  dragId = null
}
$("action").onclick = () => {
  const t = p.task
  if (!t || busy) return
  if (t.phase === "model") {
    if (modelDone) {
      respond(p, true, "")
      turn()
    }
    return
  }
  const good =
    t.skill === "write"
      ? writing(t.strokes, p.settings.tolerance, t.phase === "guided")
      : t.skill === "match"
        ? t.paired.length === 2 + (t.variant % 2)
        : t.selected.length === 1
  if (good) finish(t)
  else
    wrong(
      t,
      t.skill === "write"
        ? "eksik veya farklı çizgi"
        : t.skill === "match"
          ? "sulanmamış fidan"
          : t.selected.length
            ? "fazla nesne"
            : "boş sepet",
    )
}
$("help").onclick = () => {
  const t = p.task
  if (t && !busy) hint(t)
}
$("listen").onclick = () => {
  if (p.task) {
    snd.unlock()
    const id = cue(p.task)
    read(id)
    if (!snd.available.has(id)) {
      feedback.textContent = fixed[id]
      if (p.task.phase === "model" && !busy) demonstrate(p.task)
    }
  }
}
function openPanel(which: string) {
  if (!p) return
  stopModel()
  motion(false, true)
  snd.scene(false, true)
  modal = which
  dialog.showModal()
  if (which === "pause") {
    $("panel").innerHTML =
      '<h2>Bahçede mola</h2><p>Kaldığın yer kaydedildi.</p><div class="profile-row"><button id="resume" class="primary">' +
      icon("play") +
      'Devam et</button><button id="tohome" class="secondary">' +
      icon("home") +
      "Kasabaya dön</button></div>"
    if (!local)
      $("panel").querySelector("p")!.textContent =
        "Bu oturumda kaldığın yer korunuyor."
    $("resume").onclick = () => dialog.close()
    $("tohome").onclick = () => {
      home()
      dialog.close()
    }
  } else void paintTeacher()
}
async function paintTeacher() {
  if (!local) {
    $("panel").textContent =
      "Öğrenci profilleri için tarayıcının yerel depolamasını etkinleştirin."
    return
  }
  await teacher(
    $("panel"),
    p,
    (profile) => {
      p = profile
      localStorage.setItem("sayi-kasabasi.active", p.id)
      home()
      void paintTeacher()
    },
    (key) => {
      if (
        p.task &&
        (key === "mode" ||
          key === "target" ||
          (p.task.skill === "write" && !p.settings.writing))
      )
        p.task = null
      settings()
      persist()
    },
  )
}
$("teacher").onclick = () => openPanel("teacher")
$("pause").onclick = () => {
  persist()
  openPanel("pause")
}
dialog.onclose = () => {
  modal = ""
  settings()
  if (inGame) turn()
}
$("close").onclick = () => dialog.close()
$("volume").onclick = () => {
  snd.unlock()
  snd.enabled = !snd.enabled
  snd.stop()
  settings()
  button(
    "volume",
    snd.enabled ? "speaker" : "mute",
    "",
    snd.enabled ? "Sesi kapat" : "Sesi aç",
  )
}
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    showNotice("Tam ekran bu tarayıcıda kullanılamıyor.")
  }
}
$("play").onclick = $("garden").onclick = begin
document.addEventListener("visibilitychange", () => {
  if (!p) return
  if (document.hidden) {
    snd.stop()
    if (inGame && !dialog.open) openPanel("pause")
  }
  settings()
})
window.addEventListener("pagehide", () => {
  if (p) persist()
})
async function start() {
  await snd.init()
  try {
    await initialize()
    const profiles = await list()
    p =
      profiles.find(
        (q) => q.id === localStorage.getItem("sayi-kasabasi.active"),
      ) ??
      profiles[0] ??
      newProfile("Kasaba yardımcısı")
    await save(p)
    localStorage.setItem("sayi-kasabasi.active", p.id)
  } catch {
    local = false
    p = createLearner("session", "Kasaba yardımcısı", 734)
    showNotice("Tarayıcı ilerlemeyi yalnızca bu oturumda tutabiliyor.")
  }
  home()
  void water($("water-fx"))
  document.body.dataset.ready = "true"
}
void start()
