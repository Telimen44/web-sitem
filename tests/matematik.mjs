// npm run build && python -m http.server 8164 -d .site
// node tests/matematik.mjs http://127.0.0.1:8164
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';

const browser = await chromium.launch({
    executablePath: existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined
});
const page = await browser.newPage({hasTouch:true});
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const base = process.argv[2] || 'http://127.0.0.1:8164';
await page.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()).players);
const action = (name, index = 0) => page.locator(`.player-panel[data-player="${index}"] [data-action="${name}"]`).click({ timeout: 3000 });
async function open(query) {
    await page.goto(base + '/matematik.html?autostart=1&' + query);
    assert.deepEqual(errors, []);
}
async function draw(strokes, cancel = false) {
    await page.evaluate(({ strokes, cancel }) => {
        const canvas = document.querySelector('#mainCanvas');
        for (const points of strokes) {
            const send = (type, [clientX, clientY]) => canvas.dispatchEvent(new PointerEvent(type, {
                clientX, clientY, pointerId: 12, pointerType: 'pen', bubbles: true
            }));
            send('pointerdown', points[0]);
            points.slice(1).forEach(p => send('pointermove', p));
            send(cancel ? 'pointercancel' : 'pointerup', points.at(-1));
        }
    }, {strokes, cancel});
}
// Compare the answer area itself, excluding the separate status and score UI.
const answerPixels = () => page.evaluate(() => {
    const ctx = document.querySelector('#mainCanvas').getContext('2d');
    return Array.from(ctx.getImageData(115, 470, 130, 60).data);
});
async function checkInk(before,wrong,paper) {
    const after=await answerPixels();
    let red=0, green=0;
    for(let i=0;i<after.length;i+=4) {
        if(after[i]===before[i] && after[i+1]===before[i+1] && after[i+2]===before[i+2]) continue;
        // No highlight on the paper, only previously drawn ink may change.
        assert.ok([0,1,2].some(k=>before[i+k]!==paper[i+k]), 'Feedback covered the paper');
        if(after[i]>after[i+1]*2) red++;
        if(after[i+1]>after[i]*2) green++;
    }
    assert.ok(green>0);
    assert.ok(wrong ? red>0 : red===0);
}
async function recognize(digits) {
    await page.evaluate(digits => {
        window.sent = [];
        handwriting.recognize = (ink, options, cb) => {
            sent.push(ink);
            if (digits === null) cb(undefined, new Error('timeout'));
            else cb([digits[sent.length - 1] || '?']);
        };
    }, digits);
    await action('check');
}
const digit = (x, y) => [[x+15,y],[x,y+23],[x+10,y+38],[x+21,y+29],[x,y+23]];
const work = [digit(159,375), digit(205,375), digit(130,425), digit(175,425),
    [[96,449],[116,449]], [[106,438],[106,458]], [[90,474],[145,472],[195,473],[250,465]]];
const answer = [digit(125,481), [[173,493],[184,480],[184,515]], digit(211,478)];
try {
    await open('op=x&digits=2&mulMode=advanced');
    assert.deepEqual(await page.evaluate(() => [
        hasCarryMul(11, 11), hasCarryMul(11, 56), hasCarryMul(12, 16),
        hasCarryMul(123, 45), hasCarryMul(101, 11)
    ]), [false,true,true,true,false]);
    await page.evaluate(() => {
        for (const digits of [1,2,3]) for (const op of ['+','-','x']) {
            const options = op === '-' ? (digits === 1 ? ['noborrow'] : ['borrow','noborrow','zero']) : ['carry','nocarry'];
            for (const pref of options) for (const mode of ['advanced','standard']) {
                const q = makeQuestionConfig({op,digits,borrow:pref,carry:pref,mulCarry:pref,mulMode:mode});
                for (let i = 0; i < 50; i++) {
                    const {num1:a,num2:b,ans} = generateQuestion(q);
                    if (!matchesQuestion(q,a,b) || ans !== (op === '+' ? a+b : op === '-' ? a-b : a*b)) throw Error(JSON.stringify(q));
                }
            }
        }
    });
    for (const [width,height] of [[390,844],[768,1024],[1280,800]]) {
        await page.setViewportSize({width,height});
        await open('op=x&digits=2&mulMode=advanced');
        await page.evaluate(() => {
            const random = Math.random;
            const values = [0.015,0.515];
            Math.random = () => values.shift() ?? random();
            document.querySelector('.player-panel [data-action="next"]').click();
            Math.random = random;
        });
        assert.equal((await state())[0].answer,616);
        const paper = await answerPixels();
        await draw([...work,...answer]);
        const before = await answerPixels();
        await recognize('616');
        assert.deepEqual(await answerPixels(), before);
        const sent = await page.evaluate(() => sent);
        assert.equal(sent.flat().length,3);
        assert.ok(sent.flat().every(([x,y]) => Math.min(...x) === 20 && Math.min(...y) === 20));
        await page.waitForTimeout(900);
        assert.deepEqual((await state())[0].score,{correct:1,wrong:0});
        await checkInk(before,false,paper);
    }
    await open('op=x&digits=3&mulMode=advanced');
    await page.evaluate(() => {
        const random = Math.random;
        const values = [23.5 / 900, 35.5 / 90];
        Math.random = () => values.shift() ?? random();
        document.querySelector('.player-panel [data-action="next"]').click();
        Math.random = random;
    });
    assert.equal((await state())[0].answer,5535);
    const four = [100,140,180,220].map(x => digit(x,480));
    await draw([...work,...four]);
    await recognize('5535');
    assert.equal(await page.evaluate(() => sent.length),4);
    await page.waitForTimeout(900);
    assert.equal((await state())[0].score.correct,1);
    await open('op=x&digits=3&mulMode=advanced');
    for (const scale of [0.45, 1.5]) {
        const scaled = [...work,...answer].map(points => points.map(([x,y]) => [x*scale,360+(y-360)*scale]));
        await draw(scaled);
        await recognize(null);
        assert.equal(await page.evaluate(() => sent.length),3);
        await action('clear');
    }
    await draw([[[110,400],[300,400]]]);
    await action('tool');
    await draw([[[200,400],[200,402]]]);
    assert.equal((await state())[0].strokeCount,0);
    await action('tool');
    await draw([work[work.length-1]]);
    await recognize(null);
    assert.equal(await page.evaluate(() => sent.length),0);
    await action('clear');
    const paper = await answerPixels();
    await draw([...work, ...answer]);
    for (const failed of [null,'???']) {
        if (failed) await page.waitForTimeout(360);
        await recognize(failed);
        const [p] = await state();
        assert.equal(p.busy,false);
        assert.equal(p.strokeCount,10);
        assert.equal(p.score.wrong,0);
    }
    const beforeWrong = await answerPixels();
    await page.waitForTimeout(360);
    const suffix=String((await state())[0].answer).slice(-3);
    await recognize(suffix[0]+((Number(suffix[1])+1)%10)+suffix[2]);
    await page.waitForTimeout(950);
    await checkInk(beforeWrong,true,paper);
    await page.waitForTimeout(1700);
    const [wrong] = await state();
    assert.equal(wrong.score.wrong,1);
    assert.equal(wrong.strokeCount,work.length);
    await action('clear');
    await draw([...work.slice(0,4),...answer]);
    await recognize(null);
    assert.equal(await page.evaluate(() => sent.length),3);
    await action('clear');
    await draw([digit(120,400), digit(120,426)]);
    await recognize(null);
    assert.equal(await page.evaluate(() => sent.length),1);
    // 55 × 94. The 0 sits 37 pixels higher than the 5 in the reported example.
    const partials = [
        [[218,403],[247,384],[229,425],[281,420]], [[280,390],[305,378],[290,413],[330,405]],
        [[364,361],[330,381],[340,412],[377,395],[346,367]],
        [[187,461],[165,530],[218,519]], [[274,457],[235,459],[238,488],[270,476],[263,513]],
        [[348,446],[291,468],[355,488],[296,506]], [[145,553],[161,603]], [[127,582],[193,560]]
    ];
    const divider = [[148,595],[285,563],[340,565],[407,553],[453,550]];
    const result = [
        [[240,634],[186,630],[190,645],[225,657],[205,680],[178,680]],
        [[263,644],[286,609],[294,668]], [[324,603],[373,599],[363,642],[367,660]],
        [[341,633],[394,637]], [[450,595],[423,589],[404,631],[413,648],[455,617],[430,590]]
    ];
    for (const extra of [[], [divider], [divider.slice().reverse()], [[[130,707],[470,705]]]]) {
        const selected = await page.evaluate(({partials,extra,result}) => {
            const strokes = [...partials,...extra,...result].map(points => ({
                x:points.map(p=>p[0]), y:points.map(p=>p[1])
            }));
            const row = answerRow(strokes);
            return row.error || row.clusters.map(group => group.map(s => strokes.indexOf(s)-partials.length-extra.length));
        }, {partials,extra,result});
        assert.deepEqual(selected,[[0],[1],[2,3],[4]]);
    }
    await open('op=x&digits=2&mulMode=advanced');
    await page.evaluate(() => {
        const original = Math.random;
        const values = [45.5/90,84.5/90];
        Math.random = () => values.shift() ?? original();
        document.querySelector('.player-panel [data-action="next"]').click();
        Math.random = original;
    });
    assert.equal((await state())[0].answer,5170);
    await draw([...partials,divider,...result]);
    await recognize('5170');
    await page.waitForTimeout(950);
    assert.equal((await state())[0].score.correct,1);
    await open('op=%2B&digits=1&addTable=ten&carry=nocarry');
    assert.equal((await state())[0].answer,10);
    assert.equal(await page.locator('#addCarryCards [data-val="nocarry"]').getAttribute('aria-disabled'),'true');
    await open('players=2&p1_op=%2B&p2_op=-&p2_digits=2&p2_borrow=borrow');
    await draw([digit(140,410),digit(860,410)]);
    await page.keyboard.press('Control+z');
    await draw([digit(860,440)],true);
    assert.deepEqual((await state()).map(p=>p.strokeCount),[1,0]);
    await page.setViewportSize({width:768,height:1024});
    await recognize(null);
    assert.equal(await page.evaluate(() => sent.length),1);
    await page.waitForTimeout(360);
    await page.evaluate(() => { handwriting.recognize = (_,o,cb) => { window.finish = cb; }; });
    await action('check');
    await page.locator('#gameBackBtn').click();
    await page.evaluate(() => { startGame(); finish(['0']); });
    await page.waitForTimeout(900);
    assert.deepEqual((await state())[0].score,{correct:0,wrong:0});
    await page.evaluate(() => {
        const canvas = document.querySelector('#mainCanvas');
        for (const type of ['pointerdown','pointermove','pointerup']) {
            for (const pointerId of [1,2]) {
                canvas.dispatchEvent(new PointerEvent(type, {
                    pointerId, pointerType:'touch', clientX:pointerId === 1 ? 140 : 590,
                    clientY:type === 'pointerdown' ? 440 : 485
                }));
            }
        }
        window.callbacks = [];
        handwriting.recognize = (_,o,cb) => callbacks.push(cb);
    });
    assert.deepEqual((await state()).map(p=>p.strokeCount),[1,1]);
    await action('check',0);
    await action('check',1);
    assert.deepEqual((await state()).map(p=>p.busy),[true,true]);
    await page.evaluate(() => {
        const players = JSON.parse(render_game_to_text()).players;
        callbacks[1]([String(players[1].answer + 1)]);
        callbacks[0]([String(players[0].answer)]);
    });
    await page.waitForTimeout(950);
    assert.deepEqual((await state()).map(p=>p.score),[{correct:1,wrong:0},{correct:0,wrong:1}]);
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints});
    for (const [width,height] of [[1024,600],[1366,768],[1920,1080]]) {
        await page.setViewportSize({width,height});
        await open('players=2&p1_op=x&p1_digits=2&p1_mulMode=advanced&p2_op=x&p2_digits=3&p2_mulMode=advanced');
        const buttons = await page.locator('.controls button').evaluateAll(nodes => nodes.map(node => {
            const {left, right, width, height} = node.getBoundingClientRect();
            return {left, right, width, height};
        }));
        assert.equal(buttons.length,10);
        for (const [i,b] of buttons.entries()) {
            assert.ok(b.width >= 59 && b.height >= 59);
            assert.ok(i < 5 ? b.left > 0 && b.right < width/2 : b.left > width/2 && b.right < width);
        }
        // Two writers plus an incidental second finger on the left.
        const points = y => [0.25,0.75,0.35].map((fraction,id) => ({id:id+1,x:Math.round(width*fraction),y}));
        await touch('touchStart',points(350));
        await touch('touchMove',points(420));
        await touch('touchEnd',[]);
        assert.deepEqual((await state()).map(p=>p.strokeCount),[1,1]);
        await page.locator('[data-player="0"] [data-action="clear"]').tap();
        assert.deepEqual((await state()).map(p=>p.strokeCount),[0,1]);
        await page.locator('#gameBackBtn').tap();
        assert.ok(await page.locator('#startBtn').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
        await page.locator('[data-player-config="0"] .guide-toggle').tap();
        await page.locator('[data-player-config="0"] .teacher-options > summary').tap();
        for(const group of await page.locator('[data-player-config="0"] .teacher-group > summary').all()) await group.tap();
        await page.locator('#entryScreen').evaluate(e=>e.scrollTop=0);
        await touch('touchStart',[{x:90,y:height-80}]);
        await touch('touchMove',[{x:90,y:height-160}]);
        await touch('touchMove',[{x:90,y:height-320}]);
        await touch('touchEnd',[]);
        await page.waitForFunction(() => document.querySelector('#entryScreen').scrollTop > 0, null, {timeout:2000});
    }
    assert.deepEqual(errors,[]);
    console.log('Matematik Defteri tests passed');
} finally {
    await browser.close();
}
