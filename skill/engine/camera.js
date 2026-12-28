// A new angle on every phrase: [distance factor, orbit degrees, height, roll]
const ANGLES = [[1, 0, 0, 0], [0.86, 9, 0.1, 1.6], [1.08, -10, -0.02, -1.6], [0.9, -6, 0.16, 1.2], [1.05, 11, -0.06, -1.2], [0.88, 3, 0.02, -1.8], [1.1, -4, 0.12, 1.4]];
export function phraseBeats(words, { gap = 1.3, avoid = [] } = {}) {
  const out = []; let last = -9;
  words.forEach((w, i) => { const fresh = i === 0 || /[.,?!]$/.test(words[i-1].w) || w.s - words[i-1].e > 0.3;
    if ((fresh || w.s - last > 2.6) && w.s - last >= gap && !avoid.some((a) => Math.abs(a - w.s) < 0.7)) { out.push(w.s); last = w.s; } });
  return out;
}
// Never-still camera. Keys: [t, [pos xyz, look xyz, rollDeg], opts?]
//   opts.whip: fast eased travel from the previous key (pulls back and lifts mid-way, like the references' zone changes)
//   opts.cut : hard cut at this key
//   follow   : see below
import { glide, clamp } from './kit.js';
export function makeCamera(cam, { keys, shake = [], amp, mid, lift = 0, drift = 1, follow = [], beats = [], energy = 0.85 }) {
  const runs = []; for (const key of keys) { if (!runs.length || key[2]?.cut) runs.push([]); runs[runs.length - 1].push(key); }
  const at = (t) => {
    let r = runs[0]; for (const x of runs) if (t >= x[0][0]) r = x;
    if (r.length < 2) return r[0][1].slice();
    const i = r.findIndex((key, j) => j > 0 && key[2]?.whip && t >= r[j-1][0] && t < key[0]);
    if (i > 0) { const [ta, a] = r[i-1], [tb, b] = r[i], u = clamp((t - ta)/(tb - ta)), s = u*u*u*(u*(u*6 - 15) + 10), bump = Math.sin(Math.PI*s);
      const v = a.map((x, j) => x + (b[j] - x)*s), far = Math.hypot(b[3]-a[3], b[4]-a[4], b[5]-a[5]); v[1] += bump*far*0.18; v[2] += bump*far*0.55; return v; }
    return glide(r, t);
  };
  const angle = (i) => (i < 0 ? ANGLES[0] : ANGLES[i % ANGLES.length]);
  const move = (t, fix) => {
    const c = at(t);
    if (amp) for (let i = 0; i < 7; i++) c[i] = mid[i] + (c[i] - mid[i])*amp[i];
    c[4] += lift; let sx = 0, sy = 0;
    if (beats.length && energy > 0) {
      let i = -1; while (i + 1 < beats.length && beats[i+1] <= t + 0.08) i++;
      if (i >= 0) { const u = clamp((t - beats[i] + 0.08)/0.34), e = u*u*u*(u*(u*6 - 15) + 10), a = angle(i - 1), b = angle(i), m = a.map((x, j) => x + (b[j] - x)*e);
        const push = 1 - Math.min(0.035, Math.max(0, t - beats[i])*0.018);                  // and it keeps creeping in until the next one
        const d = 1 + (m[0]*push - 1)*energy, yaw = m[1]*energy*Math.PI/180, dx = c[0] - c[3], dz = c[2] - c[5];
        c[0] = c[3] + (dx*Math.cos(yaw) + dz*Math.sin(yaw))*d; c[2] = c[5] + (-dx*Math.sin(yaw) + dz*Math.cos(yaw))*d; c[1] = c[4] + (c[1] - c[4])*d + m[2]*energy; c[6] += m[3]*energy; }
    }
    // follow: [{t0, t1, at: () => [x,y,z], ease, amount}] slides camera and aim sideways so a moving subject stays framed
    for (const q of follow) { if (t < q.t0 || t > q.t1) continue; const e = q.ease ?? 0.5, w = clamp((t - q.t0)/e)*clamp((q.t1 - t)/e), u = w*w*(3 - 2*w)*(q.amount ?? 1), p = q.at(t), dx = (p[0] - c[3])*u, dz = (p[2] - c[5])*u; c[0] += dx; c[3] += dx; c[2] += dz; c[5] += dz; }
    for (const [s, a] of shake) if (t > s && t < s + 0.35) { const d = (1 - (t-s)/0.35)**2 * a; sx += Math.sin((t-s)*75)*d; sy += Math.cos((t-s)*63)*d; }
    if (fix) { const [pull, tilt] = fix(t); c[0] = c[3] + (c[0] - c[3])*pull; c[1] = c[4] + (c[1] - c[4])*pull; c[2] = c[5] + (c[2] - c[5])*pull; move.aim = [c[3], c[4], c[5]]; c[4] += tilt; } else move.aim = [c[3], c[4], c[5]];
    cam.position.set(c[0] + (Math.sin(t*1.7)*0.01 + sx*0.6)*drift, c[1] + (Math.sin(t*2.3)*0.007 + sy*0.6)*drift, c[2] + Math.sin(t*1.1)*0.008*drift);
    cam.up.set(Math.sin(c[6]*Math.PI/180), Math.cos(c[6]*Math.PI/180), 0); cam.lookAt(c[3] + sx*0.6, c[4] + sy*0.6, c[5]); cam.updateMatrixWorld();
  };
  return move;
}
