// npm run build sonrasında .site dizinini HTTP üzerinden sunun.
// node scripts/test-bulmaca.mjs http://localhost:4173
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { levels, move } from '../js/bulmaca/tupler.js';

function solvable(board, seen = new Set()) {
    if (board.every(t => !t || t === t[0].repeat(4))) return true;
    const key = [...board].sort().join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    const candidates = [];
    for (const from of board.keys()) {
        for (const to of board.keys()) {
            const next = move(board, from, to);
            if (next) candidates.push([next[to].length, next]);
        }
    }
    return candidates.sort(([a], [b]) => b - a).some(([, next]) => solvable(next, seen));
}

assert.equal(levels.length, 24);
levels.forEach((level,i) => assert.ok(solvable(level), 'Renk Laboratuvarı ' + (i + 1)));
assert.deepEqual(move(['0011', '221', ''], 0, 1), ['001', '2211', '']);
assert.equal(move(['0011', '222', ''], 0, 1), null);

const base = process.argv[2] || 'http://localhost:4173';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try {
    const page = await browser.newPage({viewport:{width:390, height:844}, hasTouch:true, isMobile:true});
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const tap = s => page.locator(s).tap();
    async function open(slug) {
        await page.goto(new URL('/' + slug + '/', base).href);
        await tap('#help');
        await tap('#back');
        await tap('#start');
    }
    await open('deney-topu');
    assert.equal(await page.locator('.timer').isVisible(), false);
    for (let i=0; i<8; i++) {
        await tap('.tube.lit');
        if (i%2) await page.waitForTimeout(530);
    }
    await page.waitForSelector('#board:not(.guide) .tube');
    const choose = i => tap('.tube:nth-child(' + i + ')');
    await choose(1);
    await choose(3);
    await page.waitForTimeout(480);
    await tap('#undo');
    assert.equal(await page.locator('.tube:last-child .ball').count(), 0);
    assert.equal(await page.locator('.timer').isVisible(), false);
    await tap('#pause');
    await tap('#resume');
    for (const [a,b] of [[1,3],[2,1],[2,3],[1,2],[1,3]]) {
        await choose(a);
        await choose(b);
        await page.waitForTimeout(580);
    }
    await page.waitForSelector('#next');
    assert.equal(await page.locator('.cork').count(), 2);
    await tap('#exit');
    assert.equal(await page.locator('#segments .passed').count(), 1);
    await tap('#options');
    await tap('#timed');
    await tap('#symbols');
    await tap('#back');
    await tap('#start');
    await page.waitForSelector('.timer');
    await page.waitForSelector('.symbols .ball[data-mark]');
    await open('durma-ciz');
    await tap('.skip');

    // Tarayıcının hesapladığı eğrileri iki yönden de izle.
    const failures = await page.evaluate(async () => {
        const { levels, mount } = await import('/js/bulmaca/cizgi.js');
        const board = document.querySelector('#board');
        const failures = [];
        for (let level = 1; level <= levels.length; level++) {
            for (const reverse of [true, false]) {
                let won = false;
                mount({ board, level, win:()=>won=true, error:()=>{} });
                const svg = board.querySelector('svg');
                // Sentetik PointerEvent fiziksel bir işaretçi oluşturmaz.
                svg.setPointerCapture = () => {};
                const path = svg.querySelector('.line');
                const length = path.getTotalLength();
                const rect = svg.getBoundingClientRect();
                function pointer(event, d) {
                    const p = path.getPointAtLength(reverse ? length-d : d);
                    svg.dispatchEvent(new PointerEvent(event, {
                        pointerId:1, clientX:rect.x+p.x*rect.width/336, clientY:rect.y+p.y*rect.height/336
                    }));
                }
                pointer('pointerdown',0);
                for (let i=8; i<length; i+=8) {
                    pointer('pointermove',i);
                    // Ev şeklinin ortasında parmak kalksa da çizim kaybolmamalı.
                    if (level === 14 && i === 536) {
                        pointer('pointerup', i);
                        const saved = svg.querySelector('.ink').getAttribute('d');
                        if (saved === 'M0 0') failures.push({level, reverse, reason:'iz silindi'});
                        pointer('pointerdown',i);
                    }
                }
                pointer('pointerup',length);
                if (!won || board.querySelector('.hint').textContent !== '%100') failures.push({level, reverse});
            }
        }
        return failures;
    });
    assert.deepEqual(failures, []);
    assert.deepEqual(errors, []);
    console.log('24 tüp düzeni, öğretici, hamleler, sonuç ekranı ve 18 şeklin iki yönü doğrulandı.');
} finally {
    await browser.close();
}
