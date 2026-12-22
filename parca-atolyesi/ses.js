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
    const ticket=call={requested:context.currentTime,wallTime:performance.now()};
    mix();
    const buffer=await current.ready;
    if(call!==ticket) return;
    if(!buffer || context.currentTime-ticket.requested>1.25){stopVoice();return;}
    const source=ticket.source=context.createBufferSource();
    source.buffer=buffer;
    const gain=context.createGain();
    gain.gain.value=.56;
    source.connect(gain).connect(master);
    source.onended=()=>{ if(call===ticket){call=null;mix();} };
    // 30 ms ses pencerelerinin enerjisini çıkar, çizimi ses saatinden sür.
    const samples=buffer.getChannelData(0);
    const stride=Math.round(buffer.sampleRate*.03);
    const levels=[];
    for(let i=0;i<samples.length;i+=stride){
        let power=0;
        for(let j=i;j<Math.min(samples.length,i+stride);j++) power+=samples[j]**2;
        levels.push(Math.sqrt(power/stride));
    }
    const peak=Math.max(...levels,.001);
    ticket.envelope=levels.map((v,i)=>Math.min(1,Math.max(0,((levels[i-1]||0)+2*v+(levels[i+1]||0))/(3*peak)-.12)));
    // Kısa darbelerde çenenin bir karede tamamen kapanmasını önle.
    for(let i=1;i<ticket.envelope.length;i++){
        ticket.envelope[i]=Math.max(ticket.envelope[i],ticket.envelope[i-1]*.72);
    }
    ticket.start=context.currentTime;
    source.start();
}
export function voiceLevel(){
    if(!call?.envelope) return 0;
    const frame=(context.currentTime-call.start)/.03;
    const i=Math.floor(frame), f=frame-i;
    return (call.envelope[i]||0)*(1-f)+(call.envelope[i+1]||0)*f;
}
export function speaking(){
    // Bağlantı kesilirse veya ses bağlamı durursa geçişi kilitleme.
    if(call && performance.now()-call.wallTime>4300) stopVoice();
    return Boolean(call);
}
