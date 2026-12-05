import { paths } from "./lesson.js";
import { assignmentSkills, avatars, deliveryLessons, evidence, historyFor, readRecord, skillNames, teachingLevels, wordSkill } from "./students.js?v=ogretmen-2";
import { button, icon } from "./view.js?v=ogretmen-2";
import { readTour, tourSummary } from "./tour.js";

const escape = value => String(value).replace(/[&<>"']/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const wordMode = { build: "Kur", read: "Oku", teach: "Dinle ve incele" };

export function badge(student) {
  return `<span class="student-emblem" aria-hidden="true">${avatars[student.avatar].symbol}</span><span>${escape(student.name)}</span>`;
}

export function studentPicker(path, roster) {
  return `<section class="students-page">
    <div class="panel-heading">
      <div><p class="path-name">${paths[path].name}</p><h1 id="screen-title" tabindex="-1">Kartını seç</h1></div>
      ${button("menu", "Ana Menü", "home")}
    </div>
    <div class="student-grid">
      ${roster.map(student => `<button type="button" class="student-card" data-action="select-student"
        data-student="${escape(student.id)}">${badge(student)}</button>`).join("")}
    </div>
    ${button("guest", "Kart olmadan oyna", "arrow", "guest-link")}
  </section>`;
}

export function courseView(student, path, title, deliveries, canContinue) {
  return `<section class="students-page course-page">
    <div class="panel-heading">
      <div><p class="path-name">${paths[path].name}</p>
        <h1 id="screen-title" tabindex="-1">${deliveries ? "Bir teslimat seç" : title}</h1></div>
      ${deliveries || path === "sound" ? button(deliveries ? "course-complete" : "menu",
        deliveries ? "Geri" : "Ana Menü", deliveries ? "back" : "home") : ""}
    </div>
    <div class="course-body">
      <p class="course-student">${badge(student)}</p>
      ${deliveries ? `<div class="course-controls">
        <label class="teacher-field">Teslimat
          <select data-course-delivery>${deliveries.map(lesson => `<option value="${escape(lesson.id)}">${escape(lesson.target)} · ${wordMode[lesson.word] ?? "Yaz"}</option>`).join("")}</select>
        </label>
        ${button("course-delivery", "Teslimata başla", "arrow", "primary")}
      </div>` : path === "sound" ? `<div class="course-controls">
        ${button("course-tour", "Mahalle Turuna Çık", "arrow", "primary")}
        ${button("course-replay", "Teslimatları tekrar et", "replay")}
        ${button("course-review", "Eski etiketleri çalış", "card")}
      </div>` : `<div class="course-controls">
        ${canContinue ? button("basara-groups", "r grubuna geç", "arrow", "primary") : ""}
        ${canContinue ? "" : button("course-tour", "Mahalle Turuna Çık", "arrow", "primary")}
        ${button("course-replay", "Teslimatları tekrar et", "replay")}
        ${button("menu", "Ana Menü", "home")}
      </div>`}
    </div>
  </section>`;
}

function teacherSummary(record, target) {
  const lines = [];
  const contextUnit = target.length > 1 ? "hece" : "harf";
  for (const [skill, verb, error] of [
    ["sound-to-text", "Duyduğu ‘%’ için yazılı kartı", "Duyduğu ‘%’ sesini yazılı seçenekler arasında karıştırdı."],
    ["text-to-sound", "Yazılı ‘%’ için doğru sesi", "Yazılı ‘%’ kartını doğru sesle eşleştiremedi."],
    ["word-recognition", `Duyduğu sözcükteki ‘%’ için ${contextUnit} kartını`, "Duyduğu sözcük için ‘%’ kartını karıştırdı."]
  ]) {
    const item = historyFor(record, target, skill).at(-1);
    if (!item) continue;
    const subject = verb.replace("%", target);
    const correct = evidence(record, target, skill).size;
    if (item.outcome === "practice") {
      lines.push(`${subject} öğretim ipucuyla seçti.`);
    } else if (item.outcome === "incorrect") {
      lines.push(error.replace("%", target));
    } else {
      lines.push(`${subject} bağımsız seçti.`);
    }
    if (correct) lines.push(`${skillNames[skill]} için ${correct} farklı soruda bağımsız doğru yanıtı var.`);
  }
  const writing = historyFor(record, target, "writing");
  const last = writing.filter(item => !item.direction).at(-1);
  if (last?.outcome === "practice") lines.push("Yazma alıştırmasını tamamladı.");
  if (last?.outcome === "uncertain") lines.push("Son yazı belirsiz kaldı. Yeni etiketle tekrar deniyor.");
  if (last?.outcome === "incorrect") lines.push("Son yazıdan sonra yazım gösterimi tekrarlandı.");
  const count = evidence(record, target, "writing").size;
  if (count) lines.push(`‘${target}’ yazısı ${count} ayrı yoklamada bağımsız doğrulandı.`);
  if (writing.filter(item => item.direction).at(-1)?.direction === "revisit") lines.push("Noktalı örnekte yazım yönü yeniden gösterildi.");
  if (!lines.length) lines.push(record.introduced.includes(target) ? "Hedef tanıtıldı. İlk alıştırma sürüyor." : "Bu hedefte henüz gözlem yok.");
  return `<ul class="teacher-summary">${lines.map(line => `<li>${escape(line)}</li>`).join("")}</ul>`;
}

export function teacherView(roster, selection, message) {
  const { id, path, level, target, skill } = selection;
  const record = id ? readRecord(id, path) : null;
  const levels = teachingLevels(path);
  const group = levels.find(item => item.id === level);
  const lesson = group.lessons.find(item => item.id === target);
  const skills = assignmentSkills(path, lesson, record ?? { introduced: [] });
  const selectedWordSkill = lesson.word && wordSkill(lesson);
  const wordHistory = record && selectedWordSkill ? historyFor(record, lesson.target, selectedWordSkill) : [];
  const options = (values, selected) => values.map(([value, name]) =>
    `<option value="${escape(value)}"${value === selected ? " selected" : ""}>${escape(name)}</option>`).join("");
  return `<section class="teacher-page">
    <div class="panel-heading">
      <h1 id="screen-title" tabindex="-1">Öğretmen menüsü</h1>
      ${button("menu", "Ana Menü", "home")}
    </div>
    <div class="teacher-columns">
      <section class="teacher-card assign-card">
        <h2>Seviyeden başlat</h2>
        <div class="teacher-fields">
          <label class="teacher-field">Öğrenci
            <select data-teacher="id">${options([
              ["", "Kart olmadan dene"], ...roster.map(student => [student.id, student.name])
            ], id)}</select>
          </label>
          <label class="teacher-field">Öğretim yolu
            <select data-teacher="path">${options(Object.entries(paths).map(([key, value]) => [key, value.name]), path)}</select>
          </label>
          <label class="teacher-field">Seviye
            <select data-teacher="level">${options(levels.map(item => [item.id, item.name]), level)}</select>
          </label>
          <label class="teacher-field">Hedef
            <select data-teacher="target">${options(group.lessons.map(lesson => [lesson.id, lesson.word
              ? `${lesson.target} · ${wordMode[lesson.word]}` : lesson.target]), target)}</select>
          </label>
          <label class="teacher-field">Görev
            <select data-teacher="skill">${options(skills.map(item => [item, item === "writing" ? "Tanıtım ve teslimat" : skillNames[item]]), skill)}</select>
          </label>
        </div>
        <div class="teacher-actions">
          ${record ? button("assign", "Öğrenciyi buradan başlat", "arrow", "primary") : ""}
          ${button("lesson-preview", "Dersi önizle", "card", record ? "" : "primary")}
        </div>
        <p class="teacher-message">${record ? "Öğrencinin sıradaki görevi bu seçimden açılır."
          : "Dersi denemek için kart gerekmez. İlerleme kaydı için bir öğrenci kartı oluştur."}</p>
        ${record ? `
          <div class="summary-box">${lesson.sentence ? sentenceSummary(record, path, lesson.target) : lesson.word ? `<p>${wordHistory.some(item => item.outcome === "correct")
            ? "Yazılı etiketi bağımsız olarak doğru resimle eşleştirdi."
            : wordHistory.some(item => item.outcome === "practice") ? lesson.reviewOf ? "Heceyi hatırladı."
              : lesson.word === "teach" ? "Bütün sözcük çalışmasını tamamladı." : "Sözcüğü kurdu."
              : wordHistory.length ? "Sözcüğü okuma denemesi sürüyor." : "Bu hedefte henüz gözlem yok."}</p>` : teacherSummary(record, target)}
            ${record.current ? `<p>Açık görev <strong>${escape(record.current.target)} · ${skillNames[record.current.skill]}</strong></p>` : ""}
          </div>
        ` : ""}
        <div class="teacher-tour">
          ${button("tour-teacher", "Mahalle turunu önizle", "arrow", "", `data-path="${path}"`)}
          ${record ? tourOverview(readTour(id, path)) : ""}
        </div>
      </section>
      <form class="teacher-card create-card" data-form="student">
        <h2>Öğrenci kartı oluştur</h2>
        <label class="teacher-field">Kısa ad veya takma ad
          <input name="name" maxlength="24" required autocomplete="off" placeholder="Örn. Deniz">
        </label>
        <fieldset class="avatar-picker">
          <legend>Simge</legend>
          <div>${Object.entries(avatars).map(([id, avatar], index) => `
            <label>
              <input type="radio" name="avatar" value="${id}" ${index === 0 ? "checked" : ""}>
              <span class="student-emblem" aria-hidden="true">${avatar.symbol}</span>
              <span>${avatar.name}</span>
            </label>`).join("")}</div>
        </fieldset>
        <button type="submit" class="control">${icon("card")} Kart oluştur</button>
        <p class="teacher-message" role="status">${escape(message)}</p>
      </form>
    </div>
  </section>`;
}

function tourOverview(record) {
  if (!record.attempts.length) return "";
  const summary = tourSummary(record);
  return `<div class="summary-box tour-summary">
    <h3>Mahalle turu</h3>
    <ul>${[["package", "Paket seçimi"], ["address", "Adres seçimi"], ["order", "Sıralama"]].map(([skill, title]) => {
      const { correct, errors, assisted } = summary[skill];
      return `<li><strong>${title}</strong> · ${correct} bağımsız, ${errors} yanlış, ${assisted} yardımlı</li>`;
    }).join("")}</ul>
  </div>`;
}

function sentenceSummary(record, path, target) {
  const activities = deliveryLessons(path).filter(lesson => lesson.sentence && lesson.target === target);
  return `<ul class="teacher-summary">${activities.map(lesson => {
    const skill = wordSkill(lesson);
    const observations = historyFor(record, target, skill);
    const independent = evidence(record, target, skill).size;
    const practice = observations.filter(item => item.outcome === "practice").length;
    return `<li><strong>${skillNames[skill]}</strong> · ${lesson.word === "teach" ? `${practice} alıştırma` : `${independent} bağımsız, ${practice} ipuçlu`}</li>`;
  }).join("")}</ul>`;
}
