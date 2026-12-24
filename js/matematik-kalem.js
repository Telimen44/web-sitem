// Small, local, single-digit matcher. No network or expected answers.
// Points are normalised in a 10 by 14 writing area. Slashes separate strokes.
const NotebookPen = (() => {
    const templates = [
        ['5,0 2,1 0,6 0,10 2,14 6,14 9,11 10,5 8,1 5,0'],
        ['5,0 5,14', '0,5 5,0 5,14', '0,5 5,0 5,14/1,14 9,14'],
        ['0,4 2,1 6,0 9,2 9,5 0,14 10,14','0,4 4,0 8,0 9,4 1,12 0,14 4,13 10,14'],
        ['0,1 6,0 9,2 8,5 4,7 9,8 10,11 7,14 1,14 0,12','0,0 9,0 4,6 8,7 10,9 8,12 2,14'],
        ['7,0 0,10 10,10/7,4 7,14','2,0 0,9 10,9/8,0 8,14','7,0 0,10 10,10/7,0 7,14'],
        ['9,0 1,0 0,6 6,5 9,7 9,11 6,14 0,13','10,0 1,0 0,5 8,7 9,10 6,14 0,14'],
        ['8,0 5,1 1,6 0,10 2,14 7,14 10,11 9,8 6,7 1,8'],
        ['0,0 10,0 3,14','0,0 10,0 3,14/2,7 10,7','0,0 9,0 6,10 6,14'],
        ['5,7 1,4 1,1 5,0 9,2 8,5 1,9 0,12 4,14 9,13 10,10 5,7'],
        ['9,6 7,1 4,0 1,1 0,5 2,7 6,7 9,4 7,11 4,14','8,1 4,0 1,2 1,6 5,7 8,5 8,0 8,14']
    ];
    function sample(paths) {
        const points = paths.flat();
        const xs = points.map(p=>p[0]), ys = points.map(p=>p[1]);
        const x = Math.min(...xs), y = Math.min(...ys);
        const w = Math.max(...xs)-x, h = Math.max(...ys)-y;
        const scale = 14/Math.max(w,h,1);
        const pixels = new Set();
        for (const path of paths) {
            for (let i=1; i<path.length; i++) {
                const [a,b] = path[i-1], [c,d] = path[i];
                const n = Math.ceil(Math.hypot(c-a,d-b)*scale)+1;
                for (let k=0; k<=n; k++) {
                    const u = Math.round((a-x-w/2+(c-a)*k/n)*scale+7);
                    const v = Math.round((b-y+(d-b)*k/n)*scale);
                    pixels.add(u+16*v);
                }
            }
        }
        return Array.from(pixels, p => [p%16, Math.floor(p/16)]);
    }
    const shapes = templates.map(list => list.map(text =>
        sample(text.split('/').map(path=>path.split(' ').map(pair=>pair.split(',').map(Number))))));
    function distance(a,b) {
        let score = 0;
        for (const [x,y] of a) {
            let min = 36;
            for (const [u,v] of b) min = Math.min(min,(x-u)**2+(y-v)**2);
            score += min;
        }
        return score/a.length;
    }
    function read(paths) {
        // Tiny marks and palm noise have no useful shape after scaling.
        const ys=paths.flat().map(p=>p[1]);
        if (!ys.length || Math.max(...ys)-Math.min(...ys)<18) return {choices:[],certain:false};
        const ink = sample(paths);
        if (ink.length < 8) return {choices:[], certain:false};
        const ranked=shapes.map((variants,n) => ({
            n, cost:Math.min(...variants.map(v => distance(v,ink)+distance(ink,v)))
        })).sort((a,b)=>a.cost-b.cost);
        const choices=ranked.filter(entry=>entry.cost<8).slice(0,3).map(entry=>entry.n);
        const certain=ranked[0].cost<2.6 && ranked[1].cost-ranked[0].cost>1.5;
        return {choices,certain};
    }
    return {read,candidates:paths=>read(paths).choices};
})();
