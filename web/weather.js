// Rain or snow over a box of the world: update(t, amount 0..1).
import { THREE, rng } from './kit.js';
export function weather(scene, { kind = 'rain', n = 320, x = 0, z = 0, w = 7, d = 5, h = 4, seed = 9 } = {}) {
  const R = rng(seed), snow = kind === 'snow';
  const geo = snow ? new THREE.SphereGeometry(0.018, 6, 5) : new THREE.BoxGeometry(0.006, 0.17, 0.006);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: snow ? '#ffffff' : '#cfe4ff', transparent: true, opacity: snow ? 0.95 : 0.6 }), n); m.frustumCulled = false; scene.add(m);
  const P = Array.from({ length: n }, () => [R()*w - w/2, R()*h, R()*d - d/2, R()]), o = new THREE.Object3D();
  return (t, amount) => { m.visible = amount > 0.01; if (!m.visible) return; m.count = Math.max(1, Math.round(n*amount));
    P.forEach(([px, py, pz, ph], i) => { const fall = snow ? 0.55 : 5.2, yy = ((py - t*fall*(0.8 + ph*0.4)) % h + h) % h; o.position.set(x + px + (snow ? Math.sin(t*1.5 + ph*9)*0.12 : -yy*0.08), yy, z + pz); o.rotation.z = snow ? 0 : 0.08; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; };
}
