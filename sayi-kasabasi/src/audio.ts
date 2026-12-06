import { fixed } from "./cues.ts"
export class Sound {
  enabled=true; speed=1; levels=[1,.9,.28,.38,.65]; clip:HTMLAudioElement|null=null
  context:AudioContext|null=null; token=0; available=new Set<string>(); ambient:GainNode|null=null
  async init(){try{const data=await (await fetch("./assets/voices.json")).json();this.available=new Set(data)}catch{}}
  unlock(){if(!this.context)this.context=new AudioContext();void this.context.resume().catch(()=>{})}
  stop(){this.token++;if(this.clip){this.clip.pause();this.clip=null}this.duck(false)}
  duck(active:boolean){if(this.ambient&&this.context)this.ambient.gain.setTargetAtTime(this.enabled?this.levels[3]*(active?.18:.65):0,this.context.currentTime,.18)}
  speak(id:string,complete?:()=>void){this.stop();const token=this.token
    if(!this.enabled||!fixed[id]||!this.available.has(id)){complete?.();return}
    const a=new Audio("./assets/voice/"+encodeURIComponent(id)+".mp3");this.clip=a;a.volume=this.levels[0];a.playbackRate=this.speed
    const end=()=>{if(this.token!==token)return;this.stop();complete?.()}
    a.onended=end;a.onerror=end;this.duck(true);void a.play().catch(end)
  }
  effect(type:"pluck"|"drop"|"finish"|"water"|"step"){
    const ctx=this.context;if(!this.enabled||!ctx||!this.levels[4])return
    const tones=type==="finish"?[392,493.88,587.33]:type==="water"?[730,490]:type==="pluck"?[540,760]:type==="drop"?[175,105]:[320]
    tones.forEach((hz,i)=>{const time=ctx.currentTime+i*(type==="finish"?.105:.035),o=ctx.createOscillator(),g=ctx.createGain()
      o.type=type==="pluck"?"triangle":"sine";o.frequency.setValueAtTime(hz,time);o.frequency.exponentialRampToValueAtTime(hz*.78,time+.14)
      g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(Math.max(.0002,.065*this.levels[4]),time+.012);g.gain.exponentialRampToValueAtTime(.0001,time+.26)
      o.connect(g).connect(ctx.destination);o.start(time);o.stop(time+.28);o.onended=()=>{o.disconnect();g.disconnect()}
    })
  }
}

