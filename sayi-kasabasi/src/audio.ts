import { fixed } from "./cues.ts"
export class Sound {
  enabled = true
  speed = 1
  levels = [1, 0.9, 0.28, 0.38, 0.65]
  clip: HTMLAudioElement | null = null
  context: AudioContext | null = null
  token = 0
  available = new Set<string>()
  ambient: GainNode | null = null
  music: GainNode | null = null
  breeze: AudioBufferSourceNode | null = null
  timer = 0
  beat = 0
  scene(active: boolean, simple: boolean) {
    clearInterval(this.timer)
    this.timer = 0
    if (this.breeze) {
      this.breeze.stop()
      this.breeze = null
    }
    this.ambient?.disconnect()
    this.music?.disconnect()
    this.ambient = this.music = null
    const c = this.context
    if (!active || simple || !this.enabled || !c || document.hidden) return
    this.ambient = c.createGain()
    this.music = c.createGain()
    this.ambient.connect(c.destination)
    this.music.connect(c.destination)
    this.duck(!!this.clip)
    const noise = c.createBuffer(1, 2 * c.sampleRate, c.sampleRate),
      out = noise.getChannelData(0)
    let sample = 0
    for (let i = 0; i < out.length; i++) {
      sample = (sample + 0.13 * (Math.random() - 0.5)) * 0.94
      out[i] = sample * 0.2
    }
    const wind = c.createBufferSource(),
      filter = c.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.value = 460
    wind.buffer = noise
    wind.loop = true
    wind.connect(filter).connect(this.ambient)
    wind.onended = () => {
      wind.disconnect()
      filter.disconnect()
    }
    wind.start()
    this.breeze = wind
    const tune = [
      293.66, 0, 369.99, 440, 0, 369.99, 0, 329.63, 293.66, 0, 246.94, 0,
      293.66, 0, 0, 0,
    ]
    this.timer = window.setInterval(() => {
      if (!this.music || !this.ambient) return
      const step = this.beat++ % tune.length,
        f = tune[step]
      if (f) this.note(this.music, f, f * 0.996, 0.9, 0.052)
      if (step === 11) {
        this.note(this.ambient, 1720, 2310, 0.13, 0.022)
        this.note(this.ambient, 2010, 1750, 0.17, 0.014, 0.2)
      }
    }, 870)
  }
  note(
    channel: GainNode,
    from: number,
    to: number,
    duration: number,
    volume: number,
    delay = 0,
  ) {
    const c = this.context!,
      t = c.currentTime + delay,
      o = c.createOscillator(),
      g = c.createGain()
    o.frequency.setValueAtTime(from, t)
    o.frequency.exponentialRampToValueAtTime(to, t + duration)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(volume, t + 0.023)
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    o.connect(g).connect(channel)
    o.start(t)
    o.stop(t + duration + 0.01)
    o.onended = () => {
      o.disconnect()
      g.disconnect()
    }
  }
  async init() {
    try {
      const data = await (await fetch("./assets/voices.json")).json()
      this.available = new Set(data)
    } catch {}
  }
  unlock() {
    if (!this.context) this.context = new AudioContext()
    void this.context.resume().catch(() => {})
  }
  stop() {
    this.token++
    if (this.clip) {
      this.clip.pause()
      this.clip = null
    }
    this.duck(false)
  }
  duck(active: boolean) {
    if (this.ambient && this.context)
      this.ambient.gain.setTargetAtTime(
        this.enabled ? this.levels[3] * (active ? 0.18 : 0.65) : 0,
        this.context.currentTime,
        0.18,
      )
    if (this.music && this.context)
      this.music.gain.setTargetAtTime(
        this.levels[2] * (active ? 0.24 : 0.68),
        this.context.currentTime,
        0.18,
      )
  }
  speak(id: string, complete?: () => void) {
    this.stop()
    const token = this.token
    if (!this.enabled || !fixed[id] || !this.available.has(id)) {
      complete?.()
      return
    }
    const a = new Audio("./assets/voice/" + encodeURIComponent(id) + ".mp3")
    this.clip = a
    a.volume =
      this.levels[
        ["correct", "paired", "delivery", "welcome"].includes(id) ? 1 : 0
      ]
    a.playbackRate = this.speed
    const end = () => {
      if (this.token !== token) return
      this.stop()
      complete?.()
    }
    a.onended = end
    a.onerror = end
    this.duck(true)
    void a.play().catch(end)
  }
  effect(type: "pluck" | "drop" | "finish" | "water" | "step") {
    const ctx = this.context
    if (!this.enabled || !ctx || !this.levels[4]) return
    const tones =
      type === "finish"
        ? [392, 493.88, 587.33]
        : type === "water"
          ? [730, 490]
          : type === "pluck"
            ? [540, 760]
            : type === "drop"
              ? [175, 105]
              : [320]
    tones.forEach((hz, i) => {
      const time = ctx.currentTime + i * (type === "finish" ? 0.105 : 0.035),
        o = ctx.createOscillator(),
        g = ctx.createGain()
      o.type = type === "pluck" ? "triangle" : "sine"
      o.frequency.setValueAtTime(hz, time)
      o.frequency.exponentialRampToValueAtTime(hz * 0.78, time + 0.14)
      g.gain.setValueAtTime(0.0001, time)
      g.gain.exponentialRampToValueAtTime(
        Math.max(0.0002, 0.065 * this.levels[4]),
        time + 0.012,
      )
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.26)
      o.connect(g).connect(ctx.destination)
      o.start(time)
      o.stop(time + 0.28)
      o.onended = () => {
        o.disconnect()
        g.disconnect()
      }
    })
  }
}
