// Ses bağlamı, tarayıcı ilk dokunuşa izin verince açılır.
let context, master;

export function enable(sound) {
    if (!window.AudioContext) return;
    if (!context) {
        context = new AudioContext();
        master = context.createGain();
        master.connect(context.destination);
    }
    master.gain.value = sound ? 0.7 : 0;
    context.resume().catch(() => {});
}

export function pause() {
    context?.suspend().catch(() => {});
}

export function pop(frequency = 600, delay = 0, volume = 0.16, duration = 0.18) {
    if (!context) return;
    const wave = context.createOscillator();
    const envelope = context.createGain();
    const t = context.currentTime + delay;
    wave.frequency.setValueAtTime(frequency * 0.65, t);
    wave.frequency.exponentialRampToValueAtTime(frequency, t + 0.035);
    envelope.gain.setValueAtTime(0.001, t);
    envelope.gain.exponentialRampToValueAtTime(volume, t + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.001, t + duration);
    wave.connect(envelope).connect(master);
    wave.start(t);
    wave.stop(t + duration);
}

// Arka plan ezgisi için ritmi oyun saatiyle eşleştir.
const patterns = [
    [48, 67, 72, 67, 52, 76, 72, 67, 45, 64, 69, 72, 52, 76, 69, 64],
    [41, 65, 69, 72, 48, 77, 72, 69, 43, 62, 67, 71, 50, 74, 71, 67]
];
let beat = -1;
export function music(seconds, quick) {
    if (!context || !master.gain.value) return;
    const index = Math.floor(seconds / (quick ? .255 : .42));
    if (index === beat) return;
    beat = index;
    const note = patterns[Math.floor(index / 16) % 2][index % 16];
    const freq = 440 * Math.pow(2, (note - 69) / 12);
    const start = context.currentTime;
    const duration = quick ? 0.27 : 1.25;
    const wave = context.createOscillator();
    const gain = context.createGain();
    wave.type = quick ? 'triangle' : 'sine';
    wave.frequency.value = freq;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(note <= 52 ? .085 : .045, start + .025);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    wave.connect(gain).connect(master);
    wave.start(start);
    wave.stop(start + duration);
}
