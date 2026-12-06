import { Application, Graphics } from "pixi.js"
let app: Application | undefined,
  running = false,
  enabled = true
export async function water(host: HTMLElement) {
  try {
    const a = new Application()
    await a.init({
      resizeTo: host,
      backgroundAlpha: 0,
      antialias: true,
      resolution: 1,
      preference: "webgl",
      powerPreference: "low-power",
      autoStart: false,
    })
    app = a
    host.append(a.canvas)
    const g = new Graphics()
    a.stage.addChild(g)
    a.ticker.maxFPS = 30
    let time = 0
    a.ticker.add((tick) => {
      time += tick.deltaMS / 1000
      g.clear()
      const { width: w, height: h } = a.screen
      for (let i = 0; i < 13; i++) {
        const p = (time * 0.19 + i * 0.349) % 1,
          x = w * (0.08 + ((i * 0.173) % 0.85)),
          y = h * (0.72 + ((i * 0.091) % 0.25))
        g.ellipse(x, y, 6 + p * 23, 1.2 + p * 4).stroke({
          width: 1.2,
          color: 0xf6f8de,
          alpha: 0.63 * Math.sin(p * Math.PI),
        })
      }
    })
    if (enabled && running) a.start()
  } catch {
    /* The prerendered world and all teaching controls also run on boards without WebGL. */
  }
}
export function motion(home: boolean, simple: boolean) {
  running = home
  enabled = !simple && !matchMedia("(prefers-reduced-motion:reduce)").matches
  if (app) {
    if (running && enabled && !document.hidden) app.start()
    else app.stop()
  }
}
export async function fly(
  source: HTMLElement,
  target: HTMLElement,
  simple: boolean,
) {
  if (simple || matchMedia("(prefers-reduced-motion:reduce)").matches) return
  const a = source.getBoundingClientRect(),
    b = target.getBoundingClientRect()
  const copy = source.cloneNode(true) as HTMLElement
  copy.removeAttribute("id")
  copy.removeAttribute("data-id")
  Object.assign(copy.style, {
    position: "fixed",
    left: a.x + "px",
    top: a.y + "px",
    width: a.width + "px",
    height: a.height + "px",
    pointerEvents: "none",
    margin: "0",
    zIndex: "8",
  })
  document.body.append(copy)
  const previous = source.style.visibility
  source.style.visibility = "hidden"
  const dx = b.x + b.width / 2 - a.x - a.width / 2,
    dy = b.y + b.height * 0.54 - a.y - a.height / 2
  try {
    await copy.animate(
      [
        { transform: "scale(.96) rotate(-9deg)" },
        {
          transform:
            "translate(" +
            dx * 0.53 +
            "px," +
            (dy * 0.4 - 52) +
            "px) rotate(13deg) scale(.85)",
          offset: 0.52,
        },
        { transform: "translate(" + dx + "px," + dy + "px) scale(.52,.46)" },
      ],
      { duration: 520, easing: "cubic-bezier(.28,.02,.33,1)" },
    ).finished
  } finally {
    source.style.visibility = previous
    copy.remove()
  }
}
