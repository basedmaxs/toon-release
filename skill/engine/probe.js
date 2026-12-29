// Looks at EVERY frame without drawing it: teleporting objects, camera jumps, heads off screen or under the captions, cut-off 3D words.
import { THREE } from './kit.js';
export function probe(scene, cam, step, { frames, fps, planned = [] }) {   // planned: [[t0, t1]] whips and cuts
  const list = [], v = new THREE.Vector3(), prev = new Map(), out = { jumps: [], camera: [], head: { seen: 0, off: 0, caption: 0, spans: [] }, main: { seen: 0, off: 0 }, words: [], speed: [], zoom: [] };
  const anchors = []; let before = null, first = null;
  let pc = null, pl = null, dirty = true;
  const collect = () => { list.length = 0; scene.traverse((o) => { if (o.isMesh && !(o.parent?.isMesh && o.material.side === THREE.BackSide && o.material.isMeshBasicMaterial) && !o.isInstancedMesh) { o.geometry.computeBoundingSphere(); list.push(o); } }); };
  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const ndc = (p) => { v.copy(p).project(cam); return [v.x, v.y, v.z]; };
  const s = new THREE.Vector3(), c = new THREE.Vector3(), look = new THREE.Vector3();
  for (let f = 0; f < frames; f++) {
    const t = f/fps; step(f); scene.updateMatrixWorld(true); cam.updateMatrixWorld(true); if (dirty) { collect(); dirty = false; }
    cam.getWorldDirection(look);
    // apparent picture speed, measured like camstats.py: how far the MIDDLE of the picture travels (pan), and how much it grows (zoom)
    if (before) { const [a0, a1, a2] = before.map((a) => { const [x, y] = ndc(a.p); return [(x - a.x)*540, (y - a.y)*960, x*540, y*960, a.x*540, a.y*960]; });
      out.speed.push(Math.hypot(a0[0], a0[1])*fps);
      out.zoom.push(Math.abs(Math.hypot(a1[2] - a2[2], a1[3] - a2[3])/Math.hypot(a1[4] - a2[4], a1[5] - a2[5]) - 1)*100*fps); }
    before = [[0, 0], [-0.9, 0.9], [0.9, -0.9]].map(([ax, ay]) => { const p = new THREE.Vector3(ax, ay*1.4, -6).applyMatrix4(cam.matrixWorld); const [x, y] = ndc(p); return { p, x, y }; });
    if (pc) { const move = cam.position.distanceTo(pc), turn = look.angleTo(pl)*180/Math.PI; if ((move > 0.3 || turn > 6) && !planned.some(([a, b]) => t >= a - 0.02 && t <= b + 0.02)) out.camera.push({ t: +t.toFixed(2), move: +move.toFixed(2), turn: +turn.toFixed(1) }); }
    pc = cam.position.clone(); pl = look.clone();
    for (const o of list) {
      if (!shown(o)) { prev.delete(o); continue; }
      o.getWorldScale(s); const r = o.geometry.boundingSphere.radius*Math.max(s.x, s.y, s.z); if (r < 0.07) { prev.delete(o); continue; }   // particles respawn when tiny
      c.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);
      const last = prev.get(o); if (last) { const d = c.distanceTo(last); const [x, y, z] = ndc(c); if (d > 0.3 && Math.abs(x) < 1 && Math.abs(y) < 1 && z < 1) out.jumps.push({ t: +t.toFixed(2), d: +d.toFixed(2), what: o.geometry.type.replace('Geometry', ''), r: +r.toFixed(2) }); }
      prev.set(o, c.clone());
    }
    scene.traverse((o) => {
      if (o.name === 'head' && shown(o)) { c.setFromMatrixPosition(o.matrixWorld); const [x, y, z] = ndc(c); if (z < 1) { const sy = (1 - y)/2, off = Math.abs(x) > 1 || sy < 0 || sy > 1, cap = !off && Math.abs(x) < 0.6 && sy > 0.69 && sy < 0.76; out.head.seen++; if (off) out.head.off++; first ??= o; if (o === first) { out.main.seen++; if (off) out.main.off++; } if (cap) out.head.caption++; if ((off || cap) && f % 30 === 0) out.head.spans.push((off ? 'off ' : 'caption ') + t.toFixed(1)); } }
      else if (o.name === 'label' && shown(o) && o.scale.x > 0.95 && o.scale.y > 0.95 && !planned.some(([a, b]) => t >= a && t <= b + 0.3)) { const { w, h } = o.userData; let cut = false; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { v.set(a*w*0.46, b*h*0.3, 0).applyMatrix4(o.matrixWorld).project(cam); if (Math.abs(v.x) > 1 || Math.abs(v.y) > 1) cut = true; } if (cut && f % 20 === 0) out.words.push({ t: +t.toFixed(2), word: o.userData.text }); }
    });
  }
  return out;
}
