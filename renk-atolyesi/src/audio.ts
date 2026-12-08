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
      const controller = new AbortController();
      let timer: ReturnType<typeof setTimeout>;
      const deadline = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(Error("Ses zaman aşımı"));
        }, 2400);
      });
      const clipData = fetch(clip.file, { signal: controller.signal })
        .then((r) => {
          if (!r.ok) throw Error("Ses yüklenemedi");
          return r.arrayBuffer();
        })
        .then((data) => ctx.decodeAudioData(data));
      pending = Promise.race([clipData, deadline])
        .catch(() => {
          this.buffers.delete(id);
          return undefined;
        })
        .finally(() => clearTimeout(timer));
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
      return await new Promise<boolean | undefined>((resolve) => {
        let settled = false;
        const end = (heard: boolean | undefined) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          s.onended = null;
          if (this.current === s) {
            this.current = undefined;
            this.finish = undefined;
          }
          try {
            s.stop();
          } catch {}
          s.disconnect();
          resolve(heard);
        };
        const timer = setTimeout(
          () => end(false),
          Math.min(4600, buffer.duration * 1000 + 800),
        );
        this.finish = () => end(undefined);
        s.onended = () => end(true);
        try {
          s.start();
        } catch {
          end(false);
        }
      });
    }
    const synth = window.speechSynthesis,
      voice = synth?.getVoices().find((v) => /^tr(?:-|_|$)/i.test(v.lang));
    if (!voice) return false;
    const msg = new SpeechSynthesisUtterance(voices[id].text);
    msg.voice = voice;
    msg.lang = "tr-TR";
    msg.rate = 0.88;
    msg.volume = this.level;
    return await new Promise<boolean | undefined>((resolve) => {
      let settled = false;
      const end = (heard: boolean | undefined) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        msg.onend = msg.onerror = null;
        if (this.token === token) this.finish = undefined;
        if (heard === false) synth.cancel();
        resolve(heard);
      };
      const timer = setTimeout(() => end(false), 4000);
      this.finish = () => end(undefined);
      msg.onend = () => end(true);
      msg.onerror = () => end(false);
      try {
        synth.speak(msg);
      } catch {
        end(false);
      }
    });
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
