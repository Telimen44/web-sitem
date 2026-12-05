const soundVersion = "postaci-erkek-1";

export class Narrator {
  #clip;
  #request = 0;
  #talking = false;
  #active = false;
  #speaking = false;
  muted = false;

  constructor(onSpeaking = () => {}) {
    this.onSpeaking = onSpeaking;
  }

  get speaking() {
    return this.#speaking;
  }

  #setSpeaking(speaking) {
    if (this.#speaking === speaking) return;
    this.#speaking = speaking;
    this.onSpeaking(speaking);
  }

  get playing() {
    return this.#active;
  }

  stop() {
    this.#request += 1;
    this.#clip?.pause();
    this.#clip = null;
    if (this.#talking) window.speechSynthesis?.cancel();
    this.#talking = false;
    this.#active = false;
    this.#setSpeaking(false);
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) this.stop();
  }

  speak(...cues) {
    this.stop();
    if (this.muted || cues.length === 0) return;
    this.#active = true;
    this.#play(cues, this.#request);
  }

  #play([cue, ...rest], request) {
    if (this.#request !== request) return;
    if (!cue) {
      this.#active = false;
      return;
    }
    const next = () => {
      if (this.#request === request) this.#play(rest, request);
    };
    const fallback = () => {
      if (this.#request !== request) return;
      this.#setSpeaking(false);
      this.#speakInBrowser(cue.spoken, next);
    };

    if (!cue.file) {
      fallback();
      return;
    }

    const clip = new Audio(new URL(`./ses/${cue.file}.mp3?v=${soundVersion}`, import.meta.url).href);
    this.#clip = clip;
    let settled = false;
    const failOnce = () => {
      if (settled) return;
      settled = true;
      clip.pause();
      fallback();
    };
    const showSpeech = speaking => {
      if (!settled && this.#request === request) this.#setSpeaking(speaking);
    };
    clip.onplaying = () => showSpeech(true);
    clip.onpause = clip.onwaiting = () => showSpeech(false);
    clip.onended = () => {
      if (settled) return;
      showSpeech(false);
      settled = true;
      next();
    };
    clip.onerror = failOnce;
    clip.play().catch(failOnce);
  }

  #speakInBrowser(text, next) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return next();
    const turkish = window.speechSynthesis.getVoices().filter(item => /^tr(?:-|$)/i.test(item.lang));
    const voice = turkish.find(item => /\bahmet\b/i.test(item.name))
      ?? turkish.find(item => /\btolga\b/i.test(item.name));
    if (!voice) return next();
    const request = this.#request;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.86;
    const end = () => {
      if (request !== this.#request) return;
      this.#talking = false;
      this.#setSpeaking(false);
      next();
    };
    utterance.onstart = () => {
      if (request === this.#request) this.#setSpeaking(true);
    };
    utterance.onend = end;
    utterance.onerror = end;
    this.#talking = true;
    window.speechSynthesis.speak(utterance);
  }
}

export class DeliveryEffects {
  #clip;
  muted = false;

  setMuted(muted) {
    this.muted = muted;
    if (muted) this.stop();
  }

  play(effect) {
    this.stop();
    if (this.muted) return;
    const clip = new Audio(new URL(`./ses/efekt-${effect}.wav?v=${soundVersion}`, import.meta.url).href);
    this.#clip = clip;
    clip.volume = 0.22;
    clip.play().catch(() => {});
  }

  stop() {
    this.#clip?.pause();
    this.#clip = null;
  }
}
