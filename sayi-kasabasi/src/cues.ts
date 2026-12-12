import type { Item, Task } from "./learning.ts"
export const names: Record<Item, string> = {
  apple: "elma",
  pear: "armut",
  seedling: "fidan",
}
export const fixed: Record<string, string> = {
  readIndependent: "Etikete bak. Sepeti etikette yazan miktarda doldur.",
  labelIndependent: "Gruba bak. Bu gruba uygun etiketi seç.",
  singleIndependent: "Tek başına olanı bul.",
  matchIndependent: "Her fidana su ver. Bitirince hazır işaretine dokun.",
  countIndependent: "Daldakini bir kez say. Hazır olduğunda teslim et.",
  sameIndependent: "Ada’nın getirdiğiyle aynı olanı bul.",
  symbolIndependent: "Bir işaretini bul.",
  welcome: "Sayma Bahçesi’ne hoş geldin. Bahçıvan Ada seni bekliyor.",
  next: "Şimdi sıra sende.",
  same: "Elimdekine bakalım. Aynısını bulalım.",
  single: "Burada bir tane var. Burada birkaç tane var. Bir tane olanı bul.",
  match: "Her fidana bir damla su ver. Önce suyu seç, sonra bir fidana dokun.",
  count: "Bir. Bu nesneye bir kez dokunduk. Burada bir tane var.",
  symbol: "Bu, bir rakamı. Bir tane olduğunu gösterir. Bir işaretini bul.",
  read: "Etikette bir yazıyor. Sepete bir tane koy.",
  label: "Burada bir tane var. Bir yazan etiketi seç.",
  write: "Yukarıdan aşağıya doğru çiziyorum. Bu, bir rakamı.",
  writeGuided: "Başlangıç noktasından aşağıya doğru çiz.",
  writeAlone: "Etiketin üzerine bir yaz.",
  retry: "Birlikte bakalım.",
  sameHint: "Elimdeki nesnenin biçimine bak.",
  singleHint: "Tek başına duran gruba bakalım.",
  matchHint: "Henüz sulanmamış fidana bakalım.",
  repeat: "Yönergeyi tekrar dinleyebilirsin.",
  empty: "Sepet boş. İçine bir tane koy.",
  over: "Sepette birkaç tane var. Bize bir tane gerekiyor. Birini bırakıp diğerlerini geri koyalım.",
  one: "Bir.",
  total: "Bir tane oldu.",
  finish: "Hazır olduğunda teslim et.",
  correct: "Tam istediğim gibi. Teşekkür ederim.",
  paired: "Her fidan suyunu aldı.",
  writingHint: "Önce başlangıç noktasına bakalım. Sonra aşağıya doğru çizelim.",
  pause: "Mola zamanı.",
  resume: "Bahçeye dön.",
  play: "Oyuna başla.",
  listen: "Tekrar dinle.",
  hint: "Birlikte yapalım.",
  basket: "Sepet.",
  done: "Hazır.",
  undo: "Geri al.",
  town: "Kasabaya dön.",
  delivery: "Sepet hazır. Bahçemiz büyüyor.",
  take: "Önce bir nesne seç. Sonra sepete dokun.",
  symbolHint: "Uzun, dik duran bir işaretini bul.",
  helpModel: "Beni izle. Sonra birlikte yapacağız.",
  more: "Birden fazla.",
  water: "Su.",
  mark: "Bahçe etiketi.",
}
export function cue(t: Task) {
  if (
    t.phase === "independent" &&
    ["read", "label", "single", "match", "count", "same", "symbol"].includes(
      t.skill,
    )
  )
    return t.skill + "Independent"
  if (t.skill === "make" || t.skill === "transfer")
    return t.skill + "-" + t.item
  if (t.skill === "write" && t.phase !== "model")
    return t.phase === "guided" ? "writeGuided" : "writeAlone"
  return t.skill
}
for (const [id, name] of Object.entries(names)) {
  fixed["make-" + id] =
    "Sepete bir " + name + " koy. Hazır olduğunda teslim et."
  fixed["transfer-" + id] =
    "Bahçe tezgâhına bir " + name + " götürelim. Sepeti sen hazırla."
  fixed["model-" + id] =
    "Bir " + name + " alıyorum. Sepete koyuyorum. Sepette bir tane var."
}
