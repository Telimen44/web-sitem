import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const wood = "#dfae76",
  cream = "#ffdfaa",
  ink = "#39474b",
  teal = "#388d86",
  coral = "#e8684f",
  honey = "#f4ba40";
const geoCache = new Map<string, T.BufferGeometry>(),
  matCache = new Map<string, T.MeshStandardMaterial>();
function geometry(key: string, build: () => T.BufferGeometry) {
  let g = geoCache.get(key);
  if (!g) {
    g = build();
    geoCache.set(key, g);
  }
  return g;
}
function material(color: string) {
  let m = matCache.get(color);
  if (!m) {
    m = new T.MeshStandardMaterial({
      color,
      roughness: 0.39,
      metalness: 0.025,
    });
    if (color === wood || color === cream) {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 128;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#fff9ef";
      ctx.fillRect(0, 0, 256, 128);
      for (let i = 0; i < 46; i++) {
        ctx.beginPath();
        ctx.strokeStyle = "rgba(119,65,26,.055)";
        const y = i * 3;
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(65, y + 8 * Math.sin(i), 155, y - 5, 256, y + 3);
        ctx.stroke();
      }
      m.map = new T.CanvasTexture(c);
      m.map.colorSpace = T.SRGBColorSpace;
    }
    matCache.set(color, m);
  }
  return m;
}
function piece(
  parent: T.Group,
  g: T.BufferGeometry,
  c: string,
  x: number,
  y: number,
  z: number,
) {
  const m = new T.Mesh(g, material(c));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
function box(
  p: T.Group,
  c: string,
  w: number,
  h: number,
  d: number,
  x = 0,
  y = h / 2,
  z = 0,
  r = 0.085,
) {
  const rad = Math.min(r, w * 0.45, h * 0.45, d * 0.45);
  return piece(
    p,
    geometry(
      "b" + [w, h, d, rad],
      () => new RoundedBoxGeometry(w, h, d, 3, rad),
    ),
    c,
    x,
    y,
    z,
  );
}
function ball(
  p: T.Group,
  c: string,
  w: number,
  h: number,
  d: number,
  x = 0,
  y = h / 2,
  z = 0,
) {
  const m = piece(
    p,
    geometry("sphere", () => new T.SphereGeometry(0.5, 36, 24)),
    c,
    x,
    y,
    z,
  );
  m.scale.set(w, h, d);
  return m;
}
function cyl(
  p: T.Group,
  c: string,
  r: number,
  h: number,
  x: number,
  y: number,
  z: number,
  axis = "y",
  r2 = r,
) {
  const m = piece(
    p,
    geometry("c" + [r, r2, h], () => new T.CylinderGeometry(r, r2, h, 48)),
    c,
    x,
    y,
    z,
  );
  if (axis === "z") m.rotation.x = Math.PI / 2;
  if (axis === "x") m.rotation.z = Math.PI / 2;
  return m;
}
function tube(p: T.Group, c: string, pts: number[][], r: number) {
  const curve = new T.CatmullRomCurve3(
    pts.map((a) => new T.Vector3(...(a as [number, number, number]))),
  );
  return piece(
    p,
    geometry("t" + [pts, r], () => new T.TubeGeometry(curve, 36, r, 10, false)),
    c,
    0,
    0,
    0,
  );
}
function outline(
  p: T.Group,
  c: string,
  s: T.Shape,
  depth: number,
  r: number,
  key: string,
) {
  const g = geometry(
    key,
    () =>
      new T.ExtrudeGeometry(s, {
        depth,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: r,
        bevelThickness: r,
        curveSegments: 28,
      }),
  );
  return piece(p, g, c, 0, 0, -depth / 2);
}
function wheel(p: T.Group, x: number, z: number, r: number, paint: string) {
  const sign = Math.sign(z),
    wheel = new T.Group();
  wheel.name = "wheel";
  wheel.position.set(x, r + 0.025, z);
  p.add(wheel);
  cyl(wheel, paint, r, 0.19, 0, 0, 0, "z");
  cyl(wheel, wood, r * 0.7, 0.2, 0, 0, sign * 0.025, "z");
  cyl(wheel, paint, r * 0.51, 0.08, 0, 0, sign * 0.115, "z");
  ball(wheel, cream, r * 0.45, r * 0.45, 0.095, 0, 0, sign * 0.17);
  ball(wheel, cream, r * 0.14, r * 0.14, 0.032, r * 0.36, 0, sign * 0.16);
}
function star(p: T.Group, c: string) {
  const s = new T.Shape(),
    pts = Array.from({ length: 10 }, (_, i) => {
      const a = Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? 0.435 : 0.9;
      return new T.Vector2(Math.cos(a) * r, Math.sin(a) * r);
    });
  pts.forEach((pt, i) => {
    const prev = pts[(i + 9) % 10],
      next = pts[(i + 1) % 10],
      start = pt.clone().lerp(prev, 0.16),
      end = pt.clone().lerp(next, 0.16);
    if (i === 0) s.moveTo(start.x, start.y);
    else s.lineTo(start.x, start.y);
    s.quadraticCurveTo(pt.x, pt.y, end.x, end.y);
  });
  s.closePath();
  const m = outline(p, c, s, 0.32, 0.08, "star");
  m.position.y = 0.75;
}
function engine(p: T.Group, c: string, display = false) {
  const trim = display ? coral : wood;
  box(p, trim, 2.63, 0.24, 0.98, 0, 0.52);
  box(p, wood, 2.68, 0.12, 1.04, 0, 0.68);
  cyl(p, c, 0.43, 1.43, -0.4, 1.12, 0, "x");
  cyl(p, cream, 0.435, 0.1, -1.1, 1.12, 0, "x");
  cyl(p, display ? teal : c, 0.37, 0.1, -1.17, 1.12, 0, "x");
  cyl(p, trim, 0.19, 0.51, -0.79, 1.72, 0);
  cyl(p, trim, 0.26, 0.12, -0.79, 2.01, 0, "y", 0.23);
  ball(p, display ? honey : c, 0.38, 0.4, 0.38, -0.19, 1.52);
  box(p, c, 0.88, 0.53, 0.92, 0.72, 1.0);
  for (const x of [0.39, 1.04])
    for (const z of [-0.34, 0.34])
      box(p, display ? honey : c, 0.15, 0.74, 0.16, x, 1.59, z, 0.042);
  box(p, display ? teal : c, 1.18, 0.23, 1.16, 0.72, 2.02, 0, 0.11);
  for (const x of [-0.93, -0.18, 0.78])
    for (const z of [-0.49, 0.49]) wheel(p, x, z, 0.34, display ? coral : ink);
}
function car(p: T.Group, c: string) {
  box(p, c, 2.18, 0.53, 1.04, 0, 0.6, 0, 0.22);
  box(p, c, 1.27, 0.62, 0.9, 0.12, 1.04, 0, 0.24);
  for (const z of [-0.446, 0.446]) {
    box(p, "#d5e7e6", 0.43, 0.29, 0.046, -0.15, 1.12, z, 0.09);
    box(p, "#d5e7e6", 0.4, 0.29, 0.046, 0.39, 1.12, z, 0.09);
  }
  for (const x of [-0.67, 0.68])
    for (const z of [-0.51, 0.51]) wheel(p, x, z, 0.31, ink);
  for (const z of [-0.31, 0.31])
    ball(p, cream, 0.1, 0.17, 0.17, -1.07, 0.64, z);
  box(p, wood, 0.13, 0.12, 0.86, -1.08, 0.45);
}
function rings(p: T.Group) {
  box(p, wood, 1.62, 0.21, 1.52, 0, 0.12, 0, 0.1);
  cyl(p, wood, 0.12, 1.65, 0, 0.9, 0);
  [coral, honey, "#7bbfa7", "#548fac"].forEach((color, i) => {
    const r = 0.58 - i * 0.086;
    const m = piece(
      p,
      geometry("ring" + r, () => new T.TorusGeometry(r, 0.178, 20, 48)),
      color,
      0,
      0.36 + i * 0.31,
      0,
    );
    m.rotation.x = Math.PI / 2;
  });
  ball(p, cream, 0.39, 0.4, 0.39, 0, 1.63);
}
function basket(p: T.Group, c: string) {
  // An open lathed shell keeps its interior visible from the student's viewpoint.
  const profile = [
    [0.01, 0.07],
    [0.53, 0.07],
    [0.61, 0.12],
    [0.77, 0.74],
    [0.79, 0.79],
    [0.76, 0.84],
    [0.7, 0.84],
    [0.68, 0.76],
    [0.52, 0.19],
    [0.01, 0.19],
  ];
  piece(
    p,
    geometry(
      "basket",
      () =>
        new T.LatheGeometry(
          profile.map(([x, y]) => new T.Vector2(x, y)),
          48,
        ),
    ),
    c,
    0,
    0,
    0,
  );
  for (const [y, r] of [
    [0.25, 0.64],
    [0.46, 0.69],
    [0.68, 0.75],
    [0.81, 0.766],
  ]) {
    const m = piece(
      p,
      geometry("rim" + r, () => new T.TorusGeometry(r, 0.029, 10, 48)),
      c,
      0,
      y,
      0,
    );
    m.rotation.x = Math.PI / 2;
  }
  tube(
    p,
    wood,
    [
      [-0.74, 0.71, 0],
      [-0.66, 1.22, 0],
      [0, 1.57, 0],
      [0.66, 1.22, 0],
      [0.74, 0.71, 0],
    ],
    0.059,
  );
}
export function toy(kind: string, c = teal): T.Group {
  const p = new T.Group();
  switch (kind) {
    case "train":
      engine(p, c);
      break;
    case "car":
      car(p, c);
      break;
    case "rings":
      rings(p);
      break;
    case "star":
      star(p, c);
      break;
    case "basket":
    case "filled":
      basket(p, c);
      if (kind === "filled") {
        ball(p, honey, 0.67, 0.67, 0.67, -0.25, 0.79, 0.02);
        const b = box(p, coral, 0.55, 0.55, 0.55, 0.25, 0.91, -0.02);
        b.rotation.z = -0.22;
      }
      break;
    case "match": {
      const a = toy("star", honey),
        b = toy("star", honey);
      a.scale.setScalar(0.84);
      b.scale.setScalar(0.64);
      a.position.set(-0.4, 0, -0.11);
      b.position.set(0.7, 0, 0.28);
      a.rotation.z = 0.15;
      b.rotation.z = -0.18;
      p.add(a, b);
      break;
    }
    case "gift":
      box(p, c, 1.3, 1.08, 1.2);
      box(p, c, 1.39, 0.22, 1.29, 0, 1.1);
      box(p, cream, 0.17, 1.22, 1.3, 0, 0.61);
      for (const sign of [-1, 1])
        tube(
          p,
          cream,
          [
            [0, 1.26, 0],
            [sign * 0.36, 1.58, 0],
            [sign * 0.45, 1.39, 0],
            [0, 1.26, 0],
          ],
          0.063,
        );
      break;
    case "apple": {
      const profile = [
        [0.01, 0.09],
        [0.3, 0.025],
        [0.51, 0.17],
        [0.7, 0.49],
        [0.76, 0.83],
        [0.7, 1.1],
        [0.52, 1.25],
        [0.28, 1.27],
        [0.08, 1.12],
        [0.008, 1.09],
      ];
      piece(
        p,
        geometry(
          "apple",
          () =>
            new T.LatheGeometry(
              new T.SplineCurve(
                profile.map(([x, y]) => new T.Vector2(x, y)),
              ).getPoints(52),
              44,
            ),
        ),
        c,
        0,
        0,
        0,
      );
      tube(
        p,
        wood,
        [
          [0, 1.12, 0],
          [0.04, 1.35, 0],
          [0.14, 1.55, 0],
        ],
        0.057,
      );
      const leaf = ball(p, "#508650", 0.44, 0.13, 0.22, 0.27, 1.42, 0);
      leaf.rotation.z = 0.38;
      break;
    }
    case "balloon":
      ball(p, c, 1.2, 1.45, 1.2, 0, 1.26);
      cyl(p, c, 0.045, 0.12, 0, 0.53, 0, "y", 0.1);
      tube(
        p,
        wood,
        [
          [0, 0.48, 0],
          [0.04, 0.32, 0],
          [-0.05, 0.16, 0],
          [-0.05, 0.02, 0],
        ],
        0.019,
      );
      break;
    case "cube":
      box(p, c, 1.35, 1.35, 1.35, 0, 0.68, 0, 0.17);
      break;
    default: {
      ball(p, c, 1.43, 1.43, 1.43);
      const seam = piece(
        p,
        geometry("ball-seam", () => new T.TorusGeometry(0.71, 0.014, 8, 64)),
        c,
        0,
        0.715,
        0,
      );
      seam.rotation.set(0.42, 0.35, 0.1);
    }
  }
  return p;
}
function arch(p: T.Group, x: number, z: number) {
  const cs = ["#dc8868", "#efb955", "#76ad9e"];
  for (let i = 0; i < 3; i++) {
    const r = 0.85 - i * 0.226,
      t = 0.19,
      s = new T.Shape();
    s.absarc(0, 0, r, 0, Math.PI, false);
    s.lineTo(-r + t, 0);
    s.absarc(0, 0, r - t, Math.PI, 0, true);
    s.closePath();
    const m = outline(p, cs[i], s, 0.38, 0.025, "arch" + i);
    m.position.set(x, 0.19, z);
  }
}
export function workshop() {
  const scene = new T.Group();
  const board = box(scene, wood, 6.75, 0.26, 3.65, 0, 0.02, 0, 0.13);
  board.rotation.y = 0.015;
  box(scene, "#b6cec1", 6.68, 0.13, 3.6, 0, 0.19, 0, 0.065);
  const group = new T.Group();
  group.position.set(-0.62, 0.26, 0.48);
  scene.add(group);
  engine(group, "#488e9b", true);
  const wagon = new T.Group();
  wagon.position.set(1.67, 0.26, 0.48);
  scene.add(wagon);
  box(wagon, honey, 1.72, 0.25, 0.91, 0, 0.49);
  box(wagon, wood, 1.76, 0.13, 0.96, 0, 0.66);
  for (const x of [-0.51, 0.54])
    for (const z of [-0.46, 0.46]) wheel(wagon, x, z, 0.29, teal);
  box(wagon, coral, 0.62, 0.66, 0.7, -0.4, 1.03, 0, 0.085);
  cyl(wagon, "#7da89b", 0.33, 0.51, 0.39, 0.96, 0);
  ball(wagon, honey, 0.55, 0.52, 0.55, 0.42, 1.43);
  cyl(scene, wood, 0.075, 0.42, 0.75, 0.72, 0.48, "x");
  arch(scene, 1.62, -1.06);
  const tree = new T.Group();
  tree.position.set(-2.34, 0.25, -1.04);
  scene.add(tree);
  cyl(tree, wood, 0.16, 0.71, 0, 0.355, 0);
  for (const [y, r] of [
    [0.79, 0.61],
    [1.15, 0.49],
    [1.48, 0.34],
  ]) {
    const cone = cyl(tree, "#73a18c", 0.09, 0.64, 0, y, 0, "y", r);
    cone.geometry.computeVertexNormals();
  }
  const small = toy("star", honey);
  small.scale.setScalar(0.42);
  small.position.set(-2.53, 0.29, 0.85);
  small.rotation.y = -0.25;
  scene.add(small);
  return scene;
}

// Unit geometry is reused as the viewport changes; resize the group, not the cache.
export function tabletop() {
  const table = new T.Group();
  box(table, wood, 10, 0.42, 10, 0, -0.26, 0, 0.2);
  box(table, "#c9d8c5", 9.65, 0.13, 9.48, 0, -0.065, 0, 0.065);
  for (const x of [-4.91, 4.91])
    for (const z of [-4.75, 4.75])
      cyl(table, "#ad8756", 0.034, 0.024, x, -0.04, z);
  return table;
}
export function disposeToys() {
  for (const g of geoCache.values()) g.dispose();
  for (const m of matCache.values()) {
    m.map?.dispose();
    m.dispose();
  }
  geoCache.clear();
  matCache.clear();
}

export function stand() {
  const base = new T.Group();
  cyl(base, wood, 1, 0.12, 0, 0.068, 0);
  cyl(base, cream, 0.98, 0.042, 0, 0.143, 0);
  return base;
}
