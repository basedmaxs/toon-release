// Two-word captions: each word pops in next to the previous one.
import { clamp, back } from './kit.js';
export function makeCaptions(words, W, H, y = 0.745) {
  const groups = [];
  for (const w of words) { const g = groups[groups.length-1]; if (g && g.length < 2 && !/[.,]$/.test(g[0].w) && w.s - g[0].e < 0.35 && (g[0].w + w.w).length < 17) g.push(w); else groups.push([w]); }
  return (ctx, t) => {
  const gi = groups.findIndex((g, i) => t >= g[0].s - 0.03 && t < (groups[i+1] ? groups[i+1][0].s - 0.03 : g[g.length-1].e + 0.6));
  if (gi >= 0) { ctx.save(); ctx.font = '700 78px Cap'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const txt = groups[gi].filter((w) => t >= w.s - 0.03).map((w) => ({ w, s: w.w.replace(/[.,]$/,'').toLowerCase() })), sp = 24, wid = txt.map((x) => ctx.measureText(x.s).width);
    let x = W/2 - (wid.reduce((p, v) => p + v, 0) + sp*(txt.length-1))/2;
    txt.forEach((q, i) => { const u = clamp((t - q.w.s + 0.03)/0.12), pop = 0.55 + 0.45*u + 0.18*Math.sin(u*Math.PI); ctx.save(); ctx.translate(x + wid[i]/2, H*y); ctx.scale(pop, pop); ctx.lineWidth = 15; ctx.strokeStyle = '#1b1512'; ctx.strokeText(q.s, -wid[i]/2, 0); ctx.fillStyle = '#fff'; ctx.fillText(q.s, -wid[i]/2, 0); ctx.restore(); x += wid[i] + sp; });
    ctx.restore(); }
  };
}
