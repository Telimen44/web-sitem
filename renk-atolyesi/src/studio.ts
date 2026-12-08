import * as T from "three";
import { toy, workshop, disposeToys } from "./toys";
let renderer: T.WebGLRenderer | undefined,
  unavailable = false;
export function device() {
  if (unavailable) return;
  if (!renderer) {
    const canvas = document.createElement("canvas"),
      gl = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        premultipliedAlpha: true,
      });
    if (!gl) {
      unavailable = true;
      return;
    }
    try {
      renderer = new T.WebGLRenderer({
        canvas,
        context: gl,
        alpha: true,
        antialias: true,
      });
      renderer.setClearColor(0, 0);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        unavailable = true;
        window.dispatchEvent(new Event("studio-lost"));
      });
    } catch {
      unavailable = true;
    }
  }
  return renderer;
}
const world = new T.Scene(),
  camera = new T.OrthographicCamera(),
  key = new T.DirectionalLight("#fff8e9", 2.35);
world.add(new T.HemisphereLight("#fffdfa", "#d7d9d6", 2.05), key);
key.position.set(-4, 8, 5);
key.castShadow = true;
Object.assign(key.shadow.camera, {
  left: -5,
  right: 5,
  top: 5,
  bottom: -5,
  near: 0.1,
  far: 24,
});
key.shadow.mapSize.set(512, 512);
key.shadow.bias = -0.00035;
key.shadow.normalBias = 0.014;
const edge = new T.DirectionalLight("#ffffff", 0.86);
edge.position.set(3, 4, -4);
world.add(edge);
const floor = new T.Mesh(
  new T.PlaneGeometry(100, 100),
  new T.ShadowMaterial({ opacity: 0.18 }),
);
floor.receiveShadow = true;
floor.rotation.x = -Math.PI / 2;
world.add(floor);
const cache = new Map<string, HTMLCanvasElement>();
const fitCache = new Map<string, { cx: number; cy: number; h: number }>();
function render(
  kind: string,
  color: string,
  width: number,
  height: number,
  angle: number,
) {
  const r = device();
  if (!r) return;
  const model = kind === "hero" ? workshop() : toy(kind, color);
  model.rotation.y = angle;
  world.add(model);
  try {
    const bounds = new T.Box3().setFromObject(model),
      center = bounds.getCenter(new T.Vector3());
    floor.position.y = bounds.min.y - 0.018;
    const direction =
      kind === "hero"
        ? new T.Vector3(-3.9, 4.8, 9.5)
        : new T.Vector3(-4, 3.1, 8.7);
    camera.position.copy(center).add(direction);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    // Measure the posed meshes in camera space, including rotated and curved surfaces.
    const ratio = width / height,
      fitKey = [kind, ratio, angle].join("/");
    let fit = fitCache.get(fitKey);
    if (!fit) {
      const view = new T.Box3(),
        matrix = new T.Matrix4(),
        pt = new T.Vector3();
      model.traverse((o) => {
        if (o instanceof T.Mesh) {
          const pos = o.geometry.attributes.position;
          matrix.multiplyMatrices(camera.matrixWorldInverse, o.matrixWorld);
          for (let i = 0; i < pos.count; i++) {
            pt.fromBufferAttribute(pos, i).applyMatrix4(matrix);
            view.expandByPoint(pt);
          }
        }
      });
      const h =
        Math.max(view.max.y - view.min.y, (view.max.x - view.min.x) / ratio) *
        (kind === "hero" ? 1.16 : 1.24);
      const cx = (view.min.x + view.max.x) / 2,
        cy = (view.min.y + view.max.y) / 2 - h * 0.018;
      fit = { cx, cy, h };
      fitCache.set(fitKey, fit);
    }
    const { cx, cy, h } = fit;
    Object.assign(camera, {
      left: cx - (h * ratio) / 2,
      right: cx + (h * ratio) / 2,
      top: cy + h / 2,
      bottom: cy - h / 2,
      near: 0.1,
      far: 50,
    });
    camera.updateProjectionMatrix();
    r.setSize(width, height, false);
    r.render(world, camera);
    const out = document.createElement("canvas");
    out.width = width;
    out.height = height;
    out.getContext("2d")!.drawImage(r.domElement, 0, 0);
    return out;
  } finally {
    world.remove(model);
  }
}
export function frame(
  kind: string,
  color: string,
  w: number,
  h: number,
  angle = 0,
) {
  const key = [kind, color, w, h, angle].join("/");
  let out = cache.get(key);
  if (!out) {
    out = render(kind, color, w, h, angle);
    if (out) {
      if (cache.size >= 36) cache.delete(cache.keys().next().value!);
      cache.set(key, out);
    }
  }
  return out;
}
export function paint(
  slot: HTMLElement,
  kind: string,
  color: string,
  shade = 0,
  angle = 0,
) {
  const tint = shade
    ? new T.Color(color).offsetHSL(0, 0, shade).getStyle()
    : color;
  const art = frame(kind, tint, 300, 220, angle);
  if (!art) return;
  const canvas =
    slot.querySelector("canvas") ?? document.createElement("canvas");
  canvas.width = art.width;
  canvas.height = art.height;
  canvas.getContext("2d")!.drawImage(art, 0, 0);
  slot.replaceChildren(canvas);
}

export function disposeStudio() {
  cache.clear();
  fitCache.clear();
  floor.geometry.dispose();
  floor.material.dispose();
  key.shadow.dispose();
  renderer?.dispose();
  renderer = undefined;
  disposeToys();
}
