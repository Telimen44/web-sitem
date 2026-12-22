// Hücre merkezlerini hayvanın dolu alanına dağıt. Her kesim aynı bölümde sabit kalır.
export function cut(image, level, count) {
    const w = image.width, size = w*w, rgba = image.data;
    const pixels = [];
    for(let i=0; i<size; i++) if(rgba[4*i+3] >= 128) pixels.push(i);
    let seed = level;
    const random = () => (seed = seed*16807 % 2147483647) / 2147483647;
    const sites = [];
    function closest(p) {
        const x=p%w, y=Math.floor(p/w);
        let id=-1, best=Infinity;
        for(let j=0; j<sites.length; j++) {
            const d = (sites[j].x-x)**2 + (sites[j].y-y)**2;
            if(d < best) { best=d; id=j; }
        }
        return [id,best];
    }
    for(let i=0; i<count; i++){
        let at, far=-1;
        for(let trial=0; trial<48; trial++){
            const p=pixels[Math.floor(random()*pixels.length)];
            const d=closest(p)[1];
            if(d>far){ far=d; at=p; }
        }
        sites.push({x:at%w, y:Math.floor(at/w)});
    }
    for(let pass=0; pass<6; pass++){
        const sums=sites.map(()=>({x:0,y:0,n:0}));
        for(let i=0; i<pixels.length; i+=9){
            const p=pixels[i], s=sums[closest(p)[0]];
            s.x+=p%w; s.y+=Math.floor(p/w); s.n++;
        }
        sums.forEach(({x,y,n},j)=>{ if(n) sites[j]={x:x/n,y:y/n}; });
    }
    const ids=new Int16Array(size).fill(-1);
    for(const p of pixels) ids[p]=closest(p)[0];
    // Kuyruk, kulak gibi çıkıntıların kopuk bir parça oluşturmasını engelle.
    const seen=new Uint8Array(size), groups=sites.map(()=>[]);
    const offsets=[1,-1,w,-w];
    for(const p of pixels){
        if(seen[p]) continue;
        const group=[p];
        seen[p]=1;
        for(const q of group) for(const offset of offsets){
            const r=q+offset;
            if(!seen[r] && ids[r]===ids[p]) { seen[r]=1; group.push(r); }
        }
        if(group.length>groups[ids[p]].length) groups[ids[p]]=group;
    }
    const queue=[];
    seen.fill(0);
    for(const group of groups) for(const p of group){ seen[p]=1; queue.push(p); }
    for(const p of queue) for(const offset of offsets){
        const q=p+offset;
        if(!seen[q] && ids[q]>=0){
            seen[q]=1; ids[q]=ids[p]; queue.push(q);
        }
    }
    const pieces=sites.map((_,id)=>({id,x:w,y:w,right:0,bottom:0,area:0}));
    for(const p of pixels){
        const a=pieces[ids[p]], x=p%w,y=Math.floor(p/w);
        a.x=Math.min(a.x,x); a.y=Math.min(a.y,y);
        a.right=Math.max(a.right,x); a.bottom=Math.max(a.bottom,y);
        a.area++;
    }
    for(const a of pieces){
        a.w=a.right-a.x+1; a.h=a.bottom-a.y+1;
        a.cx=a.x+a.w/2; a.cy=a.y+a.h/2;
    }
    return {ids,pieces,pixels};
}
