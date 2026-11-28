// Top-down map of the roads in the corner, with the robot's position.
// Clicking a path on the map takes the robot there.
import { mainCurve, pathCurves } from './terrain.js';

export function createMinimap(canvas, paths, stations, onPick) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = canvas.clientWidth, H = canvas.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  // fit all curves into the canvas
  const all = [mainCurve, ...Object.values(pathCurves)].flatMap((c) => c.getSpacedPoints(80));
  const xs = all.map((p) => p.x), zs = all.map((p) => p.z);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
  const pad = 12;
  const k = Math.min((W - pad * 2) / (maxX - minX), (H - pad * 2) / (maxZ - minZ));
  const ox = (W - (maxX - minX) * k) / 2, oz = (H - (maxZ - minZ) * k) / 2;
  const toMap = (p) => [ox + (p.x - minX) * k, oz + (maxZ - p.z) * k]; // forward is up

  const tracks = { main: mainCurve.getSpacedPoints(80).map(toMap) };
  for (const [key, c] of Object.entries(pathCurves)) tracks[key] = c.getSpacedPoints(80).map(toMap);
  const dots = stations.map((s) => ({ ...s, xy: toMap(s.worldPos) }));

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = 14 * 14;
    for (const [key, pts] of Object.entries(tracks)) {
      if (key === 'main') continue;
      for (const [px, py] of pts) {
        const d = (px - x) ** 2 + (py - y) ** 2;
        if (d < bd) { bd = d; best = key; }
      }
    }
    if (best) onPick(best);
  });

  return function draw(robotPos, branch, time) {
    ctx.clearRect(0, 0, W, H);
    for (const [key, pts] of Object.entries(tracks)) {
      const color = key === 'main' ? '#9fb6ff' : paths[key].css;
      ctx.globalAlpha = !branch || key === 'main' || key === branch ? 0.95 : 0.3;
      ctx.strokeStyle = color;
      ctx.lineWidth = key === branch ? 3 : 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const d of dots) {
      ctx.fillStyle = d.path === 'main' ? '#9fb6ff' : paths[d.path].css;
      ctx.beginPath(); ctx.arc(d.xy[0], d.xy[1], 2.2, 0, Math.PI * 2); ctx.fill();
    }
    const [rx, ry] = toMap(robotPos);
    const pulse = 5 + Math.sin(time * 4) * 1.5;
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(rx, ry, pulse + 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(rx, ry, 4, 0, Math.PI * 2); ctx.fill();
  };
}
