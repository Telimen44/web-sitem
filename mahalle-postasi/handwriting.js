import { letters } from "./lesson.js";

const width = 640;
const height = 320;
export const modelDuration = 2250;

function line(ctx, points, color, size) {
  if (!points.length) return;
  ctx.beginPath();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = color;
  ctx.lineWidth = size;
  ctx.moveTo(...points[0]);
  points.slice(1).forEach(point => ctx.lineTo(...point));
  if (points.length === 1) ctx.lineTo(points[0][0] + 0.1, points[0][1]);
  ctx.stroke();
}

function glyphPoints(glyph) {
  return glyph.map(([start, ...segments]) => {
    const points = [start];
    for (const segment of segments) {
      if (segment.length === 2) {
        const [x, y] = points.at(-1);
        const [endX, endY] = segment;
        const steps = segments.length === 1 ? 1 : Math.ceil(Math.hypot(endX - x, endY - y) / 4);
        for (let index = 1; index <= steps; index++) {
          points.push([x + (endX - x) * index / steps, y + (endY - y) * index / steps]);
        }
        continue;
      }
      const [x, y] = points.at(-1);
      const [x1, y1, x2, y2, x3, y3] = segment;
      for (let index = 1; index <= 22; index++) {
        const t = index / 22;
        const r = 1 - t;
        const curve = (a, b, c, d) => r ** 3 * a + 3 * r ** 2 * t * b + 3 * r * t ** 2 * c + t ** 3 * d;
        points.push([curve(x, x1, x2, x3), curve(y, y1, y2, y3)]);
      }
    }
    return points.map(([x, y]) => [
      width / 2 + (x - 50) * 2.3,
      height / 2 + (y - 50) * 2.3
    ]);
  });
}

export function modelStrokes(lesson) {
  if (!lesson.parts) return glyphPoints(lesson.glyph ?? []);
  return lesson.parts.flatMap((part, i) => glyphPoints(letters[part].glyph).map(stroke =>
    stroke.map(([x, y]) => [x + (i - (lesson.parts.length - 1) / 2) * 163, y])));
}

function drawArrow(ctx, from, to) {
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const wing = turn => [
    to[0] - 12 * Math.cos(angle + turn),
    to[1] - 12 * Math.sin(angle + turn)
  ];
  line(ctx, [wing(-0.58), to, wing(0.58)], "#a24c30", 3);
}

function drawDirections(ctx, strokes, directions) {
  strokes.forEach((points, index) => {
    const [x, y] = points[0];
    if (points.length === 1) {
      ctx.fillStyle = "#a24c30";
      ctx.font = "700 13px system-ui";
      ctx.textAlign = "left";
      ctx.fillText(index + 1, x + 13, y + 4);
      return;
    }
    const [nextX, nextY] = points[1];
    const angle = Math.atan2(nextY - y, nextX - x);
    const followedByDot = strokes[index + 1]?.length === 1;
    const badgeX = followedByDot ? x - 24 : x - 26 * Math.cos(angle);
    const badgeY = followedByDot ? y : y - 26 * Math.sin(angle);
    ctx.fillStyle = "#a24c30";
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "700 12px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(index + 1, badgeX, badgeY + 1);
    for (const fraction of directions?.[index] ?? [0.5]) {
      const position = Math.max(1, Math.round((points.length - 1) * fraction));
      const to = points.length === 2 ? [(x + nextX) / 2, (y + nextY) / 2] : points[position];
      drawArrow(ctx, points[position - 1], to);
    }
  });
}

function drawModel(ctx, strokes, time) {
  const duration = modelDuration / strokes.length;
  let tip;
  strokes.forEach((points, index) => {
    const progress = Math.max(0, Math.min(1, (time - index * duration) / (duration * 0.8)));
    if (!progress) return;
    const position = (points.length - 1) * progress;
    const before = Math.floor(position);
    const [x, y] = points[before];
    const [endX, endY] = points[before + 1] ?? points[before];
    const partial = position - before;
    tip = [x + (endX - x) * partial, y + (endY - y) * partial];
    line(ctx, [...points.slice(0, before + 1), tip], "#234537", 12);
  });
  if (tip) {
    ctx.fillStyle = "#ab5234";
    ctx.beginPath();
    ctx.arc(...tip, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

export class WritingSurface {
  strokes = [];
  active = null;
  time = modelDuration;

  constructor(canvas, lesson, mode, onChange = () => {}, draft = []) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.glyph = modelStrokes(lesson);
    this.directions = lesson.directions;
    this.acceptsDot = Number.isInteger(lesson.dotCount) || lesson.parts?.some(part => Number.isInteger(letters[part]?.dotCount));
    this.mode = mode;
    this.strokes = draft;
    this.onChange = onChange;
    this.observer = new ResizeObserver(() => this.draw());
    this.observer.observe(canvas);
    if (mode === "write" || mode === "trace") {
      canvas.addEventListener("pointerdown", this.down);
      canvas.addEventListener("pointermove", this.move);
      canvas.addEventListener("pointerup", this.up);
      canvas.addEventListener("pointercancel", this.cancel);
      canvas.addEventListener("lostpointercapture", this.cancel);
    }
    this.draw();
  }

  get hasInk() {
    return this.strokes.length > 0;
  }

  point(event) {
    const bounds = this.canvas.getBoundingClientRect();
    return [
      Math.max(0, Math.min(width, (event.clientX - bounds.left) * width / bounds.width)),
      Math.max(0, Math.min(height, (event.clientY - bounds.top) * height / bounds.height))
    ];
  }

  down = event => {
    if (this.active || event.button !== 0) return;
    event.preventDefault();
    this.canvas.setPointerCapture(event.pointerId);
    this.active = { id: event.pointerId, points: [this.point(event)], distance: 0 };
    this.draw();
    this.onChange();
  };

  move = event => {
    if (this.active?.id !== event.pointerId) return;
    const points = this.active.points;
    const events = event.getCoalescedEvents?.();
    for (const sample of events?.length ? events : [event]) {
      const point = this.point(sample);
      const last = points.at(-1);
      const distance = Math.hypot(point[0] - last[0], point[1] - last[1]);
      if (distance < 1) continue;
      points.push(point);
      this.active.distance += distance;
    }
    this.draw();
  };

  up = event => {
    const stroke = this.active;
    if (stroke?.id !== event.pointerId) return;
    this.move(event);
    this.active = null;
    if (stroke.distance >= 7 || this.acceptsDot) this.strokes.push(stroke.points);
    this.draw();
    this.onChange(false, stroke.distance < 7 && !this.hasInk);
  };

  cancel = event => {
    if (this.active?.id !== event.pointerId) return;
    this.active = null;
    this.draw();
    this.onChange();
  };

  undo() {
    if (this.active) return;
    this.strokes.pop();
    this.draw();
    this.onChange();
  }

  clear() {
    if (this.active) return;
    this.strokes = [];
    this.draw();
    this.onChange();
  }

  draw() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvasWidth = Math.round(this.canvas.clientWidth * dpr);
    const canvasHeight = Math.round(this.canvas.clientHeight * dpr);
    if (!canvasWidth || !canvasHeight) return;
    if (this.canvas.width !== canvasWidth) this.canvas.width = canvasWidth;
    if (this.canvas.height !== canvasHeight) this.canvas.height = canvasHeight;
    const ctx = this.ctx;
    ctx.setTransform(canvasWidth / width, 0, 0, canvasHeight / height, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (this.mode === "card") {
      const rows = this.glyph.flatMap(points => points.map(([, y]) => y));
      const top = Math.min(...rows) - 9;
      const bottom = Math.max(...rows) + 9;
      const fits = Math.max(height / 2 - top, bottom - height / 2) * 1.42 <= height / 2 - 10;
      const center = fits ? height / 2 : (top + bottom) / 2;
      const scale = Math.min(1.42, (height - 20) / (bottom - top));
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.scale(scale, scale);
      ctx.translate(-width / 2, -center);
      this.glyph.forEach(points => line(ctx, points, "#234537", 18));
      ctx.restore();
    }
    if (this.mode === "trace") {
      ctx.setLineDash([1, 13]);
      this.glyph.forEach(points => line(ctx, points, "#819685", 7));
      ctx.setLineDash([]);
      if (!this.hasInk && !this.active) drawDirections(ctx, this.glyph, this.directions);
    }
    if (this.mode === "model") {
      this.glyph.forEach(points => line(ctx, points, "#d5dfd2", 12));
      drawModel(ctx, this.glyph, this.time);
      if (this.time >= modelDuration) drawDirections(ctx, this.glyph, this.directions);
    }
    for (const stroke of this.strokes) line(ctx, stroke, "#253f35", 8);
    if (this.active) line(ctx, this.active.points, "#253f35", 8);
  }

  showModel(time) {
    this.time = time;
    this.draw();
  }

  labelImage() {
    let left = width;
    let top = height;
    let right = 0;
    let bottom = 0;
    for (const stroke of this.strokes) for (const [x, y] of stroke) {
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
    const ink = document.createElement("canvas");
    ink.height = Math.ceil(Math.max(bottom - top, (right - left) / 2) + 24);
    ink.width = ink.height * 2;
    const context = ink.getContext("2d");
    context.translate((ink.width - left - right) / 2, (ink.height - top - bottom) / 2);
    for (const stroke of this.strokes) line(context, stroke, "#253f35", 8);
    return ink.toDataURL();
  }

  dispose() {
    this.observer.disconnect();
  }
}
