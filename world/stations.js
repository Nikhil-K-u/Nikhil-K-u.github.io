import * as THREE from 'three';
import { makeLabel, glowTexture } from './labels.js';
import { mainCurve, pathCurves, frameAt, FORK } from './terrain.js';

// Where stops sit along each path (0 = fork, 1 = end).
export const PATH_STOP_AT = [0.17, 0.37, 0.57, 0.77];
export const PATH_END_AT = 0.95;

const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

function std(color, emissive = 0.6) {
  return new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: emissive, roughness: 0.35, metalness: 0.3, flatShading: true,
  });
}

function pedestal(color) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.35, 8), new THREE.MeshStandardMaterial({
    color: 0x18223a, roughness: 0.6, metalness: 0.4, flatShading: true,
  }));
  base.position.y = 0.17;
  g.add(base);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.55, 40), new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.7, side: THREE.DoubleSide,
  }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  g.add(ring);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({
    map: glowTexture(), color, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.03;
  g.add(glow);
  return g;
}

// ---- shapes: each returns { group, animate(t) } ----

function aiCore(color) {
  const group = new THREE.Group();
  const shell = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.1, 1)),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 }),
  );
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), std(color, 1.2));
  group.add(shell, core);
  const orbiters = [];
  for (let i = 0; i < 3; i++) {
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    group.add(o);
    orbiters.push(o);
  }
  return {
    group,
    animate(t) {
      shell.rotation.y = t * 0.4; shell.rotation.x = t * 0.2;
      core.rotation.y = -t * 0.9;
      orbiters.forEach((o, i) => {
        const a = t * (1.2 + i * 0.3) + i * 2.1;
        o.position.set(Math.cos(a) * 1.5, Math.sin(a * 1.3) * 0.5, Math.sin(a) * 1.5);
      });
    },
  };
}

function shield(color) {
  const group = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(0, 1.1);
  s.quadraticCurveTo(0.55, 0.95, 0.9, 1.0);
  s.lineTo(0.85, 0.1);
  s.quadraticCurveTo(0.7, -0.75, 0, -1.15);
  s.quadraticCurveTo(-0.7, -0.75, -0.85, 0.1);
  s.lineTo(-0.9, 1.0);
  s.quadraticCurveTo(-0.55, 0.95, 0, 1.1);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 });
  geo.center();
  const body = new THREE.Mesh(geo, std(color, 0.45));
  group.add(body);
  // keyhole
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.4, 12), new THREE.MeshBasicMaterial({ color: 0x05070f }));
  hole.rotation.x = Math.PI / 2;
  hole.position.y = 0.15;
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.35, 0.4), hole.material);
  slot.position.y = -0.1;
  group.add(hole, slot);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.03, 6, 48), new THREE.MeshBasicMaterial({ color }));
  group.add(ring);
  return {
    group,
    animate(t) {
      body.rotation.y = Math.sin(t * 0.8) * 0.5;
      hole.rotation.z = body.rotation.y; slot.rotation.y = body.rotation.y;
      ring.rotation.x = t * 0.7; ring.rotation.y = t * 0.4;
    },
  };
}

function serverStack(color) {
  const group = new THREE.Group();
  const cubes = [0, 1, 2].map((i) => {
    const size = 0.95 - i * 0.18;
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(size, 0.42, size), new THREE.MeshStandardMaterial({
      color: 0x1a2a48, emissive: color, emissiveIntensity: 0.12, roughness: 0.4, metalness: 0.5,
    }));
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), new THREE.LineBasicMaterial({ color }));
    const led = new THREE.Mesh(new THREE.BoxGeometry(size * 0.6, 0.05, 0.02), new THREE.MeshBasicMaterial({ color }));
    led.position.set(0, 0, size / 2 + 0.01);
    g.add(box, edges, led);
    g.position.y = (i - 1) * 0.55;
    group.add(g);
    return g;
  });
  return {
    group,
    animate(t) {
      cubes.forEach((c, i) => { c.rotation.y = t * (0.5 + i * 0.35) * (i % 2 ? -1 : 1); });
    },
  };
}

function billboard() {
  const group = new THREE.Group();
  const c = document.createElement('canvas');
  c.width = 512; c.height = 300;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 512, 300);
  grad.addColorStop(0, '#16224a'); grad.addColorStop(1, '#2b1650');
  g.fillStyle = grad; g.fillRect(0, 0, 512, 300);
  g.strokeStyle = '#9fb6ff'; g.lineWidth = 6; g.strokeRect(3, 3, 506, 294);
  g.fillStyle = '#9fb6ff'; g.beginPath(); g.arc(120, 150, 70, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#0b1020'; g.font = '700 64px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('NK', 120, 152);
  g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = '700 46px Inter, sans-serif';
  g.fillText('Nikhil', 220, 118);
  g.fillText('Kumar', 220, 170);
  g.fillStyle = '#b9c6ee'; g.font = '500 22px Inter, sans-serif';
  g.fillText('Software Engineer', 222, 218);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const panel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2, 0.12), [
    std(0x1a2236, 0), std(0x1a2236, 0), std(0x1a2236, 0), std(0x1a2236, 0),
    new THREE.MeshBasicMaterial({ map: tex }), std(0x1a2236, 0),
  ]);
  panel.position.y = 2.6;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.8), std(0x2a3550, 0));
  post.position.y = 0.9;
  group.add(panel, post);
  return { group, animate(t) { panel.position.y = 2.6 + Math.sin(t * 1.5) * 0.06; } };
}

function tower() {
  const group = new THREE.Group();
  const floors = [
    { w: 2.6, h: 1.4, c: 0x9fb6ff },
    { w: 2.1, h: 1.2, c: 0x9fb6ff },
    { w: 1.6, h: 1.1, c: 0xffd27a },
  ];
  let y = 0;
  const windows = [];
  floors.forEach((f) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(f.w, f.h, f.w), new THREE.MeshStandardMaterial({
      color: 0x18223a, roughness: 0.5, metalness: 0.4,
    }));
    box.position.y = y + f.h / 2;
    group.add(box);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(f.w + 0.02, 0.12, f.w + 0.02), new THREE.MeshBasicMaterial({ color: f.c }));
    strip.position.y = y + f.h * 0.6;
    group.add(strip);
    windows.push(strip);
    y += f.h;
  });
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1, 6), std(0xffd27a, 1));
  spire.position.y = y + 0.5;
  group.add(spire);
  return {
    group,
    animate(t) { windows.forEach((w, i) => { w.material.color.setHSL(0.6 - i * 0.05, 0.8, 0.6 + Math.sin(t * 2 + i) * 0.1); }); },
  };
}

function arch() {
  const group = new THREE.Group();
  const torus = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.14, 8, 40, Math.PI), std(0xffd27a, 0.7));
  group.add(torus);
  const cap = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.9), std(0x222a40, 0.1));
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.25, 8), std(0x222a40, 0.1));
  top.position.y = -0.15;
  const tassel = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
  tassel.position.set(0.4, -0.05, 0.4);
  cap.add(board, top, tassel);
  cap.position.y = 3.1;
  group.add(cap);
  return { group, animate(t) { cap.rotation.y = t * 0.8; cap.position.y = 3.1 + Math.sin(t * 2) * 0.1; } };
}

function beacon(color) {
  const group = new THREE.Group();
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 18, 16, 1, true), new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  beam.position.y = 9;
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.6, 0), std(color, 1.2));
  orb.position.y = 1.8;
  group.add(beam, orb);
  return { group, animate(t) { orb.rotation.y = t; orb.position.y = 1.8 + Math.sin(t * 2) * 0.15; beam.material.opacity = 0.14 + Math.sin(t * 3) * 0.05; } };
}

const SHAPES = { ai: aiCore, security: shield, software: serverStack };

// Builds one interactive station and registers its hit target.
function station({ scene, curve, u, side, shape, color, label, sub, entry, onRoad = false }) {
  const { p, t, side: right } = frameAt(curve, u);
  const root = new THREE.Group();
  root.position.copy(p).addScaledVector(right, onRoad ? 0 : side * 6.2);
  // side stations turn to face the walker approaching along the road
  root.rotation.y = Math.atan2(t.x, t.z) + (onRoad ? 0 : Math.PI + side * 0.45);
  scene.add(root);

  const { group, animate } = shape;
  const lift = new THREE.Group();
  lift.add(group);
  root.add(lift);

  let topY = 4.1;
  if (!onRoad && entry.kind !== 'billboard' && entry.kind !== 'tower' && entry.kind !== 'beacon') {
    root.add(pedestal(color));
    group.position.y = 2.1;
  }
  if (entry.kind === 'tower') topY = 5.4;
  if (entry.kind === 'billboard') topY = 4.3;
  if (entry.kind === 'arch') topY = 3.9;
  if (entry.kind === 'beacon') topY = 3.4;

  const tag = makeLabel(label, { color: typeof color === 'number' ? '#' + new THREE.Color(color).getHexString() : color, sub, height: 0.55 });
  tag.position.y = topY;
  root.add(tag);

  const hit = new THREE.Mesh(new THREE.BoxGeometry(onRoad ? 5 : 3.2, topY + 0.6, onRoad ? 1.2 : 3.2), hitMat);
  hit.position.y = (topY + 0.6) / 2;
  hit.userData.entry = entry;
  root.add(hit);

  entry.root = root;
  entry.lift = lift;
  entry.animate = animate;
  entry.hit = hit;
  entry.worldPos = root.position.clone();
  return entry;
}

export function buildStations(scene, mainStops, paths) {
  const stations = [];

  mainStops.forEach((s, i) => {
    const shape = s.kind === 'tower' ? tower() : s.kind === 'arch' ? arch() : billboard();
    stations.push(station({
      scene, curve: mainCurve, u: s.at, side: i % 2 ? -1 : 1, shape, color: '#9fb6ff',
      label: s.title, sub: 'Click to open', onRoad: s.kind === 'arch',
      entry: { ...s, path: 'main', u: s.at },
    }));
  });

  for (const [key, path] of Object.entries(paths)) {
    path.stops.forEach((s, i) => {
      const u = PATH_STOP_AT[i];
      stations.push(station({
        scene, curve: pathCurves[key], u, side: i % 2 ? -1 : 1, shape: SHAPES[key](path.color), color: path.color,
        label: s.title, sub: s.tags ? s.tags.slice(0, 3).join(' · ') : '',
        entry: { ...s, kind: key, path: key, u },
      }));
    });
    stations.push(station({
      scene, curve: pathCurves[key], u: PATH_END_AT, side: 1, shape: beacon(path.color), color: path.color,
      label: 'Say hello', sub: 'Contact · Resume',
      entry: { id: `${key}-end`, kind: 'beacon', path: key, u: PATH_END_AT, contact: true, title: 'Let’s talk', summary: 'You reached the end of the path. Grab the resume or get in touch.' },
    }));
  }
  return stations;
}

// Three arrow boards at the fork. Each is clickable and picks a path.
export function buildSignposts(scene, paths) {
  const root = new THREE.Group();
  root.position.copy(FORK).add(new THREE.Vector3(-2.8, 0, -0.5));
  root.rotation.y = 0.25;
  scene.add(root);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 4.2, 8), std(0x2a3550, 0));
  pole.position.y = 2.1;
  root.add(pole);
  const signs = [];
  const order = [['ai', -1, 3.5], ['security', 0, 2.8], ['software', 1, 2.1]];
  for (const [key, dir, y] of order) {
    const path = paths[key];
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#0b1020'; g.fillRect(0, 0, 512, 128);
    g.strokeStyle = path.css; g.lineWidth = 8; g.strokeRect(4, 4, 504, 120);
    g.fillStyle = path.css; g.font = '800 64px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const arrow = dir < 0 ? '← ' : dir > 0 ? '' : '↑ ';
    g.fillText(arrow + path.label.toUpperCase() + (dir > 0 ? ' →' : ''), 256, 68);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 0.08), [
      std(0x1a2236, 0), std(0x1a2236, 0), std(0x1a2236, 0), std(0x1a2236, 0),
      new THREE.MeshBasicMaterial({ map: tex }), new THREE.MeshBasicMaterial({ map: tex }),
    ]);
    board.position.set(dir * 0.6, y, 0.45); // in front of the pole
    board.rotation.y = -dir * 0.35;
    board.userData.choose = key;
    root.add(board);
    signs.push(board);
  }
  return signs;
}

// Signposts at the end of each path: one board back home, one to each of
// the other two paths. Each board's userData.route is 'home' or a path key.
export function buildEndSigns(scene, paths) {
  const signs = [];
  for (const [key, curve] of Object.entries(pathCurves)) {
    const { p, t } = frameAt(curve, 1);
    const root = new THREE.Group();
    root.position.copy(p).addScaledVector(t, 3);
    root.rotation.y = Math.atan2(t.x, t.z) + Math.PI; // face the arriving robot
    scene.add(root);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 4.2, 8), std(0x2a3550, 0));
    pole.position.y = 2.1;
    root.add(pole);
    const routes = [['home', 'HOME', '#9fb6ff'], ...Object.keys(paths).filter((k) => k !== key).map((k) => [k, paths[k].label.toUpperCase(), paths[k].css])];
    routes.forEach(([route, text, css], i) => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = '#0b1020'; g.fillRect(0, 0, 512, 128);
      g.strokeStyle = css; g.lineWidth = 8; g.strokeRect(4, 4, 504, 120);
      g.fillStyle = css; g.font = '800 60px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText((route === 'home' ? '⌂ ' : '↻ ') + text, 256, 68);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const face = new THREE.MeshBasicMaterial({ map: tex });
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 0.08), [
        std(0x1a2236, 0), std(0x1a2236, 0), std(0x1a2236, 0), std(0x1a2236, 0), face, face,
      ]);
      const dir = i === 0 ? 0 : i === 1 ? -1 : 1;
      board.position.set(dir * 0.6, 3.5 - i * 0.7, 0.45);
      board.rotation.y = -dir * 0.3;
      board.userData.route = route;
      board.userData.routeLabel = route === 'home' ? 'Back to the start' : `Go to the ${paths[route].label} path`;
      root.add(board);
      signs.push(board);
    });
  }
  return signs;
}
