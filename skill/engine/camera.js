// Never-still camera: Catmull-Rom through time keys [t,[pos,look,rollDeg]], scaled around a mid pose, plus impact shake and breathing drift.
import { glide } from './kit.js';
export function makeCamera(cam, { keys, shake = [], amp, mid, lift = 0 }) {
  return (t) => {
    const c = glide(keys, t);
    if (amp) for (let i = 0; i < 7; i++) c[i] = mid[i] + (c[i] - mid[i])*amp[i];
    c[4] += lift; let sx = 0, sy = 0;
    for (const [at, a] of shake) if (t > at && t < at + 0.35) { const d = (1 - (t-at)/0.35)**2 * a; sx += Math.sin((t-at)*75)*d; sy += Math.cos((t-at)*63)*d; }
    cam.position.set(c[0] + Math.sin(t*1.7)*0.01 + sx*0.6, c[1] + Math.sin(t*2.3)*0.007 + sy*0.6, c[2] + Math.sin(t*1.1)*0.008);
    cam.up.set(Math.sin(c[6]*Math.PI/180), Math.cos(c[6]*Math.PI/180), 0); cam.lookAt(c[3] + sx*0.6, c[4] + sy*0.6, c[5]);
  };
}
