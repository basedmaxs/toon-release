// Reusable acting. A story says WHERE a person walks and WHICH action at which second; springs give anticipation and follow-through.
import { clamp, k, keyed } from './kit.js';
import { makeMan } from './actors.js';
import { springTrack } from './acting.js';
// [left hand xyz (+x), right hand xyz, lean, crouch, twist, sway, headTurn, nod] in body space
const P = (lh, rh, lean = 0, crouch = 0, twist = 0, sway = 0, turn = 0, nod = 0) => [...lh, ...rh, lean, crouch, twist, sway, turn, nod];
export const POSES = {
  rest: P([0.3,0.82,0.06], [-0.3,0.82,0.06], 0.03),
  present: P([0.6,1.2,0.26], [-0.6,1.2,0.26], -0.06),
  shrug: P([0.55,1.1,0.24], [-0.55,1.1,0.24], 0, 0, 0, 0.06, 0.25, 0.14),
  cheer: P([0.42,1.75,0.1], [-0.42,1.75,0.1], -0.12, 0, 0, 0, 0, -0.2),
  headHands: P([0.16,1.7,0.1], [-0.16,1.7,0.1], -0.06, 0.04, 0, 0, 0.2, 0.2),
  flinch: P([0.3,1.48,0.4], [-0.3,1.48,0.4], -0.28, 0.08, 0, -0.06, 0, -0.18),
  point: P([0.3,0.82,0.06], [-0.34,1.32,0.56], 0.06, 0, -0.3, 0, -0.3),
  reach: P([0.34,0.95,0.55], [-0.34,0.95,0.55], 0.34, 0.14),
  lift: P([0.45,0.92,0.5], [-0.45,0.92,0.5], 0.42, 0.3),
  carry: P([0.34,1.05,0.5], [-0.34,1.05,0.5], -0.06, 0.04),
  think: P([0.12,1.1,0.26], [-0.1,1.42,0.3], 0.04, 0, 0, 0.05, 0.25, 0.1),
  lookDown: P([0.28,0.85,0.2], [-0.28,0.85,0.2], 0.24, 0.04, 0, 0, 0, 0.35),
  work: P([0.2,0.95,0.55], [-0.2,1.05,0.55], 0.36, 0.18, 0, 0, 0, 0.3),
  phone: P([0.08,1.22,0.34], [-0.08,1.22,0.34], 0.08, 0, 0, 0, 0, 0.34),
};
// faces: 'smile' | 'happy' | 'surprise' | 'sad' | 'angry' | 'effort'
const FACE = { smile: {}, happy: { mouth: 0.45, brow: 0.3 }, surprise: { mouth: 1, wide: 1, brow: 1 }, sad: { frown: 1, brow: -0.2, gy: -0.6 }, angry: { frown: 1, brow: -0.9 }, effort: { frown: 1, brow: -0.7, mouth: 0.25 } };
// path: [[t, x, z], ...]; acts: [[t, pose, face?], ...]; facing: yaw while standing (number or t -> number)
export function makeActor(scene, { look, path = [[0, 0, 0]], acts = [[0, 'rest']], facing = 0, fps = 60, seconds = 10, phase = 0 } = {}) {
  const body = makeMan(scene, look), root = scene.children[scene.children.length - 1];
  const where = (t) => (path.length < 2 ? [path[0][1], path[0][2]] : keyed(path.length ? [...path.map(([tt, x, z]) => [tt, [x, z]])] : [], clamp(t, path[0][0], path[path.length-1][0])));
  const name = (t) => { let a = acts[0]; for (const x of acts) if (x[0] <= t) a = x; return a; };
  const track = springTrack((t) => ({ v: (POSES[name(t)[1]] ?? POSES.rest).slice() }), Math.ceil(seconds*fps) + 2, fps);
  const update = (t) => {
    const f = Math.min(track.length - 1, Math.round(t*fps)), v = track[f].v;
    const [x, z] = where(t), [x1, z1] = where(t + 0.05), [x0, z0] = where(t - 0.05), speed = Math.hypot(x1 - x0, z1 - z0)/0.1, walk = clamp(speed/0.6), sw = Math.sin(t*10 + phase)*walk;
    const stand = typeof facing === 'function' ? facing(t) : facing, heading = Math.atan2(x1 - x0, z1 - z0), yaw = stand + Math.atan2(Math.sin(heading - stand), Math.cos(heading - stand))*walk;
    const face = FACE[name(t)[2]] ?? {}, idle = Math.sin(t*1.35 + phase)*0.02*(1 - walk), br = Math.sin(t*2.7 + phase)*0.009;
    const step = (s) => [s*0.13, 0.05 + Math.max(0, s*sw)*0.14, s*sw*0.28];
    body({ x, z, yaw, lh: [v[0], v[1] + br + walk*sw*0.04, v[2] + walk*sw*0.3], rh: [v[3], v[4] + br, v[5] - walk*sw*0.3], lean: v[6] + walk*0.07, crouch: v[7] + Math.abs(sw)*0.035, twist: v[8] + sw*0.15, sway: v[9] + idle, turn: v[10] + Math.sin(t*1.9 + phase)*0.05, nod: v[11], roll: idle*0.6, lf: step(1), rf: step(-1), blink: ((t + phase) % 2.2) < 0.11, ...face });
    return { x, z, walking: walk > 0.1 };
  };
  return Object.assign(update, { root });
}
