// Optional sound, off by default. Everything is synthesised with Web Audio,
// so there are no audio files.
//
// The ambience is a deep, slow drone: low sine tones a fifth apart, slightly
// detuned left/right so they gently beat, a breathing swell every ~12 s, and
// a soft pentatonic bell now and then, all through a long synthetic reverb.

let ctx = null, master = null, reverb = null, on = false, bellTimer = 0;

function makeReverb(seconds = 5, decay = 2.6) {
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
  wet.gain.value = 0.55;
  reverb.connect(wet).connect(master);

  // drone bus: warm low-pass, slow breathing swell
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 320;
  lp.Q.value = 0.3;
  const drone = ctx.createGain();
  drone.gain.value = 0.22;
  lp.connect(drone);
  drone.connect(master);
  drone.connect(reverb);

  const breath = ctx.createOscillator();
  const breathDepth = ctx.createGain();
  breath.frequency.value = 1 / 12; // one slow breath every 12 seconds
  breathDepth.gain.value = 0.09;
  breath.connect(breathDepth).connect(drone.gain);
  breath.start();

  const filterDrift = ctx.createOscillator();
  const driftDepth = ctx.createGain();
  filterDrift.frequency.value = 1 / 30;
  driftDepth.gain.value = 120;
  filterDrift.connect(driftDepth).connect(lp.frequency);
  filterDrift.start();

  // [frequency, pan, level]: A1 root, a fifth above, the octave; L/R detuned
  const voices = [
    [55.0, -0.6, 0.5], [55.35, 0.6, 0.5],
    [82.4, -0.3, 0.22], [82.7, 0.3, 0.22],
    [110.0, 0, 0.12],
  ];
  for (const [f, pan, level] of voices) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.value = level;
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    o.connect(g).connect(p).connect(lp);
    o.start();
  }
}

// soft bell: sine with a quiet overtone, slow attack, long tail into reverb
function bell(freq, vol = 0.05, dur = 4) {
  const t = ctx.currentTime;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(reverb);
  const dry = ctx.createGain();
  dry.gain.value = 0.35;
  g.connect(dry).connect(master);
  for (const [mult, lvl] of [[1, 1], [2.01, 0.18]]) {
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

// A minor pentatonic, low-middle register
const SCALE = [220, 261.6, 293.7, 329.6, 392, 440];
function scheduleBells() {
  clearTimeout(bellTimer);
  if (!on) return;
  bellTimer = setTimeout(() => {
    if (on) bell(SCALE[Math.floor(Math.random() * SCALE.length)], 0.035, 5);
    scheduleBells();
  }, 7000 + Math.random() * 8000);
}

export function toggleSound() {
  if (!ctx) setup();
  on = !on;
  if (on) ctx.resume();
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, on ? 1.5 : 0.4); // slow fade in
  scheduleBells();
  return on;
}

export const soundOn = () => on;

// very soft, muffled footstep
export function step() {
  if (!on) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(70, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.05, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.2);
}

export function chime() {
  if (!on) return;
  bell(329.6, 0.05, 4);
  setTimeout(() => on && bell(440, 0.04, 4.5), 160);
}

export function choosePath() {
  if (!on) return;
  bell(220, 0.05, 5);
  setTimeout(() => on && bell(329.6, 0.045, 5), 220);
  setTimeout(() => on && bell(440, 0.04, 6), 440);
}
