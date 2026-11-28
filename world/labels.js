import * as THREE from 'three';

// Text in the 3D world is drawn onto a canvas and used as a sprite texture.
// This avoids loading a 3D font and keeps text crisp at a small cost.

const FONT = '"Inter", system-ui, -apple-system, Segoe UI, sans-serif';

export function makeLabel(text, {
  color = '#ffffff',
  sub = '',
  height = 0.9,          // world units tall
  bg = 'rgba(8, 12, 24, 0.72)',
  border = color,
} = {}) {
  const scale = 4; // canvas pixels per CSS pixel, for sharpness
  const padX = 22, padY = 14;
  const titlePx = 34, subPx = 20;
  const ctx = document.createElement('canvas').getContext('2d');

  ctx.font = `700 ${titlePx}px ${FONT}`;
  const tw = ctx.measureText(text).width;
  ctx.font = `500 ${subPx}px ${FONT}`;
  const sw = sub ? ctx.measureText(sub).width : 0;

  const w = Math.ceil(Math.max(tw, sw) + padX * 2);
  const h = Math.ceil(padY * 2 + titlePx + (sub ? subPx + 8 : 0));
  const canvas = ctx.canvas;
  canvas.width = w * scale;
  canvas.height = h * scale;
  ctx.scale(scale, scale);

  // rounded panel
  const r = 12;
  ctx.beginPath();
  ctx.moveTo(r, 0); ctx.lineTo(w - r, 0); ctx.quadraticCurveTo(w, 0, w, r);
  ctx.lineTo(w, h - r); ctx.quadraticCurveTo(w, h, w - r, h);
  ctx.lineTo(r, h); ctx.quadraticCurveTo(0, h, 0, h - r);
  ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = border;
  ctx.globalAlpha = 0.9;
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.textBaseline = 'top';
  ctx.fillStyle = color;
  ctx.font = `700 ${titlePx}px ${FONT}`;
  ctx.fillText(text, padX, padY);
  if (sub) {
    ctx.fillStyle = 'rgba(220, 228, 255, 0.78)';
    ctx.font = `500 ${subPx}px ${FONT}`;
    ctx.fillText(sub, padX, padY + titlePx + 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  const aspect = w / h;
  const worldH = height * (sub ? 1.35 : 1);
  sprite.scale.set(worldH * aspect, worldH, 1);
  sprite.renderOrder = 10;
  return sprite;
}

// Soft round glow texture used for lights, shadows and particles.
let glowTex;
export function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
}
