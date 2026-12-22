import { icon } from './simgeler.js';
import { pop } from './ses.js';

export const task = 'Bütün yolları tek hamlede birleştir.';
export const help = 'Bir çizgiye dokun. Parmağını kaldırmadan ya da fareyi bırakmadan bütün çizgileri izle. Aynı yoldan ikinci kez geçme. İki yeşil nokta varsa birinden başla. Elini kaldırırsan mavi noktadan devam edebilirsin. Yanlış dönüşü geri alabilirsin.';
export const duration = level => 60 + level * 4;

const demoPath = 'M64 238L168 76L272 238Q168 328 64 238';
// Kesişimleri ayrı komut uçları olarak tanımla. Her şeklin komut sırası bir çözüm yoludur.
export const levels = [
    'M168 34Q180 142 302 168Q180 194 168 302Q156 194 34 168Q156 142 168 34',
    'M168 299C126 257 27 194 27 113C27 29 123 12 168 89C213 12 309 29 309 113C309 194 210 257 168 299',
    'M30 172L107 67H229L306 172L229 277H107Z',
    'M72 152C7 140 22 67 87 79C96 14 172 22 182 77C238 27 285 86 264 124C335 134 318 208 262 207H74C25 210 14 155 72 152',
    'M168 23L209 118L311 126L232 196L256 298L168 242L80 298L104 196L25 126L127 118Z',
    'M75 50H260L306 128L168 289L30 128Z',
    'M44 71H292L168 168L44 265H292L168 168L44 71',
    'M168 168C-14 -103 -14 439 168 168C350 -103 350 439 168 168',
    'M156 166H300Q285 281 168 281Q51 281 36 166L112 73L156 166H36',
    'M168 168C31 108 136 9 168 57C200 9 305 108 168 168C305 228 200 327 168 279C136 327 31 228 168 168',
    'M48 136L168 33L288 136H48V290H288V136',
    'M168 164L51 164Q51 55 168 55Q285 55 285 164L168 164L257 264H79L168 164',
    'M168 168C65 95 103 34 168 34C233 34 271 95 168 168C163 283 53 324 27 215C20 146 94 123 168 168C242 123 316 146 309 215C283 324 173 283 168 168',
    'M40 280L168 164L296 48H40L168 164L296 280H40V48L168 17L296 48V280',
    'M168 168C-15 149 46 -15 168 168C188 -15 351 46 168 168C351 188 290 351 168 168C149 351 -15 290 168 168',
    'M168 32L200 131L304 131L220 192L252 291L168 230L84 291L116 192L32 131L136 131L168 32L168 131L168 230L220 192L200 131L168 131L136 131L116 192L168 230',
    'M168 168L29 168Q29 43 168 168V29Q293 29 168 168H307Q307 293 168 168V307Q43 307 168 168',
    'M36 168L168 36L300 168L168 300L36 168V36H168H300V168V300H168H36V168H168H300',
];

const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const point = p => p.x + ' ' + p.y;

// Aynı köşeye dönen yolları bağla, eğrileri yaklaşık 3 birimlik adımlara böl.
function traceGraph(path) {
    const nodes = new Map();
    const steps = [];
    const part = path.cloneNode(false);
    let route = '', length = 0, previous;
    for (const command of path.getAttribute('d').match(/[A-Z][^A-Z]*/g)) {
        route += command;
        part.setAttribute('d', route);
        const end = part.getTotalLength();
        const count = Math.ceil((end - length) / 3);
        for (let j = previous ? 1 : 0; j <= count; j++) {
            const p = path.getPointAtLength(length + (end - length) * j / (count || 1));
            const key = Math.round(p.x) + ',' + Math.round(p.y);
            const node = (j === count && nodes.get(key)) || { x:p.x, y:p.y, edges:[] };
            if (j === count) {
                node.corner = true;
                nodes.set(key, node);
            }
            if (previous) {
                const step = { a:previous, b:node, used:false };
                previous.edges.push(step);
                node.edges.push(step);
                steps.push(step);
            }
            previous = node;
        }
        length = end;
    }
    return steps;
}

export function mount({board, level, demo, win, error, skip}) {
    const shape = demo ? demoPath : levels[level - 1];
    board.innerHTML = `<div class="paper">
        <svg class="drawing" viewBox="0 0 336 336" aria-label="Şekli tek çizgide tamamla">
            <path class="line" d="${shape}"/><path class="ink" d="M0 0"/>
            <circle class="tip" r="8" visibility="hidden"/>
        </svg>${demo ? '<i class="hand" aria-hidden="true"></i>' : ''}
        </div>${demo ? '<button class="skip">Örneği geç</button>' : ''}`;
    const svg = board.querySelector('.drawing');
    svg.oncontextmenu = event => event.preventDefault();
    const path = svg.querySelector('.line');
    const ink = svg.querySelector('.ink');
    const tip = svg.querySelector('.tip');
    const total = path.getTotalLength();
    if (demo) {
        const hand = board.querySelector('.hand');
        board.querySelector('.skip').onclick = skip;
        ink.setAttribute('d', shape);
        ink.style.strokeDasharray = total;
        let segment = -1;
        return {
            tick(seconds) {
                const t = Math.min(1, Math.max(0, (seconds-0.35) / 7.1));
                const p = path.getPointAtLength(total*t);
                ink.style.strokeDashoffset = total*(1-t);
                hand.style.left = p.x/3.36 + '%';
                hand.style.top = p.y/3.36 + '%';
                if (Math.floor(t*5) !== segment) { pop(540); segment++; }
                if (t >= 1) win();
            }
        };
    }

    const steps = traceGraph(path);
    // Açık bir Euler yolunun uçları tek sayıda kenarın birleştiği noktalardır.
    const nodes = [...new Set(steps.flatMap(step => [step.a, step.b]))];
    const starts = nodes.filter(node => node.edges.length % 2);
    for (const node of starts) {
        path.insertAdjacentHTML('afterend', `<circle class="start-dot" cx="${node.x}" cy="${node.y}" r="9"/>`);
    }
    board.insertAdjacentHTML('beforeend', `<footer>
        <button class="square" id="undo" aria-label="Geri al">${icon('undo')}</button>
        <span class="hint" role="status"></span>
        <button class="square" id="reset" aria-label="Baştan başla">${icon('reset')}</button>
    </footer>`);
    const hint = board.querySelector('.hint');
    const undo = board.querySelector('#undo');
    const reset = board.querySelector('#reset');
    const trail = [];
    let pointer = null, current, last, data, done = false;
    function feedback() {
        const started = trail.length > 0;
        undo.disabled = reset.disabled = !started;
        svg.classList.toggle('started', started);
        if (!started) hint.textContent = starts.length ? 'Yeşil noktadan başla' : 'Çizgiye dokun ve sürükle';
        else if (!current.edges.some(edge => !edge.used)) hint.textContent = 'Çıkmaz! Geri al';
        else hint.textContent = pointer == null ? 'Mavi noktadan devam et' : '%' + Math.floor(100 * trail.length / steps.length);
    }
    feedback();
    function coords(event) {
        const box = svg.getBoundingClientRect();
        return {x:(event.clientX-box.left)*336/box.width, y:(event.clientY-box.top)*336/box.height};
    }
    function showTip(p) {
        tip.setAttribute('cx', p.x);
        tip.setAttribute('cy', p.y);
        tip.setAttribute('visibility','visible');
    }
    function release() {
        pointer = null;
        if (done) return;
        if (trail.length) showTip(current);
        else tip.setAttribute('visibility','hidden');
        feedback();
    }

    function rewind(all) {
        if (done || pointer != null) return;
        while (trail.length) {
            const { edge, from, length } = trail.pop();
            edge.used = false;
            current = from;
            data = data.slice(0, length);
            if (!all && current.corner) break;
        }
        ink.setAttribute('d', trail.length ? data : 'M0 0');
        release();
        pop(350);
    }
    undo.onclick = () => rewind(false);
    // Bazı dokunmatik ekranlarda sürüklemeden hemen sonraki dokunuş click üretmez.
    // Parmağın düğme üzerinde kalktığını doğrula. rewind düğmeyi devre dışı bırakır.
    reset.onpointerup = e => {
        if (e.pointerType === 'mouse' || !e.isPrimary) return;
        if (reset.contains(document.elementFromPoint(e.clientX, e.clientY))) rewind(true);
    };
    reset.onclick = () => rewind(true);

    svg.onpointerdown = e => {
        if (pointer != null || done || e.button !== 0) return;
        const p = coords(e);
        const candidates = trail.length ? [current] : starts.length ? starts : nodes;
        const nearest = candidates.reduce((a,b) => distance(a,p) < distance(b,p) ? a : b);
        if (distance(nearest,p) > 32) {
            feedback();
            hint.animate([{transform:'scale(1.1)'}, {transform:'scale(1)'}], {duration:280});
            return;
        }
        current = nearest;
        pointer = e.pointerId;
        svg.setPointerCapture(pointer);
        last = current;
        if (!trail.length) data = 'M' + point(current);
        showTip(current);
        pop(570);
    };

    // Bir köşeyi biraz içeriden dönen parmak için birkaç adım ileriye bak.
    // Kullanılmış kenarlara ve komşu olmayan çizgilere atlama.
    function advance(p) {
        let best = distance(current,p), route = [];
        const candidate = [];
        function search(node) {
            if (candidate.length === 14) return;
            // Kavşakta yön belli olana kadar yeni kola girme.
            if (node.edges.length > 2 && distance(node,p) < 14) return;
            for (const edge of node.edges) {
                if (edge.used || candidate.includes(edge)) continue;
                candidate.push(edge);
                const other = edge.a === node ? edge.b : edge.a;
                const d = distance(other,p);
                if (d < best - 0.04) {
                    best = d;
                    route = candidate.slice();
                }
                search(other);
                candidate.pop();
            }
        }
        search(current);
        for (const edge of route) {
            trail.push({ edge, from:current, length:data.length });
            edge.used = true;
            current = edge.a === current ? edge.b : edge.a;
            data += 'L' + point(current);
            if (trail.length % 65 === 0) pop(470 + trail.length % 240);
        }
        if (steps.length - trail.length <= 4) {
            done = true;
            hint.textContent = '%100';
            undo.disabled = reset.disabled = true;
            tip.setAttribute('visibility','hidden');
            ink.setAttribute('d',shape);
            win();
        }
    }
    function draw(event) {
        if (event.pointerId !== pointer || done) return;
        const p = coords(event);
        if (!distance(last,p)) return;
        // İzden uzaklaşıldığında son geçerli noktayı koru.
        if (distance(last,current) > 34) {
            last = p;
            if (distance(p,current) > 34) return;
            last = current;
        }
        const count = Math.ceil(distance(last,p)/3);
        for (let i=1; i<=count && pointer != null && !done; i++) {
            advance({x:last.x+(p.x-last.x)*i/count, y:last.y+(p.y-last.y)*i/count});
        }
        if (pointer == null || done) return;
        last = p;
        ink.setAttribute('d',data);
        showTip(current);
        feedback();
    }
    svg.onpointermove = event => {
        const samples = event.getCoalescedEvents?.() || [];
        for (const sample of samples) draw(sample);
        draw(event);
    };
    svg.onpointerup = e => {
        if (pointer !== e.pointerId) return;
        draw(e);
        if (trail.length && !done && !current.edges.some(edge => !edge.used)) error();
        release();
    };
    svg.onlostpointercapture = svg.onpointercancel = e => { if (pointer === e.pointerId) release(); };
    return { release };
}
