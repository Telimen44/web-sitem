// Run from the game directory with Node 22.18+. No network requests.
import { readFileSync, writeFileSync, existsSync } from "node:fs"
import { fixed } from "../src/cues.ts"
const ready = new Set(JSON.parse(readFileSync("assets/voices.json", "utf8")))
const speech = (id) =>
  ["correct", "paired", "delivery", "welcome"].includes(id)
    ? "Bahçıvan Ada"
    : "Öğretici"
function stage(id) {
  if (
    id.startsWith("model-") ||
    ["single", "count", "symbol", "write", "one"].includes(id)
  )
    return "Tanıtım ve model"
  if (
    id.includes("Hint") ||
    ["empty", "over", "retry", "helpModel", "take"].includes(id)
  )
    return "Hata düzeltme"
  if (
    [
      "welcome",
      "pause",
      "resume",
      "play",
      "listen",
      "town",
      "undo",
      "done",
      "hint",
    ].includes(id)
  )
    return "Gezinme"
  if (["correct", "paired", "delivery", "total"].includes(id)) return "Sonuç"
  return "Görev ve yönlendirme"
}
const metadata = existsSync("assets/voice/sources.json")
  ? JSON.parse(readFileSync("assets/voice/sources.json", "utf8"))
  : {}
const lines = [
  "# Türkçe ses envanteri",
  "",
  "Ücretli üretim kullanıcı kararıyla bekliyor. Oyun yalnızca yerel, kabul edilmiş dosyaları çalar. Kaynak metin src/cues.ts, etkin kayıt listesi assets/voices.json. Hazır listesi değişince bu belgeyi yeniden üret.",
  "",
  "## Kayıt ve kabul",
  "",
  "1. Aynı Türkçe metinle adayların sayı vurgusu, hız ve düzeltme tonu dinlenir. Ücretli işlem için ayrıca maliyet ve onay gerekir.",
  "2. Seçilen anlatıcının kullanılabilir lisansı, üretim tarihi ve kaynak kimliği her dosya için assets/voice/sources.json içine kaydedilir.",
  "3. WAV ana kaydı dinle; FFmpeg loudnorm ile başlangıç hedefi −18 LUFS, gerçek tepe en çok −1.5 dBTP. Tek kelime kayıtlarını kulakla eşle. MP3 dışa aktar. Kesilme, tıklama, söyleyiş ve sahne senkronunu kontrol et.",
  "4. İncelenen dosyanın kimliğini assets/voices.json listesine ekle ve node --experimental-strip-types tools/audio_inventory.mjs çalıştır.",
  "",
  "## Katalog",
  "",
  "| Kimlik | Metin | Aşama | Bölge | Konuşan | Dosya | Durum | Kaynak ve lisans |",
  "|---|---|---|---|---|---|---|---|",
]
for (const id of ready)
  if (
    !fixed[id] ||
    !existsSync("assets/voice/" + id + ".mp3") ||
    !metadata[id]?.license ||
    !metadata[id]?.source
  )
    throw Error("Eksik metin, lisans veya dosya: " + id)
for (const [id, line] of Object.entries(fixed))
  lines.push(
    "| " +
      [
        id,
        line,
        stage(id),
        "Sayma Bahçesi",
        speech(id),
        "assets/voice/" + id + ".mp3",
        ready.has(id) ? "Dinleme onaylı" : "Üretim bekliyor",
        ready.has(id)
          ? metadata[id].source + " / " + metadata[id].license
          : "Seçim bekliyor",
      ].join(" | ") +
      " |",
  )
lines.push(
  "",
  Object.keys(fixed).length +
    " kayıt planlandı. " +
    ready.size +
    " kayıt kullanıma açık.",
)
writeFileSync("AUDIO_MANIFEST.md", lines.join("\n") + "\n")
