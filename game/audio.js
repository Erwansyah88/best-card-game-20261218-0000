// EMBERFALL — tiny WebAudio synth. No audio files, no network: every
// sound is a few oscillators and a noise buffer shaped by envelopes.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone({ freq, freqEnd, type = 'sine', dur = 0.18, gain = 0.16, delay = 0 }) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.2, gain = 0.12, delay = 0, lowpass = 1200 }) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  unlock() { ensureCtx(); },
  hover() { tone({ freq: 660, type: 'sine', dur: 0.05, gain: 0.03 }); },
  select() { tone({ freq: 520, freqEnd: 780, type: 'triangle', dur: 0.09, gain: 0.08 }); },
  draw() { noise({ dur: 0.14, gain: 0.05, lowpass: 2600 }); },
  play() {
    noise({ dur: 0.22, gain: 0.1, lowpass: 900 });
    tone({ freq: 196, freqEnd: 392, type: 'triangle', dur: 0.22, gain: 0.12 });
  },
  spell() {
    tone({ freq: 880, freqEnd: 1560, type: 'sine', dur: 0.3, gain: 0.1 });
    tone({ freq: 1320, freqEnd: 2090, type: 'sine', dur: 0.34, gain: 0.06, delay: 0.06 });
    noise({ dur: 0.3, gain: 0.05, lowpass: 4200 });
  },
  attack() {
    noise({ dur: 0.16, gain: 0.14, lowpass: 700 });
    tone({ freq: 140, freqEnd: 60, type: 'square', dur: 0.16, gain: 0.1 });
  },
  hurt() { tone({ freq: 220, freqEnd: 110, type: 'sawtooth', dur: 0.18, gain: 0.09 }); },
  wardBreak() {
    tone({ freq: 1560, freqEnd: 2340, type: 'triangle', dur: 0.22, gain: 0.1 });
    noise({ dur: 0.18, gain: 0.06, lowpass: 6000 });
  },
  death() {
    noise({ dur: 0.4, gain: 0.12, lowpass: 500 });
    tone({ freq: 320, freqEnd: 70, type: 'triangle', dur: 0.42, gain: 0.12 });
  },
  heal() {
    tone({ freq: 523, type: 'sine', dur: 0.28, gain: 0.09 });
    tone({ freq: 784, type: 'sine', dur: 0.34, gain: 0.08, delay: 0.09 });
  },
  turn() { tone({ freq: 392, freqEnd: 587, type: 'triangle', dur: 0.16, gain: 0.08 }); },
  error() { tone({ freq: 180, freqEnd: 140, type: 'square', dur: 0.14, gain: 0.06 }); },
  victory() {
    [523, 659, 784, 1046].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', dur: 0.5, gain: 0.13, delay: i * 0.14 }));
    tone({ freq: 1318, type: 'sine', dur: 0.9, gain: 0.1, delay: 0.58 });
  },
  defeat() {
    [392, 330, 262, 196].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', dur: 0.55, gain: 0.12, delay: i * 0.18 }));
  },
};
