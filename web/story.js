import { THREE, toon, mesh, box, cyl, ball, canvasTex, rng, clamp, k, back, V, keyed, glide } from './kit.js';
import { makeMan, makeCat } from './actors.js';
import { label, impacts, smoke } from './fx.js';
import { xray } from './xray.js';
import { springTrack } from './acting.js';

// camera: never still. [time, [pos xyz, look xyz, roll deg]] - a push or pull for every phrase, a new angle each time
const CAM10 = [[0,[2.3,1.75,5.9, -0.5,0.95,-0.6, -1.5]],[0.55,[1.5,2.05,5.4, -0.1,0.8,-0.3, 0]],[0.95,[1.2,1.85,4.7, 0,0.55,-0.1, 1.2]],[1.5,[-0.3,2.0,5.0, -0.15,0.75,-0.3, -0.8]],
  [2.35,[-1.15,1.75,4.1, 0.05,0.68,-0.15, -2]],[2.75,[-0.5,2.0,5.2, 0,0.82,-0.35, 0]],[3.15,[0.3,1.8,4.3, 0,0.85,-0.4, 1]],[3.75,[1.25,2.2,4.3, 0,0.66,-0.3, 2.2]],[4.5,[0.7,1.9,3.75, 0,0.66,-0.2, 0.6]],
  [5.05,[-0.2,1.85,5.3, -0.1,1.0,-0.4, -1.2]],[5.55,[-1.0,1.7,5.0, -0.1,1.15,-0.4, -2.2]],[6.1,[-0.2,1.9,4.35, 0,0.85,-0.1, 1.5]],[6.6,[0.55,2.15,4.9, 0.45,0.45,0.1, 0.5]],[7.2,[1.5,1.7,4.5, 0.45,0.55,-0.2, -1.5]],
  [7.75,[0.7,1.75,3.8, 0,0.5,0.1, 0]],[8.3,[-0.9,2.3,5.4, -0.15,0.85,-0.3, 1.6]],[8.9,[-0.45,2.35,4.5, 0.05,0.85,-0.35, 0]],[9.4,[0.25,2.15,4.7, 0,0.9,-0.4, -1]],[10.2,[1.0,2.3,4.95, 0,0.85,-0.4, 0]]];
// sideways travel of the drum: carried to the shade by four people, then rolled back on its own wheels
const drumX = (t) => -0.55*(k(t, 66.6, 68.4) - k(t, 72.0, 73.0));
const OPEN = [[19.0,25.4],[34.2,44.0],[54.4,63.7],[74.2,81.0],[85.1,87.6]];
const side = (t) => OPEN.reduce((m, [a, b]) => Math.max(m, k(t, a-0.45, a+0.15) * (1 - k(t, b-0.1, b+0.5))), 0);
const AMP = [0.45,0.7,0.55, 0.6,0.8,0.6, 0.6], MID = [0.15,1.95,4.75, 0,0.78,-0.25, 0];
const CAM0 = [...CAM10.filter(([t]) => t <= 9.4).map(([t, c]) => [t, c.map((v, i) => MID[i] + (v - MID[i])*AMP[i])]),
  [11.2,[0.35, 2.15, 5.2, 0, 1, -0.4, -1]],
  [12.6,[-0.35, 2.05, 4.7, 0, 1, -0.35, 1.2]],
  [13.5,[0.2, 2, 4.9, 0, 0.85, -0.2, 0]],
  [14.2,[0.9, 1.9, 4.5, 0.2, 0.55, 0.1, -2]],
  [15,[0.1, 2.15, 4.9, 0, 0.8, -0.2, 0]],
  [16.2,[0.75, 1.75, 3.7, 0, 0.6, 0, 1.2]],
  [17.4,[-0.5, 1.7, 3.6, 0, 0.62, 0, -0.8]],
  [18.3,[0, 2.1, 4.6, 0, 0.8, -0.2, 0]],
  [19.3,[-0.9, 2.3, 4.6, -0.05, 0.85, -0.35, 1.5]],
  [20.4,[0.3, 2.4, 4.1, 0, 0.6, -0.1, 0]],
  [21.3,[1, 1.8, 4.3, 0.1, 0.45, 0, -2]],
  [22.5,[0, 1.6, 4.8, 0, 0.7, -0.1, 0]],
  [23.7,[-0.4, 1.75, 5.3, 0, 0.75, -0.2, 0.8]],
  [24.8,[0.4, 2.05, 4.8, 0, 1, -0.3, 0]],
  [26,[1.1, 1.9, 4.9, 0, 0.9, -0.2, -1]],
  [27.6,[0.3, 1.85, 4.3, 0, 1.05, -0.1, 0]],
  [28.75,[-0.6, 1.8, 4.6, 0, 1.15, -0.3, 2]],
  [29.8,[0.2, 1.75, 3.9, 0, 1.1, 0, 0]],
  [30.8,[-0.5, 1.55, 3.2, 0, 1, 0.15, -1.2]],
  [32.2,[0.4, 1.7, 3.4, 0, 1, 0.15, 0.8]],
  [33.2,[0, 2.15, 4.8, 0, 1.05, -0.2, 0]],
  [34.7,[0.1, 2.75, 3.9, 0, 0.85, -0.1, 0]],
  [36.4,[-0.6, 2.65, 3.6, 0, 0.85, 0, 1.4]],
  [37.7,[0.6, 2.7, 3.5, 0, 0.85, 0, -1]],
  [39.3,[0.3, 0.85, 3.9, 0, 0.65, 0, 0]],
  [40.8,[-0.7, 0.95, 3.5, 0, 0.6, 0, -1.6]],
  [42.5,[0.2, 1.6, 4.8, 0, 0.85, -0.1, 0]],
  [44.5,[0, 2.1, 4.9, 0, 0.95, -0.3, 0]],
  [46.2,[0.6, 2.2, 4.6, 0, 0.85, -0.1, 1]],
  [48.2,[0.4, 1.55, 3.7, 0, 0.85, 0.2, 0]],
  [49.6,[-0.35, 1.4, 3.5, 0, 0.85, 0.2, -1]],
  [51.2,[0.3, 1.5, 3.2, 0, 0.9, 0.4, 1]],
  [52.6,[0.8, 1.9, 4.6, 0, 1, 0, 0]],
  [53.9,[0, 2.1, 4.9, 0, 0.95, -0.2, 0]],
  [55,[-0.4, 2.75, 3.9, 0, 0.85, 0, 0]],
  [56.6,[0.5, 2.5, 4.5, 0, 1, -0.2, 1.8]],
  [58.2,[-0.5, 2.75, 3.4, 0, 0.85, 0, -1]],
  [60,[0.6, 2.65, 3.3, 0, 0.85, 0, 1]],
  [61.9,[0, 2.35, 4.7, 0, 0.95, -0.1, 0]],
  [63.7,[0.3, 2.1, 5.2, 0, 0.9, -0.3, 0]],
  [64.4,[-0.3, 1.95, 5, 0, 1, -0.3, -1.8]],
  [65.6,[0, 2.35, 7, 0, 0.8, -0.3, 0]],
  [67.4,[0.8, 2.3, 6.6, 0.2, 0.75, -0.2, 1]],
  [68.7,[0.2, 2.1, 5.6, 0.1, 0.75, -0.2, 0]],
  [69.8,[0.6, 1.15, 4.1, 0.05, 0.45, 0, -1]],
  [71.6,[0.9, 1.15, 4.2, 0.1, 0.45, 0, 1.4]],
  [72.6,[-0.8, 1.8, 5, 0.1, 0.75, -0.2, 0]],
  [73.6,[0, 2.05, 5, 0, 0.85, -0.2, 0]],
  [74.8,[0.5, 2.05, 4.6, 0, 1, -0.3, -1]],
  [76.4,[-0.5, 2, 4.8, 0, 0.95, -0.3, 1.2]],
  [77.8,[0.2, 2.3, 4.2, 0, 0.75, 0.2, 0]],
  [79.5,[-0.4, 2.2, 4.9, 0, 0.95, 0, -0.8]],
  [81.6,[0.8, 2.05, 5, 0, 0.9, -0.1, 0]],
  [83.5,[0, 1.95, 4.4, 0, 1.05, -0.3, -1.5]],
  [85.3,[0, 2.85, 3.9, 0, 0.85, 0, 0]],
  [86.8,[0.45, 2.7, 3.6, 0, 0.85, 0.05, 1.2]],
  [88.4,[-0.45, 1.9, 4, 0, 1.05, 0, -1]],
  [90,[0.25, 1.75, 3.2, 0, 1.15, 0.2, 0.8]],
  [91.2,[0, 2.1, 5.1, 0, 1.4, 0, 0]],
  [93.8,[-0.3, 2.15, 4.7, 0, 1.4, 0, -0.8]],
  [94.6,[0.2, 2.1, 5.2, 0, 1.15, -0.2, 0]],
  [95.6,[1.2, 1.6, 3.9, 0.15, 0.8, 0, 1.6]],
  [96.9,[0.9, 1.75, 3.8, 0.1, 0.9, 0, -0.6]],
  [98.3,[0, 2.1, 4.9, 0, 1.05, -0.2, 0]],
  [99.4,[0, 2.15, 5.3, 0, 0.85, -0.1, 0]],
  [100.6,[-0.35, 2.2, 5.9, -0.05, 0.7, 0.2, -1]],
  [101.8,[0.35, 2.2, 5.9, 0.05, 0.7, 0.2, 1]],
  [103.8,[0, 2.25, 5.5, 0, 0.8, 0, 0]]];
// [arrive, macro pose]: replaces the slow keys around it with a fast travel (the references' signature move)
const WHIPS = [[16.25, [0.7,1.5,3.2, 0,0.66,0, 2]], [30.95, [-0.35,1.55,2.7, 0,1.05,0.3, -2]], [39.35, [0.5,0.8,3.2, 0.05,0.45,0, 1.5]], [49.65, [-0.25,1.3,3.0, 0.1,0.9,0.3, -1.5]],
  [65.65, [0,2.7,8.2, 0,0.8,-0.3, 0]], [71.65, [1.5,0.95,3.2, 0.5,0.42,0.2, 2]], [89.85, [0.2,1.65,2.6, 0,1.2,0.3, -1.5]],
  [3.75, [0.6,1.6,3.3, 0,0.75,-0.2, -2]], [14.05, [1.1,1.6,3.7, 0.2,0.55,0.2, 2]], [20.95, [0.9,1.5,3.1, 0.05,0.35,0.1, -2]], [36.1, [-0.2,2.3,2.7, 0,0.75,0, 1.5]],
  [56.05, [0.35,2.35,2.6, 0,0.85,0, -1.5]], [60.55, [-0.45,2.2,2.5, 0,0.85,0, 1.5]], [78.35, [0.55,1.6,3.0, 0,0.75,0.3, -2]], [85.65, [0.2,2.8,3.6, 0,1.05,0, 1.5]], [100.95, [-0.3,2.2,5.4, 0,0.65,0.3, -2]]];
for (const [t, pose] of WHIPS.sort((a, b) => a[0] - b[0])) {
  CAM0.sort((a, b) => a[0] - b[0]);
  const before = [...CAM0].reverse().find((x) => x[0] < t - 0.55);
  for (let i = CAM0.length - 1; i >= 0; i--) if (CAM0[i][0] >= t - 0.55 && CAM0[i][0] <= t + 1.0) CAM0.splice(i, 1);
  CAM0.push([t - 0.5, before[1].slice()], [t, pose, { whip: true }], [t + 0.45, pose.map((v, i) => (i === 2 ? v - 0.12 : v)), { macro: true }]);
}
CAM0.sort((a, b) => a[0] - b[0]);
const CAM = CAM0.map((key) => { const [t, c] = key; const u = key[2] ? 0 : side(t), v = c.slice(); /* a punch-in is framed on its own: no side-step offset */ v[0] -= 0.22*u; v[3] -= 0.24*u; const dxc = drumX(t)*0.85; v[0] += dxc; v[3] += dxc; v[2] += 0.3*u; if (t > 9.5) v[4] += 0.07; if (t > 99) v[4] -= 0.28; return key[2] ? [t, v, key[2]] : [t, v]; });
const SHAKE = [[0.9, 0.05], [4.45, 0.012], [4.72, 0.012], [6.08, 0.03], [8.45, 0.012], [14.15, 0.05], [23.55, 0.045], [28.75, 0.02], [64.3, 0.02], [100.55, 0.04], [101.75, 0.04]];

// acting: keyed targets with anticipation and holds, then run through a spring so hands, hips and head overshoot and settle
function target(t) {
  const walk = 1 - k(t, 1.0, 1.35), x = -1.75 + 1.8 * k(t, 0, 1.3), z = -0.72 - 0.5 * k(t, 7.9, 8.45), sw = Math.sin(t*10)*walk;
  // [left(+x) xyz, right(-x) xyz, lean, crouch, twist, sway, headTurn, nod]
  const A = [0.3,0.82,0.06, -0.3,0.82,0.06, 0.03,0,0,0,0,0];
  const P = (lh, rh, lean=0, crouch=0, twist=0, sway=0, turn=0, nod=0) => [...lh, ...rh, lean, crouch, twist, sway, turn, nod];
  const K = [[0,P([0.3,0.82,0.06],[-0.3,0.9,0.1],0.06,0,0,0,0.7)],[0.85,P([0.3,0.82,0.06],[-0.3,0.9,0.1],0.06,0,0,0,0.75,0.1)],[1.05,P([0.36,1.0,0.1],[-0.36,0.95,0.1],-0.06,0,0,0,0.2,-0.05)],
    [1.38,P([0.24,0.93,0.2],[-0.5,1.15,0.1],-0.04,0.02,0.5,-0.04,-0.2)],[1.55,P([0.3,0.9,0.3],[-0.55,0.98,0.5],0.2,0.08,0.25,-0.07,-0.35,0.25)],[1.95,P([0.34,0.9,0.28],[0.0,0.95,0.62],0.26,0.1,-0.05,0,0,0.28)],[2.3,P([0.36,0.95,0.2],[0.38,0.92,0.5],0.22,0.08,-0.4,0.08,0.35,0.25)],
    [2.42,P([0.2,0.95,0.2],[-0.2,0.95,0.2],0.12,0.1)],[2.62,P([0.66,1.3,0.22],[-0.66,1.3,0.22],-0.1,0,0,0,0,-0.12)],[2.95,P([0.62,1.22,0.24],[-0.62,1.22,0.24],-0.06,0,0,0.05,0.12,-0.08)],
    [3.12,P([0.45,1.1,0.3],[-0.45,1.1,0.3],-0.08,0,0,0,0,-0.1)],[3.42,P([0.55,0.8,0.55],[-0.55,0.8,0.55],0.5,0.3,0,0,0,0.05)],[3.62,P([0.55,0.86,0.55],[-0.55,0.86,0.55],0.36,0.22,0,0,0,-0.22)],[3.8,P([0.55,0.77,0.55],[-0.55,0.77,0.55],0.55,0.36,0,0.05,0.3,0.1)],[4.05,P([0.55,0.84,0.55],[-0.55,0.84,0.55],0.4,0.26,0,-0.05,-0.3,-0.15)],
    [4.25,P([0.45,0.8,0.55],[-0.18,1.18,0.45],0.3,0.16,-0.2,0,0,0.12)],[4.45,P([0.45,0.8,0.55],[-0.18,0.76,0.6],0.4,0.18,0.1,0,0,0.2)],[4.6,P([0.45,0.8,0.55],[-0.18,1.12,0.48],0.3,0.16,-0.15)],[4.72,P([0.45,0.8,0.55],[-0.18,0.76,0.6],0.4,0.18,0.1,0,0.3,0.15)],
    [4.95,P([0.32,0.88,0.12],[-0.34,0.92,0.22],0,0,0,0,-0.2,0.2)],[5.2,P([0.4,1.05,0.2],[-0.4,1.3,0.3],-0.02,0,0,0,-0.35,-0.1)],[5.48,P([0.55,1.25,0.42],[-0.42,1.72,-0.32],-0.2,0.1,0.55,-0.08,0,-0.08)],
    [5.66,P([0.42,0.9,0.0],[-0.12,1.32,0.66],0.3,0.06,-0.45,0.1,0,0.05)],[5.9,P([0.38,0.88,0.05],[0.18,0.9,0.5],0.26,0.05,-0.4,0.08)],
    [6.14,P([0.3,1.5,0.4],[-0.3,1.5,0.4],-0.3,0.08,0,-0.06,0,-0.2)],[6.5,P([0.32,1.42,0.36],[-0.32,1.42,0.36],-0.18,0.04,0,0,0.3,0.05)],
    [6.8,P([0.62,1.08,0.24],[-0.62,1.08,0.24],0.02,0,0,0.07,0.35,0.15)],[7.05,P([0.3,0.78,0.08],[-0.3,0.78,0.08],0.14,0.04,0,0,0.55,0.3)],
    [7.45,P([0.4,1.0,0.5],[-0.3,0.85,0.1],0.2,0.05,0.3,0.06,0.65,0.2)],[7.75,P([0.16,1.7,0.1],[-0.16,1.7,0.1],-0.08,0,0,0,0.3,0.1)],[8.05,P([0.16,1.66,0.1],[-0.16,1.66,0.1],-0.04,0.06,0,0.04,-0.2,0.15)],
    [8.4,P([0.24,1.0,0.12],[-0.24,1.0,0.12],0,0,0,-0.05,-0.55,-0.15)],[8.95,P([0.28,0.98,0.14],[-0.28,0.98,0.14],0,0,0,0.05,-0.2,0.1)],[9.22,P([0.62,1.2,0.3],[-0.24,0.98,0.14],-0.08,0,0.2,0.08,0.15,-0.05)],[10.2,P([0.66,1.26,0.3],[-0.24,0.98,0.14],-0.05,0,0.15,0.06,0,0)]];
  // ---- chapters after 10.2 s (same spring, same rest pose) ----
  const L = [0.3,0.82,0.06], Rr = [-0.3,0.82,0.06], open = (y=1.15) => P([0.6,y,0.24],[-0.6,y,0.24],-0.05), rest = P(L,Rr);
  K.push([10.5,P([0.45,0.95,0.55],[-0.45,0.95,0.55],0.3,0.12)],[11.3,P([0.5,1.12,0.45],[-0.5,1.12,0.45],-0.06)],[12.7,P([0.5,1.08,0.45],[-0.5,1.08,0.45],-0.1,0.05,0,0.05,0,0.1)],[13.4,P([0.5,0.98,0.45],[-0.5,1.14,0.45],0.05,0.1,0,-0.07,0,0.2)],[13.8,P([0.55,1.3,0.3],[-0.55,1.3,0.3],-0.2,0,0,0,0,0.25)],[14.6,P([0.16,1.7,0.1],[-0.16,1.7,0.1],-0.05,0,0,0,0.2,0.25)],
    [15.2,P([0.45,0.95,0.55],[-0.45,0.95,0.55],0.3,0.1)],[16.2,P(L,[-0.45,1.05,0.4],0.1,0,0.2,0,-0.2,0.2)],[17.5,open(1.05)],[18.4,rest],
    [19.1,P([0.12,1.2,0.42],[-0.3,1.3,0.35],0.1,0,0.25)],[20.3,P([0.2,1.0,0.55],[-0.2,1.15,0.5],0.35,0.1,0.1,0,0,0.25)],[20.8,P([0.55,1.2,0.3],[-0.55,1.2,0.3],-0.2,0,0,-0.05,0,0.3)],[21.6,P([0.16,1.7,0.1],[-0.16,1.7,0.1],-0.05,0.05,0,0,0.3,0.25)],
    [22.4,P([0.42,0.95,0.5],[-0.42,0.95,0.5],0.3,0.2)],[23.4,P([0.42,0.9,0.5],[-0.2,1.15,0.5],0.35,0.22,-0.2)],[24.6,open()],[25.5,rest],
    [27.0,P([0.3,0.9,0.2],[-0.3,1.0,0.35],0.05,0,0,0,0,0.1)],[28.3,P([0.3,0.9,0.2],[-0.15,1.2,0.62],0.3,0.05,-0.2,0,0,0.2)],[28.75,P([0.4,1.25,0.2],[-0.5,1.55,0.15],-0.28,0,0.2,-0.08,0,-0.2)],[29.3,P([0.15,1.25,0.42],[-0.1,1.32,0.46],0.1,0.08,0,0,-0.1,0.25)],[30.0,P([0.15,1.2,0.42],[-0.12,1.34,0.46],0.12,0.08,0,0,0.1,0.25)],
    [30.6,P([0.3,1.05,0.55],[-0.3,1.05,0.55],0.25,0.05)],[31.6,P([0.25,1.08,0.6],[-0.25,1.08,0.6],0.3,0.08)],[32.8,open()],[34.0,rest],
    [35.0,P([0.12,1.05,0.3],[-0.12,1.3,0.28],0.2,0,0,0,0,0.35)],[36.6,P(L,[-0.18,1.45,0.25],0.05,0,0,0.05,0.25,0.2)],[37.4,P([0.45,1.0,0.55],[-0.45,1.0,0.55],0.3,0.1)],[38.4,P([0.45,1.15,0.5],[-0.45,1.15,0.5],0.1)],[39.3,P(L,[-0.3,0.9,0.55],0.45,0.3,-0.2,0,0,0.3)],[40.6,P([0.3,0.85,0.5],[-0.3,0.85,0.5],0.5,0.32,0,0,0,0.3)],[42.4,open()],[43.6,rest],
    [44.3,P([0.4,1.15,0.55],[-0.4,1.15,0.55],0.25)],[45.6,P(L,[-0.15,1.45,0.22],0.08,0,0,0.05,0.2,0.2)],[47.2,P([0.55,1.1,0.25],[-0.55,1.1,0.25],0,0,0,-0.05,0,0.1)],[48.4,P([0.45,1.0,0.3],Rr,0.1,0,-0.5,0.05,0.4,0.2)],[50.6,P([0.55,1.25,0.35],Rr,0.05,0,-0.45,0,0.45,0.1)],[52.4,open()],[53.9,rest],
    [54.6,P([0.35,1.1,0.55],[-0.35,1.1,0.55],0.25)],[55.9,P([0.3,1.35,0.3],[-0.3,1.35,0.3],-0.25,0,0,0,0,-0.1)],[56.8,P([0.16,1.45,0.3],[-0.45,1.3,0.45],0.05,0,0.2,0,-0.2,0.1)],[57.8,P([0.4,0.95,0.55],[-0.4,0.95,0.55],0.3,0.08,0,0,0,0.25)],[59.2,P([0.2,1.0,0.6],[-0.45,1.15,0.4],0.3,0.08,-0.25,0,0,0.3)],[60.2,P([0.45,1.15,0.4],[-0.2,1.0,0.6],0.3,0.08,0.25,0,0,0.3)],[61.0,P([0.2,1.0,0.6],[-0.45,1.15,0.4],0.3,0.08,-0.2,0,0,0.3)],[61.9,open()],[63.4,rest],
    [64.2,P([0.45,0.85,0.5],[-0.45,0.85,0.5],0.45,0.28)],[65.0,P([0.45,0.92,0.5],[-0.45,0.92,0.5],0.2,0.2,0,0.04,0,-0.2)],[66.6,P([0.42,0.98,0.55],[-0.42,0.98,0.55],0.15,0.1)],[68.4,P([0.42,0.98,0.55],[-0.42,0.98,0.55],0.15,0.1)],
    [69.0,P([0.55,1.15,0.25],[-0.55,1.15,0.25],-0.12,0,0,0,0,-0.15)],[69.8,P(L,[-0.35,0.8,0.55],0.45,0.35,-0.3,0,0,0.35)],[71.4,P([0.35,0.8,0.55],Rr,0.45,0.35,0.3,0,0,0.35)],[72.2,P([0.3,1.02,0.55],[-0.3,1.02,0.55],0.22)],[72.9,open()],[73.8,rest],
    [74.4,P([0.28,1.1,0.42],[-0.28,1.1,0.42],0.1,0,0,0,0,0.2)],[75.4,P([0.55,1.2,0.3],[-0.2,1.0,0.55],0.15,0.05,0.3,0.08,0.2,0.2)],[76.2,P([0.2,1.0,0.55],[-0.55,1.25,0.3],0.1,0.05,-0.3,-0.08,-0.2,0.2)],[77.4,P([0.45,0.95,0.55],[-0.45,0.95,0.55],0.3,0.12)],[78.6,P([0.4,0.95,0.55],[-0.4,0.95,0.55],0.3,0.12)],[79.4,open()],[80.3,rest],
    [81.4,P([0.4,1.15,0.55],[-0.4,1.15,0.55],0.25)],[83.3,P([0.62,1.1,0.24],[-0.62,1.1,0.24],0,0,0,0.07,0.3,0.15)],[84.4,P(L,[-0.14,1.48,0.24],0,0,0,-0.05,-0.25,0.2)],[85.3,P([0.16,1.7,0.1],[-0.16,1.7,0.1],-0.1,0,0,0,0,0.25)],[86.6,P([0.35,1.3,0.35],[-0.35,1.3,0.35],-0.18,0,0,0,0.2,0.2)],[87.6,rest],
    [88.4,P(L,[-0.25,1.1,0.5],0.2,0,-0.2,0,0,0.2)],[90.2,open()],[91.2,P([0.5,1.45,0.2],Rr,-0.05,0,0,0,0,-0.3)],[93.8,P([0.5,1.45,0.2],Rr,-0.05,0,0,0,0,-0.3)],
    [94.5,P([0.35,1.35,0.35],[-0.35,1.35,0.35],-0.2)],[95.4,P([0.5,0.85,0.45],Rr,0.45,0.35,-0.4,0.1,0.4,0.3)],[96.3,P([0.5,0.85,0.45],Rr,0.45,0.35,-0.4,0.1,0.4,0.3)],[97.6,P([0.5,0.9,0.45],Rr,0.4,0.3,-0.4,0.1,0.35,0.3)],[98.4,open()],[99.2,rest],
    [99.9,P([0.45,1.2,0.4],[-0.45,1.2,0.4],-0.2)],[100.6,P([0.2,1.3,0.5],[-0.55,1.1,0.25],-0.05,0,0.2,0,-0.4,0.05)],[101.9,P([0.55,1.1,0.25],[-0.2,1.3,0.5],-0.05,0,-0.2,0,0.4,0.05)],[102.8,P([0.12,1.2,0.45],[-0.5,0.98,0.14],0,0,0,0,0,0)],[103.8,P([0.12,1.2,0.45],[-0.5,0.98,0.14])]);
  const moving = (t > 66.4 && t < 68.5) || (t > 72.0 && t < 72.9);
  return { v: keyed(K, t), walk, x: x + (t > 9.9 ? drumX(t) : 0) - 0.86*side(t), z: (z + 0.22*k(t, 10.0, 10.6))*(1 - side(t)) - 0.42*side(t), sw: moving ? Math.sin(t*10)*0.6 : sw };
}
function pose(t, f) {
  const T = TRACK[f], v = T.v, sw = T.sw, walk = T.walk, br = Math.sin(t*2.7)*0.009, idle = Math.sin(t*1.35)*0.022*(1 - walk);
  const at = (a, b) => k(t,a,a+0.12) * (1 - k(t,b-0.25,b));
  const surprise = Math.min(1, at(6.08,7.1) + at(7.6,8.6) + at(13.6,15.0) + at(20.6,21.7) + at(28.7,29.6) + at(55.7,57.2) + at(85.2,86.4) + at(100.4,101.0));
  const happy = at(17.5,18.4) + at(24.6,25.3) + at(32.8,33.7) + at(42.4,43.6) + at(52.4,53.8) + at(61.9,63.3) + at(72.8,73.7) + at(79.4,80.2) + at(98.1,99.2);
  const upset = at(12.3,13.6) + at(29.0,30.2) + at(35.2,36.6) + at(45.4,47.4) + at(64.0,64.9) + at(75.3,77.0) + at(83.4,85.0) + at(99.6,103.7);
  const talk = (t > 2.6 && t < 3.0) || (t > 9.3 && t < 10.0) || happy > 0.5 ? 0.4 + Math.sin(t*18)*0.15 : 0;
  const step = (s) => [s*0.13 + (s*0.06)*(1-walk), 0.05 + Math.max(0, s*sw)*0.14, s*sw*0.28 + (t > 5.3 && t < 6.5 ? s*0.12 : 0)];
  return { x: T.x, z: T.z, yaw: walk*0.6 + 0.62*side(t), lh: [v[0] + walk*0.02, v[1] + br + walk*sw*0.04, v[2] + walk*sw*0.3], rh: [v[3], v[4] + br, v[5] - walk*sw*0.3],
    lean: v[6] + walk*0.06, crouch: v[7] + Math.abs(sw)*0.035, twist: v[8] + walk*sw*0.15, sway: v[9] + idle, turn: v[10] + Math.sin(t*1.9)*0.05, nod: v[11] + 0.1*v[6] + walk*Math.abs(sw)*0.04, roll: idle*0.7,
    lf: step(1), rf: step(-1),  mouth: Math.max(surprise, talk), wide: surprise, frown: (t > 3.3 && t < 5.0) || (t > 6.9 && t < 7.6) || upset > 0.5 ? 1 : 0,
    brow: surprise - (t > 3.35 && t < 4.9 ? 0.9 : 0) - (t > 5.3 && t < 5.9 ? 0.6 : 0) - 0.6*upset + 0.3*happy, gx: t > 6.5 && t < 8.3 ? 0.9 : 0, gy: (t > 1.5 && t < 2.4) || (t > 6.6 && t < 7.6) || (t > 34.6 && t < 36.6) ? -0.9 : t > 90.9 && t < 94 ? 0.9 : 0,
    blink: (t % 2.1) < 0.11 || Math.abs(t - 4.95) < 0.06 };
}

const G = {};   // world positions filled in by create()
const HUD = [
  { type: 'cross', t0: 6.2, t1: 7.2, at: [0, 1.15, 0.2] }, { type: 'check', t0: 9.35, t1: 10.2, at: [0.75, 1.0, 0.2] },
  { type: 'skip', t0: 15.1, t1: 16.1, text: 'PASANG', xy: [0.27, 0.12] }, { type: 'skip', t0: 22.3, t1: 23.4, text: 'LAS', xy: [0.27, 0.12] },
  { type: 'arrow', t0: 27.2, t1: 28.7, at: [0.1, 1.95, 0.2], angle: 90, color: '#ff6a2b' }, { type: 'value', t0: 27.4, t1: 28.7, at: [-0.55, 2.0, 0], big: 'PANAS!', size: 82, color: '#ff6a4d' },
  { type: 'spot', t0: 31.3, t1: 32.6, at: [0, 1.0, 0.4], r: 270 }, { type: 'skip', t0: 40.3, t1: 41.4, text: '5 MENIT', xy: [0.27, 0.12] },
  { type: 'cross', t0: 46.4, t1: 47.5, at: [0, 1.75, 0.2] }, { type: 'check', t0: 52.9, t1: 53.8, at: [0.75, 1.1, 0.3] },
  { type: 'skip', t0: 58.9, t1: 60.9, text: 'PASANG', xy: [0.27, 0.12] }, { type: 'bubble', t0: 64.9, t1: 66.0, at: [0, 2.05, -0.6], text: 'BERAT!' },
  { type: 'spin', t0: 72.15, t1: 73.0, at: [-0.05, 0.2, 0.4], r: 175 }, { type: 'skip', t0: 77.4, t1: 78.6, text: 'PASANG', xy: [0.27, 0.12] },
  { type: 'bubble', t0: 82.2, t1: 84.0, at: [0.55, 2.05, -0.4], text: 'MATANG?' },
  { type: 'value', t0: 94.5, t1: 96.3, xy: [0.77, 0.29], big: '315°C', size: 80, color: '#ff6a4d' }, { type: 'value', t0: 96.6, t1: 98.0, xy: [0.77, 0.29], big: '90°C', size: 80, color: '#6fc8ff' },
  { type: 'note', t0: 94.3, t1: 96.3, xy: [0.34, 0.13], text: 'TERLALU PANAS', size: 60, color: '#ff6a4d' }, { type: 'note', t0: 96.45, t1: 98.0, xy: [0.34, 0.13], text: 'TERLALU DINGIN', size: 56, color: '#6fc8ff' },
  { type: 'check', t0: 98.4, t1: 99.2, at: [0.7, 1.25, 0.3] },
];
const PIP = [
  { t0: 49.9, t1: 52.2, pos: () => [G.vx + 0.62, 0.98, 1.65], look: () => [G.vx + 0.2, 0.8, 0.53], fov: 32, xy: [0.76, 0.17], w: 390, h: 390, title: 'UDARA' },
  { t0: 95.6, t1: 98.0, pos: () => G.gauge.map((v, i) => v + [0.05, 0.3, 0.75][i]), look: () => G.gauge, fov: 26, xy: [0.77, 0.16], w: 370, h: 370, title: 'SUHU' },
];
export const settings = {
  camera: { keys: CAM, shake: SHAKE, lift: -0.2 }, hud: HUD, pip: PIP,
  grades: [{ t0: 80.6, t1: 87.6, color: '#5a4a9a', alpha: 0.38, fade: 0.7 }],
  yard: { birdLeaves: [6.25, 7.6] }, sign: 'DAPUR HALAMAN', captionY: 0.745,
};
let TRACK;
export function create(scene, FPS, FRAMES) {
// ---------- the drum ----------
const paintU = { value: -1 };
const drumM = toon('#ffffff', { side: THREE.DoubleSide });
drumM.onBeforeCompile = (s) => { s.uniforms.uPaint = paintU; s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
  s.fragmentShader = 'uniform float uPaint; varying vec3 vP;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
   float n = fract(sin(dot(floor(vP.yz*55.0), vec2(12.9898,78.233))) * 43758.5453);
   float edge = vP.x + 0.07*sin(vP.y*23.0 + vP.z*19.0) + 0.05*(n-0.5);
   vec3 blue = vec3(0.045,0.22,0.62), black = vec3(0.046,0.05,0.062);
   diffuseColor.rgb = edge < uPaint ? black : blue;`); };
const DR = 0.38, DL = 1.12;
const rimM = toon('#2a2c33');
const drum = new THREE.Group(), whole = new THREE.Group(), base = new THREE.Group(), hinge = new THREE.Group(), lid = new THREE.Group(); scene.add(drum); drum.add(whole, base, hinge); hinge.position.set(0,0,-DR); hinge.add(lid);
const cylX = (up) => new THREE.CylinderGeometry(DR, DR, DL, 48, 1, true, up ? 0 : Math.PI, Math.PI).rotateZ(Math.PI/2);
mesh(new THREE.CylinderGeometry(DR, DR, DL, 48).rotateZ(Math.PI/2), drumM, whole, [0,0,0], 0.014);
for (const x of [-DL/2, -DL/6, DL/6, DL/2]) mesh(new THREE.TorusGeometry(DR+0.006, 0.02, 8, 64).rotateY(Math.PI/2), drumM, whole, [x,0,0], 0.008);
const inner = toon('#6b5347', { side: THREE.BackSide }), outer = drumM;
for (const [grp, up, z] of [[base, false, 0], [lid, true, DR]]) { const a = mesh(cylX(up), outer, grp, [0,0,z], 0); mesh(cylX(up).scale(0.995, 0.97, 0.97), inner, grp, [0,0,z], 0);
  for (const s of [-1,1]) mesh(new THREE.CircleGeometry(DR, 40, up ? 0 : Math.PI, Math.PI).rotateY(Math.PI/2), drumM, grp, [s*DL/2, 0, z], 0);
  for (const x of [-DL/2, -DL/6, DL/6, DL/2]) mesh(new THREE.TorusGeometry(DR+0.006, 0.02, 8, 40, Math.PI).rotateX(up ? 0 : Math.PI).rotateY(Math.PI/2), drumM, grp, [x,0,z], 0.008);
  for (const s of [-1,1]) box(DL, 0.028, 0.028, rimM, grp, [0, 0, z + s*DR], 0.006); }
// grinder, sparks, cut line
const grinder = new THREE.Group(); scene.add(grinder); cyl(0.05, 0.26, toon('#e8b52e'), grinder, [0,0,0.2]).rotation.x = Math.PI/2; box(0.09,0.09,0.12, toon('#2c2b2e'), grinder, [0,0,0.38]); const disc = cyl(0.09, 0.016, toon('#c3c7cd'), grinder, [0,0,0.045], 0.006, 28); disc.rotation.z = Math.PI/2;
const cutLine = box(DL, 0.014, 0.014, new THREE.MeshBasicMaterial({ color: '#ffd24a' }), scene, [0,0,0], 0);
const sparks = Array.from({ length: 34 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.055, 0.008), new THREE.MeshBasicMaterial({ color: '#ffc53d' })); scene.add(m); return m; });
// spray can and paint mist
const can = new THREE.Group(); scene.add(can); cyl(0.038, 0.14, toon('#c9ced6'), can, [0,0,0]); cyl(0.04, 0.05, toon('#2c2b2e'), can, [0,0,0]); cyl(0.014, 0.03, toon('#2c2b2e'), can, [0,0.085,0]);
const mist = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 5), new THREE.MeshBasicMaterial({ color: '#2b2e36', transparent: true, opacity: 0.75 })); scene.add(m); return m; });
// steak
const steak = new THREE.Group(); scene.add(steak); ball(0.115, toon('#f3dccd'), steak, [0,0,0], 0.009, [1.3,0.3,0.95]); ball(0.098, toon('#c8423f'), steak, [0,0.008,0], 0, [1.28,0.33,0.93]); box(0.11,0.02,0.022, toon('#f3dccd'), steak, [0.015,0.038,0], 0).rotation.y = 0.5;
// sardine tin (the analogy)
const tin = new THREE.Group(); scene.add(tin); box(0.46,0.09,0.27, toon('#d8412f'), tin, [0,0,0]); box(0.42,0.02,0.23, toon('#f2c94c'), tin, [0,0.05,0], 0.004);
for (let i = 0; i < 4; i++) ball(0.04, toon('#b9c6d2'), tin, [-0.02,0.075,-0.078+i*0.052], 0.005, [3.6,0.5,0.55]); const peel = box(0.2,0.014,0.25, toon('#c9ced6'), tin, [0.2,0.12,0], 0.006); peel.rotation.z = 0.75; cyl(0.03,0.27, toon('#c9ced6'), tin, [0.29,0.19,0], 0.006).rotation.x = Math.PI/2;
const man = makeMan(scene), cat = makeCat(scene);
const burst = impacts(scene, [{ t: 0.9, stars: [0, 0.2, 0.35], starScale: 1.1, shards: [0, 0.35, 0.3], puffs: true }, { t: 6.08, stars: [0, 0.82, 0.2], starScale: 0.7, shards: [-0.08, 0.82, 0.1] }]);
const grillL = label(scene, 'PEMANGGANG', '#ffc52e', 1.2), lidL = label(scene, 'TUTUP', '#ff7fae', 1.3);
// ======================= chapters 2-11 =======================
const steel = toon('#aab2bc'), dark = toon('#33363d'), wood = toon('#c9853f'), rubber = toon('#22222a'), red = toon('#e0452f');
const F = [makeMan(scene, { shirt: '#3b82c4', crease: '#2c659a', jeans: '#4a4a55', hair: '#1f1612', skin: '#c98d66' }), makeMan(scene, { shirt: '#f0b429', crease: '#c79018', jeans: '#39516f', hair: '#2a1a10', skin: '#8d5a3c' }), makeMan(scene, { shirt: '#8a5ac2', crease: '#6b429b', jeans: '#3f5f9a', hair: '#a4492f' })];
const friendRoots = []; { let n = scene.children.length; }
// makeMan adds one group per person: remember them to show and hide
for (let i = scene.children.length - 1; friendRoots.length < 3 && i >= 0; i--) if (scene.children[i].isGroup && scene.children[i].children.length > 8) friendRoots.unshift(scene.children[i]);
// inside the drum
const coals = new THREE.Group(); drum.add(coals); const hotM = toon('#ff8a1e', { emissive: '#b83c00' }), ashM = toon('#bdb8b0');
const coalList = []; { const r = rng(21); for (let i = 0; i < 54; i++) coalList.push(mesh(new THREE.IcosahedronGeometry(0.045 + r()*0.02), hotM, coals, [-0.46 + r()*0.92, r()*0.04, -0.17 + r()*0.34], 0.006)); }
const ashHeap = ball(0.5, ashM, drum, [0, -0.31, 0], 0.006, [1, 0.12, 0.55]);
const liftGrate = new THREE.Group(); drum.add(liftGrate); for (let i = 0; i < 10; i++) cyl(0.008, 0.6, dark, liftGrate, [-0.45 + i*0.1, 0, 0], 0.004, 8).rotation.x = Math.PI/2;
const grate = new THREE.Group(); drum.add(grate); const rods = Array.from({ length: 11 }, (_, i) => cyl(0.011, 0.7, steel, grate, [-0.48 + i*0.096, 0, 0], 0.004, 8)); rods.forEach((r2) => r2.rotation.x = Math.PI/2);
const tabs = [-0.45, 0.45].flatMap((x) => [-0.3, 0.3].map((z) => box(0.07, 0.03, 0.06, toon('#f2b533'), drum, [x, -0.06, z], 0.005)));
const steakOf = () => { const g = new THREE.Group(); ball(0.115, toon('#f3dccd'), g, [0,0,0], 0.008, [1.3,0.3,0.95]); const m = ball(0.098, toon('#c8423f'), g, [0,0.008,0], 0, [1.28,0.33,0.93]); g.userData.m = m.material; return g; };
const meats = [-0.24, 0.24].map((x) => { const s2 = steakOf(); drum.add(s2); s2.position.set(x, 0, 0); return s2; });
const ribs = new THREE.Group(); drum.add(ribs); const ribM = toon('#7a2f1c'); for (let i = 0; i < 7; i++) { box(0.085, 0.05, 0.42, ribM, ribs, [-0.36 + i*0.12, 0, 0], 0.007); cyl(0.014, 0.52, toon('#f4ead8'), ribs, [-0.36 + i*0.12, 0, 0], 0.004, 8).rotation.x = Math.PI/2; }
// hinges, handle, glow
const hinges = [-0.33, 0.33].map((x) => { const g = new THREE.Group(); drum.add(g); box(0.15, 0.085, 0.022, steel, g, [0,0.048,0], 0.006); box(0.15, 0.085, 0.022, steel, g, [0,-0.048,0], 0.006); cyl(0.024, 0.17, dark, g, [0,0,-0.012], 0.005, 12).rotation.z = Math.PI/2; for (const d of [-0.04,0.04]) { ball(0.012, dark, g, [d,0.055,0.016], 0); ball(0.012, dark, g, [d,-0.055,0.016], 0); } g.userData.x = x; return g; });
const handle = new THREE.Group(); lid.add(handle); cyl(0.04, 0.55, wood, handle, [0,0,0.06], 0.008, 16).rotation.z = Math.PI/2; for (const x of [-0.24, 0.24]) box(0.035, 0.035, 0.09, dark, handle, [x,0,0.01], 0.005);
const glowM = new THREE.MeshBasicMaterial({ color: '#ff4a14', transparent: true, opacity: 0, depthWrite: false });
const glow = new THREE.Mesh(new THREE.CylinderGeometry(DR+0.03, DR+0.03, DL*0.92, 40, 1, true, 0, Math.PI).rotateZ(Math.PI/2), glowM); glow.position.z = DR; lid.add(glow);
// legs, ash can, vents, wheels, shelf, dial
const legs = new THREE.Group(); drum.add(legs); const legList = [-0.46, 0.46].flatMap((x) => [-0.24, 0.24].map((z) => cyl(0.032, 1, toon('#8b929c'), legs, [x, 0, z], 0.008, 12)));
const can2 = new THREE.Group(); drum.add(can2); cyl(0.13, 0.17, toon('#b9c2cc'), can2, [0,0,0], 0.008); mesh(new THREE.TorusGeometry(0.14, 0.012, 8, 30).rotateX(Math.PI/2), dark, can2, [0,0.085,0], 0.004); mesh(new THREE.TorusGeometry(0.11, 0.008, 6, 24, Math.PI), dark, can2, [0,0.085,0], 0.003);
const ashBits = Array.from({ length: 18 }, () => ball(0.018, ashM, scene, [0,0,0], 0.003));
const vent = (parent, y, z) => { const g = new THREE.Group(); parent.add(g); g.position.set(DL/2 + 0.028, y, z); g.rotation.y = Math.PI/2; const spin = new THREE.Group(); g.add(spin); mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 28).rotateX(Math.PI/2), steel, spin, [0,0,0], 0.008); for (let i = 0; i < 4; i++) ball(0.028, toon('#14141a'), spin, [Math.cos(i*1.571)*0.062, Math.sin(i*1.571)*0.062, 0.016], 0, [1,1,0.3]); box(0.028, 0.09, 0.03, red, spin, [0, 0.105, 0.012], 0.005); const hole = ball(0.075, toon('#0c0c10'), parent, [DL/2 + 0.008, y, z], 0, [0.15,1,1]); return { g, spin, hole }; };
const vLow = vent(base, -0.17, 0.02), vHigh = vent(lid, 0.17, DR);
const arrow = () => { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: '#49c4ff' }); mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.16, 10).rotateZ(-Math.PI/2), m, g, [0,0,0], 0.008); mesh(new THREE.ConeGeometry(0.07, 0.11, 14).rotateZ(-Math.PI/2), m, g, [0.13,0,0], 0.008); scene.add(g); return g; };
const arrows = Array.from({ length: 6 }, arrow);
const axle = cyl(0.022, 0.75, dark, drum, [0.46, 0, 0], 0.006, 12); axle.rotation.x = Math.PI/2;
const wheels = [-0.34, 0.34].map((z) => { const g = new THREE.Group(); scene.add(g); mesh(new THREE.TorusGeometry(0.13, 0.05, 14, 34), rubber, g, [0,0,0], 0.01); mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 24).rotateX(Math.PI/2), red, g, [0,0,0], 0.006); mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 16).rotateX(Math.PI/2), steel, g, [0,0,0], 0.004); for (let i = 0; i < 5; i++) ball(0.012, toon('#f4ead8'), g, [Math.cos(i*1.256)*0.055, Math.sin(i*1.256)*0.055, 0.028], 0); g.userData.z = z; return g; });
const planks = [0, 1, 2].map((i) => box(DL + 0.04, 0.035, 0.1, wood, drum, [0, 0.0, DR + 0.07 + i*0.108], 0.007));
const brackets = [-0.45, 0.45].map((x) => box(0.035, 0.035, 0.34, dark, drum, [x, -0.035, DR + 0.16], 0.005));
const plate = new THREE.Group(); scene.add(plate); cyl(0.16, 0.022, toon('#3b82c4'), plate, [0,0,0], 0.007, 30); const plateMeat = steakOf(); plate.add(plateMeat); plateMeat.position.y = 0.035; plateMeat.scale.setScalar(0.8); plateMeat.userData.m.color.set('#7a3520');
const tongs = new THREE.Group(); scene.add(tongs); for (const d of [-0.03, 0.03]) box(0.018, 0.3, 0.012, steel, tongs, [d, 0.08, 0], 0.004).rotation.z = d*2.4;
const chimney = new THREE.Group(); scene.add(chimney); mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.3, 24, 1, true), toon('#b9c2cc', { side: THREE.DoubleSide }), chimney, [0,0,0], 0.008); cyl(0.112, 0.03, dark, chimney, [0,-0.15,0], 0.005); mesh(new THREE.TorusGeometry(0.09, 0.016, 8, 24, Math.PI).rotateZ(-Math.PI/2).rotateY(Math.PI/2), wood, chimney, [0,0,-0.11], 0.005);
const falling = Array.from({ length: 24 }, () => mesh(new THREE.IcosahedronGeometry(0.035), hotM, scene, [0,0,0], 0.005));
const drill = new THREE.Group(); scene.add(drill); box(0.09, 0.09, 0.2, red, drill, [0,0,0.16], 0.008); box(0.06, 0.15, 0.07, dark, drill, [0,-0.1,0.2], 0.007); cyl(0.018, 0.14, steel, drill, [0,0,-0.01], 0.004, 10).rotation.x = Math.PI/2;
const dialMake = (parent, r2) => { const g = new THREE.Group(); parent.add(g); mesh(new THREE.CylinderGeometry(r2, r2, r2*0.3, 36).rotateX(Math.PI/2), steel, g, [0,0,0], 0.009); const face = canvasTex(256, 256, (c) => { c.fillStyle = '#fbf6e6'; c.fillRect(0,0,256,256); c.lineWidth = 22; for (const [a0, a1, col] of [[2.4, 3.7, '#3b82c4'], [3.7, 5.6, '#4caf50'], [5.6, 7.0, '#e0452f']]) { c.strokeStyle = col; c.beginPath(); c.arc(128,128,96,a0,a1); c.stroke(); } c.strokeStyle = '#231a17'; c.lineWidth = 6; for (let i = 0; i < 11; i++) { const a = 2.4 + i*0.46; c.beginPath(); c.moveTo(128+Math.cos(a)*78,128+Math.sin(a)*78); c.lineTo(128+Math.cos(a)*108,128+Math.sin(a)*108); c.stroke(); } }); const f2 = new THREE.Mesh(new THREE.CircleGeometry(r2*0.86, 40), new THREE.MeshBasicMaterial({ map: face })); f2.position.z = r2*0.16; g.add(f2); const needle = new THREE.Group(); box(r2*0.09, r2*0.72, r2*0.04, red, needle, [0, r2*0.3, 0], 0.003); ball(r2*0.1, dark, needle, [0,0,0], 0.003); needle.position.z = r2*0.2; g.add(needle); return { g, needle }; };
const gauge = dialMake(lid, 0.12); gauge.g.position.set(0, 0.36, DR + 0.27); gauge.g.rotation.x = -0.75;
const inset = new THREE.Group(); scene.add(inset); const big = dialMake(inset, 0.34); big.g.position.x = 0.32;
const coil = new THREE.Group(); inset.add(coil); coil.position.set(-0.36, 0, 0); { const pts = Array.from({ length: 200 }, (_, i) => { const a = i*0.25, rr = 0.04 + i*0.0013; return V(Math.cos(a)*rr, Math.sin(a)*rr, 0); }); mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.02, 9), toon('#f29a2e', { emissive: '#7a3000' }), coil, [0,0,0], 0.006); } box(0.4, 0.035, 0.035, steel, inset, [-0.05, 0, -0.04], 0.005);
// fire under the drum, scorched lawn, smoke
const flameM = [new THREE.MeshBasicMaterial({ color: '#ff7a1a' }), new THREE.MeshBasicMaterial({ color: '#ffd23a' })];
const flames = Array.from({ length: 22 }, (_, i) => mesh(new THREE.LatheGeometry([[0.001,0],[0.06,0.015],[0.085,0.075],[0.066,0.15],[0.038,0.23],[0.016,0.3],[0.001,0.36]].map((p) => new THREE.Vector2(...p)), 14), flameM[i % 2], scene, [0,0,0], 0.007));
const scorch = new THREE.Mesh(new THREE.CircleGeometry(0.75, 30).rotateX(-Math.PI/2), toon('#4a3a22')); scorch.position.y = 0.006; scorch.receiveShadow = true; scene.add(scorch);
const fumes = smoke(scene, '#d9dce2', 10), black = smoke(scene, '#4b4744', 9, 0.085), hand = smoke(scene, '#ffffff', 6, 0.03);
// warning drums
const bad = [['#c3ccd4', 'GALVANIS', -0.62], ['#f2c32e', 'BAHAN KIMIA', 0.62]].map(([col, text, x]) => { const g = new THREE.Group(); scene.add(g); mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.68, 32), toon(col), g, [0,0.34,0], 0.012); for (const y of [0.02, 0.23, 0.45, 0.66]) mesh(new THREE.TorusGeometry(0.275, 0.016, 8, 40).rotateX(Math.PI/2), toon('#6d747c'), g, [0,y,0], 0.005);
  const tag = label(g, text, '#ffffff', 0.62); tag.position.set(0, 0.35, 0.3); const cross = new THREE.Group(); g.add(cross); cross.position.set(0, 0.85, 0.3); for (const a of [0.785, -0.785]) box(0.42, 0.075, 0.05, red, cross, [0,0,0], 0.009).rotation.z = a; g.userData = { x, cross }; return g; });
drum.userData.keep = [[-0.54, 0, 0.3], [0.54, 0, 0.3]]; tin.userData.keep = [[-0.23, 0, 0], [0.29, 0.15, 0]];   // never cut in wide shots
const words3d = [['ENGSEL', '#7fd4ff', 17.45, 18.5, 1.05], ['KAKI', '#8fe36b', 24.5, 25.4, 2.05], ['PEGANGAN', '#ffb35c', 32.75, 33.8, 1.5], ['PENAMPUNG ABU', '#ffe14d', 42.35, 43.7, 1.5], ['VENTILASI', '#7fd4ff', 52.4, 53.7, 1.5], ['JERUJI', '#ff9a7a', 61.85, 63.4, 2.02], ['RODA', '#ff8fbd', 72.8, 73.8, 1.55], ['RAK', '#8fe36b', 79.3, 80.3, 1.55], ['TERMOMETER', '#ffc52e', 98.0, 99.2, 1.6],
  ['41 KG', '#ffc52e', 64.3, 66.3, 1.95], ['KERING', '#ff9a4d', 85.15, 86.35, 2.0], ['MENTAH', '#ff7fae', 86.4, 87.5, 2.0]].map(([tx, col, a, b, y]) => ({ l: label(scene, tx, col, Math.max(0.95, Math.min(1.35, 0.3 + tx.length*0.085))), a, b, y }));
const burst2 = impacts(scene, [{ t: 14.15, stars: [0.3, 0.2, 0.6], starScale: 0.8, shards: [0.3, 0.2, 0.5], puffs: true }, { t: 23.55, stars: [0, 0.15, 0.35], starScale: 0.8, shards: [0, 0.2, 0.3], puffs: true }, { t: 100.55, stars: [-0.62, 0.2, 1.0], starScale: 0.6, shards: [-0.62, 0.3, 0.9] }, { t: 101.75, stars: [0.62, 0.2, 1.0], starScale: 0.6, shards: [0.62, 0.3, 0.9] }]);

function chapters(t, P, held) {
  const win = (a, b, f = 0.25) => k(t, a, a+f) * (1 - k(t, b-f, b));
  const fly = (o, at, from, to, d = 0.45) => { const u = k(t, at, at+d); o.visible = t >= at; o.position.set(from[0] + (to[0]-from[0])*u, from[1] + (to[1]-from[1])*u + Math.sin(u*Math.PI)*0.35, from[2] + (to[2]-from[2])*u); o.scale.setScalar(Math.max(0.01, back(t, at, 0.3))); return u; };
  // where the drum is: height on its legs, sideways travel, turn to show the back or the end
  const raise = k(t, 22.9, 23.55), dx = drumX(t), yaw = Math.PI*(k(t,15.65,16.15) - k(t,18.25,18.8)) - 1.2*(k(t,47.6,48.3) - k(t,53.3,53.9)) - 0.95*(k(t,94.9,95.4) - k(t,97.7,98.2));
  if (t > 9.9) { drum.position.x += dx; drum.position.y = DR + raise*0.42 + (t > 66.4 && t < 68.6 ? 0.07*win(66.4, 68.6, 0.35) + Math.abs(Math.sin(t*9))*0.012 : 0); drum.rotation.y = yaw; drum.rotation.z = (t > 23.5 && t < 24.2 ? Math.sin((t-23.5)*22)*0.04*(1-(t-23.5)/0.7) : 0) + (t > 64.2 && t < 65.1 ? Math.sin(t*26)*0.012 : 0); }
  // lid: open/close angle, and the loose lid that is held, dropped and put back
  if (t > 9.9) {
    const A = [[9.9,1.5],[10.3,1.5],[10.6,0],[18.7,0],[19.15,1.65],[25.3,1.65],[25.8,0],[33.8,0],[34.35,1.65],[43.9,1.65],[44.45,0],[54.1,0],[54.6,1.65],[63.6,1.65],[64.0,0],[73.9,0],[74.4,1.65],[80.9,1.65],[81.45,0],[85.0,0],[85.35,1.45],[87.5,1.45],[87.95,0],[110,0]];
    let i = 0; while (i < A.length - 2 && A[i+1][0] <= t) i++; const a = A[i][1] + (A[i+1][1] - A[i][1])*k(t, A[i][0], A[i+1][0]);
    const up = k(t, 10.55, 11.25), fall = k(t, 13.55, 14.15), ret = k(t, 14.95, 15.55), free = up*(1-ret);
    const hold = V(Math.sin(t*14)*0.012*win(12, 13.6), 0.78 - 0.07*k(t,12,13.5) + Math.sin(t*3)*0.015, -0.5), ground = V(0.3, -0.33, 0.62), pos = hold.lerp(ground, fall*fall);
    hinge.position.set(pos.x*free, pos.y*free, -DR + (pos.z - DR + DR)*free + (free ? 0 : 0)); hinge.position.z = -DR*(1-free) + (pos.z - DR)*free; hinge.rotation.set(-a + 0.12*fall*free, 0, (0.08*win(12.6,13.7) + 0.22*fall)*free);
  }
  // hinges
  hinges.forEach((h, i) => { const at = 16.35 + i*0.45; const u = fly(h, at, [h.userData.x*3, 0.5, -DR - 0.9], [h.userData.x, 0, -DR - 0.022]); h.visible = t >= at; h.rotation.z = (1-u)*3; });
  // coals, ash, grates
  const lit = k(t, 19.5, 20.3), die = k(t, 34.6, 36.4)*(1-k(t,39.6,40.6)) + k(t, 44.6, 46.8)*(1-k(t,50.8,51.8));
  coals.visible = t > 19.45; const lift = k(t, 37.2, 38.2); coals.position.y = -0.26 + 0.1*lift; liftGrate.visible = t > 37.1; liftGrate.position.y = -0.215 + 0.1*lift - 0.05*(1-lift); liftGrate.position.z = (1-k(t,37.0,37.5))*0.8;
  coalList.forEach((c, i) => { const n = (i*0.618) % 1; c.material = die > n ? ashM : hotM; c.scale.setScalar(Math.max(0.01, k(t, 19.5 + n*0.7, 19.7 + n*0.7))*(1 + Math.sin(t*7 + i)*0.05)); });
  ashHeap.visible = t > 34.6 && t < 40.2; ashHeap.scale.set(1, Math.max(0.05, k(t,34.6,36.5)*(1-k(t,39.0,40.0))), 1);
  // fire on the lawn until the legs lift the drum away
  const blaze = k(t, 20.55, 21.1)*(1 - k(t, 22.9, 23.6)); scorch.visible = t > 20.5; scorch.scale.setScalar(0.25 + 0.75*k(t,20.5,21.8));
  flames.forEach((f2, i) => { const a = i*2.4, rr = 0.38 + (i % 5)*0.07, fl = 0.7 + 0.45*Math.abs(Math.sin(t*9 + i*1.9)); f2.visible = blaze > 0.02; f2.position.set(Math.cos(a)*rr*1.15, 0.0, Math.sin(a)*rr*0.75 + 0.12); f2.scale.set(blaze*1.15, blaze*fl*(i % 2 ? 0.85 : 1.25), blaze*1.15); f2.rotation.z = Math.sin(t*6 + i)*0.18; });
  // pouring the chimney starter
  chimney.visible = t > 18.8 && t < 20.7; chimney.position.copy(held.r).lerp(held.l, 0.5).add(V(0, 0.02, 0.05)); chimney.rotation.set(1.95*k(t,19.25,19.7), 0, 0);
  falling.forEach((c, i) => { const u = (t*1.9 + i/24) % 1; c.visible = t > 19.5 && t < 20.4; const from = chimney.position; c.position.set(from.x + (dx - from.x)*u + ((i*7)%5-2)*0.05*u, from.y - 0.05 - u*u*(from.y - drum.position.y + 0.15), from.z + 0.1 + u*(0.05 - from.z)); c.rotation.set(u*9, u*7, 0); });
  // hot lid, sore fingers, the wooden handle
  glowM.opacity = 0.5*k(t,26.4,28.0)*(1-k(t,32.4,33.8)) + Math.sin(t*5)*0.02; glow.visible = glowM.opacity > 0.03;
  hand(t, win(28.75, 30.1), held.r.x, held.r.y, held.r.z, 0.35);
  handle.visible = t >= 30.45; const hu = k(t, 30.45, 31.0); handle.position.set((1-hu)*-0.9, 0.16 + (1-hu)*0.5, 2*DR - 0.03 + (1-hu)*0.5); handle.rotation.set(0, 0, (1-hu)*2.5);
  // legs, ash catcher, falling ash
  legs.visible = t > 22.2; const lu = k(t, 22.2, 23.1); legList.forEach((l, i) => { const len = 0.55; l.scale.y = len; l.position.y = -DR + 0.1 - len/2 - (1-lu)*(i % 2 ? 0.6 : 0.9); l.position.x = (i < 2 ? -0.46 : 0.46)*(1 + (1-lu)*1.8); l.visible = t > 22.2 + i*0.12; });
  can2.visible = t >= 40.3; const cu2 = k(t, 40.3, 40.95); can2.position.set((1-cu2)*0.9, -DR - 0.12 - (1-cu2)*0.15, (1-cu2)*0.7); can2.scale.setScalar(Math.max(0.01, back(t,40.3,0.3)));
  ashBits.forEach((b, i) => { const u = (t*1.6 + i/18) % 1; b.visible = t > 39.0 && t < 42.0; b.position.set(dx + ((i*5)%7-3)*0.025, drum.position.y - DR - 0.02 - u*(t > 40.8 ? 0.1 : 0.45), ((i*3)%5-2)*0.03); });
  // vents and air
  for (const [v, at, at2] of [[vLow, 48.4, 50.55], [vHigh, 49.2, 51.2]]) { v.hole.visible = t >= at; v.hole.scale.setScalar(Math.max(0.01, back(t, at, 0.25))); v.g.visible = t >= at2; const u = k(t, at2, at2+0.45); v.g.position.x = DL/2 + 0.028 + (1-u)*0.5; v.spin.rotation.z = (t > 95 && t < 97.6 && v === vLow) ? 0.78*(1 - k(t,95.5,96.0) + k(t,97.35,97.6)) : (1-u)*6 + (t < 54 ? Math.sin(t*3.2)*0.8 : 0.75); }
  drill.visible = (t > 48.0 && t < 49.7) || (t > 87.9 && t < 89.6);
  if (t < 60) { const up = k(t, 48.7, 49.05); const tgt = V(dx + Math.sin(-1.2)*0.02, drum.position.y - 0.17 + 0.34*up, 0); drill.position.set(tgt.x - 0.03, tgt.y, DL/2 + 0.14 + Math.abs(Math.sin(t*3.9))*0.05); drill.rotation.set(0, 0.0, Math.sin(t*70)*0.03); }
  else { drill.position.set(dx, drum.position.y + 0.36, DR + 0.42 - 0.12*win(88.2, 89.2)); drill.rotation.set(-0.5, 0, Math.sin(t*70)*0.03); }
  const blocked = win(45.5, 47.5), flow = win(49.6, 53.6);
  arrows.forEach((a, i) => { const u = (t*0.9 + i/6) % 1; a.visible = blocked > 0.05 || flow > 0.05;
    if (blocked > 0.05) { const side = i % 2 ? 1 : -1, rowY = 0.3 + (i % 3)*0.28; a.position.set(side*(1.15 - 0.28*Math.sin(u*Math.PI)), rowY + 0.15, 0.3); a.rotation.set(0, side > 0 ? Math.PI : 0, 0); a.scale.setScalar(blocked); }
    else if (i < 3) { a.position.set(-0.85 + u*0.72, drum.position.y - 0.45 + u*0.28 + (i - 1)*0.09, 0.85 - u*0.2); a.rotation.set(0, 0, 0.37); a.scale.setScalar(flow*(1 - k(u,0.75,1)) + 0.01); }
    else { a.position.set(((i*5)%3 - 1)*0.1, drum.position.y + 0.2 + u*0.6, 0.75); a.rotation.set(0, 0, Math.PI/2); a.scale.setScalar(flow*(1 - k(u,0.7,1)) + 0.01); } });
  // meat on the coals, then on the grate; ribs behind a closed lid
  tabs.forEach((tb, i) => { tb.visible = t > 58.0 + i*0.18; tb.scale.setScalar(Math.max(0.01, back(t, 58.0 + i*0.18, 0.25))); });
  grate.visible = t > 58.8; rods.forEach((r2, i) => { const at = 58.9 + i*0.19; r2.visible = t > at; const u = k(t, at, at+0.3); r2.position.y = -0.045 + (1-u)*0.6; r2.position.z = (1-u)*0.3; });
  const onCoals = t > 54.7 && t < 58.3, grilled = t > 61.3 && t < 80.9;
  meats.forEach((m, i) => { m.visible = onCoals || grilled; const land = k(t, 54.7 + i*0.25, 55.2 + i*0.25); m.position.y = onCoals ? -0.2 + (1-land)*0.8 : -0.015 + (t < 62.1 ? (1 - k(t,61.3,61.8))*0.7 : 0); m.userData.m.color.set('#c8423f').lerp(new THREE.Color(onCoals ? '#17100c' : '#7a3520'), onCoals ? k(t,55.4,56.7) : k(t,62.2,63.4)); });
  black(t, win(55.6, 58.4, 0.5), dx, drum.position.y - 0.05, 0.05, 0.9);
  ribs.visible = (t > 80.6 && t < 87.6); ribs.position.y = -0.02; ribM.color.set(t < 86.3 ? '#8a3a1e' : '#e88a93'); if (t > 84.9 && t < 86.3) ribM.color.set('#2a150c');
  fumes(t, (1 - Math.min(1, win(52.2, 54.0) + win(61.6, 63.6) + win(64.1, 66.5) + win(94.1, 98.2))) * Math.max(win(19.8, 25.5), win(34.3, 36.6), win(44.4, 45.6), win(51.6, 54.0)*0.8, win(61.4, 68.4), win(74.3, 81), win(87.4, 94)*0.7, win(94.3, 96.3)) * (1 - 0.6*die), dx - 0.15, drum.position.y + 0.05 + (DR - 0.03)*(1 - Math.min(1, -hinge.rotation.x/1.2)), -0.05);
  // wheels and three friends
  axle.visible = t > 69.2; axle.position.set(0.46, -DR - 0.28, (1 - k(t,69.2,69.9))*1.0);
  wheels.forEach((w, i) => { const at = 71.2 + i*0.45, u = k(t, at, at+0.6); w.visible = t > at; const wx = dx + 0.46 + (1-u)*1.3; w.position.set(wx, 0.19, w.userData.z + (w.userData.z > 0 ? 0.03 : -0.03)); w.rotation.z = -(wx)*6 - (1-u)*4; });
  F.forEach((man2, i) => {
    const spot = [[-1.0, 0.05, Math.PI/2], [1.0, 0.0, -Math.PI/2], [0.75, -0.95, -0.35]][i], from = [[-2.7, 0.3], [2.6, 0.2], [2.4, -1.4]][i];
    const come = k(t, 64.7 + i*0.15, 66.2 + i*0.15), leave = k(t, 68.55 + i*0.1, 69.7 + i*0.1), wlk = come*(1-leave), moving = (come > 0.02 && come < 0.98) || (leave > 0.02 && leave < 0.98), sw = Math.sin(t*10 + i*2);
    const show = t > 64.7 && t < 69.75; friendRoots[i].visible = show; if (!show) return;
    const fx = from[0] + (spot[0] + dx*k(come, 0.5, 1) - from[0])*wlk, fz = from[1] + (spot[1] - from[1])*wlk, g2 = k(come, 0.78, 1)*(1 - k(leave, 0, 0.25)), mixA = (a, b) => a.map((v, j) => v + (b[j] - v)*g2);
    const step = (s) => [s*0.14, 0.05 + (moving ? Math.max(0, s*sw)*0.13 : 0), moving ? s*sw*0.25 : 0];
    const go = Math.atan2(spot[0]-from[0], spot[1]-from[1]), turnTo = (a, b, u) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a))*u;
    const yaw = turnTo(turnTo(go, spot[2], k(come, 0.7, 1)), go + Math.PI, k(leave, 0, 0.3));
    const armW = moving ? sw*0.25 : 0;
    man2({ x: fx, z: fz, yaw, lh: mixA([0.3, 0.82, armW + 0.05*(moving ? 0 : 1)], [0.2, 0.86, 0.46]), rh: mixA([-0.3, 0.82, -armW + 0.05*(moving ? 0 : 1)], [-0.2, 0.86, 0.46]), lean: 0.04 + 0.26*g2, crouch: Math.abs(sw)*0.02*(1 - g2) + g2*(0.16 + Math.sin(t*9 + i)*0.01), lf: step(1), rf: step(-1), mouth: 0.3*g2, frown: g2 > 0.5 ? 1 : 0, brow: 0.3 - 0.9*g2, blink: ((t + i*0.7) % 2.3) < 0.1 });
  });
  // plate, tongs, planks
  plate.visible = t > 73.9 && t < 99.2; if (t < 79.0) plate.position.copy(held.l).add(V(0, 0.03, 0.05)); else { const u = k(t,79.0,79.5); const to = V(dx - 0.33, drum.position.y + 0.035, DR + 0.18); plate.position.copy(held.l).lerp(to, u); if (u >= 1) plate.position.copy(to); } plate.rotation.z = Math.sin(t*9)*0.09*win(75.2, 77.0);
  tongs.visible = t > 74.3 && t < 77.3; tongs.position.copy(held.r).add(V(0, 0, 0.04)); tongs.rotation.set(1.1, 0, -0.3 + Math.sin(t*8)*0.15);
  planks.forEach((pl, i) => { const at = 77.45 + i*0.4, u = k(t, at, at+0.45); pl.visible = t > at; pl.position.set((1-u)*(i % 2 ? 1.6 : -1.6), 0.0 + (1-u)*0.4, DR + 0.07 + i*0.108); pl.rotation.z = (1-u)*1.2; });
  brackets.forEach((b) => { b.visible = t > 78.7; });
  // the gauge, and the cut-away of what is inside it
  gauge.g.visible = t >= 89.7; gauge.g.scale.setScalar(Math.max(0.01, back(t, 89.7, 0.35)));
  const heat = t < 91.7 ? -1.9 : t < 94.3 ? -1.9 + 3.0*k(t,91.9,93.9) : t < 96.45 ? 1.9 - 2.0*k(t,95.4,96.3) : t < 97.45 ? -1.9 : -1.9 + 2.0*k(t,97.5,98.4);
  gauge.needle.rotation.z = -heat + Math.sin(t*11)*0.04; big.needle.rotation.z = -heat + Math.sin(t*13)*0.04; coil.rotation.z = -heat*0.9 - t*0.3;
  const iu = back(t, 90.75, 0.35)*(1 - k(t, 93.95, 94.3)); inset.visible = iu > 0.01; inset.scale.setScalar(Math.max(0.01, iu)); inset.position.set(0, 1.9 + Math.sin(t*3)*0.02, 0.25);
  // words
  words3d.forEach(({ l, a, b, y }) => { const u = back(t, a, 0.3), d = k(t, b-0.25, b); l.visible = t > a && d < 1; l.position.set(dx*0.6 + (y === 1.75 ? 0.22 : 0), y - 0.55*(1-u) - 0.5*d + Math.sin(t*5)*0.012, -0.3); l.scale.set(Math.max(0.01, 1 - d), Math.max(0.05, 0.4 + 0.6*u), 1); l.rotation.set(0, Math.sin(t*2.2)*0.13, (1-u)*-0.12); });
  // the two drums never to use
  bad.forEach((g, i) => { const at = 100.2 + i*1.2, u = clamp((t - at)/0.35); g.visible = t > at; g.position.set(g.userData.x*1.06, (1 - u*u)*2.6, 0.55); g.rotation.z = (1-u)*(i ? -0.5 : 0.5); g.userData.cross.visible = t > at + 0.5; g.userData.cross.scale.setScalar(Math.max(0.01, back(t, at+0.5, 0.25))); });
  burst2(t);
  G.vx = dx; drum.updateMatrixWorld(true); G.gauge = gauge.g.getWorldPosition(V(0,0,0)).toArray();
  xray(drum, t > 45.2 && t < 47.5, [coals, ashHeap, liftGrate, hinges[0], hinges[1], handle, legs, can2]);
}
TRACK = springTrack(target, FRAMES + 1, FPS);
return (f) => {
  const t = f / FPS, P = pose(t, f), held = man(P);
  // drum: drops in, is painted, gets knocked, is cut open
  const fall = clamp((t - 0.35) / 0.55), bounce = t > 0.9 ? Math.abs(Math.sin((t-0.9)*13)) * 0.22 * Math.max(0, 1 - (t-0.9)*2.4) : 0;
  const knock = [4.45, 4.72, 6.08].reduce((s, a) => s + (t > a && t < a+0.25 ? Math.sin((t-a)*50)*0.012*(1-(t-a)*4) : 0), 0);
  drum.position.set(knock, DR + (1 - fall*fall)*4 + bounce, 0); drum.visible = t > 0.35; drum.rotation.z = (1-fall)*0.5 + (t > 0.9 ? Math.sin((t-0.9)*16)*0.05*Math.max(0, 1-(t-0.9)*2) : 0);
  const squash = t > 0.9 && t < 1.15 ? Math.sin((t-0.9)/0.25*Math.PI)*0.08 : 0; drum.scale.set(1+squash*0.5, 1-squash, 1+squash*0.5);
  paintU.value = -0.75 + 1.5 * clamp((t - 1.52) / 0.9);
  const open = k(t, 8.45, 9.15); whole.visible = t < 8.35; base.visible = hinge.visible = !whole.visible; hinge.rotation.x = -1.5 * open + (t > 9.15 ? Math.sin((t-9.15)*14)*0.06*Math.max(0,1-(t-9.15)*2) : 0);
  // hand-held things
  const local = (a) => V(P.x + a[0], a[1], P.z + a[2]);
  can.visible = t > 1.35 && t < 2.5; can.position.copy(held.r).add(V(0, 0.0, 0.02)); can.rotation.set(0.7, 0, (held.r.x - P.x)*-0.5);
  mist.forEach((m, i) => { const u = (t*3.2 + i*0.137) % 1; m.visible = t > 1.5 && t < 2.42; m.position.copy(can.position).add(V((((i*37)%11)/11 - 0.5)*0.22*u, -0.16*u + (((i*17)%7)/7 - 0.5)*0.18*u, 0.1*(1-u) - 0.2*u)); m.scale.setScalar(0.5 + u*1.4); });
  // steak: in the hand, thrown, bounces off the closed drum, taken by the cat
  const hit = V(-0.08, DR*2 + 0.05, 0.08), land = V(0.82, 0.045, 0.55);
  steak.visible = t >= 4.85; steak.rotation.set(0,0,0); steak.scale.setScalar(back(t, 4.85, 0.25) || 0.01);
  if (t < 5.66) { steak.position.copy(held.r).add(V(0, 0.02, 0.03)); if (t > 5.5) (steak.userData.from ??= V(0,0,0)).copy(steak.position); }
  else if (t < 6.08) { const u = (t-5.66)/0.42, from = (steak.userData.from ??= V(-0.1, 1.34, -0.1)); steak.position.copy(from).lerp(hit, u); steak.position.y += Math.sin(u*Math.PI)*0.35; steak.rotation.set(u*9, 0, u*6); }
  else if (t < 6.6) { const u = (t-6.08)/0.52; steak.position.copy(hit).lerp(land, u); steak.position.y = hit.y*(1-u*u) + land.y*u*u + Math.sin(u*Math.PI)*0.45; steak.rotation.set(u*7, u*3, 0); }
  else steak.position.copy(land);
  // the cat: comes from the right, grabs it, trots off in front of the drum
  const come = clamp((t-6.2)/1.15), ce = come*come*(3-2*come), go = Math.max(0, t - 7.95); cat.g.visible = t > 6.2 && t < 10;
  const at0 = V(1.75, 0, -1.5), pick = V(1.13, 0, 0.55);
  if (go <= 0) { cat.g.position.copy(at0).lerp(pick, ce); cat.g.position.y = Math.abs(Math.sin(come*Math.PI*3))*0.05*(1-come); cat.g.rotation.y = 1.9 + (Math.PI - 1.9)*k(t,6.9,7.35); }
  else { cat.g.position.set(pick.x - go*1.25 - go*go*0.5, Math.abs(Math.sin(go*11))*0.07, pick.z + go*0.28); cat.g.rotation.y = Math.PI + Math.min(0.3, go*0.6); }
  const sniff = k(t,7.36,7.55) * (1 - k(t,7.72,7.9)); cat.update(t, come < 1 || go > 0, sniff);
  if (t > 7.6) { const m = V(cat.mouthPos.x, cat.mouthPos.y - 0.05 - 0.14*sniff, 0).applyAxisAngle(V(0,1,0), cat.g.rotation.y).add(cat.g.position); steak.position.copy(m); steak.rotation.set(0.5, cat.g.rotation.y, 0.25); steak.visible = cat.g.visible; }
  // cutting along the front
  const cu = clamp((t - 7.2) / 1.1), cutting = t > 7.05 && t < 8.4; grinder.visible = cutting; const cx = -DL/2 + DL*cu;
  grinder.position.set(cx + (t < 7.2 ? -(7.2-t)*2 : 0), DR + Math.sin(t*90)*0.004, DR + 0.02 + (t > 8.3 ? (t-8.3)*3 : 0)); disc.rotation.x = t*40;
  cutLine.visible = t > 7.2 && t < 8.45; cutLine.scale.x = Math.max(0.001, cu); cutLine.position.set(-DL/2 + DL*cu/2, DR, DR + 0.016);
  sparks.forEach((s, i) => { const u = (t*4.5 + i*0.071) % 1, a = -0.2 - ((i*13)%17)/17*1.5; s.visible = t > 7.2 && t < 8.3; s.position.set(cx - 0.05 - u*0.45*Math.cos(a*0.6), DR + u*Math.sin(a)*0.25 - u*u*0.3 + 0.08*u, DR + 0.05 + u*(((i*7)%5)/5)*0.35); s.rotation.z = 1.2 + u; });
  // analogy and words
  const tu = back(t, 8.05) * (1 - k(t, 9.0, 9.2)); tin.visible = tu > 0.01; tin.position.set(0.52, 1.62 + Math.sin(t*5)*0.02, 0.15); tin.scale.setScalar(Math.max(0.01, tu*1.15)); tin.rotation.set(0.45, -0.35 + Math.sin(t*2)*0.15, 0.1);
  for (const [l, a, b, y] of [[grillL, 2.4, 3.3, 1.02], [lidL, 9.18, 10.6, 1.62]]) { const u = back(t, a, 0.3), d = k(t, b, b+0.3); l.visible = t > a && d < 1; l.position.set(0, y - 0.6*(1-u) - 0.8*d + Math.sin(t*5)*0.012, -0.28); l.scale.set(1 + 0.18*(1-u), Math.max(0.05, 0.4 + 0.6*u), 1); l.rotation.set(0, Math.sin(t*2.2)*0.14, (1-u)*-0.12); }
  burst(t);
  if (t > 9.9) { grinder.visible = cutLine.visible = tin.visible = steak.visible = can.visible = false; lidL.visible = lidL.visible && t < 10.6; }
  chapters(t, P, held);
};
}
