import manifest from "./voices.json";
export const voices: Record<string, { text: string; file: string }> = manifest;
export class Narrator {
  private ctx?: AudioContext;
  private gain?: GainNode;
  private current?: AudioBufferSourceNode;
  private buffers = new Map<string, Promise<AudioBuffer | undefined>>();
  private finish?: () => void;
  private token = 0;
  private level = 0.8;
  unlock() {
    try {
      this.ctx ??= new AudioContext();
      if (!this.gain) {
        this.gain = this.ctx.createGain();
        this.gain.gain.value = this.level;
        this.gain.connect(this.ctx.destination);
      }
      void this.ctx.resume().catch(() => {});
    } catch {
      /* Written instructions stay visible. */
    }
  }
  volume(percent: number) {
    this.level = percent / 100;
    if (this.gain) this.gain.gain.value = this.level;
    if (!percent) this.stop();
  }
  private load(id: string) {
    const ctx = this.ctx,
      clip = voices[id];
    if (!ctx || !clip) return Promise.resolve(undefined);
    let pending = this.buffers.get(id);
    if (!pending) {
      pending = fetch(clip.file)
        .then((r) => {
          if (!r.ok) throw Error();
          return r.arrayBuffer();
        })
        .then((data) => ctx.decodeAudioData(data))
        .catch(() => undefined);
      this.buffers.set(id, pending);
    }
    return pending;
  }
  preload(ids: string[]) {
    if (this.level) for (const id of new Set(ids)) void this.load(id);
  }
  stop() {
    this.token++;
    this.current?.stop();
    this.current = undefined;
    window.speechSynthesis?.cancel();
    this.finish?.();
    this.finish = undefined;
  }
  async say(id: string) {
    this.stop();
    const token = this.token;
    if (!this.level || !voices[id]) return false;
    const buffer = await this.load(id);
    if (this.token !== token) return;
    if (buffer && this.ctx?.state === "running" && this.gain) {
      const s = this.ctx.createBufferSource();
      s.buffer = buffer;
      s.connect(this.gain);
      this.current = s;
      await new Promise<void>((resolve) => {
        this.finish = resolve;
        s.onended = () => {
          s.disconnect();
          if (this.current === s) {
            this.current = undefined;
            this.finish = undefined;
          }
          resolve();
        };
        s.start();
      });
      return true;
    }
    const synth = window.speechSynthesis,
      voice = synth?.getVoices().find((v) => /^tr(?:-|_|$)/i.test(v.lang));
    if (voice) {
      const msg = new SpeechSynthesisUtterance(voices[id].text);
      msg.voice = voice;
      msg.lang = "tr-TR";
      msg.rate = 0.88;
      msg.volume = this.level;
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, 4500);
        const end = () => {
          clearTimeout(timer);
          resolve();
        };
        this.finish = end;
        msg.onend = msg.onerror = end;
        synth.speak(msg);
      });return true;
    }return false;
  }
  chime() {
    const ctx = this.ctx;
    if (!ctx || !this.gain || !this.level || ctx.state !== "running") return;
    [587.3, 784].forEach((pitch, i) => {
      const o = ctx.createOscillator(),
        g = ctx.createGain(),
        start = ctx.currentTime + i * 0.085;
      o.frequency.value = pitch;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.063, start + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
      o.connect(g).connect(this.gain!);
      o.start(start);
      o.stop(start + 0.18);
      o.onended = () => {
        o.disconnect();
        g.disconnect();
      };
    });
  }
}
