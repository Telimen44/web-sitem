const vowels = ["a", "e", "ı", "i", "o", "ö", "u", "ü"];

function group(letter, closed, words, skipVowels = "a") {
  return {
    letter,
    units: [...vowels.filter(vowel => !skipVowels.includes(vowel)).map(vowel => letter + vowel), ...closed],
    words
  };
}

export const basaraGroups = [
  group("r", ["ar", "er", "ır", "ir", "or", "ör", "ur", "ür", "kar", "nar", "rar"], [
    { target: "kar", foil: "nar" }, { target: "nar", foil: "kar" },
    { target: "karar", parts: ["ka", "rar"] }
  ]),
  group("k", ["ak", "ek", "ik", "ok", "bak", "kek", "kök"], [
    { target: "kek", foil: "kök" }, { target: "kök", foil: "kek" },
    { target: "kare", parts: ["ka", "re"], foil: "kasa" }
  ]),
  group("ç", ["aç", "iç", "üç", "çöp"], [{ target: "çöp", foil: "kasa" }]),
  group("t", ["at", "et", "ot", "top"], [{ target: "top", foil: "kek" }]),
  group("s", ["as", "es", "is", "üs", "süt"], [{ target: "süt", foil: "nar" }]),
  group("h", ["ah", "oh", "hız"], [{ target: "hız", foil: "kök" }]),
  group("ş", ["aş", "eş", "iş", "şal"], [{ target: "şal", foil: "kasa" }]),
  group("y", ["ay", "ey", "oy", "yaz"], [{ target: "yaz", foil: "kar" }]),
  group("z", ["az", "ez", "iz", "öz", "zil"], [{ target: "zil", foil: "top" }], "aö"),
  group("m", ["em", "im", "mum"], [{ target: "mum", foil: "zil" }]),
  group("d", ["ad", "öd", "dal"], [{ target: "dal", foil: "şal" }], "ı"),
  group("l", ["al", "el", "il", "ol", "öl", "lif"], [{ target: "lif", foil: "dal" }]),
  group("b", ["bal"], [{ target: "bal", foil: "süt" }]),
  group("n", ["an", "en", "in", "on", "ön", "un", "ün", "nal"], [{ target: "nal", foil: "bal" }]),
  group("v", ["ev"], [{ target: "vazo", parts: ["va", "zo"], foil: "mum" }], "aö"),
  group("p", ["ip", "öp", "pil"], [{ target: "pil", foil: "lif" }]),
  group("j", ["jet"], [{ target: "jet", foil: "araba" }], "aı"),
  group("c", ["cam"], [{ target: "cam", foil: "pil" }]),
  group("g", ["gül"], [{ target: "gül", foil: "cam" }]),
  group("f", ["af", "of", "üf", "fil"], [{ target: "fil", foil: "jet" }]),
  {
    letter: "ğ",
    units: [],
    contexts: [
      { target: "ğe", words: ["öğe", "göğe"], foil: "ge", distractors: ["gemi", "gece"] },
      { target: "ğı", words: ["yağı", "ağı"], foil: "gı", distractors: ["gıda", "gıdık"] },
      { target: "ği", words: ["çiçeği", "bebeği"], foil: "gi", distractors: ["giysi", "gitar"] },
      { target: "ğu", words: ["doğu", "tavuğu"], foil: "gu", distractors: ["gurur", "gulet"] },
      { target: "ğü", words: ["ördüğü", "gördüğü"], foil: "gü", distractors: ["güneş", "güvercin"] },
      { target: "dağ", words: ["dağ", "dağda", "dağlar"], foil: "dal", distractors: ["dal", "dallar"] },
      { target: "iğ", words: ["iğne", "iğde"], foil: "in", distractors: ["ince", "inci"] },
      { target: "düğ", words: ["düğme", "düğüm"], foil: "dü", distractors: ["düdük", "düz"] }
    ],
    words: [
      { target: "dağ", foil: "gül" },
      { target: "iğne", parts: ["iğ", "ne"], foil: "mum" },
      { target: "düğme", parts: ["düğ", "me"], foil: "iğne" }
    ]
  }
];
