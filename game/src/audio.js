// Sounds made on the spot with Web Audio: a two-note chime on a find, a dull knock on a miss,
// a brush swish when the restorer repaints, a short fanfare at the verdict. No sound files.

let audio = null;

function context() {
  if (audio) return audio;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  audio = new Ctx();
  return audio;
}

/** Call from a user gesture so the browser lets sound start. */
export function unlockAudio() {
  const a = context();
  if (a && a.state === 'suspended') a.resume();
}

function tone(freq, start, length, type = 'sine', gain = 0.15) {
  const a = context();
  if (!a) return;
  const osc = a.createOscillator();
  const amp = a.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0.0001, a.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(gain, a.currentTime + start + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + length);
  osc.connect(amp).connect(a.destination);
  osc.start(a.currentTime + start);
  osc.stop(a.currentTime + start + length + 0.05);
}

function noise(start, length, gain, lowpass) {
  const a = context();
  if (!a) return;
  const buffer = a.createBuffer(1, Math.floor(a.sampleRate * length), a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = a.createBufferSource();
  src.buffer = buffer;
  const filter = a.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = a.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(a.destination);
  src.start(a.currentTime + start);
}

export const sound = {
  find(streak) {
    const base = 660 * Math.pow(2, Math.min(streak, 6) / 12);
    tone(base, 0, 0.18, 'triangle', 0.18);
    tone(base * 1.5, 0.08, 0.3, 'sine', 0.14);
  },
  miss() {
    tone(140, 0, 0.18, 'square', 0.06);
    noise(0, 0.08, 0.12, 600);
  },
  repaint() {
    noise(0, 0.35, 0.25, 2400);
    tone(220, 0.05, 0.3, 'sawtooth', 0.03);
  },
  tool() {
    tone(880, 0, 0.12, 'sine', 0.1);
    tone(1320, 0.06, 0.18, 'sine', 0.08);
  },
  verdict(stars) {
    [523, 659, 784, 1046].slice(0, 1 + stars).forEach((f, i) => tone(f, i * 0.12, 0.4, 'triangle', 0.14));
  },
};
