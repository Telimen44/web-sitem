import * as T from "three";
import { device, paint } from "./studio";
import { toy, tabletop, stand } from "./toys";

interface Actor {
  slot: HTMLElement;
  model: T.Group;
  kind: string;
  home: T.Vector3;
  scale: number;
  size: T.Vector3;
  center: T.Vector3;
}
export interface Placed {
  color: string;
  shape: string;
  paint: string;
}
const ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
export class ToyTable {
  private renderer = device();
  private scene = new T.Scene();
  private camera = new T.OrthographicCamera();
  private light = new T.DirectionalLight("#fffaf5", 1.95);
  private bench?: T.Group;
  private actors: Actor[] = [];
  private observer: ResizeObserver;
  private raf = 0;
  private motion?: {
    start: number;
    duration: number;
    update: (t: number) => void;
  };
  private ray = new T.Raycaster();
  private content: T.Group[] = [];
  private lastWidth = 0;
  private lastHeight = 0;
  private live = false;
  private pedestal?: T.Group;
  constructor(
    private host: HTMLElement,
    private reduced: boolean,
    simple: boolean,
    private placed: Placed[] = [],
  ) {
    this.observer = new ResizeObserver(() => this.layout());
    if (!this.renderer || simple) {
      for (const el of host.querySelectorAll<HTMLElement>(".model"))
        paint(el, el.dataset.model!, el.dataset.paint!);
      for (const p of placed) {
        const slot = host.querySelector<HTMLElement>(
          '.choice[data-color="' + p.color + '"]',
        );
        if (slot) {
          const mark = document.createElement("i");
          mark.className = "basket-mark";
          mark.style.background = p.paint;
          slot.append(mark);
        }
      }
      return;
    }
    this.live = true;
    const canvas = this.renderer.domElement;
    canvas.className = "workbench";
    canvas.setAttribute("aria-hidden", "true");
    host.prepend(canvas);
    host.classList.add("live");
    this.bench = tabletop();
    this.scene.add(
      this.bench,
      new T.HemisphereLight("#fffdf6", "#ccd4ca", 1.8),
      this.light,
    );
    this.light.position.set(-7, 14, 8);
    this.light.castShadow = true;
    this.light.shadow.intensity = 0.65;
    Object.assign(this.light.shadow.camera, {
      left: -20,
      right: 20,
      top: 16,
      bottom: -16,
      near: 0.1,
      far: 64,
    });
    this.light.shadow.mapSize.set(1024, 1024);
    this.light.shadow.bias = -0.0004;
    this.light.shadow.normalBias = 0.022;
    this.camera.position.set(0, 16, 28);
    this.camera.lookAt(0, 0, 0);
    this.camera.near = 0.1;
    this.camera.far = 80;
    this.camera.updateMatrixWorld();
    for (const slot of host.querySelectorAll<HTMLElement>(".model")) {
      const kind = slot.dataset.model!,
        model = toy(kind, slot.dataset.paint!);
      model.rotation.y = 0.43;
      const bounds = new T.Box3().setFromObject(model);
      this.actors.push({
        slot,
        model,
        kind,
        home: new T.Vector3(),
        scale: 1,
        size: bounds.getSize(new T.Vector3()),
        center: bounds.getCenter(new T.Vector3()),
      });
      this.scene.add(model);
    }
    if (host.querySelector(".reference,.source")) {
      this.pedestal = stand();
      this.scene.add(this.pedestal);
    }
    this.observer.observe(host);
    this.layout();
  }
  get active() {
    return this.live;
  }
  private point(x: number, y: number, height = 0) {
    const r = this.host.getBoundingClientRect();
    this.ray.setFromCamera(
      new T.Vector2(
        ((x - r.x) / r.width) * 2 - 1,
        1 - ((y - r.y) / r.height) * 2,
      ),
      this.camera,
    );
    ground.constant = -height;
    return this.ray.ray.intersectPlane(ground, new T.Vector3())!;
  }
  private layout() {
    if (!this.live || !this.host.isConnected) return;
    const { width: w, height: h } = this.host.getBoundingClientRect();
    if (!w || !h || (w === this.lastWidth && h === this.lastHeight)) return;
    this.lastWidth = w;
    this.lastHeight = h;
    const aspect = w / h,
      span = 8,
      units = span / h;
    Object.assign(this.camera, {
      left: (-span * aspect) / 2,
      right: (span * aspect) / 2,
      top: span / 2,
      bottom: -span / 2,
    });
    this.camera.updateProjectionMatrix();
    const density = Math.min(
      devicePixelRatio,
      1.35,
      Math.sqrt(1400000 / (w * h)),
    );
    this.renderer!.setPixelRatio(1);
    this.renderer!.setSize(
      Math.round(w * density),
      Math.round(h * density),
      false,
    );
    this.bench!.scale.set(span * aspect * 0.098, 1, span * 0.177);
    this.bench!.position.z = 0.5;
    this.stopMotion();
    for (const a of this.actors) {
      const r = a.slot.getBoundingClientRect();
      a.model.visible = !!r.width;
      if (!a.model.visible) continue;
      const projectedHeight = a.size.y * 0.868 + a.size.z * 0.496;
      a.scale = Math.min(
        (r.width * units * 0.92) / a.size.x,
        (r.height * units * 1.11) / projectedHeight,
      );
      a.model.scale.setScalar(a.scale);
      const center = this.point(
        r.x + r.width / 2,
        r.y + r.height * 0.52,
        a.center.y * a.scale,
      );
      a.home.set(
        center.x - a.center.x * a.scale,
        0,
        center.z - a.center.z * a.scale,
      );
      if (
        this.pedestal &&
        a.slot.parentElement?.matches(".source,.reference")
      ) {
        const radius = Math.min(
          a.size.x * 0.65 * a.scale,
          r.width * units * 0.46,
        );
        this.pedestal.position.copy(a.home);
        this.pedestal.scale.set(radius, 1, radius * 0.83);
        a.home.y = 0.164;
      }
      a.model.position.copy(a.home);
    }
    for (const model of this.content) this.scene.remove(model);
    this.content = [];
    for (const [i, p] of this.placed.entries()) {
      const basket = this.actors.find(
        (a) =>
          a.kind === "basket" &&
          a.slot.parentElement?.dataset.color === p.color,
      );
      if (!basket) continue;
      const m = toy(p.shape, p.paint);
      m.scale.setScalar(basket.scale * 0.38);
      m.rotation.y = 0.4 + i * 0.7;
      m.position
        .copy(basket.home)
        .add(
          new T.Vector3(
            ((i % 2) - 0.5) * 0.3,
            0.6 + i * 0.045,
            0,
          ).multiplyScalar(basket.scale),
        );
      this.scene.add(m);
      this.content.push(m);
    }
    this.draw();
  }
  private draw() {
    if (this.live) this.renderer!.render(this.scene, this.camera);
  }
  private stopMotion() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (this.motion) this.motion.update(1);
    this.motion = undefined;
  }
  private animate(update: (t: number) => void, duration = 540) {
    this.stopMotion();
    if (this.reduced) {
      update(1);
      this.draw();
      return;
    }
    const start = performance.now();
    this.motion = { start, duration, update };
    const tick = (now: number) => {
      if (!this.motion || !this.live) return;
      const t = Math.min(1, (now - start) / duration);
      update(t);
      this.draw();
      if (t < 1) this.raf = requestAnimationFrame(tick);
      else this.motion = undefined;
    };
    this.raf = requestAnimationFrame(tick);
  }
  react(el: HTMLElement, wrong = false) {
    const a = this.actors.find((a) => el.contains(a.slot));
    if (!a) return;
    this.animate((t) => {
      const wave = Math.sin(Math.PI * t),
        s = a.scale;
      a.model.position.copy(a.home);
      a.model.rotation.set(0, 0.43, 0);
      a.model.scale.setScalar(s);
      if (wrong) {
        a.model.position.x += Math.sin(2 * Math.PI * t) * 0.07 * s;
        return;
      }
      switch (a.kind) {
        case "train":
        case "car":
          a.model.position.x -= wave * 0.28 * s;
          a.model.traverse((o) => {
            if (o.name === "wheel") o.rotation.z = wave * 1.8;
          });
          break;
        case "star":
          a.model.rotation.y += wave * 0.86;
          break;
        case "balloon":
          a.model.position.y += wave * 0.48 * s;
          break;
        case "gift":
          a.model.rotation.z = wave * 0.16;
          a.model.scale.y *= 1 + wave * 0.06;
          break;
        default:
          a.model.position.y += 4 * t * (1 - t) * 0.35 * s;
      }
    });
  }
  drag(x: number, y: number) {
    const a = this.actors.find((a) =>
      a.slot.parentElement?.classList.contains("source"),
    );
    if (!a) return;
    this.stopMotion();
    const height = a.scale * 0.4,
      at = this.point(x, y, height + a.center.y * a.scale);
    a.model.position.set(at.x, height, at.z);
    this.draw();
  }
  place(dest?: HTMLElement) {
    const a = this.actors.find((a) =>
      a.slot.parentElement?.classList.contains("source"),
    );
    if (!a) return;
    const b = this.actors.find((a) => dest?.contains(a.slot));
    const start = a.model.position.clone(),
      end = b ? b.home.clone().add(new T.Vector3(0, b.scale * 0.6, 0)) : a.home;
    this.animate((t) => {
      const u = t * t * (3 - 2 * t);
      a.model.position.lerpVectors(start, end, u);
      a.model.position.y += Math.sin(t * Math.PI) * (b ? 1.5 : 0.22) * a.scale;
      a.model.scale.setScalar(
        T.MathUtils.lerp(a.scale, b ? b.scale * 0.39 : a.scale, u),
      );
      if (b)
        b.model.rotation.z =
          Math.sin((Math.max(0, t - 0.72) / 0.28) * Math.PI) * 0.045;
    }, 550);
  }
  dispose() {
    this.stopMotion();
    this.observer.disconnect();
    if (!this.live) return;
    this.host.classList.remove("live");
    this.renderer?.domElement.remove();
    this.light.shadow.dispose();
    this.live = false;
    this.scene.clear();
    this.actors = [];
    this.content = [];
    this.renderer?.renderLists.dispose();
  }
}
