// Optional sound, off by default. Everything is synthesised with Web Audio,
// so there are no audio files.
//
// "Night Road": an original piece. A breathy, bamboo-flute-style melody in
// D minor over soft strings, with a quiet bass and gentle rain. It loops every
// 64 seconds (60 BPM, 16 bars).

let ctx = null, master = null, reverb = null, rainGain = null, on = false;
let loopBus = null, loopTimer = 0, loopStart = 0;

const BEAT = 1; // seconds per beat (60 BPM)
const LOOP_BEATS = 64;

const NOTE = (() => {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const map = {};
  for (let oct = 1; oct <= 6; oct++) {
    names.forEach((n, i) => { map[n + oct] = 440 * Math.pow(2, (i - 9) / 12 + (oct - 4)); });
  }
  map.Bb2 = map['A#2']; map.Bb3 = map['A#3']; map.Bb4 = map['A#4'];
  return map;
})();

// Strings: one chord every 8 beats (two bars).
const CHORDS = [
  ['D3', 'A3', 'F4', 'E4'],   // Dm(add9)
  ['Bb2', 'F3', 'D4', 'A4'],  // Bbmaj7
  ['F2', 'C3', 'A3', 'E4'],   // Fmaj7
  ['C3', 'G3', 'E4', 'D4'],   // C(add9)
  ['D3', 'A3', 'F4', 'C4'],   // Dm7
  ['Bb2', 'F3', 'D4', 'G4'],  // Bb(add6)
  ['F2', 'C3', 'A3', 'G4'],   // F(add9)
  ['A2', 'E3', 'A3', 'C#4'],  // A, leading back home
];

// Flute melody: [note, beats] with null for a breath. 64 beats in total.
const MELODY = [
  // phrase 1
  ['A4', 2], ['C5', 1], ['D5', 1], ['D5', 3], [null, 1],
  ['F5', 1.5], ['E5', 0.5], ['D5', 2], ['C5', 1], ['D5', 1], [null, 2],
  ['A4', 2], ['G4', 1], ['F4', 1], ['G4', 3], [null, 1],
  ['E4', 1], ['G4', 1], ['A4', 2], ['A4', 3], [null, 1],
  // phrase 2
  ['D5', 2], ['F5', 1], ['E5', 1], ['D5', 3], [null, 1],
  ['C5', 1.5], ['D5', 0.5], ['A4', 2], ['G4', 2], [null, 2],
  ['F4', 1], ['G4', 1], ['A4', 2], ['C5', 2], ['A4', 2],
  ['G4', 1.5], ['F4', 0.5], ['E4', 2], ['D4', 3], [null, 1],
];

function makeReverb(seconds = 4.5, decay = 2.4) {
  const rate = ctx.sampleRate, len = Math.floor(rate * seconds);
  const buf = ctx.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  const conv = ctx.createConvolver();
  conv.buffer = buf;
  return conv;
}

function noiseBuffer(seconds = 2) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function setup() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor(); // keeps peaks gentle
  master.connect(comp).connect(ctx.destination);

  reverb = makeReverb();
  const wet = ctx.createGain();
  wet.gain.value = 0.6;
  reverb.connect(wet).connect(master);

  // rain: filtered noise bed plus occasional soft drops
  const rain = ctx.createBufferSource();
  rain.buffer = noiseBuffer(3);
  rain.loop = true;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5500;
  rainGain = ctx.createGain();
  rainGain.gain.value = 0.035;
  rain.connect(hp).connect(lp).connect(rainGain).connect(master);
  rain.start();
}

// ---------- instruments ----------

function strings(bus, notes, t, dur) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1100;
  lp.connect(bus);
  lp.connect(reverb);
  notes.forEach((name, i) => {
    const g = ctx.createGain();
    const level = 0.035;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + 2.5);
    g.gain.setValueAtTime(level, t + dur - 1.5);
    g.gain.linearRampToValueAtTime(0, t + dur + 1.5);
    const pan = ctx.createStereoPanner();
    pan.pan.value = (i - 1.5) * 0.3;
    g.connect(pan).connect(lp);
    for (const detune of [-7, 0, 7]) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = NOTE[name];
      o.detune.value = detune;
      const og = ctx.createGain();
      og.gain.value = 0.33;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + dur + 1.6);
    }
  });
  // soft sine bass an octave under the root
  const b = ctx.createOscillator();
  b.type = 'sine';
  b.frequency.value = NOTE[notes[0]] / 2;
  const bg = ctx.createGain();
  bg.gain.setValueAtTime(0, t);
  bg.gain.linearRampToValueAtTime(0.04, t + 1.5);
  bg.gain.setValueAtTime(0.04, t + dur - 1);
  bg.gain.linearRampToValueAtTime(0, t + dur + 1);
  b.connect(bg).connect(bus);
  b.start(t);
  b.stop(t + dur + 1.1);
}

// breathy flute: scoops up into the note, vibrato blooms as it is held
function flute(bus, name, t, dur) {
  const f = NOTE[name];
  const g = ctx.createGain();
  const peak = 0.14;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak * 0.7, t + 0.08);
  g.gain.linearRampToValueAtTime(peak, t + Math.min(0.6, dur * 0.4));
  g.gain.linearRampToValueAtTime(peak * 0.8, t + dur - 0.15);
  g.gain.linearRampToValueAtTime(0, t + dur + 0.25);
  const pan = ctx.createStereoPanner();
  pan.pan.value = 0.12;
  g.connect(pan);
  pan.connect(bus);
  pan.connect(reverb);

  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(f * Math.pow(2, -45 / 1200), t); // ~45 cents flat
  o.frequency.exponentialRampToValueAtTime(f, t + 0.16);
  const o2 = ctx.createOscillator(); // a little body
  o2.type = 'triangle';
  o2.frequency.setValueAtTime(f * 2 * Math.pow(2, -45 / 1200), t);
  o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.16);
  const o2g = ctx.createGain();
  o2g.gain.value = 0.08;

  // delayed vibrato
  const vib = ctx.createOscillator();
  vib.frequency.value = 5.2;
  const vibDepth = ctx.createGain();
  vibDepth.gain.setValueAtTime(0, t);
  vibDepth.gain.linearRampToValueAtTime(0, t + Math.min(0.5, dur * 0.4));
  vibDepth.gain.linearRampToValueAtTime(f * 0.006, t + dur);
  vib.connect(vibDepth);
  vibDepth.connect(o.frequency);
  vibDepth.connect(o2.frequency);

  o.connect(g);
  o2.connect(o2g).connect(g);

  // breath: band-passed noise around the note, stronger at the start
  const n = ctx.createBufferSource();
  n.buffer = noiseBuffer(Math.min(dur + 0.4, 4));
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = f * 2;
  bp.Q.value = 1.2;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0, t);
  ng.gain.linearRampToValueAtTime(0.06, t + 0.05);
  ng.gain.linearRampToValueAtTime(0.018, t + 0.4);
  ng.gain.linearRampToValueAtTime(0, t + dur + 0.2);
  n.connect(bp).connect(ng).connect(pan);

  for (const src of [o, o2, vib]) { src.start(t); src.stop(t + dur + 0.35); }
  n.start(t);
  n.stop(t + dur + 0.35);
}

// ---------- loop ----------

function scheduleLoop(t0) {
  CHORDS.forEach((c, i) => strings(loopBus, c, t0 + i * 8 * BEAT, 8 * BEAT));
  let beat = 0;
  for (const [name, beats] of MELODY) {
    if (name) flute(loopBus, name, t0 + beat * BEAT, beats * BEAT * 0.96);
    beat += beats;
  }
  // a few rain drops scattered through the loop
  for (let i = 0; i < 40; i++) drop(t0 + Math.random() * LOOP_BEATS * BEAT);
  loopStart = t0;
  const next = t0 + LOOP_BEATS * BEAT;
  loopTimer = setTimeout(() => on && scheduleLoop(next), (next - ctx.currentTime - 2) * 1000);
}

function drop(t) {
  const o = ctx.createOscillator();
  o.type = 'sine';
  const f = 1800 + Math.random() * 2200;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.05);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.012, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  const pan = ctx.createStereoPanner();
  pan.pan.value = Math.random() * 1.6 - 0.8;
  o.connect(g).connect(pan).connect(loopBus);
  o.start(t);
  o.stop(t + 0.08);
}

export function toggleSound() {
  if (!ctx) setup();
  on = !on;
  const now = ctx.currentTime;
  if (on) {
    ctx.resume();
    loopBus = ctx.createGain();
    loopBus.connect(master);
    scheduleLoop(now + 0.3);
  } else {
    clearTimeout(loopTimer);
    const old = loopBus;
    old.gain.setTargetAtTime(0, now, 0.3);
    setTimeout(() => old.disconnect(), 2000); // drop the notes already scheduled
  }
  master.gain.cancelScheduledValues(now);
  master.gain.setTargetAtTime(on ? 0.85 : 0, now, on ? 1.2 : 0.3);
  return on;
}

export const soundOn = () => on;

// soft pluck used for chimes (koto-like: quick attack, fast decay)
function pluck(name, vol = 0.06, delay = 0) {
  if (!on) return;
  const t = ctx.currentTime + delay;
  const f = NOTE[name];
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
  g.connect(master);
  g.connect(reverb);
  for (const [mult, lvl] of [[1, 1], [2, 0.3], [3, 0.12]]) {
    const o = ctx.createOscillator();
    o.type = mult === 1 ? 'triangle' : 'sine';
    o.frequency.value = f * mult;
    const og = ctx.createGain();
    og.gain.value = lvl;
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + 1.9);
  }
}

// light, soft footstep tap
export function step() {
  if (!on) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(160, t);
  o.frequency.exponentialRampToValueAtTime(100, t + 0.08);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.02, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.12);
}

export function chime() {
  pluck('A4', 0.05);
  pluck('D5', 0.045, 0.12);
}

export function choosePath() {
  ['D4', 'F4', 'A4', 'D5'].forEach((n, i) => pluck(n, 0.05, i * 0.13));
}
