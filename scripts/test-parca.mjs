import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try {
    const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:1366,height:768}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(5000);
    await page.goto(new URL('/parca-atolyesi/',process.argv[2] || 'http://127.0.0.1:4173').href);
    const touch=await page.context().newCDPSession(page);
    const send=(type,x,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
    let total=0;
    for(let n=1;n<=45;n++){
        await page.waitForSelector('.piece');
        const moves=await page.evaluate(async level=>{
            const {cut}=await import('./kesim.js');
            const board=document.querySelector('#picture'), r=board.getBoundingClientRect();
            const source=document.createElement('canvas');
            source.width=source.height=420;
            const img=new Image();
            img.src='/assets/atolye/'+level+'.webp';
            await img.decode();
            const ctx=source.getContext('2d');
            ctx.drawImage(img,0,0);
            const {pieces,pixels}=cut(ctx.getImageData(0,0,420,420),level,3+Math.floor((level-1)/4));
            const canvases=[...document.querySelectorAll('.piece canvas')];
            return pieces.map(p=>{
                const i=canvases.findIndex(c=>c && c.width===p.w && c.height===p.h &&
                    c.getContext('2d').getImageData(0,0,p.w,p.h).data.filter((_,k)=>k%4===3).reduce((sum,a)=>sum+(a>0),0)===p.area);
                const c=canvases[i];
                canvases[i]=null;
                const box=c.getBoundingClientRect();
                if(!box.width || box.left<0 || box.right>innerWidth || box.bottom>innerHeight || box.top<0) throw Error('Taşma '+level);
                if(p.area<pixels.length/pieces.length*.2) throw Error('Küçük parça '+level);
                return {i,x:r.left+p.cx*r.width/420,y:r.top+p.cy*r.height/420};
            });
        },n);
        assert.equal(moves.length,3+Math.floor((n-1)/4));
        if(n===1){
            const colors=()=>page.locator('#picture').evaluate(canvas=>{
                const data=canvas.getContext('2d').getImageData(0,0,420,420).data;
                return new Set(new Uint32Array(data.buffer)).size;
            });
            // Boş zemin, tek renk dolgu ve parça sınırı.
            assert.equal(await colors(),3);
            await page.tap('#look');
            await page.tap('#look');
            const {i,x,y}=moves.shift();
            const box=await page.locator('.piece').nth(i).boundingBox();
            await send('touchStart',box.x+box.width/2,box.y+box.height/2);
            await send('touchMove',x,y);
            await send('touchEnd');
            await page.waitForSelector('.placed',{state:'attached'});
            const picture=()=>page.locator('#picture').evaluate(canvas=>canvas.toDataURL());
            const before=await picture();
            for(const enabled of [true,false]){
                await page.tap('#levels');
                await page.tap('#hint');
                assert.equal(await page.getAttribute('#hint','aria-checked'),String(enabled));
                await page.tap('#back');
                assert.equal(await page.locator('.placed').count(),1);
                assert.equal((await picture())!==before,enabled);
            }
            total++;
        }
        for(const {i,x,y} of moves){
            await page.locator('.piece').nth(i).tap();
            await page.touchscreen.tap(x,y);
            total++;
        }
        await page.waitForSelector('#finish');
        assert.equal(await page.locator('#next').count(),0);
        if(n===45) await page.waitForSelector('dialog[open]',{timeout:20000});
        else await page.waitForSelector('#finish',{state:'detached',timeout:20000});
    }
    assert.deepEqual(errors,[]);
    console.log(total+' parça doğrulandı.');
} finally {await browser.close();}
