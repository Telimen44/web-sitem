import "./style.css";
import {
  colors,
  colorKeys,
  modes,
  settings,
  Session,
  read,
  save,
  pigment,
  stages,
  standing,
  type Step,
  type Mode,
  type Color,
  type Settings,
  type Report,
  type Item,
} from "./rules";
import { Narrator, voices } from "./audio";
import { Profiles } from "./profiles";
import { icon } from "./icons";
const app = document.querySelector<HTMLDivElement>("#app")!;
const audio = new Narrator();
let cfg = settings(),
  session: Session | undefined,
  stage = "menu",
  busy = false,
  selected = false,
  epoch = 0,
  volumeBeforeMute = 80;
const profiles = new Profiles();
let last = profiles.data().last;
let touched = new Set<number>(),
  nextTouch = 0,
  awaitingPrompt = false,
  writtenOverride = false;
let panel: HTMLDialogElement | undefined,
  celebration = 0;
let table: import("./table").ToyTable | undefined;
function clearTable() {
  if (drag) {
    drag.ghost?.remove();
    if (drag.el.hasPointerCapture(drag.id))
      drag.el.releasePointerCapture(drag.id);
    drag = undefined;
  }
  document.querySelectorAll(".falling-toy").forEach((el) => el.remove());
  table?.dispose();
  table = undefined;
}
const art = (kind: string) => "./renk-atolyesi/art/" + kind + ".webp";
const modeList = Object.keys(modes) as Mode[];
const btn = (action: string, txt: string, cls = "", ico = "") =>
  '<button type="button" data-action="' +
  action +
  '" ' +
  (cls === "teacher" ? 'aria-label="Öğretmen paneli"' : "") +
  ' class="' +
  cls +
  '">' +
  (ico ? icon(ico) : "") +
  txt +
  "</button>";
const tool = (action: string, label: string, ico: string) =>
  '<button type="button" class="tool" data-action="' +
  action +
  '" aria-label="' +
  label +
  '" title="' +
  label +
  '">' +
  icon(ico) +
  "</button>";
const modeTag = (mode: Mode) =>
  '<span class="mode-tag">' +
  icon(modes[mode][3], 17) +
  modes[mode][0] +
  "</span>";
const name = (c: Color) => colors[c][0];
const swatch = (c: Color) =>
  '<i class="swatch" style="--color:' + colors[c][1] + '"></i>';
function header() {
  return (
    '<header><div class="head-wrap"><a class="brand" href="./index.html"><span class="brand-logo" aria-hidden="true"><i></i><i></i><i></i></span><span>Telimen <b>Eğitim</b></span></a><span class="nav-divider"></span><a class="back-site" href="./index.html">' +
    icon("back", 16) +
    ' Oyunlar</a><div class="tools">' +
    tool(
      "sound",
      cfg.volume ? "Sesi kapat" : "Sesi aç",
      cfg.volume ? "sound" : "mute",
    ) +
    tool("full", "Tam ekran", "full") +
    btn("settings", "<span>Öğretmen paneli</span>", "teacher", "sliders") +
    "</div></div></header>"
  );
}
function menu() {
  clearTable();
  epoch++;
  stage = "menu";
  session = undefined;
  busy = false;
  audio.stop();
  app.innerHTML =
    header() +
    '<main class="menu"><section class="hero"><div class="hero-grid"></div><div class="hero-copy"><span class="workshop-label">' +
    icon("palette", 16) +
    ' Oyuncak atölyesi</span><h1>Renkleri <em>Bul</em><span class="spark" aria-hidden="true">✦</span></h1><p>Oyuncaklarla renkleri keşfet, eşleştir<br class="wide-break"> ve sepetlerine yerleştir.</p>' +
    btn("start", "Oyuna başla", "primary", "play") +
    '</div><div class="hero-art"><img src="' +
    art("hero") +
    '" alt="Ahşap bir oyun tablasında renkli oyuncak tren, gökkuşağı ve ağaç."></div><div class="hero-colors" aria-hidden="true"><i></i><i></i><i></i></div></section><div class="section-title"><h2>Oyun modları</h2><span>Oynamak için bir mod seç.</span></div><div class="mode-grid">' +
    modeList
      .map(
        (m) =>
          '<button class="mode-card ' +
          m +
          '" data-mode="' +
          m +
          '"><div class="card-art"><span class="card-mark">' +
          icon(modes[m][3], 16) +
          '</span><img alt="" src="' +
          art(modes[m][2]) +
          '"></div><div class="card-copy"><strong>' +
          modes[m][0] +
          "</strong><span>" +
          modes[m][1] +
          "</span><i>" +
          icon("arrow", 17) +
          "</i></div></button>",
      )
      .join("") +
    '</div><div class="menu-foot">' +
    btn(
      "settings",
      'Çalışma renkleri <span class="swatches">' +
        cfg.colors.map(swatch).join("") +
        "</span>",
      "color-link",
      "palette",
    ) +
    (Object.keys(last).length
      ? btn("recent", "Son oturum", "text-button", "chart")
      : "") +
    "</div></main>";
}
function start(mode: Mode) {
  if (mode !== "learn" && cfg.colors.length < 2) {
    openSettings(mode, "Bu mod için en az iki renk seç.");
    return;
  }
  cfg.mode = mode;
  save("settings", cfg);
  session = new Session(
    mode,
    { ...cfg, colors: [...cfg.colors] },
    profiles.data().skills,
  );
  nextTouch = 0;
  writtenOverride = false;
  stage = "game";
  window.scrollTo(0, 0);
  audio.unlock();
  audio.volume(cfg.volume);
  audio.preload(["good", "great", "found", "bravo", "complete", "model"]);
  round();
}
function voiceId() {
  const s = session!;
  switch (s.mode) {
    case "learn":
      return ["intro-", "all-", "show-", "show-", "show-"][s.step] + s.target;
    case "find":
      return "find-" + s.target;
    case "match":
      return "match";
    default:
      return selected ? "basket" : "pick";
  }
}
function prompt() {
  return voices[voiceId()].text;
}
function modelSlot(item: Item, kind: string = item.shape) {
  return (
    '<span class="model" data-color-id="' +
    item.color +
    '" data-model="' +
    kind +
    '" data-paint="' +
    pigment(item) +
    '" data-shade="' +
    item.shade +
    '" aria-hidden="true"><i class="flat ' +
    ("flat-" + kind) +
    '" style="--color:' +
    pigment(item) +
    '"></i></span>'
  );
}
function itemButton(item: Item, index: number, kind: string = item.shape) {
  return (
    '<button class="choice" data-choice="' +
    index +
    '" data-color="' +
    item.color +
    '" aria-label="' +
    name(item.color) +
    (kind === "basket" ? " sepet" : " oyuncak") +
    '">' +
    modelSlot(item, kind) +
    "</button>"
  );
}
async function paintAll() {
  const serial = epoch;
  try {
    const { ToyTable } = await import("./table");
    if (serial !== epoch) return;
    const memory =
      (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    const simple =
      !!read("simple", false) ||
      memory <= 2 ||
      (memory <= 4 && navigator.hardwareConcurrency <= 2);
    table = new ToyTable(
      document.querySelector(".play-space")!,
      cfg.reduced,
      simple,
      session?.basketContents,
    );
  } catch {
    /* Every target already contains its 2D representation. */
  }
}
function round() {
  const s = session!;
  clearTable();
  epoch++;
  busy = false;
  selected = false;
  touched = new Set();
  awaitingPrompt = false;
  let contents = "";
  if (s.mode === "match")
    contents = '<div class="reference">' + modelSlot(s.sample) + "</div>";
  if (s.mode === "basket")
    contents =
      '<button class="source" data-action="pick" aria-label="' +
      name(s.target) +
      ' oyuncağı seç">' +
      modelSlot(s.sample) +
      "</button>";
  if (s.mode === "learn" && s.step === 0)
    contents =
      '<button data-action="chip" class="lesson-color" aria-label="' +
      name(s.target) +
      '" style="--color:' +
      colors[s.target][1] +
      '"></button>';
  else
    contents +=
      '<div class="choices" style="--n:' +
      s.items.length +
      '" data-size="' +
      s.items.length +
      '">' +
      s.items
        .map((i, n) =>
          itemButton(i, n, s.mode === "basket" ? "basket" : i.shape),
        )
        .join("") +
      "</div>";
  app.innerHTML =
    header() +
    '<main class="game"><div class="game-nav">' +
    btn("end", "Oturumu bitir", "text-button", "flag") +
    '<div class="progress">' +
    (s.mode === "learn" ? "Keşif" : "Deneme") +
    " " +
    (s.done + 1) +
    (s.config.count && s.done < s.config.count ? " / " + s.config.count : "") +
    (s.config.count
      ? '<progress aria-label="Oturum ilerlemesi" value="' +
        Math.min(s.done, s.config.count) +
        '" max="' +
        s.config.count +
        '"></progress>'
      : "") +
    '</div></div><section class="board ' +
    s.mode +
    '">' +
    (s.mode === "learn"
      ? '<span class="mode-tag">' + stages[s.step] + "</span>"
      : modeTag(s.mode)) +
    '<div class="prompt"><h1 id="instruction" aria-live="polite">' +
    prompt() +
    "</h1>" +
    tool("listen", "Yönergeyi tekrar dinle", "sound") +
    '</div><div class="play-space">' +
    contents +
    '</div><div class="board-bottom"><span id="feedback" role="status"></span>' +
    (s.teaching
      ? btn(
          "next",
          s.step === 0 ? "Renge dokun" : "Üç oyuncağa dokun (0/3)",
          "primary",
        )
      : "<small>" +
        (s.guided ? s.items.length + " seçenek" : "Seviye " + s.level) +
        "</small>") +
    "</div></section></main>";
  document.documentElement.classList.toggle("reduced", cfg.reduced);
  if (s.mode === "basket")
    for (const el of document.querySelectorAll<HTMLElement>(".choice")) {
      const filled = s.basketContents.filter(
        (i) => i.color === el.dataset.color,
      ).length;
      el.dataset.placed = String(filled);
      if (filled)
        el.setAttribute(
          "aria-label",
          el.getAttribute("aria-label") + ", " + filled + " oyuncak",
        );
    }
  if (!s.teaching || s.step === 1) void paintAll();
  if (s.teaching)
    document.querySelector<HTMLButtonElement>("[data-action=next]")!.disabled =
      true;
  if (s.guided && s.skill.guideWins === 0)
    document
      .querySelector('[data-color="' + s.target + '"]')
      ?.classList.add("hint");
  void speakPrompt();
  persist();
  const upcoming =
    s.mode === "learn"
      ? [s.target, "all-" + s.target, "intro-" + s.target, "show-" + s.target]
      : s.mode === "find"
        ? s.config.colors.map((c) => "find-" + c)
        : ["basket", "pick", "match"];
  audio.preload(upcoming);
}
const feedback = (line: string) => {
  const el = document.querySelector("#feedback");
  if (el) el.textContent = line;
};
function move(el: HTMLElement, frames: Keyframe[], duration: number) {
  if (!cfg.reduced) el.animate(frames, { duration, easing: "ease-in-out" });
}
function stars(el: HTMLElement) {
  if (cfg.reduced) return;
  for (let i = 0; i < 4; i++) {
    const node = document.createElement("i");
    node.className = "particle";
    node.textContent = "✦";
    el.append(node);
    const a = ((i * 70 + 165) * Math.PI) / 180;
    const anim = node.animate(
      [
        { transform: "translate(-50%,-50%) scale(.5)", opacity: 0 },
        { opacity: 1, offset: 0.23 },
        {
          transform:
            "translate(" +
            Math.cos(a) * 64 +
            "px," +
            Math.sin(a) * 57 +
            "px) scale(.7)",
          opacity: 0,
        },
      ],
      { duration: 630 },
    );
    anim.onfinish = () => node.remove();
  }
}
async function speakPrompt() {
  const s = session;
  if (!s) return;
  const serial = epoch;
  const oral = s.mode === "find" && s.config.oralOnly && !writtenOverride;
  awaitingPrompt = oral;
  if (oral) {
    feedback("");
    document.querySelector("#instruction")!.textContent = "Yönergeyi dinle.";
  }
  const heard = await audio.say(voiceId());
  if (serial !== epoch || !oral || heard === undefined) return;
  awaitingPrompt = !heard;
  if (heard === false) {
    document.querySelector("#instruction")!.textContent = prompt();
    feedback("Ses kullanılamıyor. ");
    document
      .querySelector("#feedback")!
      .insertAdjacentHTML(
        "beforeend",
        btn("written", "Yazılı yönergeyle devam et", "text-button"),
      );
  }
}
function explore(index: number) {
  const s = session;
  if (!s?.teaching || busy) return;
  touched.add(index);
  const button =
    document.querySelector<HTMLButtonElement>("[data-action=next]")!;
  const needed = s.step === 0 ? 1 : 3;
  button.disabled = touched.size < needed;
  button.textContent = button.disabled
    ? "Üç oyuncağa dokun (" + touched.size + "/3)"
    : s.step === 0
      ? "Örnekleri gör"
      : "Birlikte bul";
  void audio.say(s.step === 0 ? "intro-" + s.target : s.target);
}
function persist() {
  if (!session) return;
  last = structuredClone(session.report);
  const record = profiles.data();
  record.last = last;
  record.lastMode = session.mode;
  profiles.persist();
}
function advance() {
  const s = session!;
  if (s.complete) {
    end(true);
    return;
  }
  s.next();
  round();
}
function end(complete = false) {
  clearTable();
  epoch++;
  busy = false;
  const s = session;
  if (s) persist();
  audio.stop();
  stage = "report";
  session = undefined;
  renderReport(last, complete ? "Çalışmayı tamamladın!" : "Oturum özeti");
  if (complete) {
    void audio.say("complete");
    stars(document.querySelector(".report-icon")!);
  }
}
function pick() {
  if (!session || busy || session.mode !== "basket") return;
  selected = true;
  document.querySelector(".source")?.classList.add("selected");
  document.querySelector("#instruction")!.textContent = prompt();
  feedback("");
  void audio.say("basket");
}
function dropIn(source: HTMLElement, dest: HTMLElement) {
  if (cfg.reduced) return;
  const model = source.querySelector<HTMLElement>(".model")!;
  const a = model.getBoundingClientRect(),
    b = dest.getBoundingClientRect();
  const ghost = document.createElement("div");
  ghost.className = "falling-toy";
  const image = model.querySelector("canvas");
  if (image) {
    const copy = document.createElement("canvas");
    copy.width = image.width;
    copy.height = image.height;
    copy.getContext("2d")!.drawImage(image, 0, 0);
    ghost.append(copy);
  } else ghost.append(model.cloneNode(true));
  Object.assign(ghost.style, {
    left: a.x + "px",
    top: a.y + "px",
    width: a.width + "px",
    height: a.height + "px",
  });
  document.body.append(ghost);
  model.style.opacity = "0";
  const dx = b.x + b.width / 2 - a.x - a.width / 2,
    dy = b.y + b.height * 0.53 - a.y - a.height / 2;
  const pose = (x: number, y: number, scale: number) =>
    "translate(" + x + "px," + y + "px) scale(" + scale + ")";
  const motion = ghost.animate(
    [
      { transform: pose(0, 0, 1), clipPath: "inset(0)" },
      {
        transform: pose(dx, dy - 40, 0.62),
        clipPath: "inset(0)",
        offset: 0.66,
      },
      { transform: pose(dx, dy + 13, 0.56), clipPath: "inset(0 0 100% 0)" },
    ],
    { duration: 620, easing: "ease-in-out", fill: "forwards" },
  );
  motion.onfinish = () => ghost.remove();
}
async function answer(index: number) {
  const s = session;
  if (!s || busy || panel || awaitingPrompt) return;
  const el = document.querySelector<HTMLElement>(
    '[data-choice="' + index + '"]',
  )!;
  if (s.teaching) {
    table?.react(el);
    el.classList.add("explored");
    explore(index);
    return;
  }
  if (performance.now() < nextTouch) return;
  if (s.mode === "basket" && !selected) {
    feedback(voices.pick.text);
    void audio.say("pick");
    return;
  }
  if (s.items[index].color !== s.target) {
    nextTouch = performance.now() + 300;
    if (table?.active) {
      if (s.mode === "basket") table.place();
      else table.react(el, true);
    }
    s.miss();

    persist();
    move(
      el,
      [
        { transform: "translateX(0)" },
        { transform: "translateX(-4px)" },
        { transform: "translateX(4px)" },
        { transform: "translateX(0)" },
      ],
      250,
    );
    const hintAt = s.config.hint === "guided" ? 2 : 3;
    const model = s.wrong > hintAt;
    if (s.wrong >= hintAt) {
      const correct = document.querySelector<HTMLElement>(
        '[data-choice][data-color="' + s.target + '"]',
      )!;
      correct.classList.add("hint");
      if (model) {
        correct.classList.add("modeled");
        if (table?.active) table.react(correct);
        move(
          correct,
          [
            { transform: "translateY(0)" },
            { transform: "translateY(-6px)" },
            { transform: "translateY(0)" },
          ],
          450,
        );
      }
    }
    feedback(
      model
        ? "Bak, burada. " + name(s.target) + "."
        : s.wrong >= hintAt
          ? "İşaretli olana bak."
          : "Bir daha deneyelim.",
    );
    if (s.mode === "learn" && s.step >= 3) {
      s.returnToGuide();
      persist();
      round();
      feedback("Birlikte deneyelim.");
      if (s.remediations >= 2)
        document
          .querySelector("#feedback")!
          .insertAdjacentHTML(
            "beforeend",
            btn("skip", "Başka denemeye geç", "text-button"),
          );
      return;
    }
    if (s.wrong >= 3) {
      s.forcedHelp = true;
      const note = document.querySelector("#feedback")!;
      note.replaceChildren(document.createTextNode("Birlikte gösterelim. "));
      note.insertAdjacentHTML(
        "beforeend",
        btn("skip", "Başka denemeye geç", "text-button"),
      );
    }
    if (s.wrong === 1) {
      const turn = epoch;
      void audio.say("retry").then((heard) => {
        if (
          epoch === turn &&
          s.wrong === 1 &&
          !busy &&
          !panel &&
          heard !== undefined
        )
          void speakPrompt();
      });
    } else void audio.say(model ? "model" : "hint");
    return;
  }
  busy = true;
  const serial = epoch;
  audio.stop();
  audio.chime();
  const praise = ["good", "found", "great", "bravo", "continue"];
  const phrase = praise[celebration++ % praise.length];
  feedback(voices[phrase].text);
  if (table?.active) {
    if (s.mode === "basket") table.place(el);
    else table.react(el);
  } else if (s.mode === "basket")
    dropIn(document.querySelector(".source")!, el);
  else
    move(
      el,
      [
        { transform: "translateY(0)" },
        { transform: "translateY(-13px)" },
        { transform: "translateY(0)" },
      ],
      420,
    );
  stars(el);
  s.finish();
  persist();
  await new Promise((r) => setTimeout(r, 185));
  if (serial !== epoch) return;
  await Promise.all([
    audio.say(phrase),
    new Promise((r) => setTimeout(r, cfg.reduced ? 180 : 510)),
  ]);
  if (serial === epoch) advance();
}
function reportBlock(report: Report) {
  const rows = colorKeys.filter((c) => report[c]),
    sum = (k: keyof import("./rules").Tally) =>
      rows.reduce((a, c) => a + (report[c]![k] ?? 0), 0);
  const review = rows.filter((c) => {
    const t = report[c]!;
    return (
      (t.wrong || t.help) &&
      t.solo / Math.max(1, t.trials ?? t.solo + t.help) <
        cfg.criterion / cfg.window
    );
  });
  const rate = (c: Color) => {
    const t = report[c]!,
      n = t.trials ?? t.solo + t.help;
    return n ? "%" + Math.round((100 * t.solo) / n) : "—";
  };
  return (
    '<div class="metrics">' +
    [
      ["Bağımsız doğru", sum("solo")],
      ["İpuçlu doğru", sum("help")],
      ["Yanlış seçim", sum("wrong")],
      ["Düzeltme sonrası", sum("corrected")],
    ]
      .map(([l, n]) => "<div><b>" + n + "</b><span>" + l + "</span></div>")
      .join("") +
    "</div>" +
    (rows.length
      ? "<table><caption>Renk bazında sonuçlar</caption><thead><tr><th>Renk</th><th>Bağımsız</th><th>İpuçlu</th><th>Yanlış</th><th>Düzeltme</th></tr></thead><tbody>" +
        rows
          .map(
            (c) =>
              "<tr><th>" +
              swatch(c) +
              name(c) +
              "</th>" +
              (["solo", "help", "wrong", "corrected"] as const)
                .map(
                  (k) =>
                    "<td>" +
                    (report[c]![k] ?? 0) +
                    (k === "solo" ? " <small>(" + rate(c) + ")</small>" : "") +
                    "</td>",
                )
                .join("") +
              "</tr>",
          )
          .join("") +
        "</tbody></table>"
      : "<p>Henüz deneme kaydedilmedi.</p>") +
    (review.length
      ? "<p><b>Tekrar çalışılacak renkler</b> · " +
        review.map(name).join(", ") +
        "</p>"
      : "")
  );
}
function renderReport(report: Report, title: string) {
  stage = "report";
  app.innerHTML =
    header() +
    '<main class="report"><span class="report-icon">' +
    icon("flag", 30) +
    "</span><h1>" +
    title +
    "</h1>" +
    (profiles.data().lastMode
      ? modeTag(profiles.data().lastMode as Mode)
      : "") +
    reportBlock(report) +
    btn("menu", "Oyun menüsü", "primary", "grid") +
    "</main>";
}
const promptName = (label: string) => window.prompt(label)?.trim();
function openSettings(preferred?: Mode, message = "") {
  if (busy || panel) return;
  audio.stop();
  const dlg = document.createElement("dialog");
  panel = dlg;
  dlg.setAttribute("aria-label", "Öğretmen paneli");
  const select = (
    key: string,
    label: string,
    list: (readonly [string | number, string])[],
    value: string | number,
  ) =>
    "<label>" +
    label +
    '<select name="' +
    key +
    '">' +
    list
      .map(
        ([v, t]) =>
          '<option value="' +
          v +
          '" ' +
          (v === value ? "selected" : "") +
          ">" +
          t +
          "</option>",
      )
      .join("") +
    "</select></label>";
  const number = (
    key: string,
    label: string,
    value: number,
    min: number,
    max: number,
  ) =>
    "<label>" +
    label +
    '<input type="number" name="' +
    key +
    '" value="' +
    value +
    '" min="' +
    min +
    '" max="' +
    max +
    '" required></label>';
  dlg.innerHTML =
    '<form><div class="dialog-title"><div class="dialog-symbol">' +
    icon("sliders") +
    "</div><h2>Öğretmen paneli</h2>" +
    tool("close", "Paneli kapat", "close") +
    '</div><div class="dialog-scroll"><fieldset><legend>Çalışma renkleri</legend><div class="palette">' +
    colorKeys
      .map(
        (c) =>
          '<label><input type="checkbox" name="color" value="' +
          c +
          '" ' +
          (cfg.colors.includes(c) ? "checked" : "") +
          "><span>" +
          swatch(c) +
          name(c) +
          "</span></label>",
      )
      .join("") +
    '</div></fieldset><div class="fields">' +
    select(
      "mode",
      "Oyun modu",
      modeList.map((m) => [m, modes[m][0]]),
      preferred ?? cfg.mode,
    ) +
    select(
      "level",
      "Başlangıç seviyesi",
      [1, 2, 3, 4, 5].map((n) => [n, "Seviye " + n]),
      cfg.level,
    ) +
    number("count", "Deneme sayısı (0 = serbest)", cfg.count, 0, 100) +
    select(
      "adaptive",
      "Otomatik zorluk",
      [
        [1, "Açık"],
        [0, "Kapalı"],
      ],
      +cfg.adaptive,
    ) +
    number("window", "Ölçüt için son denemeler", cfg.window, 2, 12) +
    number("criterion", "Gerekli bağımsız doğru", cfg.criterion, 1, 12) +
    number("errors", "Kolaylaştırma için hata sayısı", cfg.errors, 2, 5) +
    select(
      "hint",
      "Görsel ipucu",
      [
        ["guided", "İkinci hatada"],
        ["light", "Üçüncü hatada"],
      ],
      cfg.hint,
    ) +
    select(
      "reduced",
      "Animasyon yoğunluğu",
      [
        [0, "Normal"],
        [1, "Azaltılmış"],
      ],
      +cfg.reduced,
    ) +
    select(
      "oral",
      "Rengi Bul yönergesi",
      [
        [0, "Sesli ve yazılı"],
        [1, "Yalnızca sesli"],
      ],
      +cfg.oralOnly,
    ) +
    select(
      "simple",
      "Görüntüleme",
      [
        [0, "Canlı 3D"],
        [1, "Hafif görünüm"],
      ],
      +read("simple", false),
    ) +
    "<label>Ses seviyesi <output>" +
    cfg.volume +
    '%</output><input type="range" min="0" max="100" name="volume" value="' +
    cfg.volume +
    '"></label></div><details><summary>Kaydedilen ilerleme</summary>' +
    '<div class="learning-table"></div>' +
    '</details><p class="validation" role="alert">' +
    message +
    '</p></div><div class="dialog-foot">' +
    (session
      ? "<small>Etkinlik ayarları sonraki oturumda uygulanır.</small>"
      : "") +
    '<button class="primary" type="submit">' +
    icon("check", 18) +
    " Ayarları kaydet</button></div></form>";
  const scroll = dlg.querySelector(".dialog-scroll")!;
  const people = document.createElement("fieldset");
  people.innerHTML =
    '<legend>Öğrenci profili</legend><div class="profile-tools"><select aria-label="Öğrenci profili"></select>' +
    btn("create", "Yeni profil") +
    btn("rename", "Adı değiştir") +
    btn("delete", "Profili sil") +
    "</div>";
  scroll.prepend(people);
  const person = people.querySelector("select")!;
  person.add(new Option("Misafir öğrenci", "guest"));
  for (const e of profiles.entries) person.add(new Option(e.name, e.id));
  person.value = profiles.active;
  for (const b of people.querySelectorAll<HTMLButtonElement>(
    "[data-action=rename],[data-action=delete]",
  ))
    b.disabled = profiles.active === "guest";
  function changePerson(update: () => void) {
    if (session) {
      persist();
      menu();
    }
    update();
    last = profiles.data().last;
    menu();
    dlg.close();
    dlg.addEventListener("close", () => openSettings(), { once: true });
  }
  person.onchange = () => changePerson(() => profiles.choose(person.value));
  people.onclick = (e) => {
    const key = (e.target as HTMLElement).closest("button")?.dataset.action;
    if (key === "create") {
      const v = promptName("Takma ad veya öğrenci numarası");
      if (v) changePerson(() => profiles.create(v));
    }
    if (key === "rename") {
      const v = promptName("Yeni profil adı");
      if (v) changePerson(() => profiles.rename(v));
    }
    if (
      key === "delete" &&
      window.confirm("Bu profil ve bu cihazdaki ilerlemesi silinsin mi?")
    )
      changePerson(() => profiles.remove());
  };
  const stats = dlg.querySelector<HTMLElement>(".learning-table")!;
  const showStats = () => {
    const mode = dlg.querySelector<HTMLSelectElement>("[name=mode]")!
      .value as Mode;
    const data = profiles.data().skills[mode];
    stats.innerHTML =
      "<table><caption>" +
      modes[mode][0] +
      "</caption><thead><tr><th>Renk</th><th>Durum</th><th>Bağımsız</th><th>Gecikmeli</th><th>Genelleme</th></tr></thead><tbody>" +
      colorKeys
        .map((c) => {
          const r = data?.[c];
          const detail = r?.lastTime
            ? "<details><summary>" +
              standing(r, cfg) +
              "</summary><small>" +
              (mode === "learn" ? stages[r.step] + " · " : "") +
              "Seviye " +
              r.level +
              " · " +
              r.assisted +
              " ipuçlu · " +
              r.corrected +
              " düzeltme sonrası · " +
              r.wrong +
              " yanlış · " +
              new Date(r.lastTime).toLocaleDateString("tr-TR") +
              "</small></details>"
            : standing(r, cfg);
          return (
            "<tr><th>" +
            swatch(c) +
            name(c) +
            "</th><td>" +
            detail +
            "</td><td>" +
            (r?.first ?? 0) +
            " / " +
            (r?.attempts ?? 0) +
            "</td><td>" +
            (r?.delayed ?? 0) +
            "</td><td>" +
            (r?.general ?? 0) +
            "</td></tr>"
          );
        })
        .join("") +
      "</tbody></table>";
  };
  showStats();
  dlg.querySelector("[name=mode]")!.addEventListener("change", showStats);
  if (profiles.legacy)
    stats.insertAdjacentHTML(
      "afterend",
      "<details><summary>V1 arşivi · öğrenci atanmamış</summary>" +
        reportBlock(profiles.legacy.total) +
        "</details>",
    );
  if (session?.mode === "learn") {
    const box = document.createElement("div");
    box.className = "stage-control";
    box.innerHTML =
      select(
        "step",
        "Etkin öğretim basamağı",
        stages.map((v, i) => [i, v]),
        session.step,
      ) + btn("applyStep", "Basamağa geç");
    scroll.insertBefore(box, people.nextSibling);
    box.querySelector("button")!.onclick = () => {
      session!.setStep(Number(box.querySelector("select")!.value) as Step);
      dlg.close();
      round();
    };
  }
  document.body.append(dlg);
  dlg.addEventListener("close", () => {
    panel = undefined;
    dlg.remove();
    if (session && awaitingPrompt) void speakPrompt();
  });
  dlg.addEventListener("click", (e) => {
    if ((e.target as Element).closest('[data-action="close"]')) dlg.close();
  });
  dlg.querySelector("input[type=range]")!.addEventListener("input", (e) => {
    dlg.querySelector("output")!.textContent =
      (e.target as HTMLInputElement).value + "%";
  });
  dlg.querySelector("form")!.onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget as HTMLFormElement),
      num = (k: string) => Number(f.get(k)),
      chosen = f.getAll("color") as Color[],
      mode = f.get("mode") as Mode;
    const error = !chosen.length
      ? "En az bir renk seç."
      : mode !== "learn" && chosen.length < 2
        ? "Bu mod için en az iki renk seç."
        : num("criterion") > num("window")
          ? "Gerekli doğru sayısı son deneme sayısını aşamaz."
          : "";
    if (error) {
      dlg.querySelector(".validation")!.textContent = error;
      dlg.querySelector(".validation")!.scrollIntoView({ block: "nearest" });
      return;
    }
    save("simple", !!num("simple"));
    cfg = {
      colors: chosen,
      mode,
      oralOnly: !!num("oral"),
      level: num("level"),
      count: num("count"),
      adaptive: !!num("adaptive"),
      window: num("window"),
      criterion: num("criterion"),
      errors: num("errors"),
      hint: f.get("hint") as Settings["hint"],
      volume: num("volume"),
      reduced: !!num("reduced"),
    };
    save("settings", cfg);
    audio.volume(cfg.volume);
    document.documentElement.classList.toggle("reduced", cfg.reduced);
    dlg.close();
    if (stage === "menu") menu();
    else syncSound();
  };
  dlg.showModal();
}
function syncSound() {
  const button = document.querySelector<HTMLElement>('[data-action="sound"]');
  if (button) {
    button.outerHTML = tool(
      "sound",
      cfg.volume ? "Sesi kapat" : "Sesi aç",
      cfg.volume ? "sound" : "mute",
    );
  }
}
let drag:
  | {
      el: HTMLElement;
      id: number;
      x: number;
      y: number;
      active: boolean;
      ghost?: HTMLElement;
    }
  | undefined;
app.addEventListener("pointerdown", (e) => {
  const el = (e.target as Element).closest<HTMLElement>(".source");
  if (!el || busy || !e.isPrimary || e.button !== 0) return;
  drag = { el, id: e.pointerId, x: e.clientX, y: e.clientY, active: false };
  el.setPointerCapture(e.pointerId);
});
app.addEventListener("pointermove", (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  if (!drag.active && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) {
    drag.active = true;
    pick();
    if (table?.active) {
      table.drag(e.clientX, e.clientY);
      return;
    }
    const ghost = (drag.ghost = document.createElement("div"));
    ghost.className = "drag-ghost";
    const canvas = drag.el.querySelector("canvas");
    if (canvas) {
      const img = new Image();
      img.src = canvas.toDataURL();
      ghost.append(img);
    } else {
      ghost.innerHTML = drag.el.innerHTML;
    }
    document.body.append(ghost);
  }
  if (drag.active && table?.active) table.drag(e.clientX, e.clientY);
  if (drag.ghost) {
    drag.ghost.style.left = e.clientX + "px";
    drag.ghost.style.top = e.clientY + "px";
  }
});
let suppressClick = false;
function release(e: PointerEvent) {
  if (!drag || drag.id !== e.pointerId) return;
  const d = drag;
  drag = undefined;
  d.ghost?.remove();
  if (d.el.hasPointerCapture(e.pointerId))
    d.el.releasePointerCapture(e.pointerId);
  if (d.active) {
    suppressClick = true;
    setTimeout(() => (suppressClick = false), 0);
    const dest = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-choice]");
    if (e.type === "pointerup" && dest)
      void answer(Number(dest.dataset.choice));
    else table?.place();
  }
}
app.addEventListener("pointerup", release);
app.addEventListener("pointercancel", release);
app.addEventListener("click", async (e) => {
  if (suppressClick) return;
  const el = (e.target as Element).closest<HTMLButtonElement>("button");
  if (!el) return;
  audio.unlock();
  audio.volume(cfg.volume);
  if (el.dataset.mode) {
    start(el.dataset.mode as Mode);
    return;
  }
  if (el.dataset.choice !== undefined) {
    void answer(Number(el.dataset.choice));
    return;
  }
  switch (el.dataset.action) {
    case "start":
      start(cfg.mode);
      break;
    case "sound":
      if (cfg.volume) {
        volumeBeforeMute = cfg.volume;
        cfg.volume = 0;
      } else cfg.volume = volumeBeforeMute;
      audio.volume(cfg.volume);
      save("settings", cfg);
      syncSound();
      if (session?.config.oralOnly && !busy) void speakPrompt();
      break;
    case "full":
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        el.title = "Bu tarayıcı tam ekranı desteklemiyor.";
      }
      break;
    case "settings":
      openSettings();
      break;
    case "listen":
      if (!busy) void speakPrompt();
      break;
    case "end":
      end();
      break;
    case "written":
      writtenOverride = true;
      awaitingPrompt = false;
      feedback("");
      break;
    case "chip":
      explore(-1);
      break;
    case "skip":
      if (session && !busy) {
        session.skip();
        persist();
        if (session.complete) end(true);
        else round();
      }
      break;
    case "next":
      if (session?.teaching && !busy && !el.disabled) {
        session.explore();
        round();
      }
      break;
    case "pick":
      pick();
      break;
    case "menu":
      menu();
      break;
    case "recent":
      renderReport(last, "Son oturum");
      break;
  }
});
window.addEventListener("studio-lost", () => {
  clearTable();
  document.querySelectorAll<HTMLElement>(".model").forEach((el) => {
    el.innerHTML =
      '<i class="flat ' +
      ("flat-" + el.dataset.model) +
      '" style="--color:' +
      el.dataset.paint +
      '"></i>';
  });
});
window.addEventListener("pagehide", (e) => {
  audio.stop();
  epoch++;
  clearTable();
  if (!e.persisted && stage === "game")
    void import("./studio").then((m) => m.disposeStudio());
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted && session) round();
});
audio.volume(cfg.volume);
document.documentElement.classList.toggle("reduced", cfg.reduced);
menu();
