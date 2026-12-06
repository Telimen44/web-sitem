import type { Task } from "./learning.ts"
export function mountPaper(canvas:HTMLCanvasElement,t:Task,save:()=>void,model=false){
 const ctx=canvas.getContext("2d")!;let pointer:number|null=null
 const draw=()=>{
   const b=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1)
   canvas.width=Math.max(1,Math.round(b.width*dpr));canvas.height=Math.max(1,Math.round(b.height*dpr));ctx.setTransform(canvas.width,0,0,canvas.height,0,0)
   ctx.clearRect(0,0,1,1);ctx.lineCap="round";ctx.lineJoin="round"
   if(t.phase!=="independent"||model){
     ctx.strokeStyle="#a7b59a";ctx.lineWidth=.037;ctx.setLineDash(t.inkStage>=1?[.014,.04]:[]);ctx.beginPath();ctx.moveTo(.39,.34);ctx.lineTo(.54,.19);ctx.lineTo(.54,.83);ctx.stroke();ctx.setLineDash([])
     ctx.fillStyle="#427f64";ctx.beginPath();ctx.arc(.39,.34,.028,0,Math.PI*2);ctx.fill()
   }
   ctx.strokeStyle="#315e50";ctx.lineWidth=.027
   for(const line of t.strokes){ctx.beginPath();line.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}
 }
 const point=(e:PointerEvent)=>{const b=canvas.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))]}
 canvas.onpointerdown=e=>{if(model||pointer!==null||!e.isPrimary||e.button!==0)return;e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture(pointer);t.strokes.push([point(e)]);draw();save()}
 canvas.onpointermove=e=>{if(e.pointerId!==pointer)return;const samples=e.getCoalescedEvents?.()??[]
   for(const ev of samples.length?samples:[e])t.strokes.at(-1)!.push(point(ev));draw();save()}
 const end=(e:PointerEvent)=>{if(e.pointerId!==pointer)return;pointer=null;save();draw()}
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end
 draw()
 return draw
}
