// Four-legged animals with a real gait: legs solved by two-bone reach, feet planted on the ground, spine bob, a lagging tail.
// makeAnimal(scene, { kind: 'cat'|'dog'|'tiger', path: [[t, x, z], ...], acts: [[t, 'stand'|'sit'|'sniff'|'look']] }) -> update(t)
import { THREE, toon, mesh, ball, V, clamp, keyed } from './kit.js';
const KINDS = {
  cat:   { s: 1,   coat: '#ee9438', mark: '#b8601f', belly: '#fbf1e2', leg: 0.19, body: 0.34, stripes: 3, ear: 'point', tail: 9, muzzle: 0.05 },
  dog:   { s: 1.45, coat: '#c58a52', mark: '#8a5a30', belly: '#f4e3c8', leg: 0.21, body: 0.36, stripes: 0, ear: 'flop', tail: 6, muzzle: 0.085 },
  tiger: { s: 2.3, coat: '#f08a22', mark: '#2a1c14', belly: '#fdf0dc', leg: 0.2, body: 0.4, stripes: 6, ear: 'round', tail: 10, muzzle: 0.06 },
};
const UP = V(0, 1, 0);
function bone(parent, r1, r2, mat) {   // a tapered limb re-aimed each frame between two points
  const g = new THREE.Group(); parent.add(g);
  mesh(new THREE.CylinderGeometry(r2, r1, 1, 12).translate(0, 0.5, 0), mat, g, [0,0,0], 0.008);
  ball(r1, mat, g, [0,0,0], 0, [1, 0.01, 1]);
  return (a, b) => { const d = b.clone().sub(a), L = d.length(); g.position.copy(a); g.quaternion.setFromUnitVectors(UP, d.normalize()); g.scale.set(1, L, 1); };
}
export function makeAnimal(scene, { kind = 'cat', path = [[0, 0, 0]], acts = [[0, 'stand']], facing = 0, scale = 1 } = {}) {
  const K = KINDS[kind], g = new THREE.Group(); g.scale.setScalar(K.s*scale); scene.add(g);
  const fur = toon(K.coat), mark = toon(K.mark), belly = toon(K.belly), dark = toon('#241a17');
  const body = new THREE.Group(); g.add(body);
  mesh(new THREE.CapsuleGeometry(0.11, K.body - 0.16, 6, 20).rotateZ(Math.PI/2), fur, body, [0,0,0], 0.009);
  ball(0.13, fur, body, [K.body*0.3, 0.012, 0], 0.009, [1, 1.02, 0.98]); ball(0.125, fur, body, [-K.body*0.3, 0.004, 0], 0.009);
  ball(0.09, belly, body, [K.body*0.2, -0.045, 0], 0, [1.5, 0.8, 0.95]);
  for (let i = 0; i < K.stripes; i++) { const x = -K.body*0.34 + i*(K.body*0.68/Math.max(1, K.stripes - 1)); mesh(new THREE.TorusGeometry(0.114, 0.013, 6, 24, Math.PI).rotateY(Math.PI/2), mark, body, [x, 0.01, 0], 0); }
  const neck = new THREE.Group(), head = new THREE.Group(); body.add(neck); neck.position.set(K.body*0.42, 0.04, 0); neck.add(head); head.position.set(0.07, 0.085, 0);
  mesh(new THREE.CapsuleGeometry(0.058, 0.08, 4, 12).rotateZ(-Math.PI/5), fur, neck, [0.03, 0.035, 0], 0.008);
  ball(0.095, fur, head, [0,0,0], 0.009); ball(0.05, belly, head, [0.05 + K.muzzle*0.6, -0.028, 0], 0.006, [K.muzzle*16, 0.75, 1.15]);
  ball(0.016, kind === 'cat' ? toon('#e8787a') : dark, head, [0.044 + K.muzzle*1.4, -0.012, 0], 0.003);   // on the tip of the muzzle
  const eyes = [], ears = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(0.078, 0.02, s*0.038); head.add(e); eyes.push(e);
    ball(0.022, toon(kind === 'dog' ? '#fffaf2' : '#d8e86a'), e, [0,0,0], 0.004, [0.55, 1.1, 1]); ball(0.012, dark, e, [0.012, 0, 0], 0, [0.5, 1.3, kind === 'dog' ? 1 : 0.6]);
    const ear = new THREE.Group(); ear.position.set(-0.012, 0.075, s*0.055); head.add(ear); ears.push(ear);
    if (K.ear === 'point') mesh(new THREE.ConeGeometry(0.036, 0.075, 4), fur, ear, [0, 0.022, 0], 0.007).rotation.x = s*0.25;
    else if (K.ear === 'flop') ball(0.045, mark, ear, [0, -0.04, s*0.035], 0.007, [0.55, 1.5, 0.75]);
    else { ball(0.038, fur, ear, [0, 0.015, 0], 0.007, [0.6, 1, 1]); ball(0.022, mark, ear, [0.018, 0.015, 0], 0, [0.4, 1, 1]); }
    if (kind !== 'dog') for (const d of [-1, 1]) { const w = mesh(new THREE.BoxGeometry(0.004, 0.003, 0.085), dark, head, [0.092, -0.03 + d*0.01, s*0.078], 0); w.rotation.x = s*d*0.2; }
  }
  // a continuous tail: tapered bones between points that lag behind each other
  const tail = Array.from({ length: K.tail }, (_, i) => bone(body, 0.033 - i*(0.017/K.tail), 0.033 - (i + 1)*(0.017/K.tail), K.stripes && i % 3 === 2 ? mark : fur));
  const tip = ball(0.022, K.stripes ? mark : belly, body, [0,0,0], 0.005);
  // [hip x, side, phase of a walk]
  const legs = [[K.body*0.3, 1, 0], [-K.body*0.32, 1, 0.75], [K.body*0.3, -1, 0.5], [-K.body*0.32, -1, 0.25]].map(([x, s, ph]) => {
    const rear = x < 0, root = V(x, -0.03, s*0.075), up = bone(g, 0.052, 0.034, fur), low = bone(g, 0.034, 0.024, fur), paw = new THREE.Group(); g.add(paw); const knee = ball(0.035, fur, g, [0,0,0], 0.008);   // rounds the joint
    ball(0.038, belly, paw, [0.016, 0, 0], 0.006, [1.35, 0.6, 1]); return { x, s, ph, rear, root, up, low, paw, kneeM: knee };
  });
  const xz = (t) => (path.length < 2 ? [path[0][1], path[0][2]] : keyed(path.map(([tt, x, z]) => [tt, [x, z]]), clamp(t, path[0][0], path[path.length-1][0])));
  // the gait phase is INTEGRATED from the speed, so feet never slide and a change of pace never jumps a leg
  const DT = 1/60, speedAt = (t) => { const a = xz(t + 0.06), b = xz(t - 0.06); return Math.hypot(a[0]-b[0], a[1]-b[1])/0.12; }, trotAt = (v) => clamp((v - 0.9)/0.8);
  const phase = [0]; { const end = path[path.length-1][0] + 1; for (let t = DT; t < end; t += DT) { const v = speedAt(t); phase.push(phase[phase.length-1] + v*DT/(K.s*scale*K.leg*1.5*(1 + trotAt(v)*0.7)*1.55)); } }
  const actAt = (t) => { let a = acts[0]; for (const x of acts) if (x[0] <= t) a = x; return a; };
  const blend = (t, name) => { const a = actAt(t), prev = actAt(a[0] - 0.001); const u = clamp((t - a[0])/0.35), s = u*u*(3 - 2*u); return (a[1] === name ? s : 0) + (prev[1] === name && a !== prev ? 1 - s : 0); };
  let heading = 0;
  return Object.assign((t) => {
    const [x, z] = xz(t), [x1, z1] = xz(t + 0.06), [x0, z0] = xz(t - 0.06), speed = Math.hypot(x1-x0, z1-z0)/0.12, walk = clamp(speed/0.35), trot = trotAt(speed);
    const stand = typeof facing === 'function' ? facing(t) : facing, dir = Math.atan2(-(z1 - z0), x1 - x0), yaw = stand + Math.atan2(Math.sin(dir - stand), Math.cos(dir - stand))*walk;
    g.position.set(x, 0, z); g.rotation.y = yaw; heading = yaw;
    const sit = blend(t, 'sit'), sniff = blend(t, 'sniff'), look = blend(t, 'look');
    const stride = K.leg*1.5*(1 + trot*0.7), gait = phase[Math.min(phase.length-1, Math.max(0, Math.round(t/DT)))];
    const bob = Math.abs(Math.sin(gait*Math.PI*2))*(0.012 + trot*0.03)*walk + Math.sin(t*2.4)*0.003;
    body.position.set(-0.02*sit, K.leg + 0.055 + bob - 0.075*sit, 0); body.rotation.z = 0.62*sit - 0.1*sniff + Math.sin(gait*Math.PI*4)*0.025*trot;
    body.updateMatrix();
    neck.rotation.z = -1.0*sniff - 0.55*sit + Math.sin(t*9)*0.04*sniff; head.rotation.y = Math.sin(t*1.7)*0.18*(1 - walk) + 0.9*look; head.rotation.z = 0.3*sniff;
    const blink = (t % 2.9) < 0.11; eyes.forEach((e) => e.scale.y = blink ? 0.12 : 1);
    ears.forEach((e, i) => e.rotation.x = Math.sin(t*5.3 + i*2)*0.07 + (i ? 0.1 : -0.1)*look);
    { const pts = Array.from({ length: K.tail + 1 }, (_, i) => { const u = i/K.tail, len = K.body*0.95;
        return V(-K.body*0.45 - u*len*(0.85 - 0.35*sit), 0.02 + Math.sin(u*2.2)*0.06 + u*u*0.17*(1 - sit) - sit*u*0.11, Math.sin(t*(3 + trot*3) - u*4.5)*0.07*u + sit*Math.sin(u*2.6)*0.14); });
      tail.forEach((aim, i) => aim(pts[i], pts[i+1])); tip.position.copy(pts[K.tail]); }
    for (const l of legs) {
      const hip = l.root.clone().applyMatrix4(body.matrix);
      const trotPh = l.s*(l.rear ? -1 : 1) > 0 ? 0 : 0.5, ph = (gait + l.ph + (trotPh - l.ph)*trot) % 1,   // blend walk -> diagonal trot
         duty = 0.62 - trot*0.15;
      // stance: the foot moves straight back under the body; swing: it arcs forward
      const u = ph < duty ? 0.5 - ph/duty : -0.5 + (ph - duty)/(1 - duty), lift = ph < duty ? 0 : Math.sin(Math.PI*(ph - duty)/(1 - duty))*(0.055 + trot*0.04);
      const foot = V(l.x + u*stride*walk + (l.rear ? 0.09*sit : 0), 0.022 + lift*walk, l.s*0.085);
      const d = foot.clone().sub(hip), L = d.length(), seg = (K.leg + 0.075)*0.56, D = Math.min(L, seg*2 - 0.004); d.normalize();
      const bend = V(l.rear ? -1 : 1, 0, 0), side = bend.sub(d.clone().multiplyScalar(bend.dot(d))).normalize(), h = Math.sqrt(Math.max(0, seg*seg - D*D/4));
      const knee = hip.clone().addScaledVector(d, D/2).addScaledVector(side, h), end = hip.clone().addScaledVector(d, D);
      l.up(hip, knee); l.low(knee, end); l.paw.position.copy(end); l.kneeM.position.copy(knee);
    }
    return { x, z, walking: walk > 0.1 };
  }, { root: g, mouth: () => V(0.09 + K.muzzle*1.2, -0.04, 0).applyMatrix4(head.matrixWorld) });
}
