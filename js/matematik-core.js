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
    // A rule is just non-digit ink. Its location never determines the answer.
    const ink = boxes.filter(b => Math.max(b.w, b.h) > 3 &&
        !(b.w > 1.15 * height && b.w > 2.5 * b.h));
    const typical = digitHeight(ink);
    const bodies = ink.filter(b => b.h >= 0.4 * typical)
        .sort((a, b) => b.bottom - a.bottom);
    if (!bodies.length) return { error: 'Önce cevabını yaz.' };

    // Start at the lowest digit and follow neighbouring digits in both
    // directions. Local overlap allows a slanted number without joining rows.
    const row = [bodies[0]];
    for (const current of row) {
        for (const next of bodies) {
            if (row.includes(next)) continue;
            const overlap = Math.min(current.bottom, next.bottom) - Math.max(current.top, next.top);
            const smaller = Math.min(current.h, next.h);
            const gap = Math.max(current.left - next.right, next.left - current.right);
            if (overlap >= smaller * 0.5 && (gap <= typical * 2 || overlap >= smaller * 0.8)) {
                row.push(next);
            }
        }
    }
    const size = digitHeight(row);
    // Keep short crossbars and separate pen strokes of the same digit.
    const selected = ink.filter(b => row.includes(b) || (b.h < 0.4 * typical &&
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
