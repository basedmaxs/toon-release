// A giant hand that reaches in from above: four fingers and a thumb with three joints each, curl and pinch, on a long sleeve.
// makeGiantHand(scene, { path: [[t, x, y, z]], curl: [[t, open0..closed1]] }) -> update(t); update.pinch() = world point between thumb and index.
import { THREE, toon, mesh, ball, V, clamp, keyed } from './kit.js';
export function makeGiantHand(scene, { color = '#f0b48c', nail = '#f7d5c4', sleeve = '#3b6fb8', size = 1, path = [[0, 0, 3, 0]], curl = [[0, 0.15]], yaw = 0, tilt = 0.25 } = {}) {
  const g = new THREE.Group(); g.scale.setScalar(size); scene.add(g);
  const skin = toon(color), nm = toon(nail), sl = toon(sleeve);
  const capsule = (r, len, mat, parent, y) => mesh(new THREE.CapsuleGeometry(r, len, 5, 14), mat, parent, [0, y, 0], 0.012);
  capsule(0.17, 2.2, skin, g, 1.55); mesh(new THREE.CylinderGeometry(0.26, 0.23, 1.6, 20), sl, g, [0, 2.75, 0], 0.016); mesh(new THREE.TorusGeometry(0.235, 0.04, 8, 24).rotateX(Math.PI/2), sl, g, [0, 1.95, 0], 0.008);
  ball(0.27, skin, g, [0, 0.12, 0], 0.014, [1.05, 1.15, 0.52]);
  const finger = (x, len, r, parent, y, thumb) => {
    const joints = []; let p = new THREE.Group(); p.position.set(x, y, 0); parent.add(p);
    for (let i = 0; i < (thumb ? 2 : 3); i++) { const L = len*(1 - i*0.16); capsule(r*(1 - i*0.1), L, skin, p, -L/2 - 0.01); joints.push(p); const n = new THREE.Group(); n.position.set(0, -L - 0.03, 0); p.add(n); p = n; }
    ball(r*0.6, nm, p, [0, 0.07, thumb ? 0.03 : -r*0.55], 0.004, [0.9, 1.3, 0.45]);
    return { joints, tip: p };
  };
  const fingers = [-0.2, -0.067, 0.067, 0.2].map((x, i) => finger(x, [0.2, 0.23, 0.22, 0.17][i], 0.062, g, -0.11, false));
  const th = new THREE.Group(); th.position.set(-0.25, 0.14, 0.02); th.rotation.z = -0.75; g.add(th); const thumb = finger(0, 0.21, 0.075, th, 0, true);
  const at = (keys, t) => (keys.length < 2 ? keys[0].slice(1) : keyed(keys.map((k) => [k[0], k.slice(1)]), clamp(t, keys[0][0], keys[keys.length-1][0])));
  const update = (t) => {
    const [x, y, z] = at(path, t), [c] = at(curl, t);
    g.position.set(x, y + Math.sin(t*1.9)*0.015*size, z); g.rotation.set(-tilt, yaw, Math.sin(t*1.3)*0.03);
    fingers.forEach((f, i) => f.joints.forEach((j, n) => j.rotation.x = c*(i === 0 ? 1.0 : 0.82 + i*0.06)*(n === 0 ? 0.75 : 1.05) + (i > 0 ? c*0.12*i : 0) + 0.05));
    thumb.joints.forEach((j, n) => { j.rotation.x = c*(n === 0 ? 0.65 : 0.85); j.rotation.z = c*(n === 0 ? 0.28 : 0.2); });
    g.updateMatrixWorld(true);
  };
  update.pinch = () => fingers[0].tip.getWorldPosition(V(0,0,0)).add(thumb.tip.getWorldPosition(V(0,0,0))).multiplyScalar(0.5);
  update.root = g;
  return update;
}
