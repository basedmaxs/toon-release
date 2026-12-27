// Never-still camera. Keys: [t, [pos xyz, look xyz, rollDeg], opts?]
//   opts.whip: fast eased travel from the previous key (pulls back and lifts mid-way, like the references' zone changes)
//   opts.cut : hard cut at this key
//   follow   : see below
import { glide, clamp } from './kit.js';
export function makeCamera(cam, { keys, shake = [], amp, mid, lift = 0, drift = 1, follow = [] }) {
  const runs = []; for (const key of keys) { if (!runs.length || key[2]?.cut) runs.push([]); runs[runs.length - 1].push(key); }
  const at = (t) => {
    let r = runs[0]; for (const x of runs) if (t >= x[0][0]) r = x;
    if (r.length < 2) return r[0][1].slice();
    const i = r.findIndex((key, j) => j > 0 && key[2]?.whip && t >= r[j-1][0] && t < key[0]);
    if (i > 0) { const [ta, a] = r[i-1], [tb, b] = r[i], u = clamp((t - ta)/(tb - ta)), s = u*u*u*(u*(u*6 - 15) + 10), bump = Math.sin(Math.PI*s);
      const v = a.map((x, j) => x + (b[j] - x)*s), far = Math.hypot(b[3]-a[3], b[4]-a[4], b[5]-a[5]); v[1] += bump*far*0.18; v[2] += bump*far*0.55; return v; }
    return glide(r, t);
  };
  return (t) => {
    const c = at(t);
    if (amp) for (let i = 0; i < 7; i++) c[i] = mid[i] + (c[i] - mid[i])*amp[i];
    c[4] += lift; let sx = 0, sy = 0;
    // follow: [{t0, t1, at: () => [x,y,z], ease, amount}] slides camera and aim sideways so a moving subject stays framed
    for (const q of follow) { if (t < q.t0 || t > q.t1) continue; const e = q.ease ?? 0.5, w = clamp((t - q.t0)/e)*clamp((q.t1 - t)/e), u = w*w*(3 - 2*w)*(q.amount ?? 1), p = q.at(t), dx = (p[0] - c[3])*u, dz = (p[2] - c[5])*u; c[0] += dx; c[3] += dx; c[2] += dz; c[5] += dz; }
    for (const [s, a] of shake) if (t > s && t < s + 0.35) { const d = (1 - (t-s)/0.35)**2 * a; sx += Math.sin((t-s)*75)*d; sy += Math.cos((t-s)*63)*d; }
    cam.position.set(c[0] + (Math.sin(t*1.7)*0.01 + sx*0.6)*drift, c[1] + (Math.sin(t*2.3)*0.007 + sy*0.6)*drift, c[2] + Math.sin(t*1.1)*0.008*drift);
    cam.up.set(Math.sin(c[6]*Math.PI/180), Math.cos(c[6]*Math.PI/180), 0); cam.lookAt(c[3] + sx*0.6, c[4] + sy*0.6, c[5]); cam.updateMatrixWorld();
  };
}
