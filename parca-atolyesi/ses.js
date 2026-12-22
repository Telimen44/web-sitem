// Tek ses bağlamı. Tarayıcı ilk kullanıcı hareketinden önce oynatmaya izin vermeyebilir.
let context, master, bed, musicSource, call, current, track, enabled, music;
const root='/assets/atolye/ses/';
const load=name=>fetch(root+name+'.mp3').then(r=>{
    if(!r.ok) throw Error('Ses yüklenemedi');
    return r.arrayBuffer();
}).then(bytes=>context.decodeAudioData(bytes)).catch(()=>null);

function fade(node,value,seconds=.07){
    const t=context.currentTime;
    node.gain.cancelScheduledValues(t);
    node.gain.setTargetAtTime(value,t,seconds);
}
function mix(){
    if(!context) return;
    fade(master,enabled?1:0,.015);
    fade(bed,music?(call ? .047 : .19):0,.12);
}
export function settings(on,background){
    enabled=on;
    music=background;
    mix();
    if(enabled && context) unlock();
}
function unlock(){
    if(!enabled || !window.AudioContext) return;
    if(!context){
        try { context=new AudioContext(); } catch { return; }
        master=context.createGain();
        master.connect(context.destination);
        bed=context.createGain();
        bed.gain.value=0;
        bed.connect(master);
    }
    if(context.state!=='running' && !document.hidden) context.resume().catch(()=>{});
    if(music && !track){
        track=load('orman').then(buffer=>{
            if(!buffer){track=null; return;}
            musicSource=context.createBufferSource();
            musicSource.buffer=buffer;
            musicSource.loop=true;
            musicSource.connect(bed);
            musicSource.start();
            mix();
        });
    }
    if(current && !current.ready) current.ready=load(current.level);
}
for(const type of ['pointerdown','pointerup','keydown']) window.addEventListener(type,unlock,true);
document.addEventListener('visibilitychange',()=>{
    if(document.hidden) context?.suspend().catch(()=>{});
    else if(context) unlock();
});
export function prepareVoice(level){
    stopVoice();
    current={level,ready:context && enabled ? load(level) : null};
}
export function stopVoice(){
    call?.source?.stop();
    call=null;
    mix();
}
export async function playVoice(){
    if(!enabled || !context || !current?.ready) return;
    const ticket=call={};
    mix();
    const buffer=await current.ready;
    if(call!==ticket) return;
    if(!buffer){stopVoice();return;}
    const source=ticket.source=context.createBufferSource();
    source.buffer=buffer;
    const gain=context.createGain();
    gain.gain.value=.56;
    source.connect(gain).connect(master);
    source.onended=()=>{ if(call===ticket){call=null;mix();} };
    source.start();
}
export function tone(freq,delay=0){
    if(!enabled || !context) return;
    const osc=context.createOscillator(), gain=context.createGain(), t=context.currentTime+delay;
    osc.frequency.value=freq;
    gain.gain.setValueAtTime(.001,t);
    gain.gain.exponentialRampToValueAtTime(.086,t+.012);
    gain.gain.exponentialRampToValueAtTime(.001,t+.31);
    osc.connect(gain).connect(master);
    osc.start(t); osc.stop(t+.32);
}
