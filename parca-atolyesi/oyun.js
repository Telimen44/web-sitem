import {prepareVoice,settings} from './ses.js';
import {celebrate} from './sahne.js';
import {facts} from './bilgiler.js';
import {cut} from './kesim.js';

const names='Kızıl Tilki|Boz Ayı|Tavşan|Kedi|Köpek|Panda|Sincap|Baykuş|Kirpi|Aslan|Fil|Zebra|Zürafa|Su Aygırı|Leopar|Timsah|Maymun|Gergedan|Deniz Kaplumbağası|Yengeç|Balina|Ahtapot|Palyaço Balığı|Fok|Yunus|Denizatı|Denizanası|Papağan|Tavus Kuşu|Penguen|Ördek|Yalıçapkını|Tukan|Flamingo|Kuğu|Horoz|Kurbağa|İnek|Koyun|Midilli|Uğur Böceği|Koala|Bukalemun|Kelebek|Kızıl Panda'.split('|');
const pages=['İlk dostlar','Safari','Mavi dünya','Kanatlılar','Usta koleksiyonu'];
const $=s=>document.querySelector(s);
const tray=$('#tray'), board=$('#picture'), ctx=board.getContext('2d'), dialog=$('dialog');
const width=board.width, key='telimen.parcalar1';
let save={};
try { save=JSON.parse(localStorage.getItem(key))||{}; } catch {}
const completed=new Set(save.done);
let hint=save.hint===true;
let level, puzzle, art, slots, chosen, gesture, reveal, round=0, sound=save.sound!==false, music=save.music!==false, stopScene;
const file=n=>'/assets/atolye/'+n+'.webp';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function persist(){
    try { localStorage.setItem(key,JSON.stringify({level,done:[...completed],sound,hint,music})); } catch {}
}
function message(s){ $('#message').textContent=s; }
function resting(){
    message(chosen?'Şimdi parçanın yerine dokun.':'Parçayı sürükle ya da seçip yerine dokun.');
}
function resize(){
    if(!puzzle || !tray.clientWidth) return;
    const n=puzzle.pieces.length;
    let score=0, cols=1;
    for(let c=1;c<=n;c++){
        const s=Math.min(tray.clientWidth/c,tray.clientHeight/Math.ceil(n/c));
        if(s>score){score=s; cols=c;}
    }
    const rows=Math.ceil(n/cols);
    tray.style.gridTemplate='repeat('+rows+',1fr) / repeat('+cols*2+',1fr)';
    const size=board.clientWidth/width;
    puzzle.pieces.forEach(({button},i)=>{
        const offset=i>=cols*(rows-1)?cols-(n-(rows-1)*cols):0;
        button.style.gridColumn=(i%cols*2+1+offset)+' / span 2';
        button.style.gridRow=Math.floor(i/cols)+1;
    });
    const first=tray.firstElementChild;
    const scale=Math.min(size,...puzzle.pieces.map(p=>Math.min(.93*first.clientWidth/p.w,.92*first.clientHeight/p.h)));
    for(const p of puzzle.pieces) p.canvas.style.width=p.w*scale+'px';
}
new ResizeObserver(()=>{cancel();resize();}).observe(tray);

function prepare(){
    const {pieces,pixels,ids}=puzzle;
    for(const p of pieces){
        p.canvas=document.createElement('canvas');
        p.canvas.className='tile';
        p.canvas.width=p.w; p.canvas.height=p.h;
        p.ctx=p.canvas.getContext('2d');
        p.data=p.ctx.createImageData(p.w,p.h);
    }
    for(const i of pixels){
        const p=pieces[ids[i]], k=(i%width-p.x+(Math.floor(i/width)-p.y)*p.w)*4;
        for(let c=0;c<3;c++){
            const color=art.data[4*i+c];
            p.data.data[k+c]=color;
        }
        p.data.data[k+3]=255;
    }
    for(const p of pieces) p.ctx.putImageData(p.data,0,0);
}
function makeSlots(){
    const {pixels,ids}=puzzle;
    slots=ctx.createImageData(width,width);
    const opacity=hint ? .22 : 0;
    const fill=[253,231,182], stroke=[121,77,40];
    const offsets=[1,-1,width,-width];
    for(const i of pixels){
        const edge=level<=36 && offsets.some(d=>ids[i+d]!==ids[i]);
        for(let c=0;c<3;c++){
            slots.data[4*i+c]=edge ? stroke[c] : fill[c]*(1-opacity)+art.data[4*i+c]*opacity;
        }
        slots.data[4*i+3]=255;
    }
}
function paint(){
    if(!puzzle) return;
    ctx.putImageData(reveal?art:slots,0,0);
    const placed=puzzle.pieces.filter(p=>p.done);
    for(const p of placed) ctx.drawImage(p.canvas,p.x,p.y);
    $('#progress').textContent=placed.length+' / '+puzzle.pieces.length;
}
async function start(n){
    stopScene?.();
    stopScene=null;
    prepareVoice(n);
    const version=++round;
    cancel(); clearTimeout(reveal); reveal=null; chosen=puzzle=null;
    dialog.close(); $('#finish')?.remove(); tray.replaceChildren();
    tray.style.display='grid';
    level=n; document.getElementById("look").disabled=false;
    $('h1').textContent=names[n-1];
    $('#chapter').textContent='BÖLÜM '+n+' / '+names.length;
    ctx.clearRect(0,0,width,width); message('Hazırlanıyor…');
    $('#progress').textContent='';
    const img=new Image(); img.src=file(n);
    try { await img.decode(); } catch {
        if(version===round) message('Görsel yüklenemedi. Yeniden başlat düğmesine dokun.');
        return;
    }
    if(version!==round) return;
    ctx.drawImage(img,0,0,width,width);
    art=ctx.getImageData(0,0,width,width);
    puzzle=cut(art,n,3+Math.floor((n-1)/4));
    prepare();
    makeSlots();
    const order=[...puzzle.pieces];
    for(let i=order.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [order[i],order[j]]=[order[j],order[i]];
    }
    for(const [i,p] of order.entries()){
        const b=p.button=document.createElement('button');
        b.className='piece';
        b.setAttribute('aria-label',(i+1)+'. parça');
        b.setAttribute('aria-pressed','false');
        b.append(p.canvas);
        b.onpointerdown=e=>down(e,p);
        b.onclick=e=>{if(e.detail===0) choose(p);};
        tray.append(b);
    }
    // Kesim kimliklerini koru, sadece tepsinin sırasını değiştir.
    puzzle.pieces=order;
    paint();resize();resting();persist();
    if(!reduce.matches) $('#game').animate([{opacity:0,transform:'translateY(1.5vmin)'},{opacity:1,transform:'none'}],{duration:330});
}
function choose(p){
    chosen?.button.classList.remove('selected');
    chosen?.button.setAttribute('aria-pressed','false');
    chosen=p;
    if(p){
        p.button.classList.add('selected');
        p.button.setAttribute('aria-pressed','true');
    }
    resting();
}
function cancel(){
    if(!gesture) return;
    gesture.ghost?.remove();
    gesture.p.button.classList.remove('moving');
    gesture=null;
}
function down(e,p){
    if(!e.isPrimary || e.button!==0 || gesture || p.done) return;
    e.preventDefault();
    if(reveal) hideGuide();
    p.button.setPointerCapture(e.pointerId);
    gesture={p,id:e.pointerId,x:e.clientX,y:e.clientY};
}
window.addEventListener('pointermove',e=>{
    if(e.pointerId!==gesture?.id) return;
    const g=gesture,p=g.p;
    if(!g.ghost){
        if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<7) return;
        choose(null);
        const ghost=g.ghost=document.createElement('canvas');
        ghost.className='tile floating'; ghost.width=p.w; ghost.height=p.h;
        ghost.style.width=p.w*board.clientWidth/width+'px';
        ghost.getContext('2d').drawImage(p.canvas,0,0);
        p.button.classList.add('moving'); document.body.append(ghost);
    }
    g.ghost.style.left=e.clientX+'px'; g.ghost.style.top=e.clientY+'px';
});
window.addEventListener('pointerup',e=>{
    if(e.pointerId!==gesture?.id) return;
    const {p,ghost}=gesture;
    cancel();
    if(ghost) drop(p,e.clientX,e.clientY);
    else choose(chosen===p?null:p);
});
for(const type of ['lostpointercapture','pointercancel']) window.addEventListener(type,e=>{
    if(gesture?.id===e.pointerId) cancel();
});
window.addEventListener('blur',cancel);
board.onpointerup=e=>{
    if(chosen && !gesture && e.isPrimary && e.button===0) drop(chosen,e.clientX,e.clientY);
};
function drop(p,x,y){
    const rect=board.getBoundingClientRect(), scale=width/rect.width;
    const u=(x-rect.left)*scale, v=(y-rect.top)*scale;
    const target=u>=0 && v>=0 && u<width && v<width ? puzzle.ids[Math.floor(v)*width+Math.floor(u)] : -1;
    const tolerance=Math.max(24*scale,Math.min(55,.33*Math.min(p.w,p.h)));
    if(target!==p.id && Math.hypot(p.cx-u,p.cy-v)>tolerance){
        choose(p); message('Bir daha dene. Parçanın şekline bak.');
        if(!reduce.matches) p.canvas.animate([{marginLeft:'-6px'},{marginLeft:'6px'},{marginLeft:0}],{duration:190});
        return;
    }
    choose(null); p.done=true; p.button.classList.add('placed'); p.button.disabled=true;
    paint();
    const count=puzzle.pieces.filter(a=>a.done).length;
    stars(rect.left+p.cx/scale,rect.top+p.cy/scale,6);
    if(count===puzzle.pieces.length) win();
}
function stars(x,y,n){
    if(reduce.matches) return;
    for(let i=0;i<n;i++){
        const s=document.createElement('i');
        s.className='spark'; s.textContent='★';
        s.style.left=x+'px'; s.style.top=y+'px';
        document.body.append(s);
        const angle=i*2*Math.PI/n, d=n===6?9:34;
        s.animate([{transform:'translate(-50%,-50%) scale(.3)'},{opacity:1,offset:.56},
            {opacity:0,transform:'translate('+d*Math.sin(angle)+'vmin,'+d*Math.cos(angle)+'vmin) rotate(140deg)'}],
            {duration:n===6?490:1100,easing:'ease-out'}).onfinish=()=>s.remove();
    }
}
// Öğrenci çevre sesini hayvanın kendi çağrısından ayırt edebilsin.
const soundNotes={
    2:'Yemek yiyen boz ayı',6:'Bambu yiyen panda',7:'Gri sincap',
    16:'Amerikan aligatörü',20:'Kıyıda yürüyen yengeçler',23:'Palyaço balığının tıkırtıları',24:'Güney deniz fili',
    25:'Denizde yunus ve balina sesleri',35:'Trompetçi kuğu',44:'Çıtırtı çıkaran kelebek'
};
for(const n of [19,22,26,27]) soundNotes[n]='Kıyıya vuran dalgalar';
for(const n of [41,43]) soundNotes[n]='Yaprak hışırtısı';

function win(){
    completed.add(level); persist(); document.getElementById("look").disabled=true;
    tray.style.display='none';
    const last=level===names.length;
    $('#game').insertAdjacentHTML('beforeend','<div id="finish"><h2>Harika!</h2><p>'+facts[level-1]+'</p></div>');
    if(sound && soundNotes[level]){
        const note=document.createElement('small');
        note.textContent='♪ '+soundNotes[level];
        $('#finish').append(note);
    }
    message(completed.size===45?'Tüm hayvanları tamamladın!':'Albümün • '+completed.size+' / 45');
    stopScene=celebrate(board,level,reduce.matches,()=>{
        stopScene=null;
        if(last) album();
        else start(level+1);
    });
    const r=board.getBoundingClientRect();
    stars(r.left+r.width/2,r.top+r.height/2,22);
}
function hideGuide(){
    clearTimeout(reveal); reveal=null; paint(); resting();
}
$('#look').onclick=()=>{
    if(!puzzle || $('#finish')) return;
    if(reveal) return hideGuide();
    cancel();choose(null);
    message('Resmi incele…');
    reveal=setTimeout(hideGuide,3000);
    paint();
};
$('#reset').onclick=()=>start(level);
function album(page=Math.floor((level-1)/9)){
    cancel();
    if(reveal) hideGuide();
    dialog.innerHTML='<h2>'+pages[page]+'</h2><div class="settings"><button id="hint" role="switch" aria-label="Silik görsel">Silik görsel <span></span></button><button id="music" role="switch" aria-label="Müzik">Müzik <span></span></button></div><div class="album"></div><div class="row"><button id="prev" aria-label="Önceki sayfa">◀</button><span>'+(page+1)+' / 5</span><button id="more" aria-label="Sonraki sayfa">▶</button></div><div class="row"><a href="/#oyunlar">Ana sayfa</a><button class="active" id="back">Oyuna dön</button></div><a class="credit" href="/assets/atolye/ses/kaynaklar.txt" target="_blank" rel="noopener">Ses kaynakları</a>';
    const musicButton=$('#music');
    function updateMusic(){
        musicButton.setAttribute('aria-checked',String(music));
        musicButton.querySelector('span').textContent=music?'Açık':'Kapalı';
    }
    updateMusic();
    musicButton.onclick=()=>{
        music=!music;
        if(music) sound=true;
        updateMusic(); updateSound(); persist();
    };
    const toggle=$('#hint');
    function updateHint(){
        toggle.setAttribute('aria-checked',String(hint));
        toggle.querySelector('span').textContent=hint?'Açık':'Kapalı';
    }
    updateHint();
    toggle.onclick=()=>{
        hint=!hint;
        updateHint();
        persist();
        if(puzzle){ makeSlots(); paint(); }
    };
    for(let n=page*9+1;n<=page*9+9;n++){
        const b=document.createElement('button');
        if(n===level) b.className='here';
        b.innerHTML='<span>'+n+'</span><img alt="'+names[n-1]+'" src="'+file(n)+'">'+(completed.has(n)?'<b>✓</b>':'');
        b.onclick=()=>start(n);
        $('.album').append(b);
    }
    $('#prev').onclick=()=>album((page+4)%5);
    $('#more').onclick=()=>album((page+1)%5);
    $('#back').onclick=()=>dialog.close();
    if(!dialog.open) dialog.showModal();
}
// Sürüklemenin ardından ilk dokunuşta bazı ekranlar click göndermiyor.
const levelsButton=$('#levels');
levelsButton.onpointerup=e=>{
    if(e.pointerType==='mouse' || !e.isPrimary || gesture) return;
    if(levelsButton.contains(document.elementFromPoint(e.clientX,e.clientY))) album();
};
levelsButton.onclick=()=>{ if(!dialog.open) album(); };
function updateSound(){
    $('#sound').setAttribute('aria-pressed',sound);
    settings(sound,music);
}
$('#sound').onclick=()=>{sound=!sound; updateSound();persist();};
$('#expand').onclick=async()=>{
    try {
        if(document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
    } catch { message('Bu tarayıcı tam ekranı desteklemiyor.'); }
};
updateSound();
start(names[save.level-1]?save.level:1);
