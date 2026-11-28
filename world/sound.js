// Optional sound, off by default. Everything is synthesised with Web Audio,
// so there are no audio files: a soft ambient pad, footsteps while walking,
// and a chime when something opens.

let ctx = null, master = null, padGain = null, on = false;

function setup() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // ambient pad: detuned oscillators through a slowly moving low-pass filter
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 600;
  filter.Q.value = 0.7;
  padGain = ctx.createGain();
  padGain.gain.value = 0.05;
  filter.connect(padGain).connect(master);
  for (const [f, type] of [[110, 'sawtooth'], [110.6, 'sawtooth'], [164.8, 'triangle'], [220.3, 'sine']]) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.connect(filter);
    o.start();
  }
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = 0.07;
  lfoGain.gain.value = 300;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
}

export function toggleSound() {
  if (!ctx) setup();
  on = !on;
  if (on) ctx.resume();
  master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.3);
  return on;
}

export const soundOn = () => on;

function blip(freq, dur, vol, type = 'sine') {
  if (!on) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export function step() { blip(90 + Math.random() * 20, 0.08, 0.12, 'triangle'); }

export function chime() {
  blip(880, 0.5, 0.08);
  setTimeout(() => blip(1320, 0.6, 0.06), 70);
}

export function choosePath() {
  blip(523, 0.4, 0.08);
  setTimeout(() => blip(659, 0.4, 0.07), 90);
  setTimeout(() => blip(784, 0.6, 0.07), 180);
}
