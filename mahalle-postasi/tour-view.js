import { paths } from "./lesson.js";
import { doors, parcels, tourVocabulary } from "./tour.js";
import { button, deliveryScene, facade, icon, postman } from "./view.js?v=ogretmen-2";

function parcelArt(item) {
  if (item === "letter") return `<span class="tour-envelope" aria-hidden="true">${icon("mail")}</span>`;
  return `<span class="word-picture word-picture--${item === "parcel" ? "paket" : "çanta"}" aria-hidden="true"></span>`;
}

function vocabView(word) {
  const item = tourVocabulary[word];
  const entry = parcels[item.item] ?? doors[item.door];
  return `<div class="tour-vocab">
    ${item.item ? parcelArt(item.item) : item.door ? facade(item.door) : `<span class="tour-word-icon">${icon(item.icon)}</span>`}
    <p class="target-letter">${entry ? entry.title + (entry.title !== entry.form && item.item !== "bag" ? " · " + entry.form : "") : item.title}</p>
  </div>`;
}

function choiceView(tour) {
  const { phase, hint, retry } = tour.draft;
  const item = phase === "package";
  const correct = item ? tour.current.item : tour.current.door;
  const shown = hint || tour.attempt.mode === "practice";
  const tried = retry ? tour.attempt.decisions.at(-1)?.option : undefined;
  return `<div class="tour-choices">${(item ? tour.draft.packages : tour.draft.addresses).map(option =>
    `<button type="button" class="card-tile tour-choice${shown && option === correct ? " card-tile--hint" : ""}${option === tried ? " tour-choice--retry" : ""}" data-action="tour-choice" data-tour-option="${option}" ${item ? "" : `aria-label="${doors[option].name}"`}>
      ${item ? parcelArt(option) + `<span class="target-letter">${parcels[option].title}</span>` : facade(option)}
    </button>`).join("")}</div>`;
}

function routeProgress(tour) {
  if (tour.stops.length < 2) return "";
  return `<ol class="tour-progress" aria-label="Teslimat durakları">${tour.stops.map((_, index) => {
    const delivered = tour.attempt.delivered?.includes(index);
    const current = !delivered && index === tour.draft.stop + (tour.draft.phase === "delivery" ? 1 : 0);
    return `<li class="${delivered ? "stop-done" : current ? "stop-current" : ""}" ${current ? 'aria-current="step"' : ""}>
      ${icon(delivered ? "check" : current ? "arrow" : "clock")}
      <span>${index + 1}. durak <strong>${delivered ? "Teslim edildi" : current ? "Sırada" : "Bekliyor"}</strong></span>
    </li>`;
  }).join("")}</ol>`;
}

export function tourView(tour, studentBadge, preview) {
  const { phase, word, noteOpen } = tour.draft;
  const choice = phase === "package" || phase === "address";
  const showNote = phase !== "vocab";
  const { mode, result, round } = tour.attempt;
  const next = phase === "finished" ? "Turu tekrar oyna" : phase !== "result" ? "Devam et"
    : mode === "practice" ? "Yeni nota geç"
      : mode === "independent" && result === "assisted" ? "Alıştırmaya geç" : round === 2 ? "Turu tamamla" : "Sıradaki tur";
  return `<section class="tour-page">
    <div class="tour-heading">
      <div class="tour-speaker" aria-hidden="true">${postman()}</div>
      <div>
        <span class="path-name">${paths[tour.path].name}${preview ? " · Önizleme" : ""}</span>
        <h1 id="screen-title" tabindex="-1">${tour.voice().text}</h1>
      </div>
      ${studentBadge ? `<div class="tour-student">${studentBadge}</div>` : ""}
      ${routeProgress(tour)}
      ${phase === "address" ? `<span class="tour-carry">Elindeki ${parcels[tour.current.item].title.toLocaleLowerCase("tr")}</span>` : ""}
    </div>
    <div class="tour-body">
      ${showNote ? `<div class="tour-note-bar">${button("tour-note", noteOpen ? "Notu gizle" : "Notu göster", "card", "", `aria-expanded="${noteOpen}" aria-controls="tour-note"`)}</div>
        <div class="tour-note target-letter" id="tour-note" ${noteOpen ? "" : "hidden"}>${tour.note().map(line => `<p>${line.text}</p>`).join("")}</div>` : ""}
      ${phase === "vocab" ? vocabView(word) : choice ? choiceView(tour)
        : ["delivery", "result", "finished"].includes(phase) ? `<div class="tour-delivery">${deliveryScene(phase !== "delivery", tour.current.door, tour.current.item)}</div>` : ""}
    </div>
    <div class="tour-footer">
      ${button("tour-exit", "Geri dön", "back")}
      ${choice ? button("tour-hint", "İpucu", "bulb") : button("tour-next", next, "arrow", "primary")}
      ${button("tour-listen", "Dinle", "volume", "listen")}
    </div>
  </section>`;
}
