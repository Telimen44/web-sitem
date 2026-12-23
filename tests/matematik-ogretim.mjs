// After npm run build serve .site locally, then node tests/matematik-ogretim.mjs [url]
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {chromium} from 'playwright';
const base=process.argv[2] || 'http://127.0.0.1:8164';
const browser=await chromium.launch({executablePath:existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined});
const page=await browser.newPage({hasTouch:true,viewport:{width:1366,height:768}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.setDefaultTimeout(3500);
await page.route('**/*',route=>{
    const url=route.request().url();
    if (url.includes('/inputtools/')) errors.push('Unexpected external handwriting request');
    return url.startsWith(base)?route.continue():route.abort();
});
const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()).players);
const view=(i=0)=>page.locator('.player-panel[data-player="'+i+'"] .lesson');
const action=(name,i=0)=>view(i).locator('[data-lesson="'+name+'"]');
const cell=(key,i=0)=>view(i).locator('[data-cell="'+key+'"]');
const num=(n,i=0)=>view(i).locator('.num-keys [data-n="'+n+'"]').tap();
const check=(i=0)=>action('check',i).tap();
const step=async(n,i=0)=>{ await num(n,i); await check(i); };
const text=(i=0)=>view(i).locator('.lesson-message').innerText();
async function open(mode,op,a,b,opt={}) {
    await page.goto(base+'/matematik.html?op='+encodeURIComponent(op)+'&digits='+String(a).length+'&mulMode=advanced');
    const form=page.locator('#singleConfigBlock .tutor-options');
    await form.locator('[name=lesson]').selectOption(mode);
    assert.equal(await form.locator('[name=slot]').inputValue(),'');
    await form.evaluate((form,opt)=>{
        for(const [key,value] of Object.entries(opt)) {
            const input=form.querySelector('[name="'+key+'"]');
            if(input.type==='checkbox') input.checked=value;
            else input.value=String(value);
        }
        form.dispatchEvent(new Event('change'));
    },opt);
    await page.evaluate(([a,b,op])=>{
        const generate=generateQuestion;
        let first=true;
        generateQuestion=q=>{
            if(!first) return generate(q);
            first=false;
            return {num1:a,num2:b,ans:op==='x'?a*b:op==='+'?a+b:a-b};
        };
    },[a,b,op]);
    await page.locator('#startBtn').tap();
    assert.equal((await state())[0].teaching.mode,mode);
    assert.deepEqual(errors,[]);
}
async function fill(row,digits,offset=0) {
    await cell(row+':'+offset).tap();
    for(const digit of String(digits).split('').reverse()) await num(digit);
}
async function summary() {
    await action('report').tap();
    const detail=page.locator('.lesson-report');
    const content=await detail.textContent();
    await detail.locator('[data-lesson=close]').tap();
    return content;
}
try {
    await open('step','+',47,28);
    assert.equal((await state())[0].teaching.active,'result:0');
    await step(5);
    await step(1);
    await step(6);
    assert.match(await text(),/Eldeyi/);
    assert.equal(await cell('result:0').innerText(),'5');
    assert.equal((await state())[0].score.wrong,0);
    await step(7);
    assert.equal((await state())[0].teaching.done,true);
    assert.match(await summary(),/6 → 7/);
    assert.equal(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('matematik.ders')).length),0);

    await open('step','+',47,28);
    await step(5);
    await action('skip').tap();
    await step(7);
    assert.match(await summary(),/Elde · onlar · Gözlenmedi/);
    await open('step','-',402,175,{when:'manual',slot:3,large:true});
    await action('hint').tap();
    assert.equal((await state())[0].teaching.help,1);
    for(let k=0;k<3;k++) await action('hint').tap();
    assert.match(await view().locator('.counters').innerText(),/10 onluk/);
    await action('count').tap();
    assert.equal(await view().locator('i.counted').count(),1);
    await action('hint').tap();
    assert.match(await text(),/4 − 1 = 3/);
    for(const n of [3,9,7,2,2]) await step(n);
    assert.equal((await state())[0].score.correct,1);
    assert.match(await summary(),/402 − 175 = 227/);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('matematik.ders.v1.3')).length),1);
    await action('report').tap();
    await page.evaluate(()=>{window.print=()=>{};});
    await page.locator('[data-lesson=print]').tap();
    assert.ok((await page.pdf({format:'A4'})).length>5000);
    await page.locator('.lesson-report [data-lesson=close]').tap();
    await page.locator('#gameBackBtn').tap();
    await page.locator('#singleConfigBlock [data-lesson=history]').tap();
    page.once('dialog',d=>d.accept());
    await page.locator('.lesson-report [data-lesson=delete]').tap();
    assert.equal(await page.evaluate(()=>localStorage.getItem('matematik.ders.v1.3')),null);
    await open('step','x',76,95);
    for(const n of [0,3,8,3]) await step(n);
    await action('units').tap();
    assert.equal((await state())[0].teaching.active,'second:0');
    await action('tens').tap();
    for(const n of [4,5,8,6,0,2,1,2,1,7]) await step(n);
    assert.equal((await state())[0].teaching.done,true);
    assert.match(await summary(),/76 × 95 = 7220/);
    await action('next').tap();
    assert.equal((await state())[0].teaching.step,0);
    await open('step','x',11,56,{notes:false,adapt:true});
    for (const n of [6,6]) await step(n);
    await action('zero').tap();
    assert.equal(await cell('second:0').innerText(),'0');
    for (const n of [5,5,6,1,6]) await step(n);
    assert.equal((await state())[0].score.correct,1);
    await action('next').tap();
    assert.match((await state())[0].question,/^\d{2} x \d{2}$/);
    await open('hint','x',76,95);
    await fill('first',380);
    await fill('second',684);
    await fill('result',7220);
    await check();
    assert.equal((await state())[0].teaching.active,'second:0');
    await action('align').tap();
    assert.equal(await cell('second:1').innerText(),'4');
    await check();
    assert.equal((await state())[0].score.correct,1);
    await open('hint','x',55,94);
    await fill('second',4950);
    await fill('result',5170);
    await check();
    assert.equal((await state())[0].score.correct,1);
    await open('hint','+',47,28);
    await fill('result',65);
    await check();
    assert.equal((await state())[0].teaching.active,'result:1');
    await step(7);
    assert.equal((await state())[0].score.correct,1);
    await open('step','+',8,7,{limit:'tell',when:'second'});
    await step(7);
    assert.equal((await state())[0].teaching.help,0);
    await step(6);
    assert.equal((await state())[0].teaching.help,2);
    assert.ok(await action('hint').isDisabled());
    await open('exam','x',76,95);
    await fill('second',684);
    await fill('result',7220);
    await check();
    const assessed=await summary();
    assert.match(assessed,/Birler .*beklenen Onlar/);
    assert.equal(assessed.match(/beklenen/g).length,1);
    await open('exam','+',47,28);
    for(const name of ['hint','listen','report']) assert.equal(await action(name).count(),0);
    await fill('result',65);
    await check();
    assert.doesNotMatch(await text(),/doğru|yanlış|tekrar/i);
    assert.match(await summary(),/beklenen 7/);

    await page.setViewportSize({width:390,height:844});
    await open('model','+',2,3,{limit:'model',quiet:true,notes:false});
    assert.match(await text(),/2 \+ 3 = 5/);
    assert.equal(await view().locator('.lesson-score').count(),0);
    await step(5);
    await action('next').tap();
    assert.equal((await state())[0].teaching.help,2);
    await open('step','+',4,3,{track:false,notes:false,limit:'tell'});
    const rect=await cell('result:0').boundingBox();
    const cdp=await page.context().newCDPSession(page);
    const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x:rect.x+x*rect.width,y:rect.y+y*rect.height}]});
    await send('touchStart',.1,.1);
    await send('touchMove',.9,.1);
    await send('touchMove',.33,.9);
    await send('touchEnd');
    assert.equal(await action('check').isDisabled(),true);
    assert.equal((await state())[0].score.wrong,0);
    await view().locator('.ink-choices [data-n="7"]').tap();
    await check();
    assert.equal((await state())[0].score.correct,1);
    assert.equal(await action('report').count(),0);

    for(const [width,height] of [[1024,600],[1366,768],[1920,1080]]) {
        await page.setViewportSize({width,height});
        await page.goto(base+'/matematik.html?players=2&p1_op=x&p1_digits=3&p1_mulMode=advanced&p2_op=-&p2_digits=3&p2_borrow=zero');
        const select=i=>page.locator('[data-player-config="'+i+'"] [name=lesson]');
        await select(0).selectOption('step');
        await select(1).selectOption('model');
        await page.locator('#startBtn').tap();
        const before=await state();
        assert.deepEqual(before.map(s=>s.teaching.mode),['step','model']);
        for(let i=0;i<2;i++) assert.ok(await view(i).evaluate(r=>r.scrollWidth<=r.clientWidth));
        const touchPoints=[];
        for(let i=0;i<2;i++) {
            const r=await view(i).locator('.num-keys [data-n="2"]').boundingBox();
            touchPoints.push({x:r.x+r.width/2,y:r.y+r.height/2,id:i+1});
        }
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        for(let i=0;i<2;i++) {
            assert.equal(await view(i).locator('.digit-cell.current').innerText(),'2');
        }
        assert.equal((await state())[1].teaching.step,0);
        await action('hint',0).tap();
        assert.equal((await state())[1].teaching.help,5);
        await page.locator('#gameBackBtn').tap();
        await select(1).selectOption('free');
        await page.locator('#startBtn').tap();
        assert.equal((await state())[1].teaching,null);
        await page.mouse.move(width*.8,350);
        await page.mouse.down();
        await page.mouse.move(width*.8,420);
        await page.mouse.up();
        assert.equal((await state())[1].strokeCount,1);
        await page.locator('#gameBackBtn').tap();
        assert.equal(await page.locator('.lesson').count(),0);
    }
    await page.goto(base+'/matematik.html?destek=adim&op=x&digits=2&mulMode=advanced&autostart=1');
    assert.equal((await state())[0].teaching.mode,'step');
    assert.deepEqual(errors,[]);
    console.log('Öğretim, ipucu, bağımsız değerlendirme, el yazısı, rapor ve çift oyuncu testleri geçti.');
} catch(error) {
    console.log(errors, await state().catch(()=>null));
    await page.screenshot({path:'/tmp/lesson-failure.png'});
    throw error;
} finally { await browser.close(); }
