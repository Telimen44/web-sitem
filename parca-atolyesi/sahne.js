import {animal} from './hareket.js';
import {playVoice,stopVoice,voiceLevel,speaking} from './ses.js';

const clamp=t=>Math.min(1,Math.max(0,t));
const ease=t=>t*t*(3-2*t);
const wave=t=>Math.sin(Math.PI*clamp(t));
const birds=new Set([8,28,29,31,32,33,34,35,36,41,44]);
const facingLeft=new Set([3,9,12,18,21,23,24,28,36,38,39,45]);
const swimmers=new Set([14,16,19,21,22,23,24,25,26,27,30]);
const hoppers=new Set([3,4,5,7,17,37,45]);

// Ayrı baş ve kuyruk eklemleri, çizimin 420 × 420 koordinatlarında.
function kitten(ctx,source){
    const head=new Path2D('M82 0H420V208L348 216Q243 253 153 227L123 206H82Z');
    const tail=new Path2D('M0 208H124L150 225L144 248Q72 333 121 412H0Z');
    const body=new Path2D();
    body.rect(0,0,420,420);
    body.addPath(head); body.addPath(tail);
    function part(mask,x,y,angle,zoom=1){
        ctx.translate(x,y);
        ctx.rotate(angle);
        ctx.scale(zoom,zoom);
        ctx.translate(-x,-y);
        ctx.clip(mask,'evenodd');
        ctx.drawImage(source,0,0);
    }
    return (t,leap)=>{
        ctx.clearRect(0,0,420,420);
        ctx.save();
        part(tail,98,378,-.07+.11*Math.cos(t*5)-.12*leap);
        ctx.restore();
        ctx.save();
        part(body,235,400,0,1.033);
        ctx.restore();
        ctx.save();
        part(head,238,219,.045*Math.sin(3*t)-.093*wave((t-.25)/1.2)-.08*leap,1.012);
        const open=wave((t-.78)/.74);
        if(open>0){
            ctx.translate(288,174);
            ctx.rotate(-.13);
            ctx.scale(1,open);
            ctx.fillStyle='#562a23';
            ctx.fill(new Path2D('M-17 2Q-7 6 0 -3Q7 6 17 2Q2 42 -17 2'));
            ctx.fillStyle='#f08177';
            ctx.fill(new Path2D('M-9 15Q1 8 10 15Q1 28 -9 15'));
        }
        ctx.restore();
    };
}
function puff(x,y){
    for(let i=0;i<7;i++){
        const dot=document.createElement('i');
        dot.className='puff';
        dot.style.left=x+'px'; dot.style.top=y+'px';
        document.body.append(dot);
        dot.animate([{opacity:.75,transform:'scale(.35)'},{opacity:0,
            transform:'translate('+((i-3)*2.4)+'vmin,'+(-1-i%3*2)+'vmin) scale(1.6)'}],
            {duration:460,easing:'ease-out'}).onfinish=()=>dot.remove();
    }
}

export function celebrate(board,level,reduce,advance){
    const ctx=board.getContext('2d');
    const source=document.createElement('canvas');
    source.width=source.height=420;
    source.getContext('2d').drawImage(board,0,0);
    const animate=reduce ? null : level===4 ? kitten(ctx,source) : animal(ctx,source,level);
    const direction=facingLeft.has(level) ? -1 : 1;
    const fly=birds.has(level), swim=swimmers.has(level), hop=hoppers.has(level);
    const finish=document.querySelector('#finish');
    const scene=document.querySelector('#game');
    const base=board.parentElement;
    let frame, previous=performance.now(),elapsed=0,called=false,leaving=false,landed=false;
    const duration=5.2;
    let hold=false;
    const wait=document.querySelector('#wait');
    wait.hidden=false;
    wait.onclick=()=>{
        hold=!hold;
        wait.textContent=hold?'Devam et':'Beklet';
        wait.setAttribute('aria-pressed',String(hold));
    };
    base.classList.add('alive');
    const stop=()=>{
        cancelAnimationFrame(frame);
        wait.hidden=true;
        wait.onclick=null;
        wait.textContent='Beklet';
        wait.setAttribute('aria-pressed','false');
        stopVoice();
        base.classList.remove('alive');
        board.style.transform='';
        scene.style.opacity='';
        finish.style.opacity='';
        if(animate){ ctx.clearRect(0,0,420,420);ctx.drawImage(source,0,0); }
    };
    function tick(now){
        const dt=Math.min(.2,Math.max(0,(now-previous)/1000));
        previous=now;
        frame=requestAnimationFrame(tick);
        if(document.hidden) return;
        if(document.querySelector('dialog').open && (!called || !speaking())) return;
        if(hold && elapsed>=3 && !speaking()) return;
        if(elapsed>=duration-.45 && speaking()) return;
        elapsed+=dt;
        if(elapsed>duration-.4) wait.hidden=true;
        const t=elapsed;
        if(!called && t>=.78){ called=true; playVoice(); }
        if(t>=duration+1.48){
            stop();
            advance();
            return;
        }
        const u=clamp((t-duration)/1.25);
        if(reduce){
            scene.style.opacity=String(1-ease(clamp((u-.75)*4)));
            return;
        }
        const bounds=base.getBoundingClientRect();
        const w=Math.min(bounds.width,bounds.height)*.98;
        const left=bounds.left+bounds.width/2;
        const floor=bounds.top+bounds.height/2+w*.47;
        // Dönüş merkezi ayaklarda. Eğik çıkışta başın da kadrajdan çıkması gerekir.
        const distance=direction*((direction===1 ? innerWidth-left : left)+w*1.12);
        let x=0,y=0,tilt=0,sx=1,sy=1;
        const bounce=wave(t/.52);
        const breath=Math.sin(t*3.45);
        const urge=wave((t-duration+.36)/.36);
        sy+=bounce*.061+breath*.013-urge*.14;
        sx+=bounce*.038-breath*.005+urge*.09;
        tilt=Math.sin(t*3.8)*wave(t/3.2)*2.8;
        finish.style.opacity=String(1-ease(clamp((t-duration+.28)/.44)));
        if(fly){
            const flap=Math.sin(t*13);
            y=-w*(.055+.036*flap)*ease(clamp(t/.7))-u*u*innerHeight*.72;
            x=distance*u*u;
            tilt+=direction*(flap*3+u*16);
            sx+=flap*.028;
        }else if(swim){
            x=distance*ease(u)+w*.032*Math.sin(t*3);
            y=w*.057*Math.sin(4.2*t)-w*.18*Math.sin(u*2*Math.PI);
            tilt+=direction*(Math.cos(t*4.2)*5-Math.cos(2*Math.PI*u)*u*20);
        }else{
            // İki sıçrayış. Her yayda düşey hız sabit yerçekimiyle azalır.
            const v=u<.53?u/.53:(u-.53)/.47;
            const arc=4*v*(1-v);
            const lift=hop ? .34 : .21;
            x=distance*u;
            y=-arc*w*lift;
            tilt+=direction*arc*(2*v-1)*25;
            const compression=wave((u-.485)/.105);
            sx+=compression*.12-arc*.045;
            sy+=arc*.06-compression*.15;
            if(!leaving && u>0){leaving=true;puff(left,floor);}
            if(!landed && u>.53){landed=true;puff(left+.53*distance,floor);}
            if(hop) y-=w*.047*wave((t-.48)/.62);
        }
        animate?.(t,wave(u),voiceLevel());
        board.style.transform='translate('+x+'px,'+y+'px) rotate('+tilt+'deg) scale('+sx+','+sy+')';
    }
    frame=requestAnimationFrame(tick);
    return stop;
}
