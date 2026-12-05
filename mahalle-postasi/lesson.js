import { basaraGroups } from "./basara-groups.js";

const cue = (text, file, spoken = text) => ({ text, file, spoken });

export const paths = {
  sound: {
    name: "Ses Temelli",
    title: "Ses Temelli Oyna",
    icon: "ear",
    menu: cue("Bir sözcüğü dinle. Başındaki sesi bul.", "menu-ses")
  },
  basara: {
    name: "Hece Temelli · Basara",
    title: "Hece Temelli Oyna · Basara",
    icon: "card",
    menu: cue("Önce ünlü sesleri öğrenelim. İlk sesimiz a.", "menu-basara")
  }
};

export const common = {
  parcel: cue("Pakete dokun", "paket"),
  trace: cue("Üzerinden geç", "uzerinden-gec"),
  next: cue("Oka dokun", "oka-dokun"),
  send: cue("Paketi gönder", "gonder"),
  delivery: cue("Paket yola çıktı", "yolda"),
  done: cue("Paket teslim edildi", "teslim"),
  pickHelp: cue("Kartlardan birine dokun", "kartlardan-biri"),
  orderHelp: cue("Soldaki karttan başla", "soldaki-kart"),
  otherCard: cue("Diğer karta dokun", "diger-kart"),
  soundHelp: cue("Hoparlöre dokun. Uygunsa onaya dokun.", "hoparlor-onay"),
  retry: cue("Bir daha dinle", "bir-daha-dinle"),
  matched: cue("Eşleşti", "eslesti"),
  quizDone: cue("Alıştırma tamamlandı", "alistirma-bitti")
};

export const firstLesson = {
  id: "a",
  target: "a",
  intro: {
    sound: {
      cue: cue("Sözcüğün başını dinle", "a-araba", "Araba. Başında a sesi var."),
      picture: { file: "araba.webp", word: "Araba" }
    },
    basara: {
      cue: cue("Bu küçük a. Sesini dinle.", "a-kucuk"),
      sound: cue("a", "a-sesi", "A.")
    }
  },
  model: cue("Yazılışına bak", "yazilisa-bak"),
  write: cue("Şimdi a yaz", "a-yaz"),
  // Her çizgi bir başlangıç noktasıyla açılır. Altı sayı Bézier eğrisini, iki sayı düz çizgiyi tanımlar.
  glyph: [
    [[76, 19], [51, 3, 20, 24, 20, 50], [20, 76, 51, 97, 76, 81]],
    [[76, 15], [76, 86]]
  ]
};

export const prompts = {
  demoOrder: cue("Kartlara sırayla dokun", "kartlara-sirayla"),
  demoPick: cue("Dinle. Sonra bir karta dokun.", "dinle-karta-dokun"),
  demoSound: common.soundHelp,
  combine: cue("Kartları birleştir", "kartlari-birlestir"),
  combined: cue("Heceyi dinle", "heceyi-dinle"),
  writeSyllable: cue("Duyduğun heceyi yaz", "heceyi-yaz"),
  matchText: cue("Duyduğun kartı seç", "duydugun-kart"),
  matchSound: cue("Bu harfin sesini bul", "harfin-sesini-bul")
};

export const sounds = {
  a: firstLesson.intro.basara.sound,
  e: cue("e", "e-sesi", "E."),
  an: cue("an", "an-sesi", "An."),
  na: cue("na", "na-sesi", "Na.")
};

const letterN = {
  id: "n",
  target: "n",
  intro: {
    sound: {
      cue: cue("Sözcüklerin başını dinle", "baslarini-dinle", "Başlarını dinle."),
      examples: [
        { file: "nar.webp", word: "nar", audio: cue("Nar", "n-nar", "Nar.") },
        { file: "nine.webp", word: "nine", audio: cue("Nine", "n-nine", "Nine.") }
      ]
    }
  },
  model: firstLesson.model,
  write: cue("Şimdi n yaz", "n-yaz", "Nar sözcüğünün başındaki sesi yaz."),
  glyph: [
    [[25, 15], [25, 86], [25, 35], [38, 8, 75, 4, 75, 49], [75, 86]]
  ],
  directions: [[0.2, 0.59, 0.94]]
};

const letterE = {
  id: "e",
  target: "e",
  intro: {
    basara: { cue: cue("Bu küçük e. Sesini dinle.", "e-kucuk"), sound: sounds.e },
    sound: { cue: cue("Bu küçük e. Sesini dinle.", "e-kucuk"), sound: sounds.e }
  },
  model: firstLesson.model,
  write: cue("Şimdi e yaz", "e-yaz"),
  glyph: [
    [[23, 50], [75, 50], [78, 13, 45, 5, 27, 29], [6, 57, 31, 107, 77, 73]]
  ],
  directions: [[0.13, 0.39, 0.85]]
};

export const initialSounds = {
  n: { listen: initialCue("nar", "bul", "Nar"), write: initialCue("nar", "yaz", "Nar") },
  t: { listen: initialCue("tel", "bul", "Tel"), write: initialCue("tel", "yaz", "Tel") },
  l: { listen: initialCue("lale", "bul", "Lale"), write: initialCue("lale", "yaz", "Lale") },
  k: { listen: initialCue("kutu", "bul", "Kutu"), write: initialCue("kutu", "yaz", "Kutu") },
  r: { listen: initialCue("renk", "bul", "Renk"), write: initialCue("renk", "yaz", "Renk") },
  m: { listen: initialCue("masa", "bul", "Masa"), write: initialCue("masa", "yaz", "Masa") },
  s: { listen: initialCue("sut", "bul", "Süt"), write: initialCue("sut", "yaz", "Süt") },
  y: { listen: initialCue("yol", "bul", "Yol"), write: initialCue("yol", "yaz", "Yol") },
  d: { listen: initialCue("dal", "bul", "Dal"), write: initialCue("dal", "yaz", "Dal") },
  z: { listen: initialCue("zil", "bul", "Zil"), write: initialCue("zil", "yaz", "Zil") },
  "ç": { listen: initialCue("canta", "bul", "Çanta"), write: initialCue("canta", "yaz", "Çanta") },
  b: { listen: initialCue("balon", "bul", "Balon"), write: initialCue("balon", "yaz", "Balon") },
  g: { listen: initialCue("goel", "bul", "Göl"), write: initialCue("goel", "yaz", "Göl") },
  c: { listen: initialCue("ceket", "bul", "Ceket"), write: initialCue("ceket", "yaz", "Ceket") },
  "ş": { listen: initialCue("sise", "bul", "Şişe"), write: initialCue("sise", "yaz", "Şişe") },
  p: { listen: initialCue("paket", "bul", "Paket"), write: initialCue("paket", "yaz", "Paket") },
  h: { listen: initialCue("hali", "bul", "Halı"), write: initialCue("hali", "yaz", "Halı") },
  v: { listen: initialCue("vazo", "bul", "Vazo"), write: initialCue("vazo", "yaz", "Vazo") },
  f: { listen: initialCue("firin", "bul", "Fırın"), write: initialCue("firin", "yaz", "Fırın") },
  j: { listen: initialCue("jet", "bul", "Jet"), write: initialCue("jet", "yaz", "Jet") }
};

function initialCue(file, verb, word) {
  const spoken = `${word} sözcüğünün başındaki sesi ${verb}.`;
  return cue(verb === "bul" ? "Sözcüğün başındaki sesi bul" : "Duyduğunu yaz", `${file}-basini-${verb}`, spoken);
}

function smallLetter(target, intro, glyph) {
  return { id: target, target, intro: { sound: intro }, model: firstLesson.model, glyph };
}

function consonant(target, first, second, glyph) {
  const audioExamples = [first, second].map(word => cue(word, `${target}-${word}`));
  sounds[target] = audioExamples[0];
  return smallLetter(target, { cue: cue("Sözcüklerin başını dinle", "baslarini-dinle"), audioExamples }, glyph);
}

const letterT = smallLetter("t", { cue: cue("Sözcüklerin başını dinle", "baslarini-dinle"),
  audioExamples: [cue("Tel", "t-tel"), cue("Tarak", "t-tarak")]
}, [[[44, 15], [44, 68], [44, 80, 49, 86, 58, 86]], [[26, 40], [64, 40]]]);
sounds.i = cue("i", "i-sesi", "İ.");
const letterI = smallLetter("i", { cue: cue("Bu küçük i. Sesini dinle.", "i-kucuk"), sound: sounds.i },
  [[[50, 39], [50, 86]], [[50, 18]]]);
const letterL = smallLetter("l", { cue: cue("Sözcüklerin başını dinle", "baslarini-dinle"),
  audioExamples: [cue("Lale", "l-lale"), cue("Limon", "l-limon")]
}, [[[44, 15], [44, 69], [44, 81, 49, 86, 57, 86]]]);

const listenForVowel = cue("Sesi dinle", "sesi-dinle");
letterI.intro.basara = { cue: listenForVowel, sound: sounds.i };

const roundVowel = [[[74, 28], [58, 9, 23, 20, 23, 51], [23, 83, 55, 98, 72, 75], [83, 62, 82, 36, 74, 28]]];
const curvedVowel = [[[25, 25], [25, 62], [25, 86, 49, 93, 74, 74]], [[74, 24], [74, 86]]];
const capitalO = [[[76, 23], [62, 3, 22, 12, 19, 48], [17, 83, 52, 99, 73, 77], [87, 65, 92, 42, 76, 23]]];
const capitalU = [[[22, 15], [22, 62], [22, 88, 54, 100, 78, 73]], [[78, 15], [78, 86]]];
const smallS = [[[72, 43], [60, 32, 27, 33, 27, 49], [27, 63, 73, 57, 73, 72], [73, 88, 34, 91, 24, 79]]];
const capitalS = [[[73, 25], [61, 7, 24, 9, 24, 33], [24, 52, 75, 48, 75, 69], [75, 99, 24, 90, 20, 75]]];
const smallZ = [[[25, 37], [75, 37], [25, 85], [75, 85]]];
const capitalZ = [[[23, 14], [77, 14], [23, 86], [77, 86]]];
const smallC = [[[72, 44], [50, 24, 25, 37, 25, 60], [25, 83, 51, 96, 72, 78]]];
const capitalC = [[[76, 23], [50, 0, 20, 18, 20, 50], [20, 82, 50, 100, 76, 76]]];
const lowerB = [[[24, 13], [24, 86]], [[24, 45], [40, 22, 77, 29, 77, 57], [77, 84, 42, 99, 24, 73]]];
const lowerG = [
  [[73, 39], [53, 21, 25, 31, 25, 54], [25, 78, 53, 88, 73, 68]],
  [[73, 35], [73, 83], [73, 112, 25, 112, 25, 91]]
];
const upperG = [[[76, 23], [50, 0, 20, 18, 20, 50], [20, 96, 79, 98, 79, 52], [49, 52]]];
const lowerJ = [[[59, 38], [59, 83], [59, 110, 25, 112, 26, 97]], [[59, 19]]];
const upperJ = [[[63, 14], [63, 67], [63, 94, 25, 94, 24, 66]]];

function basaraVowel(target, file, glyph, dotCount, bodyTarget) {
  sounds[target] = cue(target, `${file}-sesi`, `${target}.`);
  const intro = { cue: listenForVowel, sound: sounds[target] };
  return { id: target, target, intro: { basara: intro, sound: intro },
    model: firstLesson.model, glyph, dotCount, bodyTarget };
}

function capital(target, lower, file, glyph, spoken = lower) {
  const form = cue("Büyük harfi yaz", `buyuk-${file}`, `Büyük ${spoken} harfini yaz.`);
  const identify = cue("Büyük harfi seç", `buyuk-sec-${file}`, `Büyük ${spoken} harfini seç.`);
  const intro = cue("Bu büyük harf", `buyuk-tanit-${file}`, `Bu, büyük ${spoken} harfi.`);
  return { ...smallLetter(target, { cue: intro }, glyph),
    lower, form, identify };
}

const softGWords = [
  { word: "dağ", audio: cue("Dağ", "ornek-dag") },
  { word: "yağ", audio: cue("Yağ", "ornek-yag") },
  { word: "yağmur", audio: cue("Yağmur", "ornek-yagmur") }
];
export const softGCues = {
  intro: cue("Sözcükleri dinle. İşaretli harfe bak.", "yumusak-g-tanit"),
  lower: cue("Sözcüğün sonundaki harfi yaz", "son-harfi-yaz"),
  upper: cue("Son harfin büyük biçimini yaz", "son-buyuk-harfi-yaz"),
  pickLower: cue("Sözcüğün sonundaki harfi seç", "son-harfi-sec"),
  pickUpper: cue("Son harfin büyük biçimini seç", "son-buyuk-harfi-sec")
};

function softG(target, base, body, mark) {
  const lower = target === "Ğ" ? "ğ" : undefined;
  const contexts = lower ? softGWords.map(item => ({ ...item, word: item.word.toLocaleUpperCase("tr") })) : softGWords;
  return { ...smallLetter(target, { cue: softGCues.intro, contexts }, [...body, mark]),
    lower, breve: base };
}

export const letters = {
  a: firstLesson, n: letterN, e: letterE, t: letterT, i: letterI, l: letterL,
  "ı": basaraVowel("ı", "noktasiz-i", [[[50, 39], [50, 86]]], 0),
  o: basaraVowel("o", "o", roundVowel, 0, "o"),
  "ö": basaraVowel("ö", "oe", [...roundVowel, [[39, 9]], [[62, 9]]], 2, "o"),
  u: basaraVowel("u", "u", curvedVowel, 0, "u"),
  "ü": basaraVowel("ü", "ue", [...curvedVowel, [[38, 10]], [[61, 10]]], 2, "u"),
  b: consonant("b", "balon", "bebek", lowerB),
  k: consonant("k", "kutu", "kalem", [[[27, 13], [27, 86]], [[71, 44], [28, 65], [72, 86]]]),
  r: consonant("r", "renk", "robot", [[[30, 39], [30, 86], [30, 57], [37, 40, 54, 35, 69, 43]]]),
  m: consonant("m", "masa", "makas", [
    [[18, 40], [18, 86], [18, 57], [23, 33, 50, 33, 50, 56], [50, 86], [50, 57], [56, 33, 82, 34, 82, 58], [82, 86]]
  ]),
  s: { ...consonant("s", "süt", "saat", smallS), dotCount: 0, bodyTarget: "s" },
  y: consonant("y", "yol", "yatak",
    [[[25, 34], [25, 60], [25, 83, 74, 83, 74, 58], [74, 34], [74, 83], [74, 111, 25, 111, 25, 89]]]),
  d: consonant("d", "dal", "dolap", [
    [[75, 36], [52, 18, 22, 30, 22, 57], [22, 81, 52, 97, 75, 77]], [[75, 12], [75, 86]]
  ]),
  z: consonant("z", "zil", "zeytin", smallZ),
  c: { ...consonant("c", "ceket", "ceviz", smallC), dotCount: 0, bodyTarget: "c" },
  "ç": { ...consonant("ç", "çanta", "çiçek", [...smallC, [[49, 100]]]), dotCount: 1, bodyTarget: "c", dotBelow: true },
  g: consonant("g", "göl", "gül", lowerG),
  "ş": { ...consonant("ş", "şişe", "şemsiye", [...smallS, [[48, 99]]]), dotCount: 1, bodyTarget: "s", dotBelow: true },
  A: capital("A", "a", "a", [[[50, 15], [18, 86]], [[50, 15], [82, 86]], [[32, 57], [68, 57]]]),
  N: capital("N", "n", "n", [[[23, 15], [23, 86]], [[23, 15], [77, 86]], [[77, 15], [77, 86]]]),
  E: capital("E", "e", "e", [[[28, 15], [28, 86]], [[28, 15], [76, 15]], [[28, 50], [66, 50]], [[28, 86], [76, 86]]]),
  T: capital("T", "t", "t", [[[23, 15], [77, 15]], [[50, 15], [50, 86]]]),
  İ: capital("İ", "i", "i", [[[50, 29], [50, 86]], [[50, 12]]]),
  L: capital("L", "l", "l", [[[27, 15], [27, 86]], [[27, 86], [77, 86]]]),
  O: { ...capital("O", "o", "o", capitalO), dotCount: 0, bodyTarget: "O" },
  K: capital("K", "k", "k", [[[22, 14], [22, 86]], [[75, 14], [22, 50]], [[22, 50], [76, 86]]]),
  U: { ...capital("U", "u", "u", capitalU), dotCount: 0, bodyTarget: "U" },
  R: capital("R", "r", "r", [[[23, 14], [23, 86]], [[23, 14], [66, 9, 81, 24, 76, 44], [72, 62, 41, 56, 23, 56]], [[23, 56], [78, 86]]]),
  I: { ...capital("I", "ı", "noktasiz-i", [[[50, 14], [50, 86]]], "noktasız ı"), dotCount: 0 },
  M: capital("M", "m", "m", [[[17, 14], [17, 86]], [[17, 14], [50, 86]], [[83, 14], [50, 86]], [[83, 14], [83, 86]]]),
  "Ü": { ...capital("Ü", "ü", "ue",
    [[[22, 15], [22, 60], [22, 95, 78, 95, 78, 60], [78, 15], [78, 86]], [[38, 2]], [[62, 2]]]),
    dotCount: 2, bodyTarget: "U" },
  S: { ...capital("S", "s", "s", capitalS), dotCount: 0, bodyTarget: "S" },
  "Ö": { ...capital("Ö", "ö", "oe", [...capitalO, [[39, 2]], [[62, 2]]]), dotCount: 2, bodyTarget: "O" },
  Y: capital("Y", "y", "y", [[[22, 14], [50, 52]], [[78, 14], [50, 52]], [[50, 52], [50, 86]]]),
  D: capital("D", "d", "d", [[[26, 14], [26, 86]], [[26, 14], [93, 8, 93, 92, 26, 86]]]),
  Z: capital("Z", "z", "z", capitalZ),
  C: { ...capital("C", "c", "c", capitalC), dotCount: 0, bodyTarget: "C" },
  "Ç": { ...capital("Ç", "ç", "cedilli-c", [...capitalC, [[50, 102]]]), dotCount: 1, bodyTarget: "C", dotBelow: true },
  B: capital("B", "b", "b", [
    [[24, 14], [24, 86]],
    [[24, 14], [62, 11, 80, 22, 75, 39], [71, 49, 46, 50, 24, 49], [59, 47, 82, 57, 77, 74], [72, 89, 43, 86, 24, 86]]
  ]),
  G: capital("G", "g", "g", upperG),
  "Ş": { ...capital("Ş", "ş", "cedilli-s", [...capitalS, [[48, 102]]]), dotCount: 1, bodyTarget: "S", dotBelow: true },
  p: consonant("p", "paket", "pencere", [
    [[24, 33], [24, 107]], [[24, 45], [43, 26, 76, 34, 76, 58], [76, 84, 45, 96, 24, 75]]
  ]),
  P: capital("P", "p", "p", [
    [[24, 14], [24, 86]], [[24, 14], [55, 11, 78, 18, 78, 37], [78, 54, 57, 56, 24, 54]]
  ]),
  h: consonant("h", "halı", "horoz", [
    [[25, 14], [25, 86]], [[25, 53], [40, 31, 75, 36, 75, 61], [75, 86]]
  ]),
  H: capital("H", "h", "h", [[[24, 14], [24, 86]], [[76, 14], [76, 86]], [[24, 50], [76, 50]]]),
  v: consonant("v", "vazo", "vida", [[[24, 38], [50, 86], [76, 38]]]),
  V: capital("V", "v", "v", [[[21, 14], [50, 86], [79, 14]]]),
  "ğ": softG("ğ", "g", lowerG, [[35, 12], [40, 24, 59, 24, 65, 12]]),
  "Ğ": softG("Ğ", "G", upperG, [[33, 0], [41, 12, 59, 12, 67, 0]]),
  f: consonant("f", "fırın", "fare", [
    [[69, 22], [58, 7, 40, 13, 40, 35], [40, 86]], [[25, 51], [62, 51]]
  ]),
  F: capital("F", "f", "f", [[[24, 14], [24, 86]], [[24, 14], [76, 14]], [[24, 50], [65, 50]]]),
  j: { ...consonant("j", "jet", "jilet", lowerJ), dotCount: 1, bodyTarget: "J" },
  J: { ...capital("J", "j", "j", upperJ), dotCount: 0, bodyTarget: "J" }
};
letters.i.dotCount = 1;
letters["İ"].dotCount = 1;
const basaraUmlautU = letters["ü"];
letters["ü"] = { ...basaraUmlautU,
  glyph: [[[25, 25], [25, 58], [25, 94, 74, 94, 74, 58], [74, 25], [74, 86]], [[38, 10]], [[61, 10]]] };

const closedByOpen = { na: "an", ne: "en", ta: "at", le: "el", to: "ot", ko: "ok", tu: "ut", ra: "ar", "rı": "ır", ma: "am",
  "tü": "üt", "sü": "üs", "rö": "ör", yo: "oy", "do": "od", zi: "iz",
  "ça": "aç", ba: "ab", gi: "ig", ce: "ec", "şi": "iş", pa: "ap", ha: "ah", va: "av", fa: "af", je: "ej" };
for (const [open, closed] of Object.entries(closedByOpen)) {
  for (const target of [closed, open]) {
    const file = ({ "ır": "ir-noktasiz", "rı": "ri-noktasiz" })[target] ?? target;
    if (!sounds[target]) sounds[target] = cue(target, `${file}-sesi`, `${target}.`);
  }
}
sounds["ağ"] = cue("Ağ", "ornek-ag");
sounds.t = cue("Tel", "t-tel");
sounds.l = cue("Lale", "l-lale");
sounds.n = letterN.intro.sound.examples[0].audio;

const syllable = (target, demo) => ({
  id: target,
  target,
  parts: [...target],
  after: closedByOpen[target],
  demo,
  model: firstLesson.model,
  write: prompts.writeSyllable,
  sound: sounds[target]
});

const match = (id, mode, choices) => ({ id, match: mode, choices, demo: mode });
const softGMatch = (id, target, foil) => ({ ...match(id, "context", [target, foil]), contextTarget: target, demo: "text" });

export const basaraVowels = ["a", "e", "ı", "i", "o", "ö", "u", "ü"];
const firstBa = { ...syllable("ba"), after: undefined, requiresMastery: basaraVowels,
  intro: { basara: { cue: prompts.combined, sound: sounds.ba } } };
const remainingBasara = ["ça", "ta", "na", "ya", "ha", "pa", "şa", "za", "la", "va", "dı", "ca", "fa", "ga", "ja"];
export const basaraSounds = Object.fromEntries([
  ...["sa", "ra", "ma", "ka", ...remainingBasara]
    .map(target => [target, cue(target, `basara-${target}`, `${target}.`)]),
  ...basaraGroups.flatMap(group => group.units).map(target =>
    [target, cue(target, `basara-grup-${target.replaceAll("ı", "-noktasiz-i")}`, `${target}.`)])
]);
function basaraSyllable(target) {
  const sound = basaraSounds[target];
  const lesson = { ...syllable(target), after: undefined, sound, intro: { basara: { cue: prompts.combined, sound } } };
  const checks = ["text", "sound"].map(mode => ({
    ...match(`basara-${target}-${mode === "text" ? "yazi" : "ses"}`, mode, [target, "ba"]), focusTarget: target
  }));
  return [lesson, ...checks];
}
export const basaraContextWords = [
  { word: "boğa", audio: cue("Boğa", "basara-boga") },
  { word: "kaplumbağa", audio: cue("Kaplumbağa", "basara-kaplumbaga") },
  { word: "sokağa", audio: cue("Sokağa", "basara-sokaga") }
];
export const basaraContextCues = {
  intro: cue("Sözcükleri dinle. İşaretli heceye bak.", "isaretli-hece"),
  pick: cue("Sözcüğün sonundaki heceyi seç", "son-heceyi-sec"),
  write: cue("Sözcüğün sonundaki heceyi yaz", "son-heceyi-yaz"),
  sound: cue("Sonunda bu heceyi duyduğun sözcüğü seç", "hece-ile-biten"),
  foils: [cue("Karga", "basara-karga"), cue("Dalga", "basara-dalga")]
};
export const basaraGroupContextCues = {
  pick: cue("Bu sözcükte çalıştığımız heceyi seç", "sozcukte-heceyi-sec"),
  write: cue("Bu sözcükte çalıştığımız heceyi yaz", "sozcukte-heceyi-yaz"),
  sound: cue("Bu heceyi duyduğun sözcüğü seç", "heceyi-iceren-sozcuk")
};
const contextBasara = {
  ...syllable("ğa"),
  intro: { basara: { cue: basaraContextCues.intro, contexts: basaraContextWords } }
};
const compareVowels = (id, first, second) => [
  match(`${id}-yazi`, "text", [first, second]), match(`${id}-ses`, "sound", [first, second])
];

function buildWord({ target, parts, sound = cue(target, `sozcuk-${target}`, `${target}.`) }) {
  return { id: `build-${target}`, target, parts, word: "build", sound };
}

function readWord({ target, foil }) {
  return { id: `word-${target}`, target, choices: [target, foil], match: "picture", word: "read" };
}

const baba = { target: "baba", parts: ["ba", "ba"], foil: "anne" };

const secondWords = {
  ot: { target: "ot", parts: ["o", "t"], foil: "at" },
  ok: { target: "ok", parts: ["o", "k"], foil: "ot" },
  kutu: { target: "kutu", parts: ["k", "u", "tu"], foil: "ok" },
  nar: { target: "nar", parts: ["n", "ar"], foil: "anne" },
  elma: { target: "elma", parts: ["el", "ma"], foil: "nar" }
};
const thirdWords = {
  "ütü": { target: "ütü", parts: ["ü", "tü"], foil: "kutu" },
  "süt": { target: "süt", parts: ["s", "üt"], foil: "ütü" },
  "örtü": { target: "örtü", parts: ["ör", "tü"], foil: "kutu" },
  yol: { target: "yol", parts: ["yo", "l"], foil: "ot" },
  oda: { target: "oda", parts: ["o", "d", "a"], foil: "yol" },
  zil: { target: "zil", parts: ["zi", "l"], foil: "ütü" },
  "üzüm": { target: "üzüm", parts: ["ü", "z", "ü", "m"], foil: "elma" }
};
const fourthWords = {
  "çanta": { target: "çanta", parts: ["ça", "n", "ta"], foil: "kutu" },
  balon: { target: "balon", parts: ["ba", "l", "o", "n"], foil: "çanta" },
  "göl": { target: "göl", parts: ["g", "ö", "l"], foil: "yol" },
  ceket: { target: "ceket", parts: ["ce", "k", "e", "t"], foil: "örtü" },
  "şişe": { target: "şişe", parts: ["şi", "ş", "e"], foil: "süt" }
};
const fifthWords = {
  paket: { target: "paket", parts: ["pa", "k", "e", "t"], foil: "çanta" },
  "halı": { target: "halı", parts: ["ha", "l", "ı"], foil: "ceket" },
  vazo: { target: "vazo", parts: ["va", "z", "o"], foil: "şişe" },
  "dağ": { target: "dağ", parts: ["d", "ağ"], foil: "göl", sound: softGWords[0].audio },
  "fırın": { target: "fırın", parts: ["f", "ır", "ı", "n"], foil: "ütü" },
  jet: { target: "jet", parts: ["je", "t"], foil: "balon" }
};
const vocabulary = (target, ...parts) => ({ ...buildWord({ target, parts }), showBuilt: true });
const earlyWords = [vocabulary("Ela", "E", "l", "a"), vocabulary("notu", "n", "o", "tu"), vocabulary("oku", "ok", "u")];
const lateWords = [vocabulary("okur", "ok", "u", "r"), vocabulary("Ali", "A", "l", "i"), vocabulary("alır", "a", "l", "ır")];
const pairedSyllables = closed => [syllable(closed), syllable(Object.keys(closedByOpen).find(open => closedByOpen[open] === closed))];
const knownSyllables = closed => pairedSyllables(closed).map(lesson => ({ ...lesson, requiresKnownLetters: true }));
const knownVocabulary = (...parts) => ({ ...vocabulary(...parts), requiresKnownLetters: true });
const fifthVocabulary = (target, ...parts) => ({ ...knownVocabulary(target, ...parts),
  requiresMastery: [...new Set([...target, ...parts])] });
const wordDeliveries = key => {
  const word = secondWords[key] ?? thirdWords[key] ?? fourthWords[key] ?? fifthWords[key];
  const required = Object.hasOwn(fifthWords, key)
    ? { requiresMastery: [...new Set([...word.target, ...word.parts])] } : {};
  return [{ ...buildWord(word), requiresKnownLetters: !Object.hasOwn(secondWords, key), ...required },
    { ...readWord(word), requiresKnownLetters: true, ...required }];
};

function sentenceDelivery(id, text, mode, scene, requiresMastery) {
  const data = { id, target: text, sentence: scene, word: mode, requiresMastery,
    sound: cue(text, `${scene}-cumle`) };
  return mode === "build" ? { ...data, showBuilt: true, parts: text.split(" ") }
    : { ...data, match: "picture", choices: [text, "other"] };
}

export const sentenceCues = {
  teach: cue("Cümleyi dinle. Büyük harfe ve işaretlere bak.", "cumle-isaretleri"),
  read: cue("Oku ve doğru resmi seç", "cumle-resmi"),
  build: cue("Sözcükleri sırala", "cumle-sirala"),
  retry: cue("Bir daha oku", "bir-daha-oku")
};
const shortText = "Ela, notu oku.";
const shortWords = earlyWords.map(lesson => lesson.id);
const readShort = sentenceDelivery("read-ela-note", shortText, "read", "ela-note", shortWords);
function sentencePair(scene, text, prerequisites) {
  const read = sentenceDelivery(`read-${scene}`, text, "read", scene, prerequisites);
  return [read, sentenceDelivery(`build-${scene}`, text, "build", scene, [...prerequisites, read.id])];
}
function fifthSentencePair(scene, text, vocabulary) {
  return sentencePair(scene, text, [...new Set(text.match(/\p{L}/gu)), ...vocabulary]);
}
function basaraWord(target, parts, foil) {
  const word = { target, parts, foil };
  const build = { ...buildWord(word), showBuilt: true, requiresKnownLetters: true, requiresMastery: [...new Set(parts)] };
  return [build, { ...readWord(word), requiresKnownLetters: true, requiresMastery: [...build.requiresMastery, build.id] }];
}
function basaraVocabulary(target, after, foil) {
  const teach = { id: `teach-${target}`, target, word: "teach", requiresKnownLetters: true, requiresMastery: [after],
    sound: cue(target, `sozcuk-${target}`, `${target}.`) };
  return [teach, { ...readWord({ target, foil }), requiresKnownLetters: true, requiresMastery: [teach.id] }];
}
function basaraSentence(scene, text, word) {
  const teach = sentenceDelivery(`teach-${scene}`, text, "teach", scene, ["word-baba", `word-${word}`]);
  return [teach, ...sentencePair(scene, text, [teach.id])];
}
function groupContext({ target, words, foil, distractors }) {
  const example = word => cue(word, `basara-ornek-${word.replaceAll("ı", "-noktasiz-i")}`, `${word}.`);
  const contexts = words.map(word => ({ word, audio: example(word) }));
  const contextAudio = { [target]: contexts.map(item => item.audio), [foil]: distractors.map(example) };
  return [
    { ...syllable(target), contextAudio, intro: { basara: { cue: basaraContextCues.intro, contexts } } },
    { ...softGMatch(`basara-grup-${target}-yazi`, target, foil), contextAudio },
    { ...match(`basara-grup-${target}-ses`, "sound", [target, foil]), contextTarget: target, contextAudio }
  ];
}
function groupDeliveries(group) {
  const lessons = group.units.flatMap(target => basaraSyllable(target).map(lesson =>
    target.length === 3 && !lesson.match ? { ...lesson, closedFrom: target.slice(0, 2) } : lesson));
  lessons.push(...(group.contexts ?? []).flatMap(groupContext));
  for (const { target, parts, foil } of group.words) {
    if (parts && foil) lessons.push(...basaraWord(target, parts, foil));
    else if (parts) lessons.push({ ...buildWord({ target, parts }), showBuilt: true,
      requiresKnownLetters: true, requiresMastery: parts });
    else lessons.push({ ...readWord({ target, foil }), requiresKnownLetters: true, requiresMastery: [target] });
  }
  return lessons.map(lesson => ({ ...lesson, basaraGroup: group.letter }));
}
const reviewRa = {
  id: "review-ra", target: "ra", word: "teach", reviewOf: "ra", basaraGroup: "r",
  requiresKnownLetters: true, requiresMastery: ["ra"], sound: basaraSounds.ra
};
export const wordSets = [
  { target: "at", parts: ["a", "t"], foil: "anne" },
  { target: "anne", parts: ["an", "ne"], foil: "at" },
  { target: "tel", parts: ["t", "el"], foil: "alet" },
  { target: "alet", parts: ["a", "le", "t"], foil: "tel" }
];

export const wordCues = {
  build: cue("Sözcüğü kur", "sozcugu-kur"),
  built: cue("Sözcüğü dinle", "sozcugu-dinle"),
  read: cue("Etiketi oku, resmi seç", "etiketi-oku"),
  retry: cue("Etikete bir daha bak", "etikete-bak")
};

export const curriculum = {
  sound: [
    firstLesson, letters.A, letterN, letters.N, syllable("an", "order"), syllable("na"), match("an-na", "text", ["an", "na"]),
    letterE, letters.E, syllable("en"), syllable("ne"), letterT, letters.T, syllable("at"), syllable("ta"),
    letterI, letters["İ"], letterL, letters.L, syllable("el"), syllable("le"),
    ...wordSets.map(buildWord), ...wordSets.map(readWord),
    letters.o, letters.O, ...pairedSyllables("ot"), ...wordDeliveries("ot"),
    letters.k, letters.K, ...pairedSyllables("ok"), ...wordDeliveries("ok"),
    letters.u, letters.U, ...pairedSyllables("ut"), ...earlyWords, ...wordDeliveries("kutu"),
    readShort, sentenceDelivery("build-ela-note", shortText, "build", "ela-note", [...shortWords, readShort.id]),
    letters.r, letters.R, ...pairedSyllables("ar"), ...wordDeliveries("nar"),
    letters["ı"], letters.I, match("ses-kucuk-i-ayrimi", "text", ["ı", "i"]),
    match("ses-buyuk-i-ayrimi", "text", ["I", "İ"]), ...pairedSyllables("ır"),
    letters.m, letters.M, ...pairedSyllables("am"), ...wordDeliveries("elma"), ...lateWords,
    sentenceDelivery("read-ela-ali-note", "Ela notu okur. Ali notu alır.", "read", "ela-ali-note",
      [...earlyWords, ...lateWords].map(lesson => lesson.id)),
    letters["ü"], letters["Ü"], ...knownSyllables("üt"), ...wordDeliveries("ütü"),
    letters.s, letters.S, ...knownSyllables("üs"), ...wordDeliveries("süt"),
    ...sentencePair("ali-sut", "Ali süt alır.", ["build-Ali", "word-süt", "build-alır"]),
    letters["ö"], letters["Ö"], ...knownSyllables("ör"), ...wordDeliveries("örtü"),
    letters.y, letters.Y, ...knownSyllables("oy"), ...wordDeliveries("yol"),
    knownVocabulary("masaya", "ma", "s", "a", "y", "a"), knownVocabulary("koyar", "k", "oy", "ar"),
    ...sentencePair("ela-elma", "Ela masaya elma koyar.", ["build-Ela", "build-masaya", "word-elma", "build-koyar"]),
    letters.d, letters.D, ...knownSyllables("od"), ...wordDeliveries("oda"),
    letters.z, letters.Z, ...knownSyllables("iz"), ...wordDeliveries("zil"), ...wordDeliveries("üzüm"),
    letters["ç"], letters["Ç"], ...knownSyllables("aç"), ...wordDeliveries("çanta"),
    knownVocabulary("çantayı", "ça", "n", "ta", "y", "ı"), knownVocabulary("çantaya", "ça", "n", "ta", "y", "a"),
    ...sentencePair("ela-canta", "Ela çantayı alır.", ["build-Ela", "word-çanta", "build-çantayı", "build-alır"]),
    ...sentencePair("ali-canta", "Ali çantaya elma koyar.", ["build-Ali", "word-çanta", "build-çantaya", "word-elma", "build-koyar"]),
    letters.b, letters.B, match("ses-b-d-ayrimi", "text", ["b", "d"]), ...knownSyllables("ab"), ...wordDeliveries("balon"),
    letters.g, letters.G, ...knownSyllables("ig"), ...wordDeliveries("göl"),
    letters.c, letters.C, match("ses-c-cedilli-ayrimi", "text", ["c", "ç"]), ...knownSyllables("ec"), ...wordDeliveries("ceket"),
    letters["ş"], letters["Ş"], match("ses-s-cedilli-ayrimi", "text", ["s", "ş"]), ...knownSyllables("iş"), ...wordDeliveries("şişe"),
    letters.p, letters.P, ...knownSyllables("ap"), ...wordDeliveries("paket"),
    fifthVocabulary("paketi", "pa", "k", "e", "t", "i"),
    ...fifthSentencePair("ela-paket", "Ela paketi alır.", ["build-Ela", "word-paket", "build-paketi", "build-alır"]),
    letters.h, letters.H, ...knownSyllables("ah"), ...wordDeliveries("halı"),
    letters.v, letters.V, ...knownSyllables("av"), ...wordDeliveries("vazo"),
    letters["ğ"], letters["Ğ"], softGMatch("ses-yumusak-g-kucuk", "ğ", "g"), softGMatch("ses-yumusak-g-buyuk", "Ğ", "G"),
    { ...syllable("ağ"), requiresKnownLetters: true }, ...wordDeliveries("dağ"),
    letters.f, letters.F, ...knownSyllables("af"), ...wordDeliveries("fırın"), fifthVocabulary("rafa", "ra", "fa"),
    ...fifthSentencePair("ela-raf", "Ela paketi rafa koyar.", ["build-Ela", "word-paket", "build-paketi", "build-rafa", "build-koyar"]),
    letters.j, letters.J, ...knownSyllables("ej"), ...wordDeliveries("jet")
  ],
  basara: [
    firstLesson, letterE, ...compareVowels("a-e", "a", "e"),
    letters["ı"], letterI, ...compareVowels("noktasiz-noktali-i", "ı", "i"),
    letters.o, letters["ö"], ...compareVowels("o-oe", "o", "ö"),
    letters.u, basaraUmlautU, ...compareVowels("u-ue", "u", "ü"),
    firstBa, { ...buildWord(baba), requiresMastery: ["ba"], showBuilt: true }, readWord(baba),
    ...basaraSyllable("sa"), ...basaraVocabulary("bak", "sa", "gel"),
    ...basaraSentence("baba-bak", "Baba, bak.", "bak"),
    ...basaraSyllable("ra"), ...basaraVocabulary("gel", "ra", "bak"),
    ...basaraSentence("baba-gel", "Baba, gel.", "gel"),
    ...basaraWord("araba", ["a", "ra", "ba"], "baba"),
    ...basaraSyllable("ma"), ...basaraVocabulary("ver", "ma", "al"),
    ...basaraWord("masa", ["ma", "sa"], "araba"),
    ...basaraSyllable("ka"), ...basaraVocabulary("al", "ka", "ver"),
    ...basaraWord("kasa", ["ka", "sa"], "masa"),
    ...remainingBasara.flatMap(target => [
      ...basaraSyllable(target),
      ...(target === "pa" ? basaraWord("para", ["pa", "ra"], "kasa") : [])
    ]),
    contextBasara, softGMatch("basara-yumusak-ga-yazi", "ğa", "ga"),
    { ...match("basara-yumusak-ga-ses", "sound", ["ğa", "ga"]), contextTarget: "ğa" },
    reviewRa, ...basaraGroups.flatMap(groupDeliveries)
  ]
};

export const practiceCues = {
  review: cue("Eski etiketi hatırla", "eski-etiket"),
  labelText: cue("Duyduğun etiketi bul", "duydugun-etiket"),
  labelSound: cue("Etiketin sesini bul", "etiketin-sesi")
};

export const courseCue = cue("Beş harf grubunu bitirdin!", "bes-grup-tamam");
export const basaraCourseCue = cue("Temel heceleri bitirdin!", "temel-heceler-tamam");
export const basaraGroupsCue = cue("Basara hece gruplarını bitirdin!", "basara-gruplari-tamam");

export const practiceSounds = Object.fromEntries(Object.entries(sounds).map(([target, sound]) =>
  [target, ["a", "e", "an", "na"].includes(target) ? cue(sound.text, `${target}-uygulama`, sound.spoken) : sound]));

export const writingCues = {
  dictate: cue("Duyduğunu yaz", "duydugunu-yaz"),
  retry: cue("Yeni etikete tekrar yaz", "yeni-etiket"),
  area: cue("Etikete yaz", "etikete-yaz")
};

// İlk yoklamada çeldirici, tanıtılmamış bir harf yerine tanıdık bir resim/sözcüktür.
export const pictureOptions = Object.fromEntries(letterN.intro.sound.examples.map(example => [example.word, example]));
export function starterMatch(target, mode, foil) {
  return { ...match(`ilk-${target}-${mode}`, mode, [target, foil]), starter: true };
}
