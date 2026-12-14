import * as THREE from 'three';
import { profile, mainStops, paths } from './data.js';
import { buildTerrain, mainCurve, pathCurves, frameAt, FORK } from './terrain.js';
import { Robot } from './robot.js';
import { buildStations, buildSignposts, buildEndSigns } from './stations.js';
import { initUI } from './ui.js';
import { createMinimap } from './minimap.js';
import * as sound from './sound.js';
import { track } from '../analytics.js';

// Scroll distance, in screen heights, for the main road and for each path.
const MAIN_LEN = 6;
const PATH_LEN = 9;
const MAIN_COLOR = 0x9fb6ff;
// visitors who ask for less motion get no fly-in and no camera drift
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// length of the opening fly-in, in seconds
const INTRO_SECS = calm ? 0 : 5.2;

// labels are drawn with Inter, so wait briefly for it before building them
await Promise.race([
  Promise.all([document.fonts.load('700 34px Inter'), document.fonts.load('500 20px Inter'), document.fonts.load('800 64px Inter')]),
  new Promise((r) => setTimeout(r, 1500)),
]).catch(() => {});

const canvas = document.getElementById('world');
const spacer = document.getElementById('scroll-space');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const isTouch = matchMedia('(pointer: coarse)').matches;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isTouch ? 1.25 : 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 400);
// portrait screens get a wider lens so the road and stops still fit
const fitLens = () => { camera.fov = camera.aspect < 0.8 ? 72 : camera.aspect < 1.2 ? 62 : 55; camera.updateProjectionMatrix(); };
fitLens();
// soft fill light that travels with the camera, so the robot's back isn't flat
const fill = new THREE.PointLight(0xb8c8ff, 14, 22, 1.4);
fill.position.set(0, 1, 1);
camera.add(fill);
scene.add(camera);

const pathColors = Object.fromEntries(Object.entries(paths).map(([k, p]) => [k, p.color]));
const { roads, dust, setDaylight, tick: ambient } = buildTerrain(scene, pathColors);
const robot = new Robot(MAIN_COLOR);
scene.add(robot.group);
const stations = buildStations(scene, mainStops, paths);
const signs = buildSignposts(scene, paths);
const endSigns = buildEndSigns(scene, paths);

const state = {
  branch: null,   // chosen path key, or null before the fork
  s: 0,           // smoothed scroll position, in screen heights
  hover: null,
};

const ui = initUI({ profile, paths, onChoose: choose, onRoute: route, onBack: backToFork, onStart: () => scrollToS(0), onOpen: sound.chime });
const drawMap = createMinimap(document.getElementById('minimap'), paths, stations, choose);

// ---------- day / night ----------
const readTheme = () => { try { return localStorage.getItem('theme'); } catch { return null; } };
let isDay = readTheme() === 'day';
let daylight = isDay ? 1 : 0;
const themeBtn = document.getElementById('theme');
function applyThemeButton() {
  document.documentElement.dataset.theme = isDay ? 'day' : 'night';
  themeBtn.querySelector('i').className = `fas ${isDay ? 'fa-moon' : 'fa-sun'}`;
  themeBtn.title = isDay ? 'Switch to night' : 'Switch to day';
}
applyThemeButton();
setDaylight(daylight);
themeBtn.addEventListener('click', () => {
  isDay = !isDay;
  try { localStorage.setItem('theme', isDay ? 'day' : 'night'); } catch {}
  applyThemeButton();
  track(`theme/${isDay ? 'day' : 'night'}`);
});

const soundBtn = document.getElementById('sound');
soundBtn.addEventListener('click', () => {
  const on = sound.toggleSound();
  soundBtn.classList.toggle('on', on);
  soundBtn.setAttribute('aria-pressed', String(on));
  soundBtn.querySelector('i').className = `fas ${on ? 'fa-volume-high' : 'fa-volume-xmark'}`;
});

// ---------- scroll ----------
const vh = () => window.innerHeight;
function totalLen() { return MAIN_LEN + (state.branch ? PATH_LEN : 0); }
function updateSpacer() { spacer.style.height = `${(totalLen() + 1) * vh()}px`; }
function targetS() { return window.scrollY / vh(); }
function scrollToS(s, behavior = 'smooth') { window.scrollTo({ top: s * vh(), behavior }); }

function choose(key) {
  if (!paths[key]) return;
  if (state.branch && state.branch !== key && state.s > MAIN_LEN - 0.01) {
    // switching paths: hop back to the fork first so the robot doesn't jump
    scrollToS(MAIN_LEN, 'instant');
    state.s = MAIN_LEN;
    scrollVel = 0;
  }
  if (state.branch !== key) { sound.choosePath(); track(`path/${key}`); }
  state.branch = key;
  updateSpacer();
  history.replaceState(null, '', `#${key}`);
  requestAnimationFrame(() => scrollToS(MAIN_LEN + 0.9));
}
// From the end of a path: fade out, jump, fade back in.
function warp(fn) {
  document.body.classList.add('warp');
  setTimeout(() => {
    fn();
    first = true; // snap robot and camera instead of easing across the map
    setTimeout(() => document.body.classList.remove('warp'), 400);
  }, 320);
}
function route(to) {
  if (to === 'home') return warp(() => { scrollToS(0, 'instant'); state.s = 0; });
  if (!paths[to]) return;
  warp(() => {
    scrollToS(MAIN_LEN, 'instant');
    state.s = MAIN_LEN;
    choose(to);
  });
}
function backToFork() { scrollToS(MAIN_LEN - 0.05); }

// ---------- guided tour (about a minute, for busy visitors) ----------
const atStop = (u) => u - 0.03; // where the robot stands for a stop's card to show
const TOUR = [
  { s: 0, wait: 3500, text: 'Hi, I\u2019m Nikhil\u2019s robot. Let me show you around in about a minute.' },
  { s: MAIN_LEN * atStop(0.3), wait: 6000, text: 'Nikhil is an Associate Software Engineer at KloudGin in Hyderabad, with 2+ years in backend systems.' },
  { s: MAIN_LEN * atStop(0.62), wait: 7000, text: 'At KloudGin he went from intern to Associate Software Engineer, shipping a live AWS portal and a much faster ingestion engine.' },
  { s: MAIN_LEN * atStop(0.86), wait: 4000, text: 'B.Tech in Computer Science from ITER, CGPA 8.5.' },
  { s: MAIN_LEN - 0.03, wait: 4000, text: 'Here the road splits into three paths: Software, Security and AI.' },
  { path: 'software', s: MAIN_LEN + PATH_LEN * atStop(0.17), wait: 7000, text: 'Software: a multithreaded Java engine and LRU cache that cut a 10+ hour job to 10\u201320 minutes.' },
  { path: 'security', s: MAIN_LEN + PATH_LEN * atStop(0.37), wait: 7000, text: 'Security: a Backend-for-Frontend that keeps tokens, keys and ERP endpoints off the browser.' },
  { path: 'ai', s: MAIN_LEN + PATH_LEN * atStop(0.57), wait: 7000, text: 'AI: an LLM agent toolkit with a Gemini page digest and prompt-injection guardrails.' },
  { contact: true, wait: 0, text: 'That\u2019s the tour. Grab a resume or say hello.' },
];
let tourRun = 0; // bumps to cancel a running tour
const tourEl = document.getElementById('tour');
const tourText = tourEl.querySelector('.tour-text');
const tourStep = tourEl.querySelector('.tour-step');
const tourBar = tourEl.querySelector('.tour-bar span');
const sleep = (ms, run) => new Promise((res, rej) => setTimeout(() => (run === tourRun ? res() : rej(new Error('stopped'))), ms));

async function startTour() {
  const run = ++tourRun;
  track('tour/start');
  if (ui.isOpen()) document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  tourEl.classList.add('show');
  document.body.classList.add('touring');
  try {
    for (let i = 0; i < TOUR.length; i++) {
      const step = TOUR[i];
      tourStep.textContent = `Tour ${i + 1}/${TOUR.length}`;
      tourText.textContent = step.text;
      tourBar.style.transform = `scaleX(${(i + 1) / TOUR.length})`;
      if (step.path && step.path !== state.branch) {
        if (state.branch) { route(step.path); await sleep(900, run); } // fade across from another path
        else { choose(step.path); await sleep(700, run); }
      }
      if (step.contact) { ui.openContact(state.branch); break; }
      scrollToS(step.s);
      await sleep(step.wait, run);
    }
    track('tour/complete');
    await sleep(2500, run);
  } catch { /* stopped by the visitor */ }
  if (run === tourRun) stopTour();
}
function stopTour() {
  tourRun++;
  tourEl.classList.remove('show');
  document.body.classList.remove('touring');
}
document.querySelectorAll('[data-tour]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); startTour(); }));
tourEl.querySelector('button').addEventListener('click', stopTour);
// any manual scroll or tap hands control back to the visitor
for (const ev of ['wheel', 'touchstart']) addEventListener(ev, () => { if (tourEl.classList.contains('show')) stopTour(); }, { passive: true });
addEventListener('keydown', (e) => { if (tourEl.classList.contains('show') && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End', 'Escape'].includes(e.key)) stopTour(); });

// where the robot is for a given scroll position
function locate(s) {
  if (!state.branch || s <= MAIN_LEN) {
    return { ...frameAt(mainCurve, Math.max(0, s) / MAIN_LEN), path: 'main', u: Math.max(0, s) / MAIN_LEN };
  }
  const u = Math.min(1, (s - MAIN_LEN) / PATH_LEN);
  return { ...frameAt(pathCurves[state.branch], u), path: state.branch, u };
}

// ---------- pointer interaction ----------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(9, 9);
let pointerPx = { x: 0, y: 0 };
const targets = [...stations.map((s) => s.hit), ...signs, ...endSigns];
robot.group.traverse((o) => { if (o.isMesh) targets.push(o); });

canvas.addEventListener('pointermove', (e) => {
  pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  pointerPx = { x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointerleave', () => pointer.set(9, 9));
canvas.addEventListener('click', (e) => {
  pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  const hit = pick();
  if (!hit) return;
  if (hit.route) route(hit.route);
  else if (hit.choose) choose(hit.choose);
  else if (hit.robot) { const p = robotScreen(); ui.robotSay(p.x, p.y); }
  else if (hit.entry) ui.openStop(hit.entry);
});

function pick() {
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(targets, false);
  return hits.length ? hits[0].object.userData : null;
}

const tmp = new THREE.Vector3();
function robotScreen() {
  tmp.copy(robot.group.position).add(new THREE.Vector3(0, 2.7, 0)).project(camera);
  return { x: (tmp.x + 1) / 2 * window.innerWidth, y: (1 - tmp.y) / 2 * window.innerHeight };
}

// ---------- resize ----------
window.addEventListener('resize', () => {
  const s = state.s;
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  fitLens();
  updateSpacer();
  scrollToS(s, 'instant');
});

// ---------- camera ----------
const camPos = new THREE.Vector3();
const camLook = new THREE.Vector3();
const wantPos = new THREE.Vector3();
const wantLook = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// smootherstep: zero speed and zero acceleration at both ends, for unhurried moves
const ease = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * t * (t * (t * 6 - 15) + 10); };
// opening shot: high over the world, looking down the road toward the fork
const AERIAL_POS = new THREE.Vector3(-12, 15, -26);
const AERIAL_LOOK = new THREE.Vector3(0, 1, -62);
const arc = new THREE.Vector3();

let introT = 0; // seconds since the world appeared
let introK = 0; // 1 at the start of the fly-in, 0 once it lands
function placeCamera(loc, s, dt, first) {
  const { p, t, side } = loc;
  // follow view: behind and above the robot, looking ahead
  wantPos.copy(p).addScaledVector(t, -7).addScaledVector(UP, 3.6).addScaledVector(side, 1.2);
  wantLook.copy(p).addScaledVector(t, 6).addScaledVector(UP, 1.2);

  // intro: start in front of the robot so it can wave at the visitor
  const k0 = 1 - smooth(0, 0.8, s);
  if (k0 > 0) {
    tmp.copy(p).addScaledVector(t, 5.5).addScaledVector(UP, 2.1).addScaledVector(side, -1.6);
    wantPos.lerp(tmp, k0);
    tmp.copy(p).addScaledVector(UP, 1.6);
    wantLook.lerp(tmp, k0);
  }

  // fork: rise up to show all three paths before one is picked
  const kf = state.branch && s > MAIN_LEN ? smooth(MAIN_LEN + 0.8, MAIN_LEN, s) : smooth(MAIN_LEN - 1.2, MAIN_LEN - 0.2, s);
  if (kf > 0) {
    tmp.set(FORK.x, 15, FORK.z + 9);
    wantPos.lerp(tmp, kf * 0.85);
    tmp.set(FORK.x, 0, FORK.z - 24);
    wantLook.lerp(tmp, kf * 0.85);
  }

  // opening fly-in: glide down from the aerial shot on a gentle arc
  const ki = INTRO_SECS ? 1 - ease(introT / INTRO_SECS) : 0;
  introK = ki;
  if (ki > 0) {
    arc.set(-7, 6, 0).multiplyScalar(Math.sin(Math.PI * ki)); // bow out sideways and up mid-flight
    wantPos.lerp(AERIAL_POS, ki).add(arc);
    wantLook.lerp(AERIAL_LOOK, ki * ki);
  }

  if (first) { camPos.copy(wantPos); camLook.copy(wantLook); }
  // the eye trails a little behind the position, so turns feel floaty, not jerky
  camPos.lerp(wantPos, 1 - Math.exp(-dt * 3.2));
  camLook.lerp(wantLook, 1 - Math.exp(-dt * 2.6));
  camera.position.copy(camPos);
  // a slow, breathing drift, like a camera on a gimbal
  if (!calm) {
    const tt = clock.elapsedTime;
    camera.position.x += Math.sin(tt * 0.31) * 0.14;
    camera.position.y += Math.sin(tt * 0.47 + 1.3) * 0.09;
  }
  camera.lookAt(camLook);
}

// ---------- loop ----------
const clock = new THREE.Clock();
let first = true;
let scrollVel = 0;
let lastPos = new THREE.Vector3();
let frames = 0, fpsStart = 0, fpsChecked = false;

function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const time = clock.elapsedTime;
  introT += dt;

  // ease the robot toward the scroll position
  // a critically damped spring: the robot eases into a walk and eases out
  // to a stop, instead of jumping to full speed on the first scroll tick
  const goal = Math.min(targetS(), totalLen());
  if (first) { state.s = goal; scrollVel = 0; } else {
    const w = 3.4;
    scrollVel += ((goal - state.s) * w * w - 2 * w * scrollVel) * dt;
    state.s += scrollVel * dt;
  }
  if (Math.abs(state.s - goal) < 0.0005 && Math.abs(scrollVel) < 0.01) { state.s = goal; scrollVel = 0; }
  const loc = locate(state.s);

  robot.group.position.copy(loc.p);
  // turn into bends smoothly rather than snapping to the road's direction
  const heading = Math.atan2(loc.t.x, loc.t.z);
  if (first) robot.group.rotation.y = heading;
  else {
    const dy = Math.atan2(Math.sin(heading - robot.group.rotation.y), Math.cos(heading - robot.group.rotation.y));
    robot.group.rotation.y += dy * (1 - Math.exp(-dt * 6));
  }
  const moved = first ? 0 : lastPos.distanceTo(loc.p);
  lastPos.copy(loc.p);
  const onBranch = loc.path !== 'main';
  robot.setAccent(onBranch ? paths[loc.path].color : MAIN_COLOR);
  // card for the stop the robot is standing next to
  // (biased a little ahead, so the card appears while the stop is still in view)
  let nearest = null, best = 0.06;
  for (const st of stations) {
    if (st.path !== loc.path) continue;
    const d = Math.abs(st.u - 0.03 - loc.u);
    if (d < best) { best = d; nearest = st; }
  }
  const atEnd = state.branch && state.s > MAIN_LEN + PATH_LEN - 0.5;
  ui.showNear(atEnd ? null : nearest); // the end routes take over at the very end

  // turn the robot's head toward the stop it's passing
  let lookYaw = null;
  if (nearest) {
    tmp.copy(nearest.worldPos).sub(loc.p);
    const yaw = Math.atan2(tmp.x, tmp.z) - robot.group.rotation.y;
    lookYaw = THREE.MathUtils.clamp(Math.atan2(Math.sin(yaw), Math.cos(yaw)), -1.1, 1.1);
  }
  // the robot powers up as the camera settles in front of it
  robot.boot = INTRO_SECS ? ease((introT - INTRO_SECS * 0.55) / 1.6) : 1;
  robot.update(dt, moved, time, state.s < 0.25 && robot.boot > 0.9, lookYaw);
  if (robot.stepped) sound.step();

  placeCamera(loc, state.s, dt, first);
  first = false;

  // emphasise the chosen path, dim the others
  for (const [key, road] of Object.entries(roads)) {
    const lit = key === 'main' || !state.branch || key === state.branch;
    const op = THREE.MathUtils.damp(road.userData.edgeMat.opacity, lit ? 0.95 : 0.2, 4, dt);
    road.userData.edgeMat.opacity = op;
  }

  // animate stations, grow the hovered one
  const hovered = ui.isOpen() ? null : pick();
  const hoverEntry = hovered && hovered.entry;
  for (const st of stations) {
    st.animate(time);
    const want = st === hoverEntry ? 1.15 : 1;
    st.lift.scale.setScalar(THREE.MathUtils.damp(st.lift.scale.x, want, 10, dt));
  }
  for (const sign of [...signs, ...endSigns]) {
    const want = hovered && hovered === sign.userData ? 1.12 : 1;
    sign.scale.setScalar(THREE.MathUtils.damp(sign.scale.x, want, 10, dt));
  }
  canvas.style.cursor = hovered ? 'pointer' : '';
  ui.setTooltip(
    hovered ? (hovered.entry ? hovered.entry.title : hovered.routeLabel ? hovered.routeLabel : hovered.choose ? `Take the ${paths[hovered.choose].label} path` : 'Say hi') : '',
    pointerPx.x, pointerPx.y,
  );


  const rs = robotScreen();
  ui.placeBubble(rs.x, rs.y);
  dust.rotation.y = Math.sin(time * 0.05) * 0.02;
  if (!calm) ambient(time);
  const wantDay = isDay ? 1 : 0;
  if (Math.abs(daylight - wantDay) > 0.001) { daylight = THREE.MathUtils.damp(daylight, wantDay, 2.5, dt); setDaylight(daylight); }
  // thinner fog during the fly-in, so the road ahead glows through
  const fogBase = THREE.MathUtils.lerp(0.022, 0.016, daylight);
  scene.fog.density = fogBase * (1 - 0.5 * introK);
  drawMap(loc.p, state.branch, time);

  ui.setState({
    s: state.s, mainLen: MAIN_LEN, pathLen: PATH_LEN, branch: state.branch, onBranch,
    progress: state.s / (MAIN_LEN + PATH_LEN),
  });

  renderer.render(scene, camera);

  // if the device struggles, offer the classic page
  if (!fpsChecked && time > 1.5) {
    if (!fpsStart) fpsStart = time;
    frames++;
    if (time - fpsStart > 3) {
      fpsChecked = true;
      if (frames / (time - fpsStart) < 24) ui.toast('Running slowly? <a href="classic.html">Switch to the classic view</a>', 8000);
    }
  }
  requestAnimationFrame(frame);
}

// ---------- start ----------
updateSpacer();
const startPath = location.hash.slice(1);
if (paths[startPath]) {
  introT = INTRO_SECS; // deep links skip the fly-in
  state.branch = startPath;
  updateSpacer();
  scrollToS(MAIN_LEN + 0.9, 'instant');
}
document.body.classList.add('ready');
// the name and links rise in once the camera has nearly arrived
setTimeout(() => document.body.classList.add('intro-in'), paths[startPath] ? 0 : INTRO_SECS * 620);
requestAnimationFrame(frame);

// ---- phone header: the action buttons fold into a menu ----
{
  const hud = document.querySelector('.hud');
  const menuBtn = document.getElementById('hud-menu');
  const setOpen = (open) => {
    hud.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.querySelector('i').className = `fas ${open ? 'fa-xmark' : 'fa-bars'}`;
  };
  menuBtn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(!hud.classList.contains('open')); });
  // close after picking an action (except the toggles), or when tapping elsewhere
  document.getElementById('hud-actions').addEventListener('click', (e) => {
    const b = e.target.closest('.btn');
    if (b && b.id !== 'theme' && b.id !== 'sound') setOpen(false);
  });
  addEventListener('pointerdown', (e) => { if (!hud.contains(e.target)) setOpen(false); });
  addEventListener('scroll', () => setOpen(false), { passive: true });
}
