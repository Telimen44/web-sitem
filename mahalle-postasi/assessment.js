import { letters } from "./lesson.js";
import { modelStrokes } from "./handwriting.js";

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function bounds(strokes) {
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  for (const stroke of strokes) for (const [x, y] of stroke) {
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  return { left, top, width: right - left, height: bottom - top };
}

// Sample by distance travelled. Holding the pen still or receiving more pointer
// events for the same line must not change the weight of that line.
function sample(strokes, step) {
  const points = [];
  for (const stroke of strokes) {
    if (!stroke.length) continue;
    points.push(stroke[0]);
    let remaining = step;
    for (let i = 1; i < stroke.length; i++) {
      const from = stroke[i - 1], to = stroke[i];
      const span = distance(from, to);
      if (!span) continue;
      while (remaining <= span) {
        const t = remaining / span;
        points.push([from[0] + t * (to[0] - from[0]), from[1] + t * (to[1] - from[1])]);
        remaining += step;
      }
      remaining -= span;
    }
    points.push(stroke.at(-1));
  }
  return points;
}

function describe(strokes) {
  const box = bounds(strokes);
  if (box.width < 1 || box.height < 1) return null;
  const normalized = strokes.map(stroke => stroke.map(([x, y]) =>
    [(x - box.left) / box.width, (y - box.top) / box.height]));
  const shape = sample(normalized, 0.045);
  const endpoints = normalized.flatMap(stroke => stroke.length > 1
    ? [[stroke[0], stroke[1]], [stroke.at(-1), stroke.at(-2)]] : []);
  // Opposite directions at a shared endpoint describe a pen lift on one
  // continuous line. Retracing in the same direction keeps the free tip.
  const tips = endpoints.filter(([point, neighbor]) => !endpoints.some(([other, otherNeighbor]) => {
    if (distance(point, other) >= 0.035) return false;
    const dot = (neighbor[0] - point[0]) * (otherNeighbor[0] - other[0])
      + (neighbor[1] - point[1]) * (otherNeighbor[1] - other[1]);
    return dot < -0.35 * distance(point, neighbor) * distance(other, otherNeighbor);
  })).map(([point]) => point);
  // Repeated passes through the same ink should not outweigh other lines.
  const cells = new Map();
  for (const point of shape) {
    const cell = Math.round(point[0] * 64) * 65 + Math.round(point[1] * 64);
    if (!cells.has(cell)) cells.set(cell, point);
  }
  return { points: [...cells.values()], tips, aspect: box.width / box.height };
}

const templates = Object.fromEntries(Object.entries(letters)
  .filter(([key, lesson]) => !lesson.breve && (lesson.dotCount === undefined || lesson.bodyTarget === key))
  .map(([key, lesson]) => [key, describe(modelStrokes(lesson))]));
// These forms have dedicated vowel or syllable checks. Keep the existing
// feedback for basic letters where an incomplete stroke can resemble one.
const establishedShapes = ["a", "n", "e", "t", "l", "A", "N", "E", "T", "L"];
const newShapes = [..."pPhHvVfFjJ"];
const priorShapes = Object.keys(templates).filter(key => !newShapes.includes(key));

// Compare both uncovered model lines and extra ink. The tail also weighs
// local differences such as a missing stem, which a mean alone can hide.
function deviation(points, reference) {
  const errors = points.map(([x, y]) => {
    let squared = Infinity;
    for (const [rx, ry] of reference) squared = Math.min(squared, (rx - x) ** 2 + (ry - y) ** 2);
    return Math.sqrt(squared);
  }).sort((a, b) => a - b);
  return errors.reduce((a, b) => a + b, 0) / errors.length * 0.55
    + errors[Math.floor(errors.length * 0.9)] * 0.45;
}

function compare(shape, target) {
  if (!shape) return 1;
  const ref = templates[target];
  const missing = deviation(ref.points, shape.points);
  const extra = deviation(shape.points, ref.points);
  const aspect = Math.max(0, Math.abs(Math.log(shape.aspect / ref.aspect)) - 0.36);
  // A bowl on its own can look very close to the silhouette of a. Look
  // specifically for the nearly straight right stem through the open side.
  let stemPenalty = 0;
  if (target === "a") {
    const levels = [0.12, 0.24, 0.36, 0.48, 0.60, 0.72, 0.84, 0.91];
    const covered = levels.filter(y => shape.points.some(([px, py]) => px >= 0.80 && Math.abs(py - y) < 0.052));
    if (covered.length <= 6) stemPenalty = (8 - covered.length) * 0.045;
    const top = shape.points.filter(([x, y]) => x > 0.70 && y < 0.17);
    const bottom = shape.points.filter(([x, y]) => x > 0.70 && y > 0.83);
    const straight = top.some(([tx, ty]) => bottom.some(([bx, by]) => levels.slice(1, -1).every(y => {
      const x = tx + (bx - tx) * (y - ty) / (by - ty);
      return shape.points.some(([px, py]) => Math.abs(py - y) < 0.05 && Math.abs(px - x) < 0.058);
    })));
    if (!straight) stemPenalty = Math.max(stemPenalty, 0.095);
  }
  // The free end of e opens at the lower right. The short upright of n
  // projects at the upper left. These distinguish mirrored close matches.
  let orientationPenalty = 0;
  if (target === "e" && !shape.tips.some(([x, y]) => x > 0.65 && y > 0.62)) {
    orientationPenalty = 0.18;
  }
  if (target === "n" && !shape.tips.some(([x, y]) => x < 0.28 && y < 0.24)) {
    orientationPenalty = shape.tips.some(([x, y]) => x > 0.72 && y < 0.24) ? 0.18 : 0.10;
  }
  return Math.max(missing, extra) + 0.12 * aspect + stemPenalty + orientationPenalty;
}

// Sample possible boundaries in reading order. A narrow joining line can
// cross the boundary, but each side must still resemble a complete letter.
function splitAt(strokes, x) {
  const sides = [[], []];
  let crossings = 0;
  for (const stroke of strokes) {
    let previous = -1;
    for (const point of stroke) {
      const side = Number(point[0] >= x);
      if (side !== previous) {
        if (previous >= 0) crossings++;
        sides[side].push([]);
        previous = side;
      }
      sides[side].at(-1).push(point);
    }
  }
  return { sides, crossings };
}

const verified = 0.12, doubtful = 0.21;
function separateBreve(strokes, box) {
  const mark = [], body = [];
  const limit = box.top + box.height * 0.29;
  for (const stroke of strokes) {
    const patch = bounds([stroke]);
    (patch.top + patch.height <= limit ? mark : body).push(stroke);
  }
  return { mark, body };
}

function hasBreveOnBareG(strokes, target, box) {
  const { mark, body } = separateBreve(strokes, box);
  return mark.length && body.length && bounds(body).top > bounds(mark).top + bounds(mark).height
    && compare(describe(body), target) <= verified;
}

function inspectBreve(lesson, strokes) {
  const box = bounds(strokes);
  if (!(Math.max(box.width, box.height) >= 7)) return "empty";
  const { mark, body } = separateBreve(strokes, box);
  if (!mark.length || !body.length) return "reteach";
  const upper = bounds(mark), base = bounds(body);
  const shape = describe(body);
  const score = compare(shape, lesson.breve);
  const otherCase = compare(shape, lesson.breve === "g" ? "G" : "g");
  const gap = base.top - upper.top - upper.height;
  const offset = Math.abs(upper.left + upper.width / 2 - base.left - base.width / 2);
  if (score >= doubtful || otherCase + 0.04 < score || gap < base.height * 0.028 || gap > base.height * 0.4
    || offset > base.width * 0.23 || upper.width < base.width * 0.24 || upper.width > base.width * 0.88) return "reteach";
  const curve = describe(mark);
  if (!curve || upper.height < upper.width * 0.10 || upper.height > upper.width * 0.65) return "uncertain";
  const sides = [curve.points.some(([x, y]) => x <= 0.22 && y < 0.52),
    curve.points.some(([x, y]) => x >= 0.78 && y < 0.52)];
  const middle = curve.points.some(([x, y]) => x >= 0.33 && x <= 0.67 && y >= 0.72);
  return score <= verified && score + 0.025 < otherCase && sides.every(Boolean) && middle ? "verified" : "uncertain";
}

function inspectLetterMarks(lesson, strokes) {
  const box = bounds(strokes);
  if (box.height < 7) return "empty";

  const marks = [];
  const body = [];
  const markLimit = box.height * (lesson.bodyTarget && !lesson.dotBelow ? 0.12 : 0.18);
  for (const stroke of strokes) {
    const patch = bounds([stroke]);
    if (Math.max(patch.width, patch.height) > markLimit) {
      body.push(stroke);
      continue;
    }
    const center = [patch.left + patch.width / 2, patch.top + patch.height / 2];
    if (!marks.some(mark => distance(mark, center) <= box.height * 0.075)) marks.push(center);
  }
  if (!body.length) return "empty";
  const bodyBox = bounds(body);
  if (bodyBox.height < 7) return "reteach";
  const score = lesson.bodyTarget ? compare(describe(body), lesson.bodyTarget)
    : 0.55 * bodyBox.width / bodyBox.height;
  if (score >= doubtful || marks.length < lesson.dotCount) return "reteach";
  if (marks.length > lesson.dotCount) return lesson.dotCount === 0 ? "reteach" : "uncertain";
  if (marks.some(([, y]) => {
    const gap = lesson.dotBelow ? y - (bodyBox.top + bodyBox.height) : bodyBox.top - y;
    return gap < bodyBox.height * 0.06 || gap > bodyBox.height * 0.65;
  })) return "reteach";
  const alignment = lesson.target === "j"
    ? bounds(body.map(stroke => stroke.filter(([, y]) => y <= bodyBox.top + bodyBox.height * 0.15)))
    : bodyBox;
  const middle = alignment.left + alignment.width / 2;
  const offsetLimit = lesson.dotBelow ? 0.27 : 0.20;
  if (lesson.dotCount === 1 && Math.abs(marks[0][0] - middle) > bodyBox.height * offsetLimit) return "reteach";
  if (lesson.dotCount === 2) {
    const [[left, leftY], [right, rightY]] = marks.sort((a, b) => a[0] - b[0]);
    if (left > middle || right < middle || left < bodyBox.left - bodyBox.height * 0.12
      || right > bodyBox.left + bodyBox.width + bodyBox.height * 0.12
      || right - left < bodyBox.height * 0.16 || Math.abs(leftY - rightY) > bodyBox.height * 0.18) return "reteach";
  }
  return score <= verified ? "verified" : "uncertain";
}

export function assessWriting(lesson, strokes) {
  if (lesson.breve) return inspectBreve(lesson, strokes);
  if (Number.isInteger(lesson.dotCount)) return inspectLetterMarks(lesson, strokes);
  const box = bounds(strokes);
  if (!(Math.max(box.width, box.height) >= 7)) return "empty";
  if (Math.min(box.width, box.height) < 2) return "reteach";
  if (lesson.parts?.length === 3) return assessTriple(lesson.parts, strokes, box);
  const shape = describe(strokes);
  const scores = Object.fromEntries(Object.keys(templates).map(key => [key, compare(shape, key)]));
  if (!lesson.parts) {
    if ((lesson.target === "g" || lesson.target === "G") && hasBreveOnBareG(strokes, lesson.target, box)) return "reteach";
    let expected = scores[lesson.target];
    const alternatives = establishedShapes.includes(lesson.target) ? establishedShapes
      : newShapes.includes(lesson.target) ? Object.keys(templates) : priorShapes;
    const other = Math.min(...alternatives
      .filter(key => key.toLocaleLowerCase("tr") !== lesson.target.toLocaleLowerCase("tr"))
      .map(key => scores[key]));
    if (lesson.target === "a" && expected > 0.08 && expected < doubtful) {
      // Slight lean is common on a vertical board. Try an upright projection
      // without rotating the writing or swapping the left and right sides.
      for (const lean of [-0.12, 0.12]) {
        const upright = strokes.map(line => line.map(([x, y]) => [x + lean * (y - box.top), y]));
        expected = Math.min(expected, compare(describe(upright), lesson.target));
      }
    }
    if (expected <= verified && expected + 0.025 < other) return "verified";
    if (expected > verified && lesson.target === "a") {
      const mirror = strokes.map(line => line.map(([x, y]) => [-x, y]));
      if (compare(describe(mirror), "a") < 0.085) return "reteach";
    }
    if (expected >= doubtful || other <= verified && other + 0.05 < expected) return "reteach";
    return "uncertain";
  }

  const looksLikeSingleLetter = Math.min(...Object.values(scores)) <= verified;
  const [first, second] = lesson.parts;
  const dense = strokes.map(stroke => sample([stroke], Math.max(box.height / 42, 1)));
  let best = Infinity, reversed = Infinity;
  for (let fraction = 0.17; fraction <= 0.84; fraction += 0.025) {
    const { sides, crossings } = splitAt(dense, box.left + box.width * fraction);
    if (crossings > 3 || sides.some(side => bounds(side).height < box.height * 0.47)) continue;
    // A split through a single recognizable glyph can turn its curved end
    // into a second letter, particularly the thin stem of ı.
    if (lesson.basaraGroup && looksLikeSingleLetter && crossings) continue;
    const [left, right] = sides;
    const penalty = crossings * 0.013;
    best = Math.min(best, Math.max(comparePart(left, first), comparePart(right, second)) + penalty);
    reversed = Math.min(reversed, Math.max(comparePart(left, second), comparePart(right, first)) + penalty);
  }
  if (best <= verified && best + 0.025 < reversed && box.width / box.height > 0.74) return "verified";
  if (reversed <= verified && reversed + 0.04 < best || looksLikeSingleLetter || best >= doubtful) return "reteach";
  return "uncertain";
}

function assessTriple([first, middle, last], strokes, box) {
  const dense = strokes.map(stroke => sample([stroke], Math.max(box.height / 42, 1)));
  const splits = [];
  for (let step = 3; step <= 17; step++) {
    const x = box.left + box.width * step / 20;
    const { sides: [left, right], crossings } = splitAt(dense, x);
    if (crossings <= 3) splits.push({ x, left, right, crossings });
  }
  const tallEnough = side => bounds(side).height >= box.height * 0.40;
  const starts = splits.filter(split => tallEnough(split.left))
    .map(split => ({ ...split, score: comparePart(split.left, first) })).filter(split => split.score < doubtful);
  const ends = splits.filter(split => tallEnough(split.right))
    .map(split => ({ ...split, score: comparePart(split.right, last) })).filter(split => split.score < doubtful);
  let best = Infinity;
  for (const start of starts) for (const end of ends) {
    if (end.x - start.x < box.width * 0.10) continue;
    const center = splitAt(start.right, end.x).sides[0];
    if (!tallEnough(center)) continue;
    const penalty = (start.crossings + end.crossings) * 0.013;
    const score = Math.max(start.score, comparePart(center, middle), end.score) + penalty;
    if (score <= verified) return "verified";
    best = Math.min(best, score);
  }
  return best >= doubtful ? "reteach" : "uncertain";
}

function comparePart(strokes, target) {
  const letter = letters[target];
  if (target === "g" && hasBreveOnBareG(strokes, target, bounds(strokes))) return 1;
  if (!letter.breve && !Number.isInteger(letter.dotCount)) return compare(describe(strokes), target);
  const result = letter.breve ? inspectBreve(letter, strokes) : inspectLetterMarks(letter, strokes);
  if (result === "verified" && letter.dotCount === 0 && letter.bodyTarget === target) {
    return compare(describe(strokes), target);
  }
  return result === "verified" ? 0.05 : result === "uncertain" ? 0.17 : 1;
}

// Direction concerns teaching only. Compare corresponding locations along
// the ordered path, in the actual coordinates of the dotted guide.
export function traceDirection(lesson, strokes) {
  const ordered = lines => sample(lines, 4);
  const actual = ordered(strokes), expected = ordered(modelStrokes(lesson));
  if (actual.length < 2) return "revisit";
  const at = (points, t) => points[Math.round((points.length - 1) * t)];
  let near = 0;
  for (let i = 0; i <= 32; i++) {
    if (distance(at(actual, i / 32), at(expected, i / 32)) <= 42) near++;
  }
  return near >= 25 ? "followed" : "revisit";
}
