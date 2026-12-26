// Picture-in-picture card: a SECOND camera on the same scene, shown in a rounded inset (the references' close-up windows).
import { THREE } from './kit.js';
export function makePip(gl, scene, W, H, items = []) {
  const buf = items.map((it) => { const w = it.w ?? 430, h = it.h ?? 430, c = document.createElement('canvas'); c.width = w; c.height = h; const cam = new THREE.PerspectiveCamera(it.fov ?? 30, w/h, 0.05, 100); return { it, c, cam, w, h }; });
  return { render(t) { for (const { it, c, cam, w, h } of buf) { if (t < it.t0 || t >= it.t1) continue;
        const v = (x) => (typeof x === 'function' ? x(t) : x); cam.position.set(...v(it.pos)); cam.lookAt(...v(it.look));
        gl.setViewport(0, 0, w, h); gl.setScissor(0, 0, w, h); gl.setScissorTest(true); gl.render(scene, cam); c.getContext('2d').drawImage(gl.domElement, 0, H - h, w, h, 0, 0, w, h); gl.setScissorTest(false); gl.setViewport(0, 0, W, H); } },
    cards: items.map((it, i) => ({ type: 'card', t0: it.t0, t1: it.t1, xy: it.xy ?? [0.72, 0.19], w: buf[i].w, h: buf[i].h, title: it.title, draw: (c, w, h) => c.drawImage(buf[i].c, -w/2, -h/2, w, h) })) };
}
