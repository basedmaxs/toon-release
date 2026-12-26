// The "printed paper" finish of the references: static grain and soft mottling in screen space, plus timed colour grades (night, dusk, cold).
import { rng } from './kit.js';
export function makeLook(W, H, { grain = 1, grades = [], seed = 5 } = {}) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), R = rng(seed);
  g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { const x = R()*W, y = R()*H, r = 14 + R()*70, v = R() < 0.5 ? 108 : 150; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${v},${v},${v},0.16)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(x-r, y-r, r*2, r*2); }
  for (let i = 0; i < 26000; i++) { const v = R() < 0.5 ? 70 : 190; g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.fillRect(R()*W, R()*H, 2 + R()*2, 2 + R()*2); }
  return (ctx, t) => {
    for (const q of grades) { const a = Math.max(0, Math.min(1, (t - q.t0)/(q.fade ?? 0.4), (q.t1 - t)/(q.fade ?? 0.4))); if (a <= 0) continue;
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a*(q.alpha ?? 0.6); ctx.fillStyle = q.color ?? '#2c3a7a'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (grain > 0) { ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.5*grain; ctx.drawImage(c, 0, 0); ctx.restore(); }
  };
}
