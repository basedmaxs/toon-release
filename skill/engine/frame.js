// HEAD-SAFE framing. Before the first frame is drawn, every frame is simulated once; where a head would be cut by the frame
// edge the camera tilts up and/or pulls back. The corrections are smoothed over time, so nothing jumps, and they are a pure
// function of the video, so every render chunk gets the same camera.
import { THREE } from './kit.js';
export function headFix(scene, cam, step, { frames, fps, every = 2 }) {
  const n = Math.ceil(frames/every), pull = new Float32Array(n).fill(1), tilt = new Float32Array(n);
  const test = new THREE.PerspectiveCamera(cam.fov, cam.aspect, cam.near, cam.far), pos = new THREE.Vector3(), aim = new THREE.Vector3(), dir = new THREE.Vector3(), v = new THREE.Vector3(), p = new THREE.Vector3(), s = new THREE.Vector3();
  let heads = null, labels = null, kept = null;
  const shown = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const place = (c, look, k, t) => { test.position.copy(look).addScaledVector(v.subVectors(c, look), k); test.up.copy(cam.up); test.lookAt(look.x, look.y + t, look.z); test.updateMatrixWorld(true); };
  for (let i = 0; i < n; i++) {
    const info = step(i*every);                                   // moves the world and the uncorrected camera
    if (!heads) { heads = []; scene.traverse((o) => { if (o.name === 'head') heads.push(o); }); labels = []; scene.traverse((o) => { if (o.name === 'label') labels.push(o); }); kept = []; scene.traverse((o) => { if (o.userData.keep) kept.push(o); }); }
    scene.updateMatrixWorld(true); cam.updateMatrixWorld(true);
    pos.copy(cam.position); aim.fromArray(info.look);
    const list = [];
    for (const h of heads) { if (!shown(h)) continue; p.setFromMatrixPosition(h.matrixWorld); h.getWorldScale(s);
      const top = p.clone(); top.y += 0.19*s.y; const c = p.clone().project(cam), u = top.clone().project(cam);
      if (c.z < 1 && Math.abs(c.x) < 1.45 && u.y < 2.2 && c.y > -0.9) list.push({ p: p.clone(), top }); }   // far outside = left out on purpose
    // 3D words must be whole, too
    const words = [];
    for (const l of labels) { if (!shown(l) || l.scale.x < 0.9 || l.scale.y < 0.9) continue; p.setFromMatrixPosition(l.matrixWorld).project(cam); if (p.z >= 1 || Math.abs(p.x) > 1.35 || Math.abs(p.y) > 1.3) continue;
      const { w, h } = l.userData; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) words.push(new THREE.Vector3(a*w*0.47, b*h*0.32, 0).applyMatrix4(l.matrixWorld)); }
    // the story's main things: object.userData.keep = [[x,y,z], ...] (local). Only in wide shots, so a close-up stays close.
    if (pos.distanceTo(aim) > 3.7) for (const o of kept) { if (!shown(o)) continue; for (const q of o.userData.keep) { const w = new THREE.Vector3(...q).applyMatrix4(o.matrixWorld), a = v.copy(w).project(cam); if (a.z < 1 && Math.abs(a.x) < 1.4 && Math.abs(a.y) < 1.2) words.push(w); } }
    if (!list.length && !words.length) continue;
    const fits = () => words.every((q) => { v.copy(q).project(test); return Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95; }) && list.every(({ p: c, top }) => { const a = v.copy(top).project(test), y = a.y, x = a.x; return y < 0.9 && Math.abs(x) < 0.84 && v.copy(c).project(test).y > -0.95; });
    let best = null;
    for (let k = 1; k <= 1.601; k += 0.05) for (let t = 0; t <= 0.421; t += 0.06) {
      const cost = (k - 1) + t*0.55; if (best && cost >= best.cost) continue;
      place(pos, aim, k, t); if (v.copy(aim).project(test).y < -0.24) continue;          // keep the subject above the captions
      if (fits()) best = { cost, k, t };
    }
    if (best) { pull[i] = best.k; tilt[i] = best.t; } else { pull[i] = 1.6; tilt[i] = 0.18; }
  }
  const rad = Math.round(0.5*fps/every), blur = Math.round(0.22*fps/every);
  const widen = (a) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) { let m = a[i]; for (let j = Math.max(0, i - rad); j <= Math.min(n - 1, i + rad); j++) if (a[j] > m) m = a[j]; o[i] = m; } return o; };
  const soft = (a) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) { let m = 0; for (let j = i - blur; j <= i + blur; j++) m += a[Math.max(0, Math.min(n - 1, j))]; o[i] = m/(2*blur + 1); } return o; };
  const K = soft(soft(widen(pull))), T = soft(soft(widen(tilt)));
  return (t) => { const x = Math.max(0, Math.min(n - 1.001, t*fps/every)), i = Math.floor(x), f = x - i; return [K[i] + (K[i+1] - K[i])*f, T[i] + (T[i+1] - T[i])*f]; };
}
