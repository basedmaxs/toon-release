import { THREE, toon, mesh, box, cyl, ball, canvasTex, rng, clamp, k, back, V, keyed, glide } from './kit.js';
import { makeMan, makeCat } from './actors.js';
import { label, impacts } from './fx.js';
import { springTrack } from './acting.js';

// camera: never still. [time, [pos xyz, look xyz, roll deg]] - a push or pull for every phrase, a new angle each time
const CAM = [[0,[2.3,1.75,5.9, -0.5,0.95,-0.6, -1.5]],[0.55,[1.5,2.05,5.4, -0.1,0.8,-0.3, 0]],[0.95,[1.2,1.85,4.7, 0,0.55,-0.1, 1.2]],[1.5,[-0.3,2.0,5.0, -0.15,0.75,-0.3, -0.8]],
  [2.35,[-1.15,1.75,4.1, 0.05,0.68,-0.15, -2]],[2.75,[-0.5,2.0,5.2, 0,0.82,-0.35, 0]],[3.15,[0.3,1.8,4.3, 0,0.85,-0.4, 1]],[3.75,[1.25,2.2,4.3, 0,0.66,-0.3, 2.2]],[4.5,[0.7,1.9,3.75, 0,0.66,-0.2, 0.6]],
  [5.05,[-0.2,1.85,5.3, -0.1,1.0,-0.4, -1.2]],[5.55,[-1.0,1.7,5.0, -0.1,1.15,-0.4, -2.2]],[6.1,[-0.2,1.9,4.35, 0,0.85,-0.1, 1.5]],[6.6,[0.55,2.15,4.9, 0.45,0.45,0.1, 0.5]],[7.2,[1.5,1.7,4.5, 0.45,0.55,-0.2, -1.5]],
  [7.75,[0.7,1.75,3.8, 0,0.5,0.1, 0]],[8.3,[-0.9,2.3,5.4, -0.15,0.85,-0.3, 1.6]],[8.9,[-0.45,2.35,4.5, 0.05,0.85,-0.35, 0]],[9.4,[0.25,2.15,4.7, 0,0.9,-0.4, -1]],[10.2,[1.0,2.3,4.95, 0,0.85,-0.4, 0]]];
const SHAKE = [[0.9, 0.05], [4.45, 0.012], [4.72, 0.012], [6.08, 0.03], [8.45, 0.012]];

// acting: keyed targets with anticipation and holds, then run through a spring so hands, hips and head overshoot and settle
function target(t) {
  const walk = 1 - k(t, 1.0, 1.35), x = -1.75 + 1.8 * k(t, 0, 1.3), z = -0.72 - 0.5 * k(t, 7.9, 8.45), sw = Math.sin(t*10)*walk;
  // [left(+x) xyz, right(-x) xyz, lean, crouch, twist, sway, headTurn, nod]
  const A = [0.3,0.82,0.06, -0.3,0.82,0.06, 0.03,0,0,0,0,0];
  const P = (lh, rh, lean=0, crouch=0, twist=0, sway=0, turn=0, nod=0) => [...lh, ...rh, lean, crouch, twist, sway, turn, nod];
  const K = [[0,P([0.3,0.82,0.06],[-0.3,0.9,0.1],0.06,0,0,0,0.7)],[0.85,P([0.3,0.82,0.06],[-0.3,0.9,0.1],0.06,0,0,0,0.75,0.1)],[1.05,P([0.36,1.0,0.1],[-0.36,0.95,0.1],-0.06,0,0,0,0.2,-0.05)],
    [1.38,P([0.24,0.93,0.2],[-0.5,1.15,0.1],-0.04,0.02,0.5,-0.04,-0.2)],[1.55,P([0.3,0.9,0.3],[-0.55,0.98,0.5],0.2,0.08,0.25,-0.07,-0.35,0.25)],[1.95,P([0.34,0.9,0.28],[0.0,0.95,0.62],0.26,0.1,-0.05,0,0,0.28)],[2.3,P([0.36,0.95,0.2],[0.38,0.92,0.5],0.22,0.08,-0.4,0.08,0.35,0.25)],
    [2.42,P([0.2,0.95,0.2],[-0.2,0.95,0.2],0.12,0.1)],[2.62,P([0.66,1.3,0.22],[-0.66,1.3,0.22],-0.1,0,0,0,0,-0.12)],[2.95,P([0.62,1.22,0.24],[-0.62,1.22,0.24],-0.06,0,0,0.05,0.12,-0.08)],
    [3.12,P([0.45,1.1,0.3],[-0.45,1.1,0.3],-0.08,0,0,0,0,-0.1)],[3.42,P([0.55,0.8,0.55],[-0.55,0.8,0.55],0.5,0.3,0,0,0,0.05)],[3.62,P([0.55,0.86,0.55],[-0.55,0.86,0.55],0.36,0.22,0,0,0,-0.22)],[3.8,P([0.55,0.77,0.55],[-0.55,0.77,0.55],0.55,0.36,0,0.05,0.3,0.1)],[4.05,P([0.55,0.84,0.55],[-0.55,0.84,0.55],0.4,0.26,0,-0.05,-0.3,-0.15)],
    [4.25,P([0.45,0.8,0.55],[-0.18,1.18,0.45],0.3,0.16,-0.2,0,0,0.12)],[4.45,P([0.45,0.8,0.55],[-0.18,0.76,0.6],0.4,0.18,0.1,0,0,0.2)],[4.6,P([0.45,0.8,0.55],[-0.18,1.12,0.48],0.3,0.16,-0.15)],[4.72,P([0.45,0.8,0.55],[-0.18,0.76,0.6],0.4,0.18,0.1,0,0.3,0.15)],
    [4.95,P([0.32,0.88,0.12],[-0.34,0.92,0.22],0,0,0,0,-0.2,0.2)],[5.2,P([0.4,1.05,0.2],[-0.4,1.3,0.3],-0.02,0,0,0,-0.35,-0.1)],[5.48,P([0.55,1.25,0.42],[-0.42,1.72,-0.32],-0.2,0.1,0.55,-0.08,0,-0.08)],
    [5.66,P([0.42,0.9,0.0],[-0.12,1.32,0.66],0.3,0.06,-0.45,0.1,0,0.05)],[5.9,P([0.38,0.88,0.05],[0.18,0.9,0.5],0.26,0.05,-0.4,0.08)],
    [6.14,P([0.3,1.5,0.4],[-0.3,1.5,0.4],-0.3,0.08,0,-0.06,0,-0.2)],[6.5,P([0.32,1.42,0.36],[-0.32,1.42,0.36],-0.18,0.04,0,0,0.3,0.05)],
    [6.8,P([0.62,1.08,0.24],[-0.62,1.08,0.24],0.02,0,0,0.07,0.35,0.15)],[7.05,P([0.3,0.78,0.08],[-0.3,0.78,0.08],0.14,0.04,0,0,0.55,0.3)],
    [7.45,P([0.4,1.0,0.5],[-0.3,0.85,0.1],0.2,0.05,0.3,0.06,0.65,0.2)],[7.75,P([0.16,1.7,0.1],[-0.16,1.7,0.1],-0.08,0,0,0,0.3,0.1)],[8.05,P([0.16,1.66,0.1],[-0.16,1.66,0.1],-0.04,0.06,0,0.04,-0.2,0.15)],
    [8.4,P([0.24,1.0,0.12],[-0.24,1.0,0.12],0,0,0,-0.05,-0.55,-0.15)],[8.95,P([0.28,0.98,0.14],[-0.28,0.98,0.14],0,0,0,0.05,-0.2,0.1)],[9.22,P([0.62,1.2,0.3],[-0.24,0.98,0.14],-0.08,0,0.2,0.08,0.15,-0.05)],[10.2,P([0.66,1.26,0.3],[-0.24,0.98,0.14],-0.05,0,0.15,0.06,0,0)]];
  return { v: keyed(K, t), walk, x, z, sw };
}
function pose(t, f) {
  const T = TRACK[f], v = T.v, sw = T.sw, walk = T.walk, br = Math.sin(t*2.7)*0.009, idle = Math.sin(t*1.35)*0.022*(1 - walk);
  const surprise = k(t,6.08,6.18) * (1 - k(t,6.9,7.1)) + k(t,7.6,7.8) * (1 - k(t,8.3,8.6));
  const talk = (t > 2.6 && t < 3.0) || t > 9.3 ? 0.4 + Math.sin(t*18)*0.15 : 0;
  const step = (s) => [s*0.13 + (s*0.06)*(1-walk), 0.05 + Math.max(0, s*sw)*0.14, s*sw*0.28 + (t > 5.3 && t < 6.5 ? s*0.12 : 0)];
  return { x: T.x, z: T.z, yaw: walk*0.6, lh: [v[0] + walk*0.02, v[1] + br + walk*sw*0.04, v[2] + walk*sw*0.3], rh: [v[3], v[4] + br, v[5] - walk*sw*0.3],
    lean: v[6] + walk*0.06, crouch: v[7] + Math.abs(sw)*0.035, twist: v[8] + walk*sw*0.15, sway: v[9] + idle, turn: v[10] + Math.sin(t*1.9)*0.05, nod: v[11] + 0.1*v[6] + walk*Math.abs(sw)*0.04, roll: idle*0.7,
    lf: step(1), rf: step(-1), mouth: Math.max(surprise, talk), wide: surprise, frown: (t > 3.3 && t < 5.0) || (t > 6.9 && t < 7.6) ? 1 : 0,
    brow: surprise - (t > 3.35 && t < 4.9 ? 0.9 : 0) - (t > 5.3 && t < 5.9 ? 0.6 : 0), gx: t > 6.5 && t < 8.3 ? 0.9 : 0, gy: (t > 1.5 && t < 2.4) || (t > 6.6 && t < 7.6) ? -0.9 : 0,
    blink: (t % 2.1) < 0.11 || Math.abs(t - 4.95) < 0.06 };
}

export const settings = {
  camera: { keys: CAM, shake: SHAKE, amp: [0.45,0.7,0.55, 0.6,0.8,0.6, 0.6], mid: [0.15,1.95,4.75, 0,0.78,-0.25, 0], lift: -0.2 },
  yard: { birdLeaves: [6.25, 7.6] }, sign: 'DAPUR HALAMAN', captionY: 0.745,
};
let TRACK;
export function create(scene, FPS, FRAMES) {
// ---------- the drum ----------
const paintU = { value: -1 };
const drumM = toon('#ffffff', { side: THREE.DoubleSide });
drumM.onBeforeCompile = (s) => { s.uniforms.uPaint = paintU; s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
  s.fragmentShader = 'uniform float uPaint; varying vec3 vP;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
   float n = fract(sin(dot(floor(vP.yz*55.0), vec2(12.9898,78.233))) * 43758.5453);
   float edge = vP.x + 0.07*sin(vP.y*23.0 + vP.z*19.0) + 0.05*(n-0.5);
   vec3 blue = vec3(0.045,0.22,0.62), black = vec3(0.046,0.05,0.062);
   diffuseColor.rgb = edge < uPaint ? black : blue;`); };
const DR = 0.38, DL = 1.12;
const rimM = toon('#2a2c33');
const drum = new THREE.Group(), whole = new THREE.Group(), base = new THREE.Group(), hinge = new THREE.Group(), lid = new THREE.Group(); scene.add(drum); drum.add(whole, base, hinge); hinge.position.set(0,0,-DR); hinge.add(lid);
const cylX = (up) => new THREE.CylinderGeometry(DR, DR, DL, 48, 1, true, up ? 0 : Math.PI, Math.PI).rotateZ(Math.PI/2);
mesh(new THREE.CylinderGeometry(DR, DR, DL, 48).rotateZ(Math.PI/2), drumM, whole, [0,0,0], 0.014);
for (const x of [-DL/2, -DL/6, DL/6, DL/2]) mesh(new THREE.TorusGeometry(DR+0.006, 0.02, 8, 64).rotateY(Math.PI/2), drumM, whole, [x,0,0], 0.008);
const inner = toon('#6b5347', { side: THREE.BackSide }), outer = drumM;
for (const [grp, up, z] of [[base, false, 0], [lid, true, DR]]) { const a = mesh(cylX(up), outer, grp, [0,0,z], 0); mesh(cylX(up).scale(0.995, 0.97, 0.97), inner, grp, [0,0,z], 0);
  for (const s of [-1,1]) mesh(new THREE.CircleGeometry(DR, 40, up ? 0 : Math.PI, Math.PI).rotateY(Math.PI/2), drumM, grp, [s*DL/2, 0, z], 0);
  for (const x of [-DL/2, -DL/6, DL/6, DL/2]) mesh(new THREE.TorusGeometry(DR+0.006, 0.02, 8, 40, Math.PI).rotateX(up ? 0 : Math.PI).rotateY(Math.PI/2), drumM, grp, [x,0,z], 0.008);
  for (const s of [-1,1]) box(DL, 0.028, 0.028, rimM, grp, [0, 0, z + s*DR], 0.006); }
// grinder, sparks, cut line
const grinder = new THREE.Group(); scene.add(grinder); cyl(0.05, 0.26, toon('#e8b52e'), grinder, [0,0,0.2]).rotation.x = Math.PI/2; box(0.09,0.09,0.12, toon('#2c2b2e'), grinder, [0,0,0.38]); const disc = cyl(0.09, 0.016, toon('#c3c7cd'), grinder, [0,0,0.045], 0.006, 28); disc.rotation.z = Math.PI/2;
const cutLine = box(DL, 0.014, 0.014, new THREE.MeshBasicMaterial({ color: '#ffd24a' }), scene, [0,0,0], 0);
const sparks = Array.from({ length: 34 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.055, 0.008), new THREE.MeshBasicMaterial({ color: '#ffc53d' })); scene.add(m); return m; });
// spray can and paint mist
const can = new THREE.Group(); scene.add(can); cyl(0.038, 0.14, toon('#c9ced6'), can, [0,0,0]); cyl(0.04, 0.05, toon('#2c2b2e'), can, [0,0,0]); cyl(0.014, 0.03, toon('#2c2b2e'), can, [0,0.085,0]);
const mist = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 5), new THREE.MeshBasicMaterial({ color: '#2b2e36', transparent: true, opacity: 0.75 })); scene.add(m); return m; });
// steak
const steak = new THREE.Group(); scene.add(steak); ball(0.115, toon('#f3dccd'), steak, [0,0,0], 0.009, [1.3,0.3,0.95]); ball(0.098, toon('#c8423f'), steak, [0,0.008,0], 0, [1.28,0.33,0.93]); box(0.11,0.02,0.022, toon('#f3dccd'), steak, [0.015,0.038,0], 0).rotation.y = 0.5;
// sardine tin (the analogy)
const tin = new THREE.Group(); scene.add(tin); box(0.46,0.09,0.27, toon('#d8412f'), tin, [0,0,0]); box(0.42,0.02,0.23, toon('#f2c94c'), tin, [0,0.05,0], 0.004);
for (let i = 0; i < 4; i++) ball(0.04, toon('#b9c6d2'), tin, [-0.02,0.075,-0.078+i*0.052], 0.005, [3.6,0.5,0.55]); const peel = box(0.2,0.014,0.25, toon('#c9ced6'), tin, [0.2,0.12,0], 0.006); peel.rotation.z = 0.75; cyl(0.03,0.27, toon('#c9ced6'), tin, [0.29,0.19,0], 0.006).rotation.x = Math.PI/2;
const man = makeMan(scene), cat = makeCat(scene);
const burst = impacts(scene, [{ t: 0.9, stars: [0, 0.2, 0.35], starScale: 1.1, shards: [0, 0.35, 0.3], puffs: true }, { t: 6.08, stars: [0, 0.82, 0.2], starScale: 0.7, shards: [-0.08, 0.82, 0.1] }]);
const grillL = label(scene, 'PEMANGGANG', '#ffc52e', 1.2), lidL = label(scene, 'TUTUP', '#ff7fae', 1.3);
TRACK = springTrack(target, FRAMES + 1, FPS);
return (f) => {
  const t = f / FPS, P = pose(t, f), held = man(P);
  // drum: drops in, is painted, gets knocked, is cut open
  const fall = clamp((t - 0.35) / 0.55), bounce = t > 0.9 ? Math.abs(Math.sin((t-0.9)*13)) * 0.22 * Math.max(0, 1 - (t-0.9)*2.4) : 0;
  const knock = [4.45, 4.72, 6.08].reduce((s, a) => s + (t > a && t < a+0.25 ? Math.sin((t-a)*50)*0.012*(1-(t-a)*4) : 0), 0);
  drum.position.set(knock, DR + (1 - fall*fall)*4 + bounce, 0); drum.visible = t > 0.35; drum.rotation.z = (1-fall)*0.5 + (t > 0.9 ? Math.sin((t-0.9)*16)*0.05*Math.max(0, 1-(t-0.9)*2) : 0);
  const squash = t > 0.9 && t < 1.15 ? Math.sin((t-0.9)/0.25*Math.PI)*0.08 : 0; drum.scale.set(1+squash*0.5, 1-squash, 1+squash*0.5);
  paintU.value = -0.75 + 1.5 * clamp((t - 1.52) / 0.9);
  const open = k(t, 8.45, 9.15); whole.visible = t < 8.35; base.visible = hinge.visible = !whole.visible; hinge.rotation.x = -1.5 * open + (t > 9.15 ? Math.sin((t-9.15)*14)*0.06*Math.max(0,1-(t-9.15)*2) : 0);
  // hand-held things
  const local = (a) => V(P.x + a[0], a[1], P.z + a[2]);
  can.visible = t > 1.35 && t < 2.5; can.position.copy(held.r).add(V(0, 0.0, 0.02)); can.rotation.set(0.7, 0, (held.r.x - P.x)*-0.5);
  mist.forEach((m, i) => { const u = (t*3.2 + i*0.137) % 1; m.visible = t > 1.5 && t < 2.42; m.position.copy(can.position).add(V((((i*37)%11)/11 - 0.5)*0.22*u, -0.16*u + (((i*17)%7)/7 - 0.5)*0.18*u, 0.1*(1-u) - 0.2*u)); m.scale.setScalar(0.5 + u*1.4); });
  // steak: in the hand, thrown, bounces off the closed drum, taken by the cat
  const hit = V(-0.08, DR*2 + 0.05, 0.08), land = V(0.82, 0.045, 0.55);
  steak.visible = t >= 4.85; steak.rotation.set(0,0,0); steak.scale.setScalar(back(t, 4.85, 0.25) || 0.01);
  if (t < 5.66) { steak.position.copy(held.r).add(V(0, 0.02, 0.03)); if (t > 5.5) (steak.userData.from ??= V(0,0,0)).copy(steak.position); }
  else if (t < 6.08) { const u = (t-5.66)/0.42, from = (steak.userData.from ??= V(-0.1, 1.34, -0.1)); steak.position.copy(from).lerp(hit, u); steak.position.y += Math.sin(u*Math.PI)*0.35; steak.rotation.set(u*9, 0, u*6); }
  else if (t < 6.6) { const u = (t-6.08)/0.52; steak.position.copy(hit).lerp(land, u); steak.position.y = hit.y*(1-u*u) + land.y*u*u + Math.sin(u*Math.PI)*0.45; steak.rotation.set(u*7, u*3, 0); }
  else steak.position.copy(land);
  // the cat: comes from the right, grabs it, trots off in front of the drum
  const come = clamp((t-6.2)/1.15), ce = come*come*(3-2*come), go = Math.max(0, t - 7.95); cat.g.visible = t > 6.2 && t < 10;
  const at0 = V(1.75, 0, -1.5), pick = V(1.13, 0, 0.55);
  if (go <= 0) { cat.g.position.copy(at0).lerp(pick, ce); cat.g.position.y = Math.abs(Math.sin(come*Math.PI*3))*0.05*(1-come); cat.g.rotation.y = 1.9 + (Math.PI - 1.9)*k(t,6.9,7.35); }
  else { cat.g.position.set(pick.x - go*1.25 - go*go*0.5, Math.abs(Math.sin(go*11))*0.07, pick.z + go*0.28); cat.g.rotation.y = Math.PI + Math.min(0.3, go*0.6); }
  const sniff = k(t,7.36,7.55) * (1 - k(t,7.72,7.9)); cat.update(t, come < 1 || go > 0, sniff);
  if (t > 7.6) { const m = V(cat.mouthPos.x, cat.mouthPos.y - 0.05 - 0.14*sniff, 0).applyAxisAngle(V(0,1,0), cat.g.rotation.y).add(cat.g.position); steak.position.copy(m); steak.rotation.set(0.5, cat.g.rotation.y, 0.25); steak.visible = cat.g.visible; }
  // cutting along the front
  const cu = clamp((t - 7.2) / 1.1), cutting = t > 7.05 && t < 8.4; grinder.visible = cutting; const cx = -DL/2 + DL*cu;
  grinder.position.set(cx + (t < 7.2 ? -(7.2-t)*2 : 0), DR + Math.sin(t*90)*0.004, DR + 0.02 + (t > 8.3 ? (t-8.3)*3 : 0)); disc.rotation.x = t*40;
  cutLine.visible = t > 7.2 && t < 8.45; cutLine.scale.x = Math.max(0.001, cu); cutLine.position.set(-DL/2 + DL*cu/2, DR, DR + 0.016);
  sparks.forEach((s, i) => { const u = (t*4.5 + i*0.071) % 1, a = -0.2 - ((i*13)%17)/17*1.5; s.visible = t > 7.2 && t < 8.3; s.position.set(cx - 0.05 - u*0.45*Math.cos(a*0.6), DR + u*Math.sin(a)*0.25 - u*u*0.3 + 0.08*u, DR + 0.05 + u*(((i*7)%5)/5)*0.35); s.rotation.z = 1.2 + u; });
  // analogy and words
  const tu = back(t, 8.05) * (1 - k(t, 9.0, 9.2)); tin.visible = tu > 0.01; tin.position.set(0.52, 1.62 + Math.sin(t*5)*0.02, 0.15); tin.scale.setScalar(Math.max(0.01, tu*1.15)); tin.rotation.set(0.45, -0.35 + Math.sin(t*2)*0.15, 0.1);
  for (const [l, a, b, y] of [[grillL, 2.4, 3.3, 1.02], [lidL, 9.18, 10.6, 1.62]]) { const u = back(t, a, 0.3), d = k(t, b, b+0.3); l.visible = t > a && d < 1; l.position.set(0, y - 0.6*(1-u) - 0.8*d + Math.sin(t*5)*0.012, -0.28); l.scale.set(1 + 0.18*(1-u), Math.max(0.05, 0.4 + 0.6*u), 1); l.rotation.set(0, Math.sin(t*2.2)*0.14, (1-u)*-0.12); }
  burst(t);
};
}
