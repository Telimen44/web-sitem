import { icon } from './simgeler.js';
import { pop } from './ses.js';
import { levels } from './tup-seviyeleri.js';

export { levels };
export const task = 'Aynı renkleri bir tüpte topla.';
export const help = 'Bir tüpe dokun. Sonra boş bir tüp ya da üstte aynı renk top bulunan bir tüp seç. Üstteki aynı renkli toplar sığdığı kadar taşınır. Dört aynı renk topu bir araya getirip tüm tüpleri kapat.';
export const duration = level => 90 + Math.max(0, levels[level-1].length - 3) * 24;
const colors = ['kırmızı','turkuaz','sarı','mor','yeşil','turuncu','mavi','pembe','beyaz','kahverengi'];
const tutorial = [0, 2, 1, 3, 0, 3, 1, 2];
const complete = tube => tube.length === 4 && tube === tube[0].repeat(4);
const marks = ['★','●','▲','◆','✚','■','☾','♥','✿','⬟'];
const glass = `<div class="glass" aria-hidden="true"><i></i></div>`;

export function move(tubes, from, to) {
    const source = tubes[from], target = tubes[to];
    const color = source.at(-1);
    if (from === to || !color || complete(source) || target.length === 4 ||
        (target && target.at(-1) !== color)) return null;
    let n = 1;
    while (n < 4 - target.length && source.at(-n-1) === color) n++;
    const next = tubes.slice();
    next[from] = source.slice(0, -n);
    next[to] = target + source.slice(-n);
    return next;
}

export function mount({ board, level, demo, win, error, skip }) {
    let tubes = demo ? ['2211', '1122', '', ''] : levels[level-1];
    let selected = -1, step = 0, bonus = 100, busy = false;
    const history = [];
    const cols = tubes.length <= 5 ? tubes.length : Math.ceil(tubes.length/2);
    board.innerHTML = `<div class="tubes ${tubes.length > 5 ? 'double' : ''}" style="--cols:${cols}"></div>
        <footer>
            <button class="square" id="undo" aria-label="Geri al">${icon('undo')}</button>
            <div class="bonus">Bonus <span>100</span></div>
            <button class="square" id="reset" aria-label="Baştan başla">${icon('reset')}</button>
        </footer>`;
    const timed = !!board.closest(".timed");
    const rack = board.querySelector('.tubes');
    const undo = board.querySelector('#undo');
    const reset = board.querySelector('#reset');
    const reward = board.querySelector('.bonus span');
    const buttons = tubes.map((_, i) => {
        const button = document.createElement('button');
        button.className = 'tube';
        button.dataset.number = i + 1;
        rack.append(button);
        button.onclick = () => choose(i);
        return button;
    });

    if (demo) {
        board.classList.add('guide');
        const button = document.createElement('button');
        button.className = 'skip';
        button.textContent = 'Örneği geç';
        button.onclick = skip;
        board.append(button);
    } else board.classList.remove('guide');

    function render() {
        tubes.forEach((tube, i) => {
            const button = buttons[i];
            button.innerHTML = glass + Array.from(tube, (color, j) =>
                `<i class="ball c${color}" style="--row:${j}" data-mark="${marks[color]}"></i>`).join('') +
                (complete(tube) ? '<i class="cork"></i>' : '');
            button.setAttribute('aria-label', (i+1) + '. tüp, ' +
                (tube ? 'üstten alta ' + [...tube].reverse().map(c => colors[c]).join(', ') : 'boş') +
                (complete(tube) ? ', kapalı' : ''));
            button.setAttribute('aria-pressed', selected === i);
            button.disabled = demo && tutorial[step] !== i;
            button.classList.toggle('lit', demo && !button.disabled);
            button.classList.toggle('available', selected >= 0 && !!move(tubes, selected, i));
            if (demo && !button.disabled) button.insertAdjacentHTML('beforeend', '<span class="marker" aria-hidden="true">↓</span>');
        });
        undo.disabled = demo || (!history.length && selected === -1);
        reset.disabled = demo;
    }

    function choose(i) {
        if (busy) return;
        if (selected === -1) {
            if (!tubes[i] || complete(tubes[i])) return;
            selected = i;
            if (demo) step++;
            render();
            pop(690);
            return;
        }
        if (selected === i) {
            selected = -1;
            render();
            return;
        }
        const next = move(tubes, selected, i);
        if (!next) {
            error();
            buttons[i].animate([0,-4,4,-3,0].map(x => ({ transform:'translateX('+x+'px)' })), {duration:240});
            return;
        }
        const origin = buttons[selected].getBoundingClientRect();
        const count = next[i].length - tubes[i].length;
        history.push(tubes);
        tubes = next;
        selected = -1;
        if (demo) step++;
        render();
        busy = true;
        const dest = buttons[i].getBoundingClientRect();
        const balls = Array.from(buttons[i].querySelectorAll('.ball')).slice(-count);
        const flights = balls.map((ball, j) => {
            const rect = ball.getBoundingClientRect();
            const y = dest.top - rect.top - rect.height * 1.08;
            const dy = Math.min(0,origin.top - dest.top);
            const dx = origin.left - dest.left;
            const transform = (x,y) => 'translate('+ x +'px,'+ y +'px)';
            ball.style.zIndex = 8;
            pop(475 + j * 100, j*0.08);
            return ball.animate([
                { transform: transform(dx, y + origin.top - dest.top) },
                { transform: transform(dx/2, y + dy - rect.height * 0.45), offset:0.34 },
                { transform: transform(0, y), offset:0.62 },
                { transform: transform(0, 0), offset:0.86 },
                { transform: transform(0, -rect.height * 0.08), offset:0.93 },
                { transform: transform(0, 0) }
            ], {duration:330, delay:j*80, fill:'backwards', easing:'ease-in-out'}).finished;
        });
        Promise.allSettled(flights).then(() => {
            if (!rack.isConnected) return;
            busy = false;
            balls.forEach(ball => ball.style.zIndex = '');
            if (complete(tubes[i])) {
                pop(950);
                buttons[i].animate([
                    { transform: 'scale(1)' }, { transform: 'scale(1.09)' }, { transform: 'scale(1)' }
                ], {duration: 340});
            }
            if (tubes.every(t => !t || complete(t))) win();
        });
    }

    undo.onclick = () => {
        if (busy) return;
        if (selected < 0 && history.length) tubes = history.pop();
        selected = -1;
        pop(410);
        render();
    };
    reset.onclick = () => {
        if (busy) return;
        tubes = levels[level-1];
        selected = -1;
        history.length = 0;
        pop(340);
        render();
    };
    render();
    return {
        tick(seconds) {
            if (!timed) return;
            bonus = demo ? 100 : Math.max(10, 100 - Math.floor(seconds * 1.25));
            if (reward.textContent !== String(bonus)) reward.textContent = bonus;
        },
        countdown(value) { reward.textContent = value; },
        bonus: () => bonus
    };
}
