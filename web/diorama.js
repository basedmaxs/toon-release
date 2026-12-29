// Zones for a bigger world: floating platforms with a soil cross-section, and dollhouse rooms with two walls removed.
import { THREE, toon, mesh, box, ball, canvasTex, rng } from './kit.js';
export function platform(scene, { x = 0, z = 0, w = 5, d = 4, top = '#84c24e', seed = 3, y = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); const R = rng(seed);
  const layer = (h, yy, c, s = 1) => box(w*s, h, d*s, toon(c), g, [0, yy, 0], 0.02);
  layer(0.14, -0.07, top); layer(0.28, -0.28, '#9a6436', 0.995); layer(0.34, -0.59, '#7d4c29', 0.99); layer(0.18, -0.85, '#5f3820', 0.985);
  for (let i = 0; i < 34; i++) ball(0.035 + R()*0.06, toon(R() < 0.5 ? '#b9b3a6' : '#c89a6a'), g, [(R()-0.5)*w*0.92, -0.2 - R()*0.6, d/2*0.995], 0.006, [1.3, 0.8, 0.35]);
  return g;
}
export function room(scene, { x = 0, z = 0, w = 4, d = 3, h = 2.4, wall = '#8fbfe0', floor = '#b9793f', y = 0 } = {}) {
  const g = platform(scene, { x, z, w, d, top: floor, y });
  const planks = canvasTex(256, 256, (c) => { c.fillStyle = floor; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(60,30,10,.45)'; c.lineWidth = 3; for (let i = 0; i < 256; i += 32) { c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } }, w/2, d/2);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI/2), toon('#ffffff', { map: planks })); f.position.y = 0.002; f.receiveShadow = true; g.add(f);
  const paper = canvasTex(128, 128, (c) => { c.fillStyle = wall; c.fillRect(0, 0, 128, 128); c.fillStyle = 'rgba(255,255,255,.18)'; for (const [px, py] of [[32, 32], [96, 96]]) { c.beginPath(); c.arc(px, py, 9, 0, 7); c.fill(); } }, 5, 3);
  box(w, h, 0.1, toon('#ffffff', { map: paper }), g, [0, h/2, -d/2], 0.02); box(0.1, h, d, toon('#ffffff', { map: paper }), g, [-w/2, h/2, 0], 0.02);
  box(w, 0.12, 0.05, toon('#f4e7cf'), g, [0, 0.06, -d/2 + 0.08]);
  box(0.95, 0.8, 0.04, toon('#f4e7cf'), g, [w*0.18, h*0.6, -d/2 + 0.07]); box(0.82, 0.67, 0.04, toon('#9fd8f5'), g, [w*0.18, h*0.6, -d/2 + 0.09], 0); box(0.04, 0.68, 0.05, toon('#f4e7cf'), g, [w*0.18, h*0.6, -d/2 + 0.1], 0);
  return g;
}
