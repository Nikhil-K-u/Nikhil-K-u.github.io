import * as THREE from 'three';
import { glowTexture } from './labels.js';

const v = (x, z) => new THREE.Vector3(x, 0, z);

// The main road runs from the start to the fork. Each path continues from
// the fork. All curves are flat (y = 0); height is added by objects.
export const FORK = v(0, -78);

export const mainCurve = new THREE.CatmullRomCurve3([
  v(0, 6), v(0, -10), v(3, -28), v(-3, -46), v(1, -64), FORK,
]);

export const pathCurves = {
  ai: new THREE.CatmullRomCurve3([
    FORK, v(-5, -86), v(-22, -100), v(-34, -122), v(-30, -146), v(-40, -170), v(-42, -188),
  ]),
  security: new THREE.CatmullRomCurve3([
    FORK, v(0, -90), v(4, -112), v(-4, -136), v(3, -160), v(0, -188),
  ]),
  software: new THREE.CatmullRomCurve3([
    FORK, v(5, -86), v(22, -100), v(34, -122), v(30, -146), v(40, -170), v(42, -188),
  ]),
};

export function frameAt(curve, u) {
  const p = curve.getPointAt(THREE.MathUtils.clamp(u, 0, 1));
  const t = curve.getTangentAt(THREE.MathUtils.clamp(u, 0, 0.9999)).normalize();
  const side = new THREE.Vector3(-t.z, 0, t.x); // right-hand side of travel
  return { p, t, side };
}

// A flat ribbon that follows a curve, with glowing edge lines and lights.
// shared clock for the shader-driven ambient motion
const uTime = { value: 0 };

function buildRoad(curve, color, width = 2.6) {
  const group = new THREE.Group();
  const N = Math.ceil(curve.getLength() * 1.5);
  const pos = [], idx = [], left = [], right = [];
  for (let i = 0; i <= N; i++) {
    const { p, side } = frameAt(curve, i / N);
    const l = p.clone().addScaledVector(side, -width / 2);
    const r = p.clone().addScaledVector(side, width / 2);
    pos.push(l.x, 0.02, l.z, r.x, 0.02, r.z);
    left.push(new THREE.Vector3(l.x, 0.05, l.z));
    right.push(new THREE.Vector3(r.x, 0.05, r.z));
    if (i < N) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const surface = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color: 0x111a2e, roughness: 0.85, metalness: 0.1,
  }));
  group.add(surface);

  const edgeMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 });
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(left), edgeMat));
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(right), edgeMat));

  // runway-style lights along both edges
  const count = Math.floor(curve.getLength() / 3);
  const dots = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.08, 6, 6),
    new THREE.MeshBasicMaterial({ color }),
    count * 2,
  );
  const m = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    const { p, side } = frameAt(curve, (i + 0.5) / count);
    for (const s of [-1, 1]) {
      const q = p.clone().addScaledVector(side, s * (width / 2 + 0.25));
      m.makeTranslation(q.x, 0.1, q.z);
      dots.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), m);
    }
  }
  // a soft swell rolls along the lights toward the fork, like a slow heartbeat
  dots.material.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float wave = pow(0.5 + 0.5 * sin(uTime * 1.1 + instanceMatrix[3].z * 0.12), 6.0);
      transformed *= 1.0 + wave * 0.9;`);
  };
  group.add(dots);
  group.userData = { edgeMat, dotMat: dots.material, baseColor: new THREE.Color(color) };
  return group;
}

// Distance from a point to the nearest road, used to keep decor off roads.
function nearRoad(x, z, samples, min) {
  for (const s of samples) {
    const dx = s.x - x, dz = s.z - z;
    if (dx * dx + dz * dz < min * min) return true;
  }
  return false;
}

export function buildTerrain(scene, pathColors) {
  scene.background = new THREE.Color(0x05070f);
  scene.fog = new THREE.FogExp2(0x05070f, 0.022);

  const hemi = new THREE.HemisphereLight(0x8aa4ff, 0x0b0f1c, 0.9);
  scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xc9d6ff, 1.1);
  moon.position.set(-20, 40, 10);
  scene.add(moon);

  // ground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    new THREE.MeshStandardMaterial({ color: 0x070b16, roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -90;
  scene.add(ground);
  const grid = new THREE.GridHelper(400, 200, 0x1b2a4a, 0x0f1830);
  grid.position.set(0, 0.005, -90);
  grid.material.transparent = true;
  grid.material.opacity = 0.35;
  scene.add(grid);

  // stars
  const starGeo = new THREE.BufferGeometry();
  const starPos = [];
  for (let i = 0; i < 1800; i++) {
    const th = Math.random() * Math.PI * 2;
    const ph = Math.random() * Math.PI * 0.45;
    const r = 160 + Math.random() * 40;
    starPos.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.8 + 5, r * Math.sin(ph) * Math.sin(th) - 90);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xffffff, size: 0.6, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.8,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // roads
  const roads = { main: buildRoad(mainCurve, 0x9fb6ff) };
  scene.add(roads.main);
  for (const [key, curve] of Object.entries(pathCurves)) {
    roads[key] = buildRoad(curve, pathColors[key]);
    scene.add(roads[key]);
  }

  // decor: low-poly crystals and rocks scattered away from the roads
  const samples = [];
  for (const c of [mainCurve, ...Object.values(pathCurves)]) {
    for (let i = 0; i <= 120; i++) samples.push(c.getPointAt(i / 120));
  }
  const crystalGeo = new THREE.OctahedronGeometry(1, 0);
  const crystals = new THREE.InstancedMesh(crystalGeo, new THREE.MeshStandardMaterial({
    color: 0x2a3d6e, emissive: 0x0c1430, roughness: 0.4, metalness: 0.2, flatShading: true,
  }), 260);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  let n = 0, tries = 0;
  while (n < 260 && tries++ < 5000) {
    const x = (Math.random() - 0.5) * 140;
    const z = 10 - Math.random() * 210;
    if (nearRoad(x, z, samples, 6)) continue;
    const h = 0.6 + Math.random() * 2.6;
    p.set(x, h * 0.6, z);
    q.setFromEuler(new THREE.Euler(0, Math.random() * Math.PI, (Math.random() - 0.5) * 0.3));
    s.set(0.4 + Math.random() * 0.6, h, 0.4 + Math.random() * 0.6);
    crystals.setMatrixAt(n++, m.compose(p, q, s));
  }
  crystals.count = n;
  scene.add(crystals);

  // floating dust motes for depth
  const dustGeo = new THREE.BufferGeometry();
  const dust = [];
  for (let i = 0; i < 500; i++) dust.push((Math.random() - 0.5) * 120, Math.random() * 12, 10 - Math.random() * 210);
  dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(dust, 3));
  const dustMat = new THREE.PointsMaterial({
    map: glowTexture(), color: 0x7f9cff, size: 0.35, transparent: true, opacity: 0.6,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  // the motes drift and bob on the GPU, each on its own slow rhythm
  dustMat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float ph = position.x * 0.37 + position.z * 0.21;
      transformed.x += sin(uTime * 0.16 + ph) * 0.9;
      transformed.y += sin(uTime * 0.23 + ph * 1.7) * 0.7;
      transformed.z += cos(uTime * 0.13 + ph * 0.6) * 0.9;`);
  };
  const dustPts = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPts);

  // a few larger, slower fireflies that pulse softly near the roads
  const flyGeo = new THREE.BufferGeometry();
  const fly = [];
  for (let i = 0; i < 70; i++) {
    const c = samples[Math.floor(Math.random() * samples.length)];
    fly.push(c.x + (Math.random() - 0.5) * 18, 0.6 + Math.random() * 3, c.z + (Math.random() - 0.5) * 18);
  }
  flyGeo.setAttribute('position', new THREE.Float32BufferAttribute(fly, 3));
  const flyMat = new THREE.PointsMaterial({
    map: glowTexture(), color: 0xbfd0ff, size: 0.7, transparent: true, opacity: 0.85,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  flyMat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = 'uniform float uTime;\nvarying float vPulse;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float ph = position.x * 1.3 + position.z * 0.7;
      transformed.x += sin(uTime * 0.21 + ph) * 1.4;
      transformed.y += sin(uTime * 0.33 + ph * 2.1) * 0.6;
      transformed.z += sin(uTime * 0.17 + ph * 1.4) * 1.4;
      vPulse = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * 0.9 + ph * 3.0), 2.0);`);
    sh.fragmentShader = 'varying float vPulse;\n' + sh.fragmentShader.replace('#include <premultiplied_alpha_fragment>', `gl_FragColor.a *= vPulse;
      #include <premultiplied_alpha_fragment>`);
  };
  const flies = new THREE.Points(flyGeo, flyMat);
  scene.add(flies);

  // ---- day / night: k = 0 is night, 1 is day ----
  const night = {
    sky: new THREE.Color(0x05070f), sky2: null, fogD: 0.022, hemiSky: new THREE.Color(0x8aa4ff), hemiGround: new THREE.Color(0x0b0f1c), hemiI: 0.9,
    sun: new THREE.Color(0xc9d6ff), sunI: 1.1, ground: new THREE.Color(0x070b16), grid: 0.35, stars: 0.8,
    crystal: new THREE.Color(0x2a3d6e), crystalE: new THREE.Color(0x0c1430), dust: new THREE.Color(0x7f9cff),
  };
  const day = {
    sky: new THREE.Color(0xbfd6f2), fogD: 0.016, hemiSky: new THREE.Color(0xffffff), hemiGround: new THREE.Color(0x8a9bb5), hemiI: 1.6,
    sun: new THREE.Color(0xfff1d6), sunI: 2.2, ground: new THREE.Color(0x9fb3cf), grid: 0.25, stars: 0,
    crystal: new THREE.Color(0x7d9fd6), crystalE: new THREE.Color(0x1a2a50), dust: new THREE.Color(0xffffff),
  };
  const col = new THREE.Color();
  function setDaylight(k) {
    const mix = (a, b) => col.copy(a).lerp(b, k);
    scene.background.copy(mix(night.sky, day.sky));
    scene.fog.color.copy(scene.background);
    scene.fog.density = THREE.MathUtils.lerp(night.fogD, day.fogD, k);
    hemi.color.copy(mix(night.hemiSky, day.hemiSky));
    hemi.groundColor.copy(mix(night.hemiGround, day.hemiGround));
    hemi.intensity = THREE.MathUtils.lerp(night.hemiI, day.hemiI, k);
    moon.color.copy(mix(night.sun, day.sun));
    moon.intensity = THREE.MathUtils.lerp(night.sunI, day.sunI, k);
    ground.material.color.copy(mix(night.ground, day.ground));
    grid.material.opacity = THREE.MathUtils.lerp(night.grid, day.grid, k);
    starMat.opacity = THREE.MathUtils.lerp(night.stars, day.stars, k);
    crystals.material.color.copy(mix(night.crystal, day.crystal));
    crystals.material.emissive.copy(mix(night.crystalE, day.crystalE));
    dustPts.material.color.copy(mix(night.dust, day.dust));
    dustPts.material.opacity = THREE.MathUtils.lerp(0.6, 0.35, k);
    flyMat.opacity = THREE.MathUtils.lerp(0.85, 0.0, k);
  }

  // ambient motion, called every frame (skipped for reduced motion)
  function tick(time) {
    uTime.value = time;
    stars.rotation.y = time * 0.004; // the sky turns, very slowly
    crystals.material.emissiveIntensity = 1 + Math.sin(time * 0.5) * 0.35; // crystals breathe
  }

  return { roads, dust: dustPts, setDaylight, tick };
}
