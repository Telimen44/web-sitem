// Kartlardaki tek bir özellik değişir. Yeni bir çizim için ilgili farkları
// ve her birinin çocuklara okunacak ipucunu, açıklamasını birlikte tanımlayın.
export const types = {
  color: 'Renk',
  direction: 'Yön',
  expression: 'Yüz ifadesi',
  size: 'Boyut',
  missing: 'Eksik parça',
  count: 'Sayı',
  pattern: 'Desen',
  position: 'Konum',
  shape: 'Şekil',
}

const ink = '#342b38',
  yellow = '#ffbf2e',
  coral = '#ff6553',
  teal = '#189d8e'
const path = (d, color) => `<path d="${d}" fill="${color}"/>`
const oval = (x, y, rx, ry, color) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`
const dot = (x, y, r, color) => oval(x, y, r, r, color)
const line = (d, color = ink, w = 4) =>
  `<path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`
const eye = (x, y) => oval(x, y, 6, 8, ink) + dot(x - 1.5, y - 3, 2.4, 'white')
const smile = (x, y, sad) => line(`M${x - 8} ${y}q8 ${sad ? -10 : 10} 16 0`)
const group = (transform, content) => `<g transform="${transform}">${content}</g>`
const both = (content) => content + group('translate(180) scale(-1 1)', content)
const star = (x, y) =>
  group(`translate(${x} ${y})`, path('M0-16 5-6 16-5 8 3 10 15 0 9-10 15-8 3-16-5-5-6Z', yellow))

function fish(v) {
  const body =
    path('M54 90Q6 31 10 71L11 109Q6 149 54 90', coral) +
    path('M54 72Q65 23 107 36L128 70M62 111Q75 155 112 139L121 109', coral) +
    oval(104, 90, 63, 46, v === 'color' ? '#52c9da' : yellow) +
    path('M61 56Q42 90 61 124Q70 130 79 132Q56 90 79 48Q70 50 61 56', '#fffbe9') +
    (v === 'pattern'
      ? dot(96, 76, 8, 'white') + dot(97, 106, 8, 'white')
      : path('M89 46Q73 91 89 135H103Q85 90 103 44', 'white')) +
    (v === 'missing' ? '' : path('M111 92Q71 68 80 99Q91 119 111 92', coral)) +
    eye(133, 80) +
    oval(126, 99, 8, 5, '#f98b73') +
    smile(149, 98, v === 'expression')
  return v === 'direction' ? group('translate(180) scale(-1 1)', body) : body
}

function bug(v) {
  return (
    both(line('M76 39 59 17M31 83 15 71M33 102 12 105M48 131 31 146', ink, 6) + dot(59, 17, 7, ink)) +
    oval(90, 55, 45, 36, ink) +
    both(dot(74, 34, 9, 'white') + dot(75, 35, 5, ink)) +
    oval(90, 104, 65, 60, ink) +
    oval(90, 100, 63, 58, v === 'color' ? yellow : coral) +
    line('M90 43V156', ink, 6) +
    both(dot(65, 71, 11, ink) + dot(48, 102, v === 'size' ? 6 : 12, ink)) +
    dot(67, 130, 10, ink) +
    (v === 'count' ? '' : dot(113, 130, 10, ink)) +
    both(line('M39 83Q44 67 53 65', '#ffffff99', 5))
  )
}

function flower(v) {
  const leaf = path('M90 147Q35 154 32 114Q71 106 90 147', '#43b471') + line('M89 146 50 125', '#198866')
  const petals = Array.from({ length: 8 }, (_, i) =>
    v === 'count' && i === 2
      ? ''
      : group(`rotate(${i * 45} 90 70)`, oval(90, 34, 16, 27, v === 'color' ? '#ac84eb' : '#ff8294')),
  ).join('')
  return (
    line('M90 80V165', teal, 9) +
    leaf +
    (v === 'missing' ? '' : group('translate(180) scale(-1 1)', leaf)) +
    petals +
    dot(90, 70, v === 'size' ? 46 : 33, '#ffd355') +
    both(eye(75, 66)) +
    smile(90, 80, v === 'expression')
  )
}

function ship(v) {
  return (
    line('M89 22V132', '#6c4540', 6) +
    (v === 'missing' ? '' : path('M92 15 132 26 92 37Z', coral)) +
    path('M82 40 22 110H82Z', yellow) +
    path('M97 42Q151 70 153 110H97Z', v === 'color' ? '#b490ea' : '#48bfce') +
    (v === 'shape' ? dot(116, 88, 13, yellow) : star(116, 88)) +
    path('M11 119H169L145 152H35Z', coral) +
    line('M23 133H157', 'white', 7) +
    line('M15 155q15 15 30 0t30 0t30 0t30 0t30 0', '#229fcb', 9)
  )
}

function house(v) {
  const window = v === 'shape' ? dot(55, 109, 18, '#60cddd') : path('M37 91H73V127H37Z', '#60cddd')
  const front =
    window +
    line('M55 91V127M37 109H73', 'white', 4) +
    path('M99 152V108Q117 78 135 108V152Z', teal) +
    dot(108, 127, 4, yellow)
  return (
    (v === 'missing' ? '' : path('M115 64V24H139V64Z', '#99513a')) +
    path('M27 70 90 22 153 70V152H27Z', '#ffdc8b') +
    path('M9 71 82 13Q90 6 98 13L171 71Q173 88 156 85L90 33 24 85Q8 89 9 71', v === 'color' ? teal : coral) +
    dot(90, 63, 12, '#fffdfa') +
    dot(90, 63, 8, '#4c9ed7') +
    (v === 'position' ? group('translate(180) scale(-1 1)', front) : front) +
    line('M15 155H165', '#65b75f', 9)
  )
}

function car(v) {
  const wheel = dot(49, 125, 22, ink) + dot(49, 125, 11, '#cde2ea')
  const body =
    path(
      'M12 116V85Q12 69 34 68L46 44Q52 32 65 32H99Q112 32 134 70Q169 70 169 100V119Q100 133 12 116',
      v === 'color' ? teal : coral,
    ) +
    path('M48 69 59 45H78V69ZM88 45H102L121 69H88Z', '#cbf6ff') +
    (v === 'missing' ? '' : dot(151, 92, 10, '#ffea7c')) +
    line('M67 82H77', 'white') +
    wheel +
    group('translate(180) scale(-1 1)', wheel)
  return v === 'direction' ? group('translate(180) scale(-1 1)', body) : body
}

function mug(v) {
  const handle = line('M128 69Q187 60 153 106L121 124', teal, 15)
  return (
    (v === 'position' ? group('translate(180) scale(-1 1)', handle) : handle) +
    path('M37 51H143L137 130Q132 155 90 155Q48 155 43 130Z', '#52c8b3') +
    oval(90, 52, 53, 12, '#b5f3dd') +
    oval(90, 54, 45, 7, '#905039') +
    both(line('M70 32Q60 24 70 12', '#9eb9be', 6)) +
    (v === 'pattern'
      ? both(dot(63, 103, 10, 'white')) + dot(90, 103, 10, 'white')
      : v === 'shape'
        ? dot(90, 102, 26, yellow)
        : group('translate(90 102) scale(1.8)', star(0, 0)))
  )
}

function snail(v) {
  const body =
    path('M9 140Q91 128 119 95V75Q123 38 157 56Q177 66 161 93Q149 138 134 147Q46 162 9 140', '#ffc765') +
    bothFeelers() +
    eye(152, 71) +
    smile(147, 91, v === 'expression') +
    group(
      v === 'size' ? 'translate(16 39) scale(.72)' : '',
      dot(65, 93, 53, v === 'color' ? '#b388eb' : teal) +
        line('M38 118C12 68 83 39 99 82S53 136 49 99Q48 75 75 87', '#fff6c4', 9),
    )
  function bothFeelers() {
    return line('M135 58 124 29M151 59 162 30', ink) + dot(124, 29, 6, ink) + dot(162, 30, 6, ink)
  }
  return v === 'direction' ? group('translate(180) scale(-1 1)', body) : body
}

function kite(v) {
  const bow = path('M88 140 70 130V150ZM92 140 110 130V150Z', coral)
  return (
    line('M90 112Q72 140 105 166', ink) +
    (v === 'missing' ? '' : bow) +
    path('M90 9 151 51 90 127 29 51Z', yellow) +
    path('M90 9V51H29ZM151 51H90V127Z', v === 'color' ? teal : '#f96378') +
    (v === 'pattern' ? both(dot(63, 51, 11, 'white')) : line('M31 51H149M90 12V124', 'white', 5))
  )
}

const sky = '#51bfe1',
  plum = '#8257bf',
  cream = '#fff4ce',
  leafGreen = '#5eb74d'
const box = (x, y, w, h, r, color) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
const mirror = (v, body) => (v === 'direction' ? group('translate(180) scale(-1 1)', body) : body)

function owl(v) {
  return (
    both(path('M26 69 24 15 74 39Z', plum) + line('M61 144v15M49 154h23', yellow, 9)) +
    oval(90, 90, 67, 65, plum) +
    oval(90, 110, 47, 43, cream) +
    both(dot(62, 72, 31, 'white') + dot(62, 73, 17, ink) + dot(56, 67, 6, 'white')) +
    path('M77 89 103 89 90 110Z', yellow) +
    both(path('M32 90Q3 105 22 147Q51 137 45 100Z', '#ae8ce9')) +
    both(line('M59 119l7 7 7-7', plum, 6)) +
    (v === 'count' ? '' : line('M83 119l7 7 7-7', plum, 6)) +
    (v === 'position' ? star(133, 34) : star(47, 34))
  )
}

function rocket(v) {
  return group(
    'rotate(32 90 90)',
    path('M66 80Q28 105 39 151L73 129H107L141 151Q152 105 114 80', v === 'color' ? teal : coral) +
      path('M73 129Q71 149 90 175Q109 149 107 129', yellow) +
      path('M83 130 90 159 97 130', coral) +
      path('M90 5Q43 42 61 126H119Q137 42 90 5', '#8cddeb') +
      path('M90 5Q74 18 66 38H114Q105 17 90 5', coral) +
      dot(90, 73, 22, 'white') +
      (v === 'shape' ? box(77, 60, 26, 26, 3, '#214079') : dot(90, 73, 16, '#214079')) +
      dot(85, 68, 5, 'white') +
      (v === 'missing' ? '' : line('M63 111H117', '#25548b', 9)),
  )
}

function mushroom(v) {
  return (
    path('M59 78Q20 166 90 165Q160 166 121 78Z', '#ffdc9c') +
    both(eye(71, 120) + oval(58, 134, 7, 5, '#ff967c')) +
    smile(90, 135, v === 'expression') +
    path('M14 77C32-9 148-9 166 77Q172 100 146 100H34Q8 100 14 77Z', v === 'color' ? plum : coral) +
    both(dot(49, 69, 14, 'white')) +
    dot(90, 40, v === 'size' ? 8 : 17, 'white') +
    (v === 'count' ? '' : dot(90, 79, 10, 'white'))
  )
}

function camera(v) {
  return (
    box(51, 26, 73, 48, 12, '#294764') +
    box(31, 33, 20, 20, 6, coral) +
    box(12, 46, 156, 103, 19, v === 'color' ? plum : teal) +
    box(12, 72, 156, 53, 2, '#254961') +
    (v === 'missing' ? '' : box(128, 53, 26, 13, 4, cream)) +
    dot(90, 97, 43, 'white') +
    dot(90, 97, 35, ink) +
    dot(90, 97, 25, sky) +
    dot(90, 97, 18, '#244b85') +
    dot(v === 'position' ? 102 : 78, 86, 9, 'white')
  )
}

function robot(v) {
  return (
    line('M90 23V53', ink, 8) +
    dot(90, 20, 13, coral) +
    both(box(9, 75, 24, 45, 9, yellow)) +
    box(22, 42, 136, 110, 25, v === 'color' ? plum : sky) +
    box(36, 56, 108, 61, 22, '#233d57') +
    both(v === 'shape' ? box(56, 75, 21, 21, 3, cream) : dot(66, 85, 12, cream)) +
    both(dot(68, 134, 6, ink)) +
    (v === 'count' ? '' : dot(90, 134, 6, ink))
  )
}

function butterfly(v) {
  const upper = path('M87 84C11-17-14 89 42 106L84 109Z', '#f6759e')
  const spot = v === 'shape' ? star(43, 72) : dot(43, 72, 15, yellow)
  return (
    both(
      line('M90 60Q86 28 64 22', ink, 5) +
        dot(64, 22, 7, ink) +
        path('M87 97Q24 72 28 127Q46 176 87 117Z', plum) +
        upper +
        spot +
        dot(53, 126, 10, v === 'color' ? yellow : 'white'),
    ) +
    oval(90, 101, 12, 46, ink) +
    dot(90, 61, 19, ink) +
    both(dot(83, 60, 4, 'white'))
  )
}

function whale(v) {
  const spray = both(path('M90 45Q80 7 61 16Q51 32 90 45', sky))
  return mirror(
    v,
    (v === 'missing' ? '' : spray) +
      path('M49 93Q1 100 11 46Q26 45 37 63Q39 40 58 39Q66 61 49 76L77 102Z', '#328ac8') +
      path('M35 75C68 107 61 38 117 47C185 56 188 149 110 150Q48 151 35 75Z', v === 'color' ? plum : sky) +
      path('M57 126Q104 160 162 112Q147 150 110 150Q78 151 57 126', '#bff5f1') +
      path('M94 104Q68 100 74 132Q101 131 105 110', '#318aca') +
      eye(128, 87) +
      smile(147, 102, v === 'expression') +
      oval(121, 102, 8, 5, '#ff9c99'),
  )
}

function cake(v) {
  const candle = box(82, 33, 16, 43, 3, teal) + path('M90 7Q69 35 90 32Q111 35 90 7', yellow)
  return (
    candle +
    (v === 'count' ? '' : group('translate(-33 6)', candle)) +
    group('translate(33 6)', candle) +
    box(23, 64, 134, 88, 11, '#f9bd5e') +
    (v === 'missing' ? '' : box(23, 112, 134, 14, 0, cream)) +
    path(
      'M17 79Q17 59 36 59H144Q163 59 163 79Q151 114 128 84Q109 113 90 84Q71 113 52 84Q29 114 17 79',
      v === 'color' ? plum : '#f47799',
    ) +
    line('M13 155H167', teal, 10)
  )
}

function tree(v) {
  return (
    line('M90 76V157', '#8f5032', 22) +
    line('M44 163H136', leafGreen, 10) +
    both(dot(56, 86, 39, '#259158')) +
    dot(90, 57, 46, leafGreen) +
    dot(92, 88, 40, leafGreen) +
    both(dot(52, 89, 13, '#f43f42') + line('M52 76l5-9', ink, 4)) +
    (v === 'count' ? '' : dot(90, 50, 13, '#f43f42') + line('M90 37l5-9', ink, 4)) +
    (v === 'shape' ? dot(90, 98, 12, yellow) : star(90, 98))
  )
}

function umbrella(v) {
  return (
    line('M90 22V140Q90 170 64 156Q56 153 56 142', ink, 9) +
    path(
      'M10 91C18 4 162 4 170 91Q150 70 131 91Q111 70 90 91Q69 70 49 91Q29 70 10 91',
      v === 'color' ? yellow : coral,
    ) +
    path('M49 91Q55 35 90 26Q125 35 131 91Q111 70 90 91Q69 70 49 91', sky) +
    (v === 'missing' ? '' : dot(90, 19, 10, teal)) +
    (v === 'pattern' ? line('M75 62H105', 'white', 9) : both(dot(77, 62, 7, 'white')))
  )
}

function strawberry(v) {
  const seed = (x, y) => oval(x, y, 5, 8, cream)
  return (
    path('M27 84C7 8 174 8 153 84Q132 153 90 168Q48 153 27 84', v === 'color' ? '#ae5bd5' : '#ed465b') +
    path(
      'M90 35Q51 10 36 29L62 44 42 65Q67 65 81 51L90 74 99 51Q113 65 138 65L118 44 144 29Q129 10 90 35',
      leafGreen,
    ) +
    (v === 'missing' ? '' : line('M90 40Q84 22 99 12', '#187851', 9)) +
    both(seed(58, 82) + seed(74, 109)) +
    (v === 'count' ? '' : seed(90, 136))
  )
}

function duck(v) {
  return mirror(
    v,
    path('M119 56H170Q162 84 121 74Z', '#ff782f') +
      dot(112, 59, 42, yellow) +
      eye(128, 50) +
      oval(115, 68, 11, 6, '#ff9473') +
      path('M10 74Q41 107 80 77H133Q165 152 90 155Q14 158 10 74', yellow) +
      path('M39 102Q113 83 105 125Q67 148 39 102', '#f3941d') +
      (v === 'missing' ? '' : line('M61 112Q70 123 87 119', cream, 7)),
  )
}

const drawings = {
  owl,
  rocket,
  mushroom,
  camera,
  robot,
  butterfly,
  whale,
  cake,
  tree,
  umbrella,
  strawberry,
  duck,
  fish,
  bug,
  flower,
  ship,
  house,
  car,
  mug,
  snail,
  kite,
}
export function draw(name, variant = '') {
  if (name === 'fox')
    return `<img src="assets/farkli/fox.svg${variant ? '#wink' : ''}" alt="" draggable="false">`
  return `<svg viewBox="0 0 180 180" aria-hidden="true">${drawings[name](variant)}</svg>`
}

export const puzzles = [
  ['owl', 'count', 'Göğüsteki işaretleri say.', 'Bu baykuşta iki işaret var.'],
  ['owl', 'position', 'Yıldız hangi tarafta?', 'Bu baykuşun yıldızı sağda.'],
  ['rocket', 'shape', 'Roketin penceresine bak.', 'Bu roketin penceresi kare.'],
  ['rocket', 'missing', 'Pencerenin altına bak.', 'Bu roketin alt çizgisi yok.'],
  ['mushroom', 'size', 'En üstteki beneğe bak.', 'En üstteki benek daha küçük.'],
  ['mushroom', 'count', 'Beyaz benekleri say.', 'Bu mantarın bir beneği eksik.'],
  ['camera', 'missing', 'Flaşları karşılaştır.', 'Bu fotoğraf makinesinin flaşı yok.'],
  ['camera', 'position', 'Mercekteki parlak nokta nerede?', 'Parlak nokta sağda.'],
  ['robot', 'shape', 'Robotların gözlerine bak.', 'Bu robotun gözleri kare.'],
  ['robot', 'count', 'Düğmeleri say.', 'Bu robotun iki düğmesi var.'],
  ['butterfly', 'shape', 'Üst kanatları karşılaştır.', 'Bu kelebeğin kanatlarında yıldız var.'],
  ['butterfly', 'color', 'Alt kanatlardaki beneklere bak.', 'Bu kelebeğin alt benekleri sarı.'],
  ['whale', 'missing', 'Fışkıran suyu ara.', 'Bu balina su fışkırtmıyor.'],
  ['whale', 'direction', 'Balinalar nereye yüzüyor?', 'Bu balina ters yöne yüzüyor.'],
  ['cake', 'count', 'Mumları say.', 'Bu pastada iki mum var.'],
  ['cake', 'missing', 'Pastanın ortasına bak.', 'Bu pastanın krema katı yok.'],
  ['tree', 'count', 'Elmaları say.', 'Bu ağaçta iki elma var.'],
  ['tree', 'shape', 'Sarı şekilleri karşılaştır.', 'Bu ağaçta yıldız yerine daire var.'],
  ['umbrella', 'missing', 'Şemsiyelerin tepesine bak.', 'Bu şemsiyenin tepesindeki top yok.'],
  ['umbrella', 'pattern', 'Mavi kısımlara bak.', 'Bu şemsiyede benek yerine çizgi var.'],
  ['strawberry', 'missing', 'Çileklerin saplarına bak.', 'Bu çileğin sapı yok.'],
  ['strawberry', 'count', 'Çekirdekleri say.', 'Bu çileğin bir çekirdeği eksik.'],
  ['duck', 'direction', 'Ördekler nereye bakıyor?', 'Bu ördek ters yöne bakıyor.'],
  ['duck', 'missing', 'Kanatları karşılaştır.', 'Bu ördeğin kanadında çizgi yok.'],

  ['fox', 'expression', 'Gözlere bak.', 'Bu tilki göz kırpıyor.'],
  ['bug', 'count', 'Benekleri say.', 'Bu uğur böceğinin bir beneği eksik.'],
  ['bug', 'size', 'Ortadaki beneklere bak.', 'Ortadaki benekler daha küçük.'],
  ['fish', 'direction', 'Balıklar nereye bakıyor?', 'Bu balık ters yöne yüzüyor.'],
  ['fish', 'pattern', 'Balıkların desenlerine bak.', 'Bu balığın çizgi yerine benekleri var.'],
  ['fish', 'missing', 'Yan yüzgeçlere bak.', 'Bu balığın yan yüzgeci eksik.'],
  ['flower', 'count', 'Pembe yaprakları say.', 'Bu çiçeğin bir taç yaprağı eksik.'],
  ['flower', 'size', 'Sarı kısımlara bak.', 'Bu çiçeğin ortası daha büyük.'],
  ['flower', 'missing', 'Yeşil yapraklara bak.', 'Bu çiçeğin bir yaprağı eksik.'],
  ['ship', 'shape', 'Yelkendeki işarete bak.', 'Bu yelkende yıldız yerine daire var.'],
  ['ship', 'missing', 'Direklerin tepesine bak.', 'Bu teknenin bayrağı eksik.'],
  ['house', 'shape', 'Pencereleri karşılaştır.', 'Bu evin penceresi yuvarlak.'],
  ['house', 'position', 'Kapılar hangi tarafta?', 'Bu evin kapısı solda.'],
  ['house', 'missing', 'Çatılara bak.', 'Bu evin bacası eksik.'],
  ['car', 'missing', 'Araba farlarına bak.', 'Bu arabanın farı eksik.'],
  ['car', 'direction', 'Arabalar nereye gidiyor?', 'Bu araba ters yöne gidiyor.'],
  ['mug', 'shape', 'Kupaların üzerindeki şekle bak.', 'Bu kupada yıldız yerine daire var.'],
  ['mug', 'position', 'Kulplar hangi tarafta?', 'Bu kupanın kulpu solda.'],
  ['mug', 'pattern', 'Kupaların desenini karşılaştır.', 'Bu kupada üç benek var.'],
  ['snail', 'direction', 'Salyangozlar nereye bakıyor?', 'Bu salyangoz ters yöne gidiyor.'],
  ['snail', 'size', 'Kabukları karşılaştır.', 'Bu salyangozun kabuğu daha küçük.'],
  ['kite', 'missing', 'Uçurtmaların kuyruklarına bak.', 'Bu uçurtmanın fiyongu eksik.'],
  ['kite', 'pattern', 'Uçurtmaların desenlerine bak.', 'Bu uçurtma benekli.'],
  ...['fish', 'snail', 'flower', 'mushroom', 'whale'].map((name) => [
    name,
    'expression',
    'Ağızlara bak.',
    'Bu yüz üzgün.',
  ]),
  ...[
    'fish',
    'bug',
    'flower',
    'ship',
    'house',
    'car',
    'snail',
    'kite',
    'rocket',
    'mushroom',
    'camera',
    'robot',
    'whale',
    'cake',
    'umbrella',
    'strawberry',
  ].map((name) => [name, 'color', 'Renkleri karşılaştır.', 'Bu resmin rengi farklı.']),
]
