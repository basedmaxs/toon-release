// A car or pickup that drives a path: wheels turn by the distance covered, the body squats and dips with speed changes.
// makeVehicle(scene, { kind: 'pickup'|'car'|'van', color, path: [[t, x, z]] }) -> update(t)
import { THREE, toon, mesh, box, cyl, ball, clamp, keyed } from './kit.js';
export function makeVehicle(scene, { kind = 'pickup', color = '#d9452f', path = [[0, 0, 0]], facing = 0, scale = 1 } = {}) {
  const g = new THREE.Group(); g.scale.setScalar(scale); scene.add(g); const body = new THREE.Group(); g.add(body);
  const paint = toon(color), trim = toon('#2c2f36'), glass = toon('#a9dcf5'), chrome = toon('#d3d8de');
  const slab = (w, h, d, mat, x, y, z = 0, r = 0.07) => { const s = new THREE.Shape(), a = w/2, b = h/2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
    return mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d/2), mat, body, [x, y, z], 0.014); };
  const cab = (x, w, h, y) => { slab(w, h, 0.9, paint, x, y, 0, 0.16); slab(w*0.82, h*0.52, 0.93, glass, x + 0.02, y + h*0.12, 0, 0.08); box(0.05, h*0.55, 0.95, paint, body, [x, y + h*0.12, 0], 0.006); };
  slab(2.2, 0.42, 0.92, paint, 0, 0.5);
  if (kind === 'pickup') { cab(0.28, 0.85, 0.55, 0.96); slab(0.9, 0.3, 0.07, paint, -0.62, 0.84, 0.43); slab(0.9, 0.3, 0.07, paint, -0.62, 0.84, -0.43); slab(0.08, 0.3, 0.9, paint, -1.06, 0.84); }
  else if (kind === 'van') { cab(-0.12, 1.8, 0.78, 1.08); }
  else { cab(-0.1, 1.15, 0.48, 0.92); }
  box(0.09, 0.14, 0.95, chrome, body, [1.13, 0.4, 0]); box(0.09, 0.14, 0.95, chrome, body, [-1.13, 0.4, 0]);
  for (const s of [-1, 1]) { ball(0.075, toon('#fff3b0', { emissive: '#8a6a10' }), body, [1.1, 0.57, s*0.3], 0.007, [0.45, 1, 1]); box(0.04, 0.1, 0.16, toon('#e0352b'), body, [-1.11, 0.57, s*0.3], 0.006); box(0.15, 0.03, 0.02, trim, body, [0.14, 0.66, s*0.47], 0); box(0.09, 0.1, 0.12, trim, body, [0.72, 0.84, s*0.55], 0.006); }
  const wheels = [[0.72, 1], [0.72, -1], [-0.72, 1], [-0.72, -1]].map(([x, s]) => {
    box(0.62, 0.08, 0.06, trim, body, [x, 0.6, s*0.45], 0.005);
    const w = new THREE.Group(); w.position.set(x, 0.27, s*0.47); g.add(w);
    mesh(new THREE.TorusGeometry(0.19, 0.085, 14, 32), toon('#202127'), w, [0,0,0], 0.012); cyl(0.12, 0.09, chrome, w, [0,0,0], 0.007).rotation.x = Math.PI/2;
    for (let i = 0; i < 5; i++) ball(0.022, trim, w, [Math.cos(i*1.257)*0.065, Math.sin(i*1.257)*0.065, s*0.05], 0);
    return w;
  });
  const xz = (t) => (path.length < 2 ? [path[0][1], path[0][2]] : keyed(path.map(([tt, x, z]) => [tt, [x, z]]), clamp(t, path[0][0], path[path.length-1][0])));
  const DT = 1/60, dist = [0]; { const end = path[path.length-1][0] + 1; for (let t = DT; t < end; t += DT) { const a = xz(t - DT), b = xz(t), dx = b[0]-a[0], dz = b[1]-a[1]; dist.push(dist[dist.length-1] + Math.hypot(dx, dz)*(dx >= 0 ? 1 : -1)); } }
  const update = (t) => {
    const [x, z] = xz(t), [x1, z1] = xz(t + 0.1), [x0, z0] = xz(t - 0.1), v = Math.hypot(x1-x0, z1-z0)/0.2, acc = (Math.hypot(x1-x, z1-z) - Math.hypot(x-x0, z-z0))/0.01;
    g.position.set(x, 0, z); g.rotation.y = typeof facing === 'function' ? facing(t) : facing;
    body.rotation.z = clamp(acc*0.012, -0.06, 0.06); body.position.y = Math.sin(t*23)*0.008*clamp(v) + Math.sin(t*7.3)*0.004;
    const d = dist[Math.min(dist.length-1, Math.max(0, Math.round(t/DT)))]; wheels.forEach((w) => w.rotation.z = -d/(0.27*scale));
    return { x, z, speed: v };
  };
  return Object.assign(update, { root: g });
}
