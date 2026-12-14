import { draw, puzzles, types } from './farkli-cizimler.js'

const $ = (id) => document.getElementById(id)
const icons = {
  duo: '<circle cx="8" cy="8" r="3"/><path d="M2 20v-2a6 5 0 0 1 12 0v2M15 5a3 3 0 1 1 0 6m2 3q5 0 5 6"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  arrow: '<path d="m9 5 7 7-7 7"/>',
  play: '<path d="M6 4Q6 2 8 3L21 12 8 21Q6 22 6 20Z" fill="currentColor"/>',
  timer: '<circle cx="12" cy="14" r="8"/><path d="M10 2h4m-2 0v4m6 2 2-2m-8 8 3-4"/>',
  sound: '<path d="M11 4 5 9H2v6h3l6 5ZM15 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute: '<path d="M11 4 5 9H2v6h3l6 5Zm5 5 6 6m0-6-6 6"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  shrink: '<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
  gear: '<path d="m10 2-.7 2.6-2 .9-2.5-1.2-2.2 3.8 2 1.9v4l-2 1.9 2.2 3.8 2.5-1.2 2 .9L10 22h4l.7-2.6 2-.9 2.5 1.2 2.2-3.8-2-1.9v-4l2-1.9-2.2-3.8-2.5 1.2-2-.9L14 2Z"/><circle cx="12" cy="12" r="3.5"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 3q-1 .5-1 1.4m0 3.1v.1"/>',
  pause: '<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  bulb: '<path d="M9 17q0-2-2.5-5a7 7 0 1 1 11 0Q15 15 15 17Zm1 4h4"/>',
  equal: '<path d="M4 9h16M4 15h16"/>',
  prize: '<path d="M6 4h12v4q0 7-6 7T6 8Zm0 2H2q0 6 5 6m11-6h4q0 6-5 6m-5 3v5m-4 1h8"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
}
const icon = (key) =>
  `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3">${icons[key]}</svg>`
document.querySelectorAll('[data-icon]').forEach((i) => (i.outerHTML = icon(i.dataset.icon)))
function tool(id, key, label) {
  $(id).innerHTML = icon(key)
  $(id).title = label
  $(id).setAttribute('aria-label', label)
}
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* Depolama kapalıyken oturum bellekte sürer. */
  }
}

const defaults = { cards: 0, length: 10, same: true, type: 'all', voice: false, reduce: false }
const columns = { 3: 3, 4: 2, 6: 3, 9: 3, 12: 4, 16: 4, 20: 5, 25: 5, 30: 6, 36: 6 }
const sizes = Object.keys(columns).map(Number)
const advancedLevel = sizes.indexOf(16)
const form = $('preferences')
for (const count of sizes) form.elements.cards.add(new Option(count, count))
for (const [value, name] of Object.entries(types)) form.elements.type.add(new Option(name, value))
function populate(values) {
  for (const key of Object.keys(defaults)) {
    const el = form.elements.namedItem(key)
    if (el.type === 'checkbox') el.checked = values[key] === true
    else {
      el.value = values[key]
      if (el.selectedIndex === -1) el.value = defaults[key]
    }
  }
}
let prefs
function apply() {
  const el = form.elements
  prefs = {
    cards: +el.cards.value,
    type: el.type.value,
    length: +el.namedItem('length').value,
    same: el.same.checked,
    voice: el.voice.checked,
    reduce: el.reduce.checked,
  }
  document.body.classList.toggle('reduce', prefs.reduce)
  $('length').textContent = prefs.length + ' soru · Süresiz'
}
populate({ ...defaults, ...read('farkli.settings') })
apply()
const levels = {
  begin: { cards: 3, type: 'color', same: false },
  auto: { cards: 0, type: 'all', same: true },
  advanced: { cards: -1, type: 'all', same: true },
}
let pendingMode
function describeSettings() {
  const { cards, type, same } = form.elements
  let name = 'Özel'
  for (const button of $('presets').children) {
    const level = levels[button.dataset.level]
    const selected = level.cards === +cards.value && level.type === type.value && level.same === same.checked
    button.setAttribute('aria-pressed', String(selected))
    if (selected) name = button.querySelector('b').textContent
  }
  const count = +cards.value > 0 ? cards.value + ' kart' : cards.selectedOptions[0].text
  const mode = pendingMode === 'timed' ? '60 saniye' : form.elements.namedItem('length').value + ' soru'
  $('selection').textContent = [
    name === 'Özel' ? count : name,
    type.value === 'all' ? 'Karışık' : types[type.value],
    mode,
  ].join(' · ')
}
for (const button of $('presets').children) {
  button.onclick = () => {
    const level = levels[button.dataset.level]
    form.elements.cards.value = level.cards
    form.elements.type.value = level.type
    form.elements.same.checked = level.same
    describeSettings()
  }
}
form.onchange = describeSettings
function prepare(mode) {
  pendingMode = mode
  populate(prefs)
  $('optionsTitle').textContent =
    mode === 'calm' ? 'Rahat Oyun' : mode === 'timed' ? 'Zamana Karşı' : 'Öğretmen ayarları'
  $('playOrSave').textContent = mode ? 'Oyunu başlat' : 'Kaydet'
  $('custom').open = !mode
  form.elements.namedItem('length').closest('label').hidden = mode === 'timed'
  describeSettings()
  $('options').showModal()
  $('options').scrollTop = 0
}
$('settings').onclick = () => prepare(null)
$('reset').onclick = () => {
  populate(defaults)
  describeSettings()
}
form.onsubmit = (e) => {
  e.preventDefault()
  apply()
  save('farkli.settings', prefs)
  $('options').close()
  if (pendingMode) start(pendingMode === 'timed')
}
for (const id of ['options', 'info', 'setup']) {
  const close = document.createElement('button')
  close.className = 'close'
  close.setAttribute('aria-label', 'Kapat')
  close.innerHTML = icon('close')
  close.onclick = () => $(id).close()
  $(id).append(close)
}
$('help').onclick = () => $('info').showModal()
$('ok').onclick = () => $('info').close()

$('fullscreen').hidden = !document.fullscreenEnabled
$('fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    $('fullscreen').hidden = true
  }
}
document.onfullscreenchange = () =>
  document.fullscreenElement
    ? tool('fullscreen', 'shrink', 'Tam ekrandan çık')
    : tool('fullscreen', 'expand', 'Tam ekran')

let sound = read('farkli.sound') !== false
let audio
function updateSound() {
  if (!sound) window.speechSynthesis?.cancel()
  tool('sound', sound ? 'sound' : 'mute', sound ? 'Sesi kapat' : 'Sesi aç')
}
updateSound()
$('sound').onclick = () => {
  sound = !sound
  updateSound()
  save('farkli.sound', sound)
  tone(540)
}
function tone(hz) {
  if (!sound || !window.AudioContext) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume().catch(() => {})
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime
  osc.frequency.value = hz
  gain.gain.setValueAtTime(0.08, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28)
  osc.connect(gain).connect(audio.destination)
  osc.start()
  osc.stop(t + 0.29)
}
const speech = window.speechSynthesis
if (!speech) {
  form.elements.voice.disabled = true
  $('speechInfo').textContent = 'Bu tarayıcı sesli yönergeyi desteklemiyor.'
}
function say(text) {
  if (!prefs.voice || !sound || !speech) return
  speech.cancel()
  const message = new SpeechSynthesisUtterance(text)
  message.lang = 'tr-TR'
  message.rate = 0.93
  speech.speak(message)
}

// Kartın dışında çizildiği için puan, kart dizilimi ve dokunma alanları değişmez.
function sparkle(target) {
  if (prefs.reduce || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const rect = target.getBoundingClientRect()
  const size = Math.min(124, Math.max(54, rect.width * 0.85))
  const burst = document.createElement('div')
  burst.className = 'reward'
  burst.setAttribute('aria-hidden', 'true')
  burst.style.width = size + 'px'
  burst.style.left = rect.left + rect.width / 2 + 'px'
  burst.style.top = rect.top + 'px'
  burst.innerHTML = `<svg viewBox="0 0 120 52" fill="#ffcb28" stroke="#fff" stroke-width="3" stroke-linejoin="round">
    <g transform="translate(60 21)"><path d="M0-19 6-7 19-5 10 4 12 18 0 12-12 18-10 4-19-5-6-7Z"/></g>
    <path d="M20 14Q22 29 35 32Q22 34 20 49Q18 34 5 32Q18 29 20 14M100 14Q102 29 115 32Q102 34 100 49Q98 34 85 32Q98 29 100 14"/>
  </svg>`
  document.body.append(burst)
  burst.animate(
    [
      { transform: 'translate(-50%, -5%) scale(.3)', opacity: 0 },
      { transform: 'translate(-50%, -55%) scale(1.08)', opacity: 1, offset: 0.32 },
      { transform: 'translate(-50%, -68%) scale(1)', opacity: 1, offset: 0.62 },
      { transform: 'translate(-50%, -95%) scale(.8)', opacity: 0 },
    ],
    { duration: game?.timed ? 340 : 560, easing: 'ease-out' },
  ).onfinish = () => burst.remove()
}

const demo = [...document.querySelectorAll('.demo button')]
demo.forEach(
  (tile, i) =>
    (tile.onclick = () => {
      demo.forEach((t) => t.classList.remove('correct', 'wrong'))
      tile.classList.add(i === 2 ? 'correct' : 'wrong')
      $('sample').textContent = i === 2 ? 'Buldun! Bu tilki göz kırpıyor.' : 'Gözlere bir daha bak.'
      if (i === 2) sparkle(tile)
      tone(i === 2 ? 760 : 330)
      say($('sample').textContent)
    }),
)

let game, round, interval, nextTimer
const pick = (array) => array[Math.floor(Math.random() * array.length)]
function show(id) {
  for (const name of ['menu', 'game', 'race', 'result']) $(name).hidden = name !== id
  const playing = id === 'game' || id === 'race'
  $('raceClock').hidden = id !== 'race'
  document.body.classList.toggle('racing', id === 'race')
  document.body.classList.toggle('playing', playing)
  for (const name of ['exit', 'pause']) $(name).hidden = !playing
  $('settings').hidden = playing
  $('back').hidden = playing
  window.scrollTo(0, 0)
}

function start(timed) {
  tone(550)
  game = {
    timed,
    grid: $('grid'),
    message: $('feedback'),
    waitSeconds: 0,
    started: performance.now(),
    done: 0,
    first: 0,
    attempts: 0,
    hints: 0,
    streak: 0,
    best: 0,
    points: 0,
    level: prefs.cards === -1 ? advancedLevel : 1,
    wins: 0,
    losses: 0,
    remaining: 60000,
    elapsed: 0,
    paused: false,
    used: new Set(),
    appearances: new Map(),
    lastSame: false,
  }
  round = null
  show('game')
  $('hint').hidden = timed
  $('same').hidden = !prefs.same
  $('prompt').textContent = prefs.same ? 'Hangisi farklı?' : 'Farklı olanı bul'
  $('progress').max = timed ? 60 : prefs.length
  $('progress').setAttribute('aria-label', timed ? 'Kalan süre' : 'Tamamlanan soru')
  ask()
  interval = setInterval(tick, 100)
  say(prefs.same ? 'Farklı olanı bul. Fark yoksa hepsi aynıya dokun.' : 'Farklı olanı bul.')
}

function choosePuzzle(count, previousName) {
  const kind = game.players ? settings.kind : prefs.type
  let pool = puzzles.filter(([, type]) => kind === 'all' || kind === type)
  const allowed = game.players && challengeTypes[settings.difficulty]
  if (allowed) pool = pool.filter(([, type]) => allowed.includes(type))
  else if (game.players) {
    if (kind === 'all' && count >= 16)
      pool = pool.filter(([, type]) => !['color', 'direction'].includes(type))
  } else {
    if (!prefs.cards && prefs.type === 'all' && game.level < 2) {
      pool = pool.filter(([, type]) => ['color', 'direction', 'size'].includes(type))
    }
    if (count >= 16 && prefs.type === 'all') {
      pool = pool.filter(([, type]) => !['color', 'direction'].includes(type))
    }
  }
  // Önce en az gösterilen görselleri kullan, aynı görselde de farkı değiştir.
  const frequency = ([name]) => game.appearances.get(name) || 0
  const min = Math.min(...pool.map(frequency))
  const leastSeen = pool.filter((p) => frequency(p) === min)
  const different = leastSeen.filter(([name]) => name !== previousName)
  const name = pick(different.length ? different : leastSeen)[0]
  const variants = pool.filter(([subject]) => subject === name)
  if (variants.every((p) => game.used.has(p))) {
    for (const p of variants) game.used.delete(p)
  }
  const puzzle = pick(variants.filter((p) => !game.used.has(p)))
  game.appearances.set(name, min + 1)
  game.used.add(puzzle)
  return puzzle
}

function renderBoard(grid, count, puzzle, target, onSelect) {
  grid.classList.toggle('dense', count >= 20)
  grid.dataset.count = count
  grid.style.setProperty('--cols', columns[count])
  grid.style.setProperty('--rows', count / columns[count])
  grid.replaceChildren()
  for (let i = 0; i < count; i++) {
    const btn = document.createElement('button')
    btn.className = 'tile'
    btn.setAttribute('aria-label', `${i + 1}. kart`)
    btn.innerHTML = draw(puzzle[0], i === target ? puzzle[1] : '')
    if (onSelect) btn.onclick = () => onSelect(i, btn)
    grid.append(btn)
  }
}

function ask() {
  const count = prefs.cards > 0 ? prefs.cards : sizes[game.level]
  const same = prefs.same && game.done > 0 && !game.lastSame && Math.random() < 0.17
  const puzzle = choosePuzzle(count, round?.puzzle[0])
  round = {
    puzzle,
    answer: same ? -1 : Math.floor(Math.random() * count),
    locked: false,
    missed: false,
    hinted: false,
  }
  game.lastSame = same
  const grid = $('grid')
  renderBoard(grid, count, puzzle, round.answer, answer)
  $('same').disabled = $('hint').disabled = false
  $('same').classList.remove('wrong', 'correct')
  $('feedback').textContent = ''
  round.started = performance.now()
  update()
  grid.firstElementChild.focus({ preventScroll: true })
}

function update() {
  const { timed, done, points, remaining } = game
  $('counter').textContent = timed
    ? Math.ceil(remaining / 1000) + ' sn'
    : `Soru ${Math.min(done + (round.locked ? 0 : 1), prefs.length)} / ${prefs.length}`
  $('progress').value = timed ? remaining / 1000 : done
  $('points').textContent = timed ? points + ' puan' : done + ' çözüldü'
}
function tick() {
  if (!game || game.paused) return
  if (game.players) return raceTick()
  const now = performance.now()
  if (game.timed) {
    game.remaining = Math.max(0, 60000 - (now - game.started))
    update()
    if (game.remaining <= 0) return finish()
  }
  if (!round.waitUntil) return
  const left = Math.ceil((round.waitUntil - now) / 1000)
  if (left > 0) return showWait(game, left)
  round.waitUntil = 0
  if (game.timed) ask()
  else {
    round.started += game.waitSeconds * 1000
    for (const btn of document.querySelectorAll('.actions button,#grid button')) {
      btn.disabled = false
      btn.classList.remove('wrong')
    }
  }
  readyToChoose(game)
  say('Şimdi seç.')
}
function feedback(message) {
  $('feedback').classList.remove('choose-now')
  $('feedback').textContent = message
  if (!game.timed) say(message)
}

function adapt(success) {
  if (prefs.cards > 0) return
  game.wins = success ? game.wins + 1 : 0
  game.losses = success ? 0 : game.losses + 1
  if (game.wins === (prefs.cards === -1 || game.level >= 2 ? 2 : 3)) {
    game.level = Math.min(sizes.length - 1, game.level + 1)
    game.wins = 0
  }
  if (game.losses === 2) {
    game.level = Math.max(prefs.cards === -1 ? advancedLevel : 0, game.level - 1)
    game.losses = 0
  }
}

function answer(index, btn) {
  if (!game || game.paused || round.waitUntil || round.locked) return
  tick()
  if (!game) return
  game.message.classList.remove('choose-now')
  const correct = index === round.answer
  game.attempts++
  for (const tile of document.querySelectorAll('.actions button,#grid button')) tile.classList.remove('wrong')
  if (!correct) {
    game.streak = 0
    round.missed = true
    btn.classList.add('wrong')
    tone(290)
    game.waitSeconds = nextWait(game.waitSeconds)
    round.waitUntil = performance.now() + game.waitSeconds * 1000
    for (const tile of document.querySelectorAll('.actions button,#grid button')) tile.disabled = true
    showWait(game, game.waitSeconds)
    say('Yanlış seçim. Şimdi bekle.')
    if (!game.timed) return
  } else {
    game.waitSeconds = 0
  }
  round.locked = true
  game.elapsed += performance.now() - round.started
  game.done++
  const first = correct && !round.missed
  if (first) game.first++
  adapt(first && !round.hinted)
  if (correct) {
    tone(785)
    if (first) game.streak++
    game.best = Math.max(game.best, game.streak)
    if (game.timed) game.points += game.streak % 3 === 0 ? 15 : 10
  }
  const target = round.answer === -1 ? $('same') : $('grid').children[round.answer]
  target.classList.add('correct')
  if (correct) sparkle(target)
  for (const tile of document.querySelectorAll('.actions button,#grid button')) tile.disabled = true
  const explanation = round.answer === -1 ? 'Tüm resimler aynı.' : round.puzzle[3]
  update()
  if (!correct) return
  feedback(game.timed ? (game.streak % 3 === 0 ? 'Seri bonusu! +15 puan' : '+10 puan') : explanation)
  nextTimer = setTimeout(advance, game.timed ? 350 : prefs.voice && sound ? 2900 : 1750)
}
function advance() {
  if (!game || game.paused) return
  if (!game.timed && game.done >= prefs.length) finish()
  else ask()
}

$('same').onclick = () => answer(-1, $('same'))
$('hint').onclick = () => {
  if (!round.hinted) game.hints++
  round.hinted = true
  feedback(round.answer === -1 ? 'Hepsinin aynı olup olmadığını kontrol et.' : round.puzzle[2])
}
function stop() {
  for (const board of document.querySelectorAll('[data-wait]')) delete board.dataset.wait
  for (const msg of document.querySelectorAll('.choose-now')) msg.classList.remove('choose-now')
  clearInterval(interval)
  clearTimeout(nextTimer)
  speech?.cancel()
  game = null
}
// Süre ve puan kuralları değiştiği için eski rekor ayrı kalır.
let record = Number(read('farkli.record')) || 0
function displayRecord() {
  $('duration').textContent = '60 saniye' + (record ? ' · Rekor ' + record : '')
}
displayRecord()
function finish() {
  const { timed, first, done, best, hints, elapsed, points, attempts } = game
  stop()
  if (timed && points > record) {
    record = points
    save('farkli.record', record)
    displayRecord()
  }
  $('finish').textContent = timed ? 'Süre doldu!' : 'Tamamladın!'
  $('summary').textContent = timed ? `${points} puan · Rekor ${record}` : `${done} sorunun hepsini çözdün.`
  const stats = [
    ['İlk denemede doğru', first + ' / ' + done],
    ['Yanlış seçim', attempts - (timed ? first : done)],
    ['En uzun doğru serisi', best],
    [
      'Ortalama çözüm süresi',
      done ? (elapsed / 1000 / done).toLocaleString('tr', { maximumFractionDigits: 1 }) + ' sn' : '—',
    ],
    timed ? ['Doğruluk', done ? '%' + Math.round((100 * first) / done) : '—'] : ['İpucu alınan soru', hints],
  ]
  $('report').innerHTML = stats
    .map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`)
    .join('')
  $('replay').onclick = () => start(timed)
  show('result')
  $('replay').focus({ preventScroll: true })
  tone(880)
}
function pause() {
  if (!game || game.paused) return
  tick()
  if (!game) return
  clearTimeout(nextTimer)
  game.paused = true
  game.pausedAt = performance.now()
  speech?.cancel()
  $('endRace').hidden = !game.players || settings.mode !== 'free'
  $('paused').showModal()
}
function resumeGame() {
  if (!game?.paused) return
  $('paused').close()
  game.paused = false
  const pausedFor = performance.now() - game.pausedAt
  game.started += pausedFor
  if (game.players) {
    for (const p of game.players) if (p.nextAt) p.nextAt += pausedFor
    return
  }
  round.started += pausedFor
  if (round.waitUntil) round.waitUntil += pausedFor
  else if (round.locked) advance()
}
$('quit').onclick = () => {
  stop()
  $('paused').close()
  show('menu')
}
$('resume').onclick = resumeGame
$('paused').oncancel = (event) => {
  event.preventDefault()
  resumeGame()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && game && !game.paused) {
    e.preventDefault()
    pause()
  }
})
$('pause').onclick = $('exit').onclick = pause
$('home').onclick = () => show('menu')
$('calm').onclick = () => prepare('calm')
$('timed').onclick = () => prepare('timed')

// Her iki öğrenci aynı soru dizisinde kendi hızında ilerler.
function raceQuestion(index) {
  if (!game.questions[index]) {
    const firstLevel = settings.board === -1 ? advancedLevel : 1
    const span = sizes.length - 1 - firstLevel
    const step = game.goal
      ? Math.round((index * span) / (game.goal - 1))
      : Math.min(span, Math.floor(index / 2))
    const count = settings.board > 0 ? settings.board : sizes[firstLevel + step]
    const previous = game.questions[index - 1]
    const same = settings.identical && index > 0 && !previous.same && Math.random() < 0.17
    const left = Math.floor(Math.random() * count)
    const right = (left + 1 + Math.floor(Math.random() * (count - 1))) % count
    game.questions.push({
      puzzle: choosePuzzle(count, previous?.puzzle[0]),
      count,
      same,
      answers: same ? [-1, -1] : [left, right],
    })
  }
  return game.questions[index]
}

function startRace() {
  speech?.cancel()
  tone(490)
  game = {
    timed: true,
    started: performance.now() + 3000,
    goal: settings.mode === 'finish' ? settings.levels : 0,
    limit: settings.mode === 'timed' ? settings.seconds * 1000 : Infinity,
    questions: [],
    used: new Set(),
    appearances: new Map(),
    players: [...document.querySelectorAll('.lane')].map((lane, id) => ({
      id,
      lane,
      grid: lane.querySelector('.board'),
      same: lane.querySelector('.match'),
      score: lane.querySelector('.score'),
      message: lane.querySelector('.message'),
      done: 0,
      correct: 0,
      nextAt: 0,
      waitSeconds: 0,
    })),
  }
  show('race')
  for (const player of game.players) {
    player.grid.replaceChildren()
    player.grid.hidden = true
    player.lane.querySelector('.ready').hidden = false
    player.same.hidden = !settings.identical
    player.same.disabled = true
    player.same.classList.remove('wrong', 'correct')
    player.score.textContent = game.goal ? '0 / ' + game.goal : '0 puan'
    player.message.textContent = 'Kendi tarafındaki farklı kartı bul.'
  }
  tick()
  interval = setInterval(tick, 50)
  say('Hazır olun. Kendi tarafınızdaki farklı kartı bulun.')
}

function raceTurn(player) {
  const { count, puzzle, answers } = raceQuestion(game.goal ? player.correct : player.done)
  player.answer = answers[player.id]
  player.nextAt = 0
  player.lane.querySelector('.ready').hidden = true
  player.grid.hidden = false
  player.same.disabled = false
  player.same.classList.remove('correct', 'wrong')
  player.message.textContent = game.goal ? 'Seviye ' + (player.correct + 1) : 'Hangisi farklı?'
  renderBoard(player.grid, count, puzzle, player.answer)
  listenForAnswer(player, player.same, -1)
  Array.from(player.grid.children).forEach((btn, index) => listenForAnswer(player, btn, index))
}

// Birden fazla parmak için her dokunuşu ayrı işle. Tarayıcı yalnızca ilk
// parmak için click üretebilir. Klavye ve fare desteğini de koru.
function listenForAnswer(player, btn, index) {
  const submit = () => raceAnswer(player, btn, index)
  btn.onpointerdown = (event) => {
    if (event.pointerType === 'mouse' || event.button !== 0) return
    event.preventDefault()
    submit()
  }
  btn.onclick = (event) => {
    if (!event.detail || !event.pointerType || event.pointerType === 'mouse') submit()
  }
}

function raceAnswer(player, btn, index) {
  if (!game?.players || game.paused || player.nextAt || btn.disabled) return
  const now = performance.now()
  if (now < game.started) return
  if (now >= game.started + game.limit) return finishRace()
  player.message.classList.remove('choose-now')
  const correct = index === player.answer
  player.done++
  if (correct) player.correct++
  if (game.goal && player.correct === game.goal) {
    finishRace()
    sparkle($('finish'))
    return
  }
  player.score.textContent = game.goal ? player.correct + ' / ' + game.goal : player.correct * 10 + ' puan'
  player.waitSeconds = correct ? 0 : nextWait(player.waitSeconds)
  if (correct) player.message.textContent = game.goal ? 'Doğru!' : 'Doğru! +10 puan'
  else showWait(player, player.waitSeconds)
  const target = player.answer === -1 ? player.same : player.grid.children[player.answer]
  if (!correct) btn.classList.add('wrong')
  if (correct || !game.goal) target.classList.add('correct')
  if (correct) sparkle(target)
  player.nextAt = now + (correct ? 400 : player.waitSeconds * 1000)
  for (const tile of player.grid.children) tile.disabled = true
  player.same.disabled = true
  tone(correct ? (player.id === 0 ? 660 : 880) : 290)
}

function nextWait(previous) {
  return Math.min(8, previous + 2)
}

function readyToChoose(player) {
  delete player.grid.dataset.wait
  player.message.classList.add('choose-now')
  player.message.textContent = game.goal ? 'Şimdi seç · Seviye ' + (player.correct + 1) : 'Şimdi seç!'
  tone(620)
}

function showWait(player, seconds) {
  if (player.grid.dataset.wait === String(seconds)) return
  player.grid.dataset.wait = seconds
  const label = 'Bekle · ' + seconds + ' sn'
  if (player.message.textContent !== label) player.message.textContent = label
}

function raceTick() {
  const now = performance.now()
  const elapsed = now - game.started
  if (elapsed >= game.limit) return finishRace()
  const label = Number.isFinite(game.limit)
    ? Math.ceil((game.limit - Math.max(0, elapsed)) / 1000) + ' sn'
    : 'Süresiz'
  if ($('raceClock').textContent !== label) $('raceClock').textContent = label
  for (const player of game.players) {
    if (elapsed < 0) player.lane.querySelector('.ready').textContent = Math.ceil(-elapsed / 1000)
    else if (player.grid.hidden || (player.nextAt && now >= player.nextAt)) {
      raceTurn(player)
      if (player.waitSeconds) readyToChoose(player)
    } else if (player.nextAt && player.waitSeconds) showWait(player, Math.ceil((player.nextAt - now) / 1000))
  }
}

function finishRace() {
  const { players, goal } = game
  stop()
  const delta = players[0].correct - players[1].correct
  $('finish').textContent = delta === 0 ? 'Berabere!' : (delta > 0 ? '1.' : '2.') + ' oyuncu kazandı!'
  $('summary').textContent = goal
    ? goal + ' seviyenin tamamı bitti.'
    : settings.mode === 'free'
      ? 'Yarış sona erdi.'
      : settings.seconds + ' saniyelik yarış sona erdi.'
  $('report').innerHTML = players
    .map(
      (p) =>
        `<div><dt>${p.id + 1}. oyuncu<br><small>${p.correct} doğru · ${p.done - p.correct} yanlış</small></dt><dd>${goal ? p.correct + ' / ' + goal : p.correct * 10 + ' puan'}</dd></div>`,
    )
    .join('')
  $('replay').onclick = startRace
  show('result')
  $('replay').focus({ preventScroll: true })
  tone(880)
}
const raceForm = $('raceForm')
const fields = raceForm.elements
for (const n of sizes) fields.board.add(new Option(n + ' sabit', n))
for (const [key, label] of Object.entries(types)) fields.kind.add(new Option(label, key))
const descriptions = {
  timed: 'Her doğru 10 puan. Süre dolduğunda en yüksek puanı alan kazanır.',
  finish:
    'Süre sınırı yok. Her doğru bir seviye ilerletir. Yanlışta aynı soruyu tekrar denersin. Tüm seviyeleri ilk bitiren kazanır.',
  free: 'Süre sınırı yok. Her doğru 10 puan. Sonucu görmek için oyunu duraklatıp “Yarışı bitir”i seç.',
}
function raceOptions() {
  const mode = fields.mode.value
  $('rules').textContent = descriptions[mode]
  $('timeRow').hidden = mode !== 'timed'
  $('levelRow').hidden = mode !== 'finish'
  const allowed = challengeTypes[fields.difficulty.value]
  for (const option of fields.kind.options)
    option.disabled = !!allowed && option.value !== 'all' && !allowed.includes(option.value)
  if (fields.kind.selectedOptions[0].disabled) fields.kind.value = 'all'
}
const challengeTypes = {
  easy: ['color', 'direction', 'size'],
  hard: ['count', 'pattern', 'missing', 'shape', 'position', 'expression'],
}
let settings
function setupRace() {
  const saved = read('farkli.race') || { board: prefs.cards, kind: prefs.type, identical: prefs.same }
  raceForm.reset()
  for (const key of ['mode', 'seconds', 'levels', 'board', 'difficulty', 'kind']) {
    if (saved[key] != null) fields[key].value = saved[key]
  }
  fields.identical.checked = saved.identical
  raceOptions()
  $('setup').showModal()
}
raceForm.onchange = raceOptions
raceForm.onsubmit = (e) => {
  e.preventDefault()
  settings = {
    mode: fields.mode.value,
    seconds: +fields.seconds.value,
    levels: +fields.levels.value,
    board: +fields.board.value,
    difficulty: fields.difficulty.value,
    kind: fields.kind.value,
    identical: fields.identical.checked,
  }
  save('farkli.race', settings)
  $('setup').close()
  startRace()
}
$('duel').onclick = setupRace
$('endRace').onclick = () => {
  $('paused').close()
  finishRace()
}
