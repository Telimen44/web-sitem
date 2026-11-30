import { lira } from "./catalog.ts";
import type { Phase } from "./game.ts";

const lines = {
  shop: "Listendeki ürünü bul. Önce ürüne, sonra sepete dokun.",
  scan: "Hoş geldin! Ürünlerini tek tek kasaya koyabilirsin.",
  change: "Sana ne kadar para üstü vermeliyim?",
  review: "İşte para üstün. Birlikte kontrol edelim mi?",
  bag: "Alışverişini tamamladın. Şimdi ürünlerini poşete koyabilirsin!"
};

export const cashierClips = (...ids: string[]) => ids.map(id => `cashier/${id}`);

// Turkish omits "bir" before yüz and bin, but includes it in other positions.
export function spokenAmount(amount: number): string[] {
  const thousands = Math.floor(amount / 1000);
  const hundreds = Math.floor(amount / 100) % 10;
  const rest = amount % 100;
  const parts: number[] = [];
  if (thousands) {
    if (thousands > 1) parts.push(thousands);
    parts.push(1000);
  }
  if (hundreds) {
    if (hundreds > 1) parts.push(hundreds);
    parts.push(100);
  }
  if (rest >= 20) {
    parts.push(rest - rest % 10);
    if (rest % 10) parts.push(rest % 10);
  } else if (rest || !parts.length) {
    parts.push(rest);
  }
  return parts.map(part => `number-${part}`);
}

export function cashierDialogue(phase: Phase, total: number) {
  if (phase === "pay") return {
    text: `Toplam ${lira(total)} tuttu. Ödeme yapabilir misin?`,
    clips: total >= 5 && total <= 200 && total % 5 === 0
      ? cashierClips(`pay-total-${total}`)
      : cashierClips("pay-start", ...spokenAmount(total), "pay-end")
  };
  if (phase === "shop" || phase === "scan" || phase === "change" || phase === "review" || phase === "bag") {
    return { text: lines[phase], clips: cashierClips(phase) };
  }
}

const errorClips = new Map([
  ["Raftan bir ürün seç.", "error-shelf"],
  ["Bu ürün listemizde yok. Listemize tekrar bakalım.", "error-list"],
  ["Bu ürünü zaten taşıdın.", "error-transfer"],
  ["Önce tüm ürünleri okut.", "error-scan"],
  ["Biraz daha para gerekiyor. Cüzdanına tekrar bak.", "error-short"],
  ["Toplamı geçtin. Verdiğin paralardan birini geri alabilirsin.", "error-over"],
  ["Bu görevde para üstü alacağız. Annenin verdiği parayı kullan.", "error-tender"],
  ["Kasada bu ödeme için uygun para üstü yok. Verdiğin paraları değiştirebilirsin.", "error-drawer"],
  ["Önce ödemeyi tamamla.", "error-pay"],
  ["Birlikte kontrol edelim. Önerilen para ile alışveriş tutarını topla.", "error-review"]
]);

export function cashierFeedback(message: string, total: number, paid: number) {
  const clip = errorClips.get(message);
  if (clip) return cashierClips(clip);
  if (message.startsWith("Sepetinde ")) return cashierClips("error-extra");
  if (message.endsWith(" yapmak için ne kadar gerekir?")) {
    return cashierClips(...spokenAmount(total), "error-change-first", ...spokenAmount(paid), "error-change-end");
  }
  return [];
}
