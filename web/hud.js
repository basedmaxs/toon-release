// Screen-space graphics of the references. Every item: { type, t0, t1, ...}. `at` = [x,y,z] in the world, or a function t -> [x,y,z];
// without `at`, `xy` = [0..1, 0..1] of the screen. Types: skip, rewind, check, cross, value, counter, card, bubble, arrow, spin, spot, note.
import { THREE, clamp, back } from './kit.js';
export function makeHud(cam, W, H, items = []) {
  const v = new THREE.Vector3(), INK = '#231a17';
  const point = (it, t) => { if (!it.at) { const [x, y] = it.xy ?? [0.5, 0.2]; return [x*W, y*H]; } v.set(...(typeof it.at === 'function' ? it.at(t) : it.at)).project(cam); return [(v.x*0.5 + 0.5)*W, (-v.y*0.5 + 0.5)*H]; };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const text = (c, s, x, y, size, fill, lw = size*0.2) => { c.font = `700 ${size}px Cap`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); };
  const tri = (c, x, y, s, dir) => { c.beginPath(); c.moveTo(x + dir*s, y); c.lineTo(x - dir*s*0.6, y - s*0.85); c.lineTo(x - dir*s*0.6, y + s*0.85); c.closePath(); c.fill(); c.stroke(); };
  const DRAW = {
    skip(c, it, t) { const label = it.text ?? '', size = 52; c.font = `700 ${size}px Cap`; const w = c.measureText(label).width + (label ? 150 : 130);
      c.fillStyle = '#fdf3dc'; c.strokeStyle = INK; c.lineWidth = 6; rr(c, -w/2, -46, w, 92, 24); c.fill(); c.stroke(); c.fillStyle = '#f2a81d'; c.lineWidth = 4;
      const x0 = -w/2 + 44, b = (t*5) % 1; tri(c, x0 + b*6, 0, 20, 1); tri(c, x0 + 34 + b*6, 0, 20, 1); if (label) { c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = INK; c.font = `700 ${size}px Cap`; c.fillText(label, x0 + 66, 4); } },
    rewind(c, it, t) { c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 8; const b = (t*6) % 1; tri(c, -34 - b*8, 0, 42, -1); tri(c, 30 - b*8, 0, 42, -1); },
    check(c) { c.lineCap = 'round'; c.lineJoin = 'round'; for (const [w, col] of [[44, INK], [28, '#4fbf4a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-58, 2); c.lineTo(-18, 42); c.lineTo(62, -46); c.stroke(); } },
    cross(c) { c.lineCap = 'round'; for (const [w, col] of [[44, INK], [28, '#e23b2e']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-50, -50); c.lineTo(50, 50); c.moveTo(50, -50); c.lineTo(-50, 50); c.stroke(); } },
    value(c, it, t) { const big = typeof it.big === 'function' ? it.big(t) : it.big; text(c, big, 0, 0, it.size ?? 104, it.color ?? '#ffc52e'); if (it.small) text(c, it.small, 0, (it.size ?? 104)*0.68, (it.size ?? 104)*0.46, '#fff'); },
    counter(c, it, t) { c.strokeStyle = INK; c.lineWidth = 7; c.fillStyle = '#fdf8ec'; rr(c, -82, -88, 164, 176, 16); c.fill(); c.stroke(); c.fillStyle = '#d9412f'; c.beginPath(); c.roundRect(-82, -88, 164, 52, [16,16,0,0]); c.fill(); c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = '700 34px Cap'; c.fillText(it.title ?? 'HARI', 0, -60); c.fillStyle = INK; c.font = '700 100px Cap'; c.fillText(String(typeof it.n === 'function' ? it.n(t) : it.n), 0, 28); },
    card(c, it, t) { const w = it.w ?? 430, h = it.h ?? 400; c.save(); c.fillStyle = '#fdf3dc'; rr(c, -w/2, -h/2, w, h, 34); c.fill(); c.clip(); it.draw?.(c, w, h, t); c.restore(); c.strokeStyle = INK; c.lineWidth = 9; rr(c, -w/2, -h/2, w, h, 34); c.stroke(); if (it.title) text(c, it.title, 0, -h/2 - 6, 46, '#fff'); },
    bubble(c, it) { c.font = '700 48px Cap'; const w = c.measureText(it.text).width + 70; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 7;
      c.beginPath(); c.moveTo(-16, 44); c.lineTo(0, 86); c.lineTo(26, 44); c.fill(); c.stroke(); rr(c, -w/2, -48, w, 96, 44); c.fill(); c.stroke(); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(it.text, 0, 3); },
    arrow(c, it, t) { const len = it.len ?? 180, b = Math.sin(t*7)*12; c.rotate((it.angle ?? 90)*Math.PI/180); c.translate(b, 0); c.fillStyle = it.color ?? '#e23b2e'; c.strokeStyle = INK; c.lineWidth = 8; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-len/2, -18); c.lineTo(len/2 - 52, -18); c.lineTo(len/2 - 52, -46); c.lineTo(len/2, 0); c.lineTo(len/2 - 52, 46); c.lineTo(len/2 - 52, 18); c.lineTo(-len/2, 18); c.closePath(); c.fill(); c.stroke(); },
    spin(c, it, t) { const r = it.r ?? 110, d = it.ccw ? -1 : 1, a0 = t*4*d; c.scale(1, it.squash ?? 0.55); c.lineCap = 'round';
      for (const [w, col] of [[26, INK], [14, it.color ?? '#3fb8ff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, a0, a0 + 4.6*d, d < 0); c.stroke(); }
      const a = a0 + 4.6*d; c.save(); c.translate(Math.cos(a)*r, Math.sin(a)*r); c.rotate(a + d*Math.PI/2); c.fillStyle = it.color ?? '#3fb8ff'; c.strokeStyle = INK; c.lineWidth = 6; tri(c, 0, 0, 30, 1); c.restore(); },
    note(c, it) { text(c, it.text, 0, 0, it.size ?? 54, it.color ?? '#fff'); },
  };
  return (ctx, t) => {
    for (const it of items) {
      if (t < it.t0 || t >= it.t1) continue;
      if (it.type === 'spot') { const [x, y] = point(it, t), a = Math.min(1, (t - it.t0)/0.3, (it.t1 - t)/0.3), r = it.r ?? 300; const gr = ctx.createRadialGradient(x, y, r*0.7, x, y, r*1.7); gr.addColorStop(0, 'rgba(10,8,30,0)'); gr.addColorStop(1, `rgba(10,8,30,${0.55*a})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); continue; }
      const [x, y] = point(it, t), s = back(t, it.t0, 0.28) * (1 - clamp((t - it.t1 + 0.16)/0.16)) * (it.scale ?? 1); if (s <= 0.01) continue;
      ctx.save(); ctx.translate(x, y + (it.dy ?? 0)); ctx.scale(s, s); DRAW[it.type](ctx, it, t); ctx.restore();
    }
  };
}
