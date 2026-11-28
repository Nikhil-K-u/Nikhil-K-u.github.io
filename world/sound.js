// Optional sound, off by default. Everything is synthesised with Web Audio,
// so there are no audio files.
//
// The ambience is bright and calm: a soft major-key pad that drifts through
// four chords (Cmaj9 → Fmaj7 → Am7 → G6), each fading in and out over a few
// seconds, with music-box notes twinkling on top, through a gentle reverb.

let ctx = null, master = null, reverb = null, padBus = null, on = false;
let chordTimer = 0, twinkleTimer = 0, chordIndex = 0;

function makeReverb(seconds = 3.2, decay = 2.2) {
  const rate = ctx.sampleRate, len = rate * seconds;
  const buf = ctx.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  const conv = ctx.createConvolver();
  conv.buffer = buf;
  return conv;
}

function setup() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  reverb = makeReverb();
  const wet = ctx.createGain();
  wet.gain.value = 0.5;
  reverb.connect(wet).connect(master);

  // pad bus: open, airy low-pass so it stays bright but never harsh
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 2400;
  lp.Q.value = 0.2;
  padBus = ctx.createGain();
  padBus.gain.value = 0.5;
  padBus.connect(lp);
  lp.connect(master);
  lp.connect(reverb);
}

// note frequencies (Hz)
const N = { C3: 130.8, E3: 164.8, F3: 174.6, G3: 196, A3: 220, B3: 246.9, C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, G4: 392, A4: 440, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, G5: 784, A5: 880, C6: 1046.5, D6: 1174.7, E6: 1318.5 };
const CHORDS = [
  ['C3', 'G3', 'E4', 'B4', 'D5'], // Cmaj9
  ['F3', 'C4', 'A4', 'E5'],       // Fmaj7
  ['A3', 'E4', 'G4', 'C5'],       // Am7
  ['G3', 'D4', 'B4', 'E5'],       // G6
];
const CHORD_SECONDS = 9;

// one chord: each note is a sine + a quiet triangle, slow swell in and out
function playChord(notes) {
  const t = ctx.currentTime;
  const dur = CHORD_SECONDS + 4; // overlaps the next chord for a smooth crossfade
  notes.forEach((name, i) => {
    const f = N[name];
    const g = ctx.createGain();
    const level = 0.07 / Math.sqrt(notes.length) * (i === 0 ? 1.2 : 1);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + 3);
    g.gain.setValueAtTime(level, t + dur - 4);
    g.gain.linearRampToValueAtTime(0, t + dur);
    const pan = ctx.createStereoPanner();
    pan.pan.value = (i % 2 ? 1 : -1) * 0.35;
    g.connect(pan).connect(padBus);
    for (const [type, detune, lvl] of [['sine', 0, 1], ['triangle', 6, 0.35], ['sine', -5, 0.5]]) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      o.detune.value = detune;
      const og = ctx.createGain();
      og.gain.value = lvl;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + dur + 0.1);
    }
  });
}

function loopChords() {
  clearTimeout(chordTimer);
  if (!on) return;
  playChord(CHORDS[chordIndex++ % CHORDS.length]);
  chordTimer = setTimeout(loopChords, CHORD_SECONDS * 1000);
}

// music-box note: pure tone with a bright overtone and a quick, soft decay
function bell(freq, vol = 0.05, dur = 2.5) {
  const t = ctx.currentTime;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const pan = ctx.createStereoPanner();
  pan.pan.value = Math.random() * 1.2 - 0.6;
  g.connect(pan);
  pan.connect(reverb);
  const dry = ctx.createGain();
  dry.gain.value = 0.6;
  pan.connect(dry).connect(master);
  for (const [mult, lvl] of [[1, 1], [3, 0.12], [4.02, 0.06]]) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq * mult;
    const og = ctx.createGain();
    og.gain.value = lvl;
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + dur + 0.1);
  }
}

// C major pentatonic, high and sparkly
const TWINKLE = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'];
function twinkle() {
  clearTimeout(twinkleTimer);
  if (!on) return;
  twinkleTimer = setTimeout(() => {
    if (!on) return;
    const n = Math.random() < 0.3 ? 2 : 1; // sometimes a little two-note figure
    for (let i = 0; i < n; i++) {
      const name = TWINKLE[Math.floor(Math.random() * TWINKLE.length)];
      setTimeout(() => on && bell(N[name], 0.03, 2.8), i * 220);
    }
    twinkle();
  }, 1800 + Math.random() * 3200);
}

export function toggleSound() {
  if (!ctx) setup();
  on = !on;
  if (on) ctx.resume();
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, on ? 1.5 : 0.4); // slow fade in
  if (on) { loopChords(); twinkle(); } else { clearTimeout(chordTimer); clearTimeout(twinkleTimer); }
  return on;
}

export const soundOn = () => on;

// light, soft footstep tap
export function step() {
  if (!on) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(180, t);
  o.frequency.exponentialRampToValueAtTime(110, t + 0.08);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.025, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.2);
}

export function chime() {
  if (!on) return;
  bell(N.E5, 0.05, 2.5);
  setTimeout(() => on && bell(N.G5, 0.045, 2.5), 120);
  setTimeout(() => on && bell(N.C6, 0.04, 3), 240);
}

export function choosePath() {
  if (!on) return;
  [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => setTimeout(() => on && bell(f, 0.045, 3), i * 140));
}
