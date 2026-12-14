import * as THREE from 'three';
import { glowTexture } from './labels.js';

// A small low-poly robot built from primitives, so there is no model to load.
// It walks when moving, idles with a bob, and waves at the start.
export class Robot {
  constructor(accent = 0x9fb6ff) {
    this.group = new THREE.Group();
    this.accent = new THREE.Color(accent);
    this.targetAccent = this.accent.clone();
    this.phase = 0;
    this.wave = 0;
    this.boot = 1; // 0 = powered down, 1 = awake

    const shell = new THREE.MeshStandardMaterial({ color: 0xdfe6f5, roughness: 0.35, metalness: 0.35, flatShading: true });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1a2236, roughness: 0.6, metalness: 0.4 });
    this.glow = new THREE.MeshBasicMaterial({ color: this.accent });

    const body = new THREE.Group();
    body.position.y = 1.15;
    this.body = body;
    this.group.add(body);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.85, 0.55), shell);
    body.add(torso);
    const chest = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16), this.glow);
    chest.position.set(0, 0.08, 0.28);
    body.add(chest);
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.1, 0.57), dark);
    belt.position.y = -0.33;
    body.add(belt);

    const head = new THREE.Group();
    head.position.y = 0.78;
    this.head = head;
    body.add(head);
    head.add(new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.56, 0.6), shell));
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.2, 0.05), dark);
    visor.position.set(0, 0.02, 0.3);
    head.add(visor);
    for (const x of [-0.14, 0.14]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.02), this.glow);
      eye.position.set(x, 0.02, 0.33);
      head.add(eye);
    }
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28), dark);
    stalk.position.y = 0.42;
    head.add(stalk);
    this.bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), this.glow);
    this.bulb.position.y = 0.58;
    head.add(this.bulb);

    const limb = (w, h, d) => {
      const g = new THREE.BoxGeometry(w, h, d);
      g.translate(0, -h / 2, 0); // pivot at the top
      return g;
    };
    this.arms = [-1, 1].map((s) => {
      const pivot = new THREE.Group();
      pivot.position.set(s * 0.52, 0.32, 0);
      pivot.add(new THREE.Mesh(limb(0.2, 0.7, 0.22), shell));
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), dark);
      hand.position.y = -0.74;
      pivot.add(hand);
      body.add(pivot);
      return pivot;
    });
    this.legs = [-1, 1].map((s) => {
      const pivot = new THREE.Group();
      pivot.position.set(s * 0.2, 0.75, 0);
      pivot.add(new THREE.Mesh(limb(0.24, 0.62, 0.26), dark));
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.38), shell);
      foot.position.set(0, -0.66, 0.05);
      pivot.add(foot);
      this.group.add(pivot);
      return pivot;
    });

    // soft shadow and a coloured light that travels with the robot
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.6, 1.6),
      new THREE.MeshBasicMaterial({ map: glowTexture(), color: 0x000000, transparent: true, opacity: 0.6, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    this.group.add(shadow);
    this.light = new THREE.PointLight(this.accent, 6, 9, 1.6);
    this.light.position.set(0, 1.6, 0.6);
    this.group.add(this.light);

    // everything clickable on the robot
    this.group.traverse((o) => { if (o.isMesh) o.userData.robot = true; });
  }

  setAccent(hex) { this.targetAccent.set(hex); }

  // speed: distance moved this frame (world units), dt: seconds
  // lookYaw: head turn (radians) toward something nearby, or null
  update(dt, speed, time, waving, lookYaw = null) {
    // smooth the gait in and out so steps don't pop on and off
    const rawWalk = THREE.MathUtils.clamp(speed / (dt || 1) / 6, 0, 1);
    this.walk = THREE.MathUtils.damp(this.walk ?? 0, rawWalk, 7, dt);
    const walk = this.walk;
    const before = Math.sin(this.phase);
    this.phase += speed * 2.2;
    this.stepped = walk > 0.15 && Math.sign(before) !== Math.sign(Math.sin(this.phase));
    const swing = Math.sin(this.phase) * 0.7 * walk;
    this.legs[0].rotation.x = swing;
    this.legs[1].rotation.x = -swing;
    this.arms[0].rotation.x = -swing * 0.8;
    this.arms[1].rotation.x = swing * 0.8;
    this.body.position.y = 1.15 + Math.abs(Math.sin(this.phase)) * 0.06 * walk + Math.sin(time * 1.6) * 0.03 * (1 - walk);
    // lean into the walk and sway a touch from foot to foot; breathe when idle
    this.body.rotation.x = 0.09 * walk;
    this.body.rotation.z = Math.sin(this.phase) * 0.045 * walk + Math.sin(time * 0.8) * 0.015 * (1 - walk);
    const idleLook = (Math.sin(time * 0.45) * 0.22 + Math.sin(time * 0.17) * 0.1) * (1 - walk);
    this.head.rotation.y = THREE.MathUtils.damp(this.head.rotation.y, lookYaw ?? idleLook, 3, dt);

    // wave with the right arm when idle at the start
    this.wave = THREE.MathUtils.damp(this.wave, waving && walk < 0.1 ? 1 : 0, 4, dt);
    if (this.wave > 0.01) {
      this.arms[1].rotation.x = THREE.MathUtils.lerp(this.arms[1].rotation.x, 0, this.wave);
      this.arms[1].rotation.z = this.wave * (2.4 + Math.sin(time * 6) * 0.32);
    } else {
      this.arms[1].rotation.z = 0;
    }

    // powering up: head lifts, eyes and lights fade in with a soft flicker
    const b = this.boot;
    if (b < 1) {
      this.head.rotation.x = (1 - b) * 0.45;
      this.body.position.y -= (1 - b) * 0.08;
      this.arms[0].rotation.z = -(1 - b) * 0.1;
    } else this.head.rotation.x = 0;
    const flicker = b > 0 && b < 0.6 ? 0.75 + 0.25 * Math.sin(time * 40) : 1;
    const glowK = (0.08 + 0.92 * b) * flicker;

    this.accent.lerp(this.targetAccent, 1 - Math.exp(-dt * 3));
    this.glow.color.copy(this.accent).multiplyScalar(glowK);
    this.light.color.copy(this.accent);
    this.light.intensity = 6 * glowK;
    this.bulb.scale.setScalar((1 + Math.max(0, Math.sin(time * 3)) * 0.4) * (0.5 + 0.5 * b));
  }
}
