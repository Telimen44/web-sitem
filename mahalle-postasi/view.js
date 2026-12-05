import { paths, pictureOptions } from "./lesson.js";

const icons = {
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  ear: '<path d="M8 19c0-4 4-4 4-7.5a2 2 0 1 0-4 0M5 10a7 7 0 1 1 10 6c-1.7.8-2.4 1.8-2.7 3a3.7 3.7 0 0 1-7.3-.5"/>',
  card: '<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M14.6 14.8v-5m-.1 1a2.5 2.5 0 1 0 0 3.2"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  muted: '<path d="M11 5 6 9H3v6h3l5 4zM16 9l5 6m0-6-5 6"/>',
  motion: '<path d="M2 12h3l3-6 4 12 4-12 3 6h3"/>',
  calm: '<path d="M2 12h5l2-3 3 6 3-6 2 3h5"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6 6-6-6 6-6"/>',
  undo: '<path d="m9 14-5-5 5-5m-5 5h10a5 5 0 0 1 0 10h-4"/>',
  erase: '<path d="m4 13 8-9a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-7 8H9l-5-5a1.5 1.5 0 0 1 0-2Zm4-4 8 8m-3 3h8"/>',
  home: '<path d="m3 11 9-8 9 8m-16-1v10h5v-6h4v6h5V10"/>',
  replay: '<path d="M4 10a8 8 0 1 1 0 4m0-9v5h5"/>',
  touch: '<path d="M7 9V6a2 2 0 0 1 4 0v6-1a2 2 0 0 1 4 0v1a2 2 0 0 1 3 1 2 2 0 0 1 3 1v2a6 6 0 0 1-6 6h-2a5 5 0 0 1-4-2l-5-6a2 2 0 0 1 3-2l2 2V9M4 6V4m11 2V4m-6-3v1"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
  bell: '<path d="M5 17h14l-2-4V9a5 5 0 0 0-10 0v4zm5 3a2 2 0 0 0 4 0"/>',
  silent: '<path d="M4 4l16 16M8 8a4 4 0 0 1 9 1v4m-1 4H5l2-4v-1m3 8a2 2 0 0 0 4 0"/>',
  bulb: '<path d="M9 18h6m-5 3h4M8 15c0-2-2-2.5-2-5a6 6 0 1 1 12 0c0 2.5-2 3-2 5z"/>'
};

export const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;

export function button(action, label, symbol, classes = "", extra = "") {
  return `<button type="button" data-action="${action}" class="control ${classes}" ${extra}>${icon(symbol)}<span>${label}</span></button>`;
}

const image = (file, alt = "", classes = "") => `<img class="${classes}" src="./art/${file}" alt="${alt}" draggable="false">`;
export const instruction = (cue, target) => cue.text.replace(/\p{L}+/gu, word =>
  word === target ? `<span class="target-letter">${word}</span>` : word);

export function menuView() {
  return `
    <section class="menu">
      <div class="menu-copy">
        <div>
          <h1 id="screen-title" tabindex="-1">Mahalle<br class="title-break"> Postası</h1>
          <p class="subtitle">Oku, Yaz, Teslim Et</p>
        </div>
        <div class="choices" aria-label="Öğretim yolu">
          ${Object.entries(paths).map(([key, path]) => `
            <div class="choice choice--${key}">
              <button type="button" class="choice-start" data-action="start" data-path="${key}">
                <span class="choice-icon">${icon(path.icon)}</span>
                <span>${path.title}</span>
                <span class="choice-arrow">${icon("arrow")}</span>
              </button>
              <button type="button" class="choice-audio" data-action="preview" data-path="${key}" aria-label="${path.name} açıklamasını dinle">${icon("volume")}</button>
            </div>`).join("")}
        </div>
        <div class="menu-links">
            <a class="site-link" href="../index.html">${icon("back")} Oyunlar</a>
            <button type="button" class="site-link teacher-link" data-action="teacher">${icon("card")} Öğretmen menüsü</button>
        </div>
      </div>
      <div class="menu-art" aria-hidden="true">
        ${image("mahalle.webp", "", "street-art")}
        ${image("postaci.webp", "", "menu-postman")}
      </div>
    </section>`;
}

function parcel(classes = "", ink = "") {
  return `<span class="parcel ${classes}" aria-hidden="true">
    <span class="parcel-shadow"></span>
    <span class="parcel-side"></span>
    <span class="parcel-front"><span class="parcel-address">${ink
      ? `<img src="${ink}" alt="" draggable="false">` : icon("mail")}</span></span>
    <span class="parcel-lid"></span>
  </span>`;
}

const locationNames = {
  post: "Posta noktası", school: "Okul", market: "Market",
  ela: "Ela", ali: "Ali", baba: "Baba"
};

export function facade(location, name = locationNames[location]) {
  return `<span class="facade" data-location="${location}">
    ${image(`cephe-${location}.webp`)}
    <span class="facade-name">${name}</span>
  </span>`;
}

export function postman() {
  return `<div class="postman"><span class="postman-art">${image("postaci.webp")}<span class="postman-mouth"></span></span></div>`;
}

const deliveryLocations = {
  "ela-note": "school", "ela-ali-note": "school", "ali-sut": "market",
  "ela-elma": "ela", "ela-canta": "ela", "ali-canta": "ali", "ela-paket": "ela", "ela-raf": "ela",
  "build-baba": "baba", "word-baba": "baba", "word-süt": "market", "word-elma": "market"
};

export function deliveryScene(arrived = false, location = "post", item = "parcel", ink = "") {
  return `<div class="delivery-scene ${arrived ? "arrived" : ""}">
    ${image("mahalle.webp", "", "delivery-street")}
    ${image("posta-arabasi.webp", "Posta arabası", "post-van")}
    <div class="delivery-destination">
      ${facade(location)}
      <span class="door-delivery" aria-hidden="true">${item === "letter" ? icon("mail") : parcel("", ink)}</span>
    </div>
    ${ink ? `<img class="delivered-label" src="${ink}" alt="Yazdığın etiket" draggable="false">` : ""}
    <span class="delivered-mark">${icon("check")}<span>Teslim edildi</span></span>
  </div>`;
}

function introView(lesson, path) {
  const { picture, examples, contexts } = lesson.intro[path];
  const card = lesson.parts ? `<div class="match-letter">${cardLetter(lesson.target)}</div>`
    : `<div class="letter-card"><canvas role="img" aria-label="${lesson.lower ? "Büyük" : "Küçük"} ${lesson.target}"></canvas></div>`;
  if (contexts) return `<div class="context-intro">
    ${card}
    <div class="context-words">${contexts.map(({ word }, index) => `
      <button type="button" class="control context-word" data-action="example" data-option="${index}">
        ${icon("volume")}<span class="target-letter">${word.replace(lesson.target, `<mark>${lesson.target}</mark>`)}</span>
      </button>`).join("")}</div>
  </div>`;
  if (lesson.closedFrom) return `<div class="syllable-closure">
    <span class="target-letter">${lesson.closedFrom}</span>${icon("arrow")}${card}
  </div>`;
  if (lesson.parts) return card;
  if (examples) {
    return `<div class="intro-pair intro-examples">
      ${examples.map(({ file, word }, index) => `
        <button type="button" class="picture-card example-card" data-action="example" data-option="${index}" aria-label="${word} sözcüğünü dinle">
          ${image(file)}
          <span class="example-caption">${icon("volume")}</span>
        </button>`).join("")}
      ${card}
    </div>`;
  }
  if (!picture) return card;
  return `<div class="intro-pair">
    <figure class="picture-card">${image(picture.file, picture.word)}</figure>
    ${card}
  </div>`;
}

const cardLetter = value => `<span class="card-letter target-letter">${value}</span>`;
const wordPicture = target => `<span class="word-picture word-picture--${target}" aria-hidden="true"></span>`;
const sentenceScene = (scene, other = false) =>
  `<span class="sentence-scene scene--${scene}${other ? " scene--other" : ""}" aria-hidden="true"></span>`;
const sentenceLabel = text => `<p class="sentence-label target-letter">${text.split(/(?<=\.) /u)
  .map(line => `<span>${line}</span>`).join(" ")}</p>`;

function demoView(mode) {
  const order = mode === "order";
  const sound = mode === "sound";
  return `<div class="card-board demo-board demo-board--${mode}" aria-hidden="true">
    <div class="demo-lead">${icon(order ? "card" : sound ? "ear" : "volume")}</div>
    <div class="card-row">
      ${["mail", "card"].map((symbol, index) => `<div class="card-tile demo-tile">
        ${icon(sound ? "volume" : symbol)}
        ${order ? `<span class="demo-number">${index + 1}</span>` : ""}
        ${!sound ? `<span class="demo-touch">${icon("touch")}</span>` : `<span class="demo-confirm">${icon("check")}</span>`}
      </div>`).join("")}
    </div>
  </div>`;
}

function combineView(flow) {
  const { lesson, partsUsed, partHint } = flow;
  const wideSentence = lesson.parts.length > 3 || lesson.parts.some(part => part.length > 6);
  const style = lesson.sentence ? (wideSentence ? "sentence-order sentence-order--wide" : "sentence-order")
    : lesson.parts.length > 3 ? "long-word-order"
      : flow.path === "basara" && lesson.word === "build" && lesson.parts.length === 3 ? "word-chunks" : "";
  return `<div class="card-board combine-board ${style}">
    ${lesson.sentence ? sentenceScene(lesson.sentence) : ""}
    <div class="join-slots" aria-label="Birleştirilecek kartlar">
      ${lesson.parts.map((part, index) => `<span class="join-slot${index < partsUsed ? " filled" : ""}">${index < partsUsed ? cardLetter(part) : ""}</span>`).join("")}
    </div>
    <div class="card-row card-controls" style="--cards: ${lesson.parts.length}">
      ${(flow.partOrder ?? lesson.parts.map((_, i) => i)).map(index => `
        <button type="button" class="card-tile${partHint && partsUsed === index ? " card-tile--hint" : ""}"
          data-action="part" data-option="${index}" ${index < partsUsed ? "disabled" : ""}>
          ${cardLetter(lesson.parts[index])}
        </button>`).join("")}
    </div>
  </div>`;
}

function matchView(flow) {
  const { lesson, round } = flow;
  if (lesson.sentence) return `<div class="card-board sentence-board">
    ${sentenceLabel(lesson.target)}
    <div class="card-row card-controls">${round.options.map((target, index) => `
      <button type="button" class="card-tile scene-option${round.hinted && target === lesson.target ? " card-tile--hint" : ""}"
        data-action="answer" data-option="${index}" aria-label="${index === 0 ? "Soldaki sahne" : "Sağdaki sahne"}">
        ${sentenceScene(lesson.sentence, target !== lesson.target)}</button>`).join("")}
    </div></div>`;
  if (lesson.word) return `<div class="card-board word-board">
    <div class="match-letter">${cardLetter(lesson.target)}</div>
    <div class="card-row card-controls">${round.options.map((target, index) => `
      <button type="button" class="card-tile word-option" data-action="answer" data-option="${index}"
        aria-label="${index === 0 ? "Soldaki resim" : "Sağdaki resim"}">${wordPicture(target)}</button>`).join("")}</div>
    </div>`;
  const sound = lesson.match === "sound";
  const audioItem = lesson.contextTarget ? "sözcüğü" : "sesi";
  const labeled = flow.task?.variant === "label";
  return `<div class="card-board match-board${labeled ? " match-board--label" : ""}">
    ${sound ? `<div class="match-letter">${cardLetter(flow.matchTarget)}</div>` : `<div class="match-listen-mark" aria-hidden="true">${icon("ear")}</div>`}
    <div class="card-row card-controls">
      ${round.options.map((letter, index) => {
        const style = round.hinted && letter === flow.matchTarget ? " card-tile--hint" : "";
        if (!sound) return `
          <button type="button" class="card-tile${style}" data-action="answer" data-option="${index}">${pictureOptions[letter] ? image(pictureOptions[letter].file, letter, "foil-picture") : cardLetter(letter)}</button>`;
        const heard = letter === round.heard;
        const side = (labeled ? ["Üstteki", "Alttaki"] : ["Soldaki", "Sağdaki"])[index];
        return `<div class="sound-option${style}${heard ? " sound-option--heard" : ""}">
          <button type="button" class="sound-preview" data-action="sound-option" data-option="${index}"
            aria-label="${side} ${audioItem} dinle" aria-pressed="${heard}">${icon("volume")}</button>
          ${button("answer", `Bu ${audioItem} seç`, "check", "sound-confirm",
            `data-option="${index}" aria-label="${side} ${audioItem} seç" ${heard ? "" : "disabled"}`)}
        </div>`;
      }).join("")}
    </div>
  </div>`;
}

function stageView(flow, label) {
  const { phase, lesson, path } = flow;
  switch (phase) {
    case "parcel":
      return `<div class="desk">
        <button type="button" class="parcel-button" data-action="next" aria-label="Pakete dokun">
          ${parcel()}<span class="touch-hint">${icon("touch")}</span>
        </button>
      </div>`;
    case "opening":
      return `<div class="desk">${parcel("parcel--opening")}</div>`;
    case "intro":
      return introView(lesson, path);
    case "card-demo":
      return demoView(lesson.demo);
    case "combine":
      return combineView(flow);
    case "combined":
      if (lesson.reviewOf) return `<div class="match-letter">${cardLetter(lesson.target)}</div>`;
      if (lesson.word === "teach") {
        if (lesson.sentence) return `<div class="card-board sentence-board">
          <p class="sentence-label target-letter sentence-model"><mark>${lesson.target[0]}</mark>${lesson.target.slice(1).replace(/[,.!?]/g, symbol => `<mark>${symbol}</mark>`)}</p>
          ${sentenceScene(lesson.sentence)}
        </div>`;
        return `<div class="card-board word-board word-model">
          <div class="match-letter">${cardLetter(lesson.target)}</div>
          ${wordPicture(lesson.target)}
        </div>`;
      }
      if (lesson.sentence) return sentenceLabel(lesson.parts.join(" "));
      return `<div class="card-board">
        <div class="joined-card" role="img" aria-label="${lesson.target}">
          <span class="joined-parts card-letter target-letter" aria-hidden="true">
            ${lesson.parts.map(part => `<span>${part}</span>`).join("")}
          </span>
        </div>
      </div>`;
    case "match":
      return matchView(flow);
    case "feedback":
    case "quiz-done":
      return flow.task && phase === "feedback" && flow.round.result === "retry"
        ? lesson.sentence ? sentenceLabel(lesson.target)
          : `<div class="match-letter${lesson.word ? "" : " teaching-card"}">${cardLetter(flow.matchTarget)}</div>`
        : `<div class="match-feedback" aria-hidden="true">${icon(flow.round.result === "retry" ? "ear" : "check")}</div>`;
    case "model":
    case "trace":
    case "write":
      return `<div class="writing-label ${phase === "write" ? "" : "ruled"}">
        <canvas ${phase === "model" ? 'role="img"' : ""} aria-label="${phase === "model" ? "Yazım yönü gösterimi" : phase === "trace" ? "Noktalı yazma etiketi" : "Boş yazma etiketi"}"></canvas>
      </div>`;
    case "label":
      return `<div class="desk">${parcel("parcel--labeled")}
        <img class="label-flight" src="${label}" alt="Yazdığın etiket" draggable="false">
      </div>`;
    case "delivery":
    case "done":
      return deliveryScene(phase === "done", deliveryLocations[lesson.sentence ?? lesson.id], "parcel", label);
  }
}

function actions(flow, teacherPreview) {
  const { phase } = flow;
  if (phase === "label" || phase === "delivery") return button("next", "Devam et", "arrow", "primary");
  if (phase === "trace" || phase === "write") {
    return `
      <div class="edit-controls">
        ${button("undo", "Geri al", "undo", "", "disabled")}
        ${button("clear", "Temizle", "erase", "", "disabled")}
        ${phase === "write" ? button("show-model", "Örneği gör", "bulb") : ""}
      </div>
      ${phase === "trace"
        ? button("next", "Devam et", "arrow", "primary", "disabled")
        : button("send", "Paketi gönder", "mail", "primary")}`;
  }
  if (["intro", "model", "card-demo", "combined"].includes(phase)) return button("next", "Devam et", "arrow", "primary");
  if (phase === "combine" || phase === "match") {
    return button("help", "Yardım", "touch") + (phase === "match" && flow.lesson.word && !flow.lesson.sentence ? "" : button("hint", "İpucu", "bulb"));
  }
  if (phase === "done" || phase === "quiz-done") {
    const canContinue = !teacherPreview && (flow.task || flow.writingHelp || flow.sentenceHinted || flow.hasNextLesson);
    const guestTour = !flow.task && !canContinue;
    return button("replay", "Tekrar Oyna", "replay", canContinue ? "" : "primary")
      + (canContinue ? button("next-lesson", "Sıradaki", "arrow", "primary") : "")
      + (guestTour ? button("tour-guest", "Mahalle Turuna Çık", "arrow", "primary") : "");
  }
  return "";
}

export function activityView(flow, cue, label, studentBadge = "", teacherPreview = false) {
  const { phase, path, lesson } = flow;
  return `
    <section class="activity" data-phase="${phase}">
      <div class="activity-body">
        <aside class="narrator">
          <span class="path-name">${paths[path].name}${teacherPreview ? " · Ders önizlemesi" : ""}</span>
          ${studentBadge ? `<div class="active-student">${studentBadge}</div>` : ""}
          ${flow.task?.review ? '<span class="review-mark">Eski etiket</span>' : ""}
          <div class="speech">
            <h1 id="screen-title" tabindex="-1" aria-live="polite">${instruction(cue, lesson.target)}</h1>
          </div>
          <div class="portrait" aria-hidden="true">
            ${postman()}
          </div>
        </aside>
        <div class="stage stage--${phase}">${stageView(flow, label)}</div>
      </div>
      <div class="activity-footer">
        ${button("menu", teacherPreview ? "Öğretmen menüsü" : "Ana Menü", teacherPreview ? "back" : "home", "menu-button")}
        <div class="stage-actions">${actions(flow, teacherPreview)}</div>
        ${button("listen", "Dinle", "volume", "listen")}
      </div>
    </section>`;
}
