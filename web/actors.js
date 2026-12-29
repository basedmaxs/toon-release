import { THREE, toon, mesh, ball, box, cyl, V, clamp } from './kit.js';
const UP = V(0, 1, 0);
// a limb segment that is re-aimed every frame between two world points
function seg(r1, r2, len, mat, parent) {
  const g = new THREE.Group(); parent.add(g);
  const pts = []; const N = 8;
  for (let i = 0; i <= N; i++) { const a = -Math.PI/2 + (i/N) * Math.PI/2; pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * r1), Math.sin(a) * r1)); }
  for (let i = 0; i <= N; i++) { const a = (i/N) * Math.PI/2; pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * r2), len + Math.sin(a) * r2)); }
  mesh(new THREE.LatheGeometry(pts, 18), mat, g, [0,0,0], 0.011);
  if (len > 0.3) for (const [y, rz] of [[0.09, 0.3], [len-0.1, -0.25]]) mesh(new THREE.TorusGeometry((r1+r2)/2, 0.006, 6, 24, Math.PI*0.75).rotateZ(Math.PI*0.12).rotateX(Math.PI/2), toon('#2e4778'), g, [0,y,0], 0).rotation.z = rz;
  return (A, B) => { const d = B.clone().sub(A), L = d.length(); g.position.copy(A); g.quaternion.setFromUnitVectors(UP, d.normalize()); g.scale.y = L / len; };
}
function ik(root, target, a, b, pole) {   // two-bone reach: returns [middle joint, end]
  const d = target.clone().sub(root), L = clamp(d.length(), Math.abs(a - b) + 0.01, a + b - 0.005); d.normalize();
  const x = (a*a - b*b + L*L) / (2*L), h = Math.sqrt(Math.max(0, a*a - x*x));
  const p = pole.clone().sub(d.clone().multiplyScalar(pole.dot(d))).normalize();
  return [root.clone().addScaledVector(d, x).addScaledVector(p, h), root.clone().addScaledVector(d, L)];
}
export function makeMan(scene, look = {}) {
  const C = { skin: '#eab28c', shirt: '#e0452f', crease: '#b8301f', jeans: '#3f5f9a', hair: '#5b3422', ...look };
  const g = new THREE.Group(); scene.add(g);
  const skin = toon(C.skin), shirt = toon(C.shirt), jeans = toon(C.jeans), shoe = toon('#8a4f2d'), hair = toon(C.hair), dark = toon('#241a17');
  const torso = new THREE.Group(), head = new THREE.Group(); g.add(torso, head); head.name = 'head';
  mesh(new THREE.LatheGeometry([[0.001,-0.02],[0.145,0],[0.14,0.12],[0.165,0.3],[0.2,0.43],[0.185,0.52],[0.1,0.57],[0.001,0.575]].map(p=>new THREE.Vector2(...p)), 28).scale(1,1,0.68), shirt, torso);
  cyl(0.148, 0.045, dark, torso, [0,0.005,0], 0.008).scale.z = 0.7; box(0.045,0.034,0.01, toon('#e6b84a'), torso, [0,0.005,0.104], 0.004);
  const fold = toon(C.crease);
  for (const [x,y,rz,w] of [[-0.085,0.1,0.5,0.09],[0.075,0.13,-0.45,0.1],[-0.1,0.36,-0.8,0.085],[0.11,0.37,0.8,0.08],[0.02,0.06,0.15,0.12]]) box(w,0.012,0.008, fold, torso, [x,y,(y > 0.3 ? 0.132 : 0.101)], 0).rotation.z = rz;
  mesh(new THREE.TorusGeometry(0.068,0.015,8,28).rotateX(Math.PI/2), fold, torso, [0,0.57,0], 0.004);
  ball(0.15, jeans, torso, [0,-0.03,0], 0.011, [1,0.62,0.72]);
  cyl(0.052, 0.12, skin, torso, [0,0.6,0], 0.008);
  ball(0.125, skin, head, [0,0,0], 0.012, [0.92,1.12,0.95]);
  mesh(new THREE.SphereGeometry(0.135, 28, 16, 0, Math.PI*2, 0, Math.PI*0.42).scale(0.96,1.12,1.02), hair, head, [0,0.012,-0.008]).rotation.x = -0.3;
  ball(0.05, hair, head, [0.035,0.125,0.055], 0.008, [1.5,0.75,1]);
  for (const s of [-1,1]) ball(0.028, skin, head, [s*0.115,-0.005,0], 0.007, [0.55,1,0.8]);
  const white = toon('#fffaf2');
  if (look.long) { ball(0.13, hair, head, [0,-0.05,-0.055], 0.01, [1.05,1.5,0.7]); for (const s of [-1,1]) ball(0.05, hair, head, [s*0.108,-0.085,0.0], 0.008, [0.75,2.1,0.9]); }
  const eyes = [-1,1].map((s) => { const e = new THREE.Group(); e.position.set(s*0.044,0.008,0.108); head.add(e); ball(0.027, white, e, [0,0,0], 0.004, [1,1.12,0.45]); const pu = ball(0.0135, dark, e, [0,0,0.013], 0, [1,1.15,0.5]); ball(0.004, white, pu, [0.004,0.005,0.008], 0); return { e, pu }; });
  const brows = [-1,1].map((s) => box(0.052,0.015,0.012, hair, head, [s*0.045,0.052,0.116], 0));
  mesh(new THREE.ConeGeometry(0.02,0.05,10), skin, head, [0,-0.022,0.122], 0.005).rotation.x = 1.9;
  const mouth = ball(0.028, toon('#7a2620'), head, [0,-0.066,0.104], 0.004, [1,0.35,0.35]);
  const smile = mesh(new THREE.TorusGeometry(0.03,0.0065,8,20,Math.PI).rotateZ(Math.PI), toon('#7a2620'), head, [0,-0.052,0.113], 0);
  for (const s of [-1,1]) ball(0.018, toon('#e8907a'), head, [s*0.07,-0.038,0.094], 0, [1,0.6,0.4]);
  for (let i = 0; i < 6; i++) ball(0.036, hair, head, [-0.07+i*0.028, 0.102 + Math.sin(i*1.9)*0.008, 0.08 - Math.abs(i-2.5)*0.008], 0.006, [1,0.8,0.8]);
  const arms = [-1,1].map((s) => {
    const up = seg(0.052, 0.043, 0.29, skin, g), sleeve = seg(0.068, 0.06, 0.15, shirt, g), fore = seg(0.043, 0.03, 0.27, skin, g);
    const hand = new THREE.Group(); g.add(hand); ball(0.042, skin, hand, [0,0.035,0], 0.009, [0.95,1.15,0.55]);
    for (let i = 0; i < 4; i++) seg(0.0105, 0.009, 0.05, skin, hand)(V(-0.027 + i*0.018, 0.065, 0), V(-0.033 + i*0.022, 0.118 - Math.abs(i-1.5)*0.008, 0.004));
    seg(0.012, 0.01, 0.045, skin, hand)(V(-s*0.032, 0.025, 0.008), V(-s*0.072, 0.066, 0.016));
    return { s, up, sleeve, fore, hand };
  });
  const legs = [-1,1].map((s) => { const thigh = seg(0.082, 0.062, 0.44, jeans, g), shin = seg(0.062, 0.046, 0.42, jeans, g);
    const foot = new THREE.Group(); g.add(foot); ball(0.07, shoe, foot, [0,0.008,0.045], 0.011, [0.98,0.72,1.75]); box(0.13,0.028,0.25, toon('#f1e6cf'), foot, [0,-0.038,0.045], 0.006); return { s, thigh, shin, foot }; });
  // pose: {x,z,yaw,crouch,lean,turn(head yaw),nod, lh:[x,y,z] rh:[...] in body space, lf, rf, mouth 0..1, brow -1..1, blink}
  const held = {};
  return (P) => {
    g.scale.setScalar(look.scale ?? 1); g.position.set(P.x, P.y ?? 0, P.z); g.rotation.y = P.yaw ?? 0;
    const hipY = 0.93 - (P.crouch ?? 0), lean = P.lean ?? 0, hip = V(0, hipY, 0);
    hip.x += (P.sway ?? 0); torso.position.copy(hip); torso.rotation.set(lean, P.twist ?? 0, P.roll ?? 0); torso.updateMatrix();
    head.scale.setScalar(1.12); head.position.copy(V(0, 0.775, 0).applyMatrix4(torso.matrix)); head.rotation.set(P.nod ?? 0, P.turn ?? 0, 0);
    mouth.scale.set(1 - 0.35*(P.mouth ?? 0), 1 + 4*(P.mouth ?? 0), 1);
    brows.forEach((b, i) => { b.position.y = 0.048 + 0.018*(P.brow ?? 0); b.rotation.z = (i ? 1 : -1) * -0.25 * (P.brow ?? 0); });
    eyes.forEach(({ e, pu }) => { e.scale.y = P.blink ? 0.12 : 1 + 0.22*(P.wide ?? 0); pu.position.x = (P.gx ?? 0)*0.008; pu.position.y = (P.gy ?? 0)*0.008; pu.scale.setScalar(1 - 0.25*(P.wide ?? 0)); });
    mouth.visible = (P.mouth ?? 0) > 0.12; smile.visible = !mouth.visible; smile.scale.y = 1 - 1.8*(P.frown ?? 0); smile.position.y = -0.052 - 0.014*(P.frown ?? 0);
    arms.forEach((a) => {
      const sh = V(a.s*0.205, 0.475, 0).applyMatrix4(torso.matrix), t = V(...(a.s < 0 ? P.rh : P.lh));
      const [el, wr] = ik(sh, t, 0.29, 0.27, V(a.s*1, -0.3, -0.55));
      a.up(sh, el); a.sleeve(sh, sh.clone().lerp(el, 0.55)); a.fore(el, wr);
      a.hand.position.copy(wr); a.hand.quaternion.setFromUnitVectors(UP, wr.clone().sub(el).normalize());
      held[a.s < 0 ? 'r' : 'l'] = V(0, 0.075, 0.03).applyQuaternion(a.hand.quaternion).add(wr).applyAxisAngle(UP, g.rotation.y).add(g.position);
    });
    legs.forEach((l) => {
      const f = V(...((l.s < 0 ? P.rf : P.lf) ?? [l.s*0.12, 0.05, 0])), h = V(l.s*0.09 + (P.sway ?? 0), hipY - 0.04, 0);
      const [kn, an] = ik(h, f.clone().add(V(0, 0.04, 0)), 0.44, 0.42, V(l.s*0.15, 0, 1));
      l.thigh(h, kn); l.shin(kn, an); l.foot.position.copy(f);
    });
    return held;
  };
}
export function makeCat(scene) {
  const g = new THREE.Group(); scene.add(g);
  const fur = toon('#ee9438'), stripe = toon('#b8601f'), white = toon('#fbf1e2'), dark = toon('#241a17');
  const body = new THREE.Group(); body.position.y = 0.23; g.add(body);
  ball(0.13, fur, body, [0,0,0], 0.01, [1.55,0.92,0.9]);
  for (const x of [-0.08,0,0.08]) mesh(new THREE.TorusGeometry(0.115, 0.014, 6, 30, Math.PI).rotateY(Math.PI/2), stripe, body, [x,0.006,0], 0);
  ball(0.08, white, body, [0.13,-0.035,0], 0, [1,0.9,0.95]);
  const head = new THREE.Group(); head.position.set(0.22, 0.09, 0); body.add(head);
  ball(0.092, fur, head, [0,0,0], 0.009); ball(0.045, white, head, [0.065,-0.03,0], 0.005, [0.9,0.75,1.25]);
  for (const s of [-1,1]) { const e = mesh(new THREE.ConeGeometry(0.036,0.075,4), fur, head, [-0.005,0.092,s*0.048], 0.007); e.rotation.x = s*0.25; ball(0.024, toon('#d8e86a'), head, [0.076,0.016,s*0.037], 0.004, [0.55,1.15,1]); ball(0.012, dark, head, [0.09,0.016,s*0.037], 0, [0.5,1.5,0.75]); for (const d of [-1,1]) box(0.004,0.003,0.075, dark, head, [0.088,-0.028+d*0.009,s*0.075], 0).rotation.x = s*d*0.2; }
  ball(0.011, toon('#e8787a'), head, [0.105,-0.012,0], 0);
  const tail = Array.from({ length: 9 }, (_, i) => ball(0.032 - i*0.0017, i % 3 === 2 ? stripe : fur, body, [0,0,0], 0.006));
  const legs = [[0.11,0.07],[0.11,-0.07],[-0.12,0.07],[-0.12,-0.07]].map(([x,z]) => { const l = new THREE.Group(); l.position.set(x, -0.04, z); body.add(l); cyl(0.028, 0.17, fur, l, [0,-0.085,0], 0.007, 12); ball(0.036, white, l, [0.012,-0.17,0], 0.006, [1.2,0.65,1]); return l; });
  const mouthPos = V(0.33, 0.27, 0);
  return { g, mouthPos, update(t, walking, headDown) {
    legs.forEach((l, i) => l.rotation.z = walking ? Math.sin(t*13 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.55 : 0);
    body.position.y = 0.23 + (walking ? Math.abs(Math.sin(t*13))*0.015 : 0);
    head.position.set(0.22, 0.09 - 0.14*headDown, 0); head.rotation.z = -0.5*headDown;
    tail.forEach((s, i) => s.position.set(-0.19 - i*0.03, 0.02 + i*0.036, Math.sin(t*4 - i*0.5)*0.012*i));
  } };
}
