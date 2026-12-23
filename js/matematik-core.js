// Coordinates are local to the canvas in CSS pixels. Keep original stroke
// references so recognition, highlighting and erasing agree on the same ink.
function inkBox(stroke) {
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (let i = 0; i < stroke.x.length; i++) {
        left = Math.min(left, stroke.x[i]);
        right = Math.max(right, stroke.x[i]);
        top = Math.min(top, stroke.y[i]);
        bottom = Math.max(bottom, stroke.y[i]);
    }
    return { stroke, left, right, top, bottom, w: right - left, h: bottom - top,
        x: (left + right) / 2, y: (top + bottom) / 2 };
}

function inkBounds(strokes) {
    const boxes = strokes.map(inkBox);
    return {
        left: Math.min(...boxes.map(b => b.left)), right: Math.max(...boxes.map(b => b.right)),
        top: Math.min(...boxes.map(b => b.top)), bottom: Math.max(...boxes.map(b => b.bottom))
    };
}

function digitHeight(boxes) {
    const heights = boxes.filter(b => b.h > 3 && b.w < 2.5 * b.h)
        .map(b => b.h).sort((a, b) => a - b);
    return heights[Math.floor(heights.length * 0.6)] || 24;
}

function answerRow(strokes) {
    const boxes = strokes.map(inkBox);
    const height = digitHeight(boxes);
    const lines = boxes.filter(b => b.w > 1.15 * height && b.w > 2.5 * b.h);
    const line = lines.sort((a, b) => b.y - a.y)[0];
    // Follow the slope of the divider even when drawn from right to left.
    function below(b) {
        if (!line) return true;
        const { x, y } = line.stroke;
        const dx = x[x.length - 1] - x[0];
        const slope = Math.abs(dx) > line.w * 0.7 ? (y[y.length - 1] - y[0]) / dx : 0;
        const offset = Math.max(-line.w / 2, Math.min(line.w / 2, b.x - line.x));
        return b.y > line.y + slope * offset;
    }
    const ink = boxes.filter(b => !lines.includes(b) && below(b) && Math.max(b.w, b.h) > 3);
    const size = digitHeight(ink);
    const bodies = ink.filter(b => b.h >= 0.45 * size).sort((a, b) => b.y - a.y);
    if (!bodies.length) return { error: 'Sonucu çizginin altına yaz.' };

    const row = [bodies[0]];
    for (const body of bodies.slice(1)) {
        const distance = (row[0].y - body.y) / size;
        if (distance > 0.85 && row[row.length - 1].y - body.y > size * 0.55) break;
        if (distance > 0.5) return { error: 'Sonucun üstüne bir çizgi çiz.' };
        row.push(body);
    }
    // Keep short crossbars and separate pen strokes of the same digit.
    const selected = ink.filter(b => row.includes(b) || (b.h < 0.45 * size &&
        row.some(r => b.bottom >= r.top - size * 0.16 && b.top <= r.bottom + size * 0.16 &&
            b.right >= r.left - size * 0.25 && b.left <= r.right + size * 0.25)));
    const clusters = [];
    for (const box of selected.slice().sort((a, b) => a.x - b.x)) {
        const last = clusters[clusters.length - 1];
        if (!last || (box.x - last[0].x > size * 0.45 &&
            box.left >= Math.max(...last.map(b => b.right)) - size * 0.08)) {
            clusters.push([box]);
        } else last.push(box);
    }
    return {
        strokes: selected.map(b => b.stroke),
        clusters: clusters.map(group => selected.filter(b => group.includes(b)).map(b => b.stroke))
    };
}

function hasCarry(a, b) {
    while (a && b) {
        if (a % 10 + b % 10 >= 10) return true;
        a = Math.floor(a / 10);
        b = Math.floor(b / 10);
    }
    return false;
}

function hasCarryMul(a, b) {
    let total = 0, place = 1;
    while (b) {
        const digit = b % 10;
        for (let n = a; n; n = Math.floor(n / 10)) {
            if ((n % 10) * digit >= 10) return true;
        }
        const partial = a * digit * place;
        if (hasCarry(total, partial)) return true;
        total += partial;
        place *= 10;
        b = Math.floor(b / 10);
    }
    return false;
}

function hasBorrow(a, b, requireZero = false) {
    while (b) {
        if (a % 10 < b % 10 && (!requireZero || a % 10 === 0 || Math.floor(a / 10) % 10 === 0)) return true;
        a = Math.floor(a / 10);
        b = Math.floor(b / 10);
    }
    return false;
}

function matchesQuestion(q, a, b) {
    if (q.op === '-') {
        if (q.borrow === 'zero') return hasBorrow(a, b, true);
        if (q.borrow === 'borrow') return hasBorrow(a, b);
        return q.borrow !== 'noborrow' || !hasBorrow(a, b);
    }
    const pref = q.op === '+' ? q.carry : q.mulCarry;
    const carry = q.op === '+' ? hasCarry(a, b) : hasCarryMul(a, b);
    return pref === 'carry' ? carry : pref === 'nocarry' ? !carry : true;
}

function generateQuestion(q) {
    const d = q.digits;
    const lo = 10 ** (d - 1), hi = lo * 10 - 1;
    const mul = q.op === 'x', sub = q.op === '-';
    const step = (sub ? q.subMode : q.addMode) === 'stepdown';
    const table = mul && d === 1 && /^[2-9]$/.test(q.mulTable) ? Number(q.mulTable) : null;
    const minA = table ?? lo, maxA = table ?? hi;
    const minB = d === 1 ? 1 : mul ? (q.mulMode === 'advanced' ? 10 : 2) :
        step ? Math.max(2, lo / 10) : lo;
    const maxB = d === 1 ? 9 : mul ? (q.mulMode === 'advanced' ? 99 : 9) : step ? lo - 1 : hi;
    const random = (low, high) => low + Math.floor(Math.random() * (high - low + 1));
    function candidate(a, b) {
        if (q.op === '+' && d === 1) {
            if (q.addTable === 'ten') b = 10 - a;
            if (q.addTable === 'doubles') b = a;
        }
        if (!matchesQuestion(q, a, b)) return null;
        if (table && Math.random() < 0.5) [a, b] = [b, a];
        return { num1: a, num2: b, ans: mul ? a * b : sub ? a - b : a + b };
    }
    for (let tries = 0; tries < 200; tries++) {
        const a = random(minA, maxA);
        const result = candidate(a, random(minB, sub ? Math.min(a, maxB) : maxB));
        if (result) return result;
    }
    // Rare combinations (e.g. three digits × two without carrying).
    for (let a = minA; a <= maxA; a++) {
        for (let b = minB; b <= (sub ? Math.min(a, maxB) : maxB); b++) {
            const result = candidate(a, b);
            if (result) return result;
        }
    }
    throw new Error('Bu ayarlara uygun soru bulunamadı.');
}
