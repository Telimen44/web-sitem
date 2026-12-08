import "./style.css";
import {
  colors,
  colorKeys,
  modes,
  settings,
  Session,
  read,
  save,
  tally,
  type Mode,
  type Color,
  type Settings,
  type Report,
  type Item,
} from "./rules";
import { Narrator, voices } from "./audio";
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
let last = read<Report>("last", {}),
  total = read<Report>("progress", {});
let panel: HTMLDialogElement | undefined,
  celebration = 0;
let studio: typeof import("./studio") | undefined;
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
  session = new Session(mode, { ...cfg, colors: [...cfg.colors] });
  stage = "game";
  audio.unlock();
  audio.volume(cfg.volume);
  audio.preload(["good", "great", "found", "bravo", "complete", "model"]);
  round();
}
function voiceId() {
  const s = session!;
  switch (s.mode) {
    case "learn":
      return "intro-" + s.target;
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
    '<span class="model" data-model="' +
    kind +
    '" data-paint="' +
    colors[item.color][1] +
    '" data-shade="' +
    item.shade +
    '" aria-hidden="true"><i class="flat ' +
    (kind === "basket" ? "flat-basket" : "") +
    '" style="--color:' +
    colors[item.color][1] +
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
    studio ??= await import("./studio");
    if (serial !== epoch) return;
    document
      .querySelectorAll<HTMLElement>(".model")
      .forEach((el) =>
        studio!.paint(
          el,
          el.dataset.model!,
          el.dataset.paint!,
          Number(el.dataset.shade),
        ),
      );
  } catch {
    /* Every target already contains its 2D representation. */
  }
}
function round() {
  const s = session!;
  epoch++;
  busy = false;
  selected = false;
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
  contents +=
    '<div class="choices" style="--n:' +
    s.items.length +
    '" data-size="' +
    s.items.length +
    '">' +
    s.items
      .map((i, n) => itemButton(i, n, s.mode === "basket" ? "basket" : i.shape))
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
    '</div></div><section class="board ' +
    s.mode +
    '">' +
    modeTag(s.mode) +
    '<div class="prompt"><h1 id="instruction" aria-live="polite">' +
    prompt() +
    "</h1>" +
    tool("listen", "Yönergeyi tekrar dinle", "sound") +
    '</div><div class="play-space">' +
    contents +
    '</div><div class="board-bottom"><span id="feedback" role="status"></span>' +
    (s.mode === "learn"
      ? btn("next", "Sonraki renk " + icon("arrow", 18), "primary")
      : "<small>Seviye " + s.level + "</small>") +
    "</div></section></main>";
  document.documentElement.classList.toggle("reduced", cfg.reduced);
  void paintAll();
  const spoken = audio.say(voiceId());
  if (s.mode === "learn") {
    const choices = document.querySelector<HTMLElement>(".choices")!;
    const chip = document.createElement("div");
    chip.className = "lesson-color";
    chip.style.setProperty("--color", colors[s.target][1]);
    chip.setAttribute("aria-hidden", "true");
    choices.before(chip);
    choices.hidden = true;
    void Promise.all([
      spoken,
      new Promise((resolve) => setTimeout(resolve, 780)),
    ]).then(() => {
      chip.remove();
      choices.hidden = false;
    });
  }
  const upcoming =
    s.mode === "learn"
      ? s.config.colors.flatMap((c) => [c, "intro-" + c])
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
function persist() {
  if (!session) return;
  last = structuredClone(session.report);
  save("last", last);
}
function addTotal(
  c: Color,
  key: "wrong" | "seen" | "solo" | "help" | "trials",
) {
  tally(total, c)[key]++;
  save("progress", total);
}
function advance() {
  const s = session!;
  if (s.mode !== "learn" && !s.wrong) addTotal(s.target, "trials");
  addTotal(s.target, s.mode === "learn" ? "seen" : s.wrong ? "help" : "solo");
  s.finish();
  persist();
  if (s.complete) {
    end(true);
    return;
  }
  s.next();
  round();
}
function end(complete = false) {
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
  if (!s || busy || panel) return;
  const el = document.querySelector<HTMLElement>(
    '[data-choice="' + index + '"]',
  )!;
  if (s.mode === "learn") {
    feedback(name(s.target));
    const spot = el.querySelector<HTMLElement>(".model")!;
    if (!cfg.reduced && studio) {
      studio.paint(spot, spot.dataset.model!, spot.dataset.paint!, 0, 0.22);
      const turn = epoch;
      setTimeout(() => {
        if (epoch === turn)
          studio?.paint(spot, spot.dataset.model!, spot.dataset.paint!);
      }, 370);
    }
    move(
      el,
      [
        { transform: "translateY(0)" },
        { transform: "translateY(-9px)" },
        { transform: "translateY(0)" },
      ],
      350,
    );
    void audio.say(s.target);
    return;
  }
  if (s.mode === "basket" && !selected) {
    feedback(voices.pick.text);
    void audio.say("pick");
    return;
  }
  if (s.items[index].color !== s.target) {
    if (!s.wrong) addTotal(s.target, "trials");
    s.miss();
    addTotal(s.target, "wrong");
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
    void audio.say(model ? "model" : voiceId());
    return;
  }
  busy = true;
  const serial = epoch;
  audio.stop();
  audio.chime();
  const phrase = ["good", "found", "great", "bravo"][celebration++ % 4];
  feedback(voices[phrase].text);
  if (s.mode === "basket") dropIn(document.querySelector(".source")!, el);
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
      rows.reduce((a, c) => a + report[c]![k], 0);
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
      ["Renk tanıtımı", sum("seen")],
    ]
      .map(([l, n]) => "<div><b>" + n + "</b><span>" + l + "</span></div>")
      .join("") +
    "</div>" +
    (rows.length
      ? "<table><caption>Renk bazında sonuçlar</caption><thead><tr><th>Renk</th><th>Bağımsız</th><th>İpuçlu</th><th>Yanlış</th><th>Tanıtım</th></tr></thead><tbody>" +
        rows
          .map(
            (c) =>
              "<tr><th>" +
              swatch(c) +
              name(c) +
              "</th>" +
              (["solo", "help", "wrong", "seen"] as const)
                .map(
                  (k) =>
                    "<td>" +
                    report[c]![k] +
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
    reportBlock(report) +
    btn("menu", "Oyun menüsü", "primary", "grid") +
    "</main>";
}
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
    "<label>Ses seviyesi <output>" +
    cfg.volume +
    '%</output><input type="range" min="0" max="100" name="volume" value="' +
    cfg.volume +
    '"></label></div><details><summary>Kaydedilen ilerleme</summary>' +
    reportBlock(total) +
    '</details><p class="validation" role="alert">' +
    message +
    '</p></div><div class="dialog-foot">' +
    (session
      ? "<small>Etkinlik ayarları sonraki oturumda uygulanır.</small>"
      : "") +
    '<button class="primary" type="submit">' +
    icon("check", 18) +
    " Ayarları kaydet</button></div></form>";
  document.body.append(dlg);
  dlg.addEventListener("close", () => {
    panel = undefined;
    dlg.remove();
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
    cfg = {
      colors: chosen,
      mode,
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
      if (!busy) void audio.say(voiceId());
      break;
    case "end":
      if (!busy) end();
      break;
    case "next":
      if (session && !busy) advance();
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
  document.querySelectorAll<HTMLElement>(".model").forEach((el) => {
    el.innerHTML =
      '<i class="flat ' +
      (el.dataset.model === "basket" ? "flat-basket" : "") +
      '" style="--color:' +
      el.dataset.paint +
      '"></i>';
  });
});
window.addEventListener("pagehide", () => audio.stop());
audio.volume(cfg.volume);
document.documentElement.classList.toggle("reduced", cfg.reduced);
menu();
