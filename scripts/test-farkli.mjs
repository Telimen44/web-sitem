// npm run build sonrasında .site dizinini HTTP ile sunarak çalıştırın.
// node scripts/test-farkli.mjs http://localhost:3131
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { draw, puzzles, types } from '../js/farkli-cizimler.js'

const url = new URL('/farkli-olani-bul.html', process.argv[2] || 'http://localhost:3131').href
for (const key of Object.keys(types)) assert.ok(puzzles.some(([, t]) => t === key))
for (const [name, type] of puzzles) assert.notEqual(draw(name), draw(name, type))

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true })
  page.setDefaultTimeout(3000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.clock.install()
  await page.goto(url)
  const click = (selector) => page.locator(selector).tap()
  const text = (selector) => page.locator(selector).innerText()
  const cards = page.locator('#grid button')
  async function solve(mistake = false) {
    const markup = await cards.evaluateAll((nodes) => nodes.map((btn) => btn.innerHTML))
    const odd = markup.findIndex((v) => markup.filter((other) => v === other).length === 1)
    if (odd === -1) assert.equal(new Set(markup).size, 1)
    else assert.equal(new Set(markup).size, 2)
    if (mistake) await cards.nth((odd + 1) % markup.length).tap()
    else if (odd === -1) await click('#same')
    else await cards.nth(odd).tap()
  }
  await click('.demo button:last-of-type')
  assert.match(await text('#sample'), /Buldun/)
  await click('#calm')
  assert.ok(await page.isVisible('#presets'))
  assert.ok(!(await page.isVisible('#game')))
  await click('[data-level=begin]')
  await click('#playOrSave')
  assert.equal(await cards.count(), 3)
  assert.ok(!(await page.isVisible('#same')))
  await click('#exit')
  await click('#quit')
  await click('#timed')
  assert.equal(await page.getAttribute('[data-level=begin]', 'aria-pressed'), 'true')
  await click('[data-level=advanced]')
  await click('#playOrSave')
  assert.equal(await cards.count(), 16)
  await click('#exit')
  await click('#quit')
  await click('#settings')
  await click('#reset')
  await page.selectOption('[name=length]', '5')
  await page.selectOption('[name=cards]', '16')
  await page.selectOption('[name=type]', 'direction')
  await click('[name=same]')
  await click('#preferences .primary')
  await page.reload()
  await click('#calm')
  await click('#playOrSave')
  assert.equal(await cards.count(), 16)
  assert.equal(await page.isVisible('#same'), false)
  await click('#hint')
  await solve(true)
  assert.equal(await text('#feedback'), 'Bekle · 2 sn')
  await click('#pause')
  await page.clock.fastForward(6000)
  await click('#resume')
  assert.ok(await cards.first().isDisabled())
  await page.clock.fastForward(2100)
  assert.equal(await text('#feedback'), 'Şimdi seç!')
  await solve(true)
  assert.equal(await text('#feedback'), 'Bekle · 4 sn')
  await page.clock.fastForward(4100)
  for (let n = 0; n < 5; n++) {
    await solve()
    await page.clock.fastForward(2000)
  }
  assert.match(await text('#report'), /4 \/ 5/)
  assert.match(await text('#report'), /İpucu alınan soru\s+1/)
  await click('#replay')
  await click('#pause')
  await click('#quit')
  await click('#settings')
  await click('#reset')
  await click('#preferences .primary')

  // Arka arkaya iki hata, ardından üç bağımsız doğru cevap.
  await page.evaluate(() => {
    Math.random = () => 0.1
  })
  await click('#calm')
  await click('#playOrSave')
  for (let i = 0; i < 5; i++) {
    if (i < 2) {
      await solve(true)
      await page.clock.fastForward(2100)
    }
    await solve()
    if (i === 1) assert.equal(await page.locator('#same.correct').count(), 1)
    await page.clock.fastForward(2000)
    assert.equal(await cards.count(), i === 0 || i === 4 ? 4 : 3)
  }
  await click('#exit')
  await click('#quit')
  await click('#timed')
  await click('#playOrSave')
  for (let i = 0; i < 3; i++) {
    await solve()
    await page.clock.fastForward(500)
  }
  assert.equal(await text('#points'), '35 puan')
  await click('#pause')
  const remaining = await text('#counter')
  await page.clock.fastForward(65000)
  assert.equal(await text('#counter'), remaining)
  await click('#resume')
  await page.waitForFunction(() => !document.querySelector('#paused').open)
  await solve(true)
  assert.equal(await text('#feedback'), 'Bekle · 2 sn')
  await page.clock.fastForward(2100)
  assert.equal(await text('#feedback'), 'Şimdi seç!')
  await page.clock.fastForward(61000)
  assert.match(await text('#summary'), /35 puan/)
  assert.match(await text('#report'), /%75/)
  await page.reload()
  assert.match(await text('#duration'), /Rekor 35/)
  await click('#settings')
  await page.selectOption('[name=cards]', '-1')
  await click('[name=same]')
  await click('#preferences .primary')
  await page.reload()
  await click('#calm')
  await click('#playOrSave')
  const seen = new Set()
  for (const count of [16, 16, 20, 20, 25, 25, 30, 30, 36, 36]) {
    assert.equal(await cards.count(), count)
    const images = await cards.evaluateAll((nodes) => nodes.map((el) => el.innerHTML))
    const common = images.find((item, i) => images.indexOf(item) !== i)
    assert.ok(common && !seen.has(common))
    seen.add(common)
    await solve()
    await page.clock.fastForward(2000)
  }
  assert.match(await text('#report'), /10 \/ 10/)
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [640, 360],
    [844, 390],
    [1024, 768],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height })
    for (const count of [3, 4, 6, 9, 12, 16, 20, 25, 30, 36]) {
      await page.evaluate(
        (cards) => localStorage.setItem('farkli.settings', JSON.stringify({ cards })),
        count,
      )
      await page.reload()
      await click('#calm')
      await click('#playOrSave')
      assert.equal(await cards.count(), count)
      const tile = await cards.first().boundingBox()
      assert.ok(tile.width >= 44 && tile.height >= 44, width + ' / ' + count + ' / ' + tile.width)
      assert.ok(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.documentElement.scrollHeight <= innerHeight,
        ),
        width + ' / ' + count,
      )
    }
  }
  // İki parmağı tek dokunma olayında başlat. İkinci parmak için click üretilmeyebilir.
  const session = await page.context().newCDPSession(page)
  async function touchTogether(...targets) {
    const touchPoints = await Promise.all(
      targets.map(async (target, id) => {
        const { x, y, width, height } = await target.boundingBox()
        return { id: id + 1, x: x + width / 2, y: y + height / 2 }
      }),
    )
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints })
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  const lanes = page.locator('.lane')
  async function choice(side, wrong = false) {
    const board = lanes.nth(side).locator('.board button')
    const images = await board.evaluateAll((nodes) => nodes.map((el) => el.innerHTML))
    const odd = images.findIndex((img) => images.filter((x) => img === x).length === 1)
    assert.ok(odd >= 0)
    return board.nth(wrong ? (odd + 1) % images.length : odd)
  }
  const scores = () => page.locator('.score').allTextContents()
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.evaluate(() =>
    localStorage.setItem('farkli.settings', JSON.stringify({ cards: 36, same: false })),
  )
  await page.reload()
  await click('#duel')
  await click('#goRace')
  assert.equal(await page.locator('.board button').count(), 0)
  await page.clock.fastForward(3100)
  assert.equal(await page.locator('.board button').count(), 72)
  assert.equal(await page.isVisible('.lane:first-child .match'), false)
  await touchTogether(await choice(0), await choice(1))
  assert.deepEqual(await scores(), ['10 puan', '10 puan'])
  await page.clock.fastForward(550)
  await touchTogether(await choice(0), await choice(1, true))
  assert.deepEqual(await scores(), ['20 puan', '10 puan'])
  await page.clock.fastForward(500)
  assert.ok(await lanes.nth(1).locator('.tile').first().isDisabled())
  await touchTogether(await choice(0))
  assert.deepEqual(await scores(), ['30 puan', '10 puan'])
  await click('#pause')
  const raceTime = await text('#raceClock')
  await page.clock.fastForward(62000)
  assert.equal(await text('#raceClock'), raceTime)
  await click('#resume')
  await page.waitForFunction(() => !document.querySelector('#paused').open)
  await page.clock.fastForward(61000)
  assert.match(await text('#finish'), /1. oyuncu kazandı/)
  assert.match(await text('#report'), /30 puan/)
  await click('#replay')
  assert.deepEqual(await scores(), ['0 puan', '0 puan'])
  await page.clock.fastForward(64000)
  assert.match(await text('#finish'), /Berabere/)
  await click('#home')
  await page.evaluate(() => {
    localStorage.removeItem('farkli.settings')
    localStorage.removeItem('farkli.race')
  })
  await page.reload()
  await page.evaluate(() => {
    Math.random = () => 0.1
  })
  await click('#duel')
  await click('#goRace')
  await page.clock.fastForward(3100)
  await touchTogether(await choice(0), await choice(1))
  await page.clock.fastForward(550)
  await touchTogether(lanes.nth(0).locator('.match'), lanes.nth(1).locator('.match'))
  assert.deepEqual(await scores(), ['20 puan', '20 puan'])
  await click('#exit')
  await click('#quit')
  assert.ok(await page.isVisible('#menu'))
  await click('#duel')
  await click('#setup label:has([value="finish"]) span')
  await page.selectOption('[name=board]', '-1')
  await page.selectOption('[name=levels]', '5')
  await page.selectOption('[name=difficulty]', 'hard')
  await page.selectOption('[name=kind]', 'count')
  await click('[name=identical]')
  await click('#goRace')
  await page.clock.fastForward(120000)
  assert.equal(await text('#raceClock'), 'Süresiz')
  const waiting = lanes.nth(1)
  for (const seconds of [2, 4, 6, 8, 8]) {
    await touchTogether(await choice(1, true))
    assert.equal(await waiting.locator('.message').innerText(), 'Bekle · ' + seconds + ' sn')
    await page.clock.fastForward(seconds * 1000 - 600)
    assert.ok(await waiting.locator('.tile').first().isDisabled())
    assert.ok(await waiting.locator('.match').isDisabled())
    assert.ok(await lanes.first().locator('.tile').first().isEnabled())
    await page.clock.fastForward(700)
    assert.ok(await waiting.locator('.tile').first().isEnabled())
  }
  assert.deepEqual(await scores(), ['0 / 5', '0 / 5'])
  for (const count of [16, 20, 25, 30, 36]) {
    if (count === 20) {
      await touchTogether(await choice(1, true))
      assert.equal(await waiting.locator('.message').innerText(), 'Bekle · 2 sn')
      await page.clock.fastForward(2100)
    }
    assert.equal(await lanes.nth(1).locator('.tile').count(), count)
    await touchTogether(await choice(1))
    await page.clock.fastForward(500)
  }
  assert.match(await text('#finish'), /2. oyuncu kazandı/)
  await click('#home')
  await click('#duel')
  assert.equal(await page.inputValue('[name=levels]'), '5')
  await click('#setup label:has([value="free"]) span')
  await page.selectOption('[name=board]', '9')
  await click('#goRace')
  await page.clock.fastForward(400000)
  assert.equal(await lanes.nth(0).locator('.tile').count(), 9)
  await touchTogether(await choice(0))
  await click('#pause')
  await click('#endRace')
  assert.match(await text('#finish'), /1. oyuncu kazandı/)
  await click('#home')
  await click('#duel')
  await click('#setup label:has([value="timed"]) span')
  await page.selectOption('[name=seconds]', '30')
  await click('#goRace')
  await page.clock.fastForward(34000)
  assert.match(await text('#summary'), /30 saniye/)
  assert.deepEqual(errors, [])
  console.log(
    'Kartlar, ayarlar, üç oyun modu ve eşzamanlı dokunma, ipucu, tekrar, duraklatma, süre, rekor ve ekran ölçüleri doğrulandı.',
  )
} finally {
  await browser.close()
}
