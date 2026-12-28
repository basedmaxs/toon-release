// Catalogue of the v0.4 features (not a narrated story): two zones, reusable actors, HUD, inset card, x-ray, rain, night.
import { THREE, toon, box, ball, k } from './kit.js';
import { makeActor } from './actions.js';
import { platform, room } from './diorama.js';
import { weather } from './weather.js';
import { xray } from './xray.js';
import { label, smoke } from './fx.js';
const A = [2.0,2.3,5.6, 0.1,0.55,0, 0], B = [9.3,2.2,5.0, 8,0.85,-0.3, 0];
const REF = {};
export const settings = {
  yard: false, sky: '#b7a3dd',
  camera: { beats: false, keys: [[0,[2.8,2.6,7.0, 0,0.5,0, -2]],[1.6,A],[3.2,[-1.6,1.9,4.6, -0.2,0.75,0, 1.5]],[4.6,[0.5,2.2,5.6, 0.35,0.75,0, 0]],[5.3,B,{whip:true}],[7.0,[7.0,2.0,4.4, 7.8,0.95,-0.4, -1.5]],[8.6,[8.7,1.9,4.2, 8.2,0.9,-0.3, 1.5]],[9.8,[8,2.6,6.0, 8,0.8,-0.3, 0]],
    [10.5,[2.4,1.7,3.2, 1.0,0.55,0.2, 0],{whip:true}],[13.0,[2.9,1.75,3.1, 1.0,0.55,0.2, 1]],[13.7,[0.6,2.7,7.0, 0.2,0.6,0, 0],{whip:true}],[16.5,[-1.8,2.3,6.0, 0,0.6,0, -1]],[17.2,[8.6,2.4,6.2, 7.9,0.85,-0.1, 0],{whip:true}],[20,[7.4,2.2,5.0, 7.8,0.95,-0.1, 1]]], shake: [[1.05, 0.04], [11.0, 0.015]] },
  hud: [
    { type: 'skip', t0: 2.2, t1: 3.7, text: '10 MENIT', xy: [0.3, 0.14] }, { type: 'check', t0: 4.0, t1: 4.9, at: [0.9, 1.1, 0.2] },
    { type: 'counter', t0: 5.6, t1: 7.4, at: [8.6, 2.05, -0.8], n: (t) => (t < 6.5 ? 1 : 2) }, { type: 'bubble', t0: 7.6, t1: 9.0, at: [7.3, 2.0, -0.3], text: 'PANAS!' }, { type: 'value', t0: 8.4, t1: 9.9, at: [8.6, 1.95, -0.4], big: '40°C', small: '104°F', color: '#ff7a3d' },
    { type: 'spot', t0: 11.0, t1: 12.9, at: [0.9, 0.35, 0.2], r: 280 }, { type: 'arrow', t0: 11.3, t1: 12.8, at: [0.9, 0.88, 0.2], angle: 90 }, { type: 'spin', t0: 11.9, t1: 13.2, at: [0.9, 0.36, 0.2], r: 190 },
    { type: 'cross', t0: 14.2, t1: 15.2, at: [-0.9, 1.9, 0] }, { type: 'rewind', t0: 15.4, t1: 16.3, xy: [0.5, 0.12] },
  ],
  pip: [{ t0: 11.4, t1: 13.3, pos: [0.9, 0.6, 1.5], look: [0.9, 0.35, 0.2], fov: 26, xy: [0.73, 0.18], title: 'ISI KOTAK' }],
  grades: [{ t0: 16.4, t1: 20.5, color: '#3a3f8f', alpha: 0.55, fade: 0.8 }],
};
export function create(scene, FPS, FRAMES) {
  const seconds = FRAMES / FPS;
  platform(scene, { x: 0, w: 5, d: 4.2 }); room(scene, { x: 8, w: 4, d: 3 });
  for (const [x, z, r] of [[-1.9,-1.4,0.34],[-1.55,-1.6,0.26],[2.0,-1.5,0.3]]) ball(r, toon('#56a544'), scene, [x, r*0.8, z], 0.014, [1,0.85,1]);
  box(1.2, 0.5, 0.6, toon('#c5433a'), scene, [8.6, 0.25, -0.8]); box(1.2, 0.55, 0.16, toon('#c5433a'), scene, [8.6, 0.75, -1.05]);
  const man = makeActor(scene, { fps: FPS, seconds, path: [[0,-2.2,0.4],[2.0,-0.3,0.2],[3.9,-0.3,0.2],[5,-0.3,0.2],[9.0,-0.3,0.2],[10.0,-0.75,-0.35],[14.0,-0.9,0.1],[20,-0.9,0.1]], facing: 0.15,
    acts: [[0,'rest','smile'],[2.3,'work','effort'],[3.8,'present','happy'],[4.9,'rest'],[9.9,'rest'],[10.6,'think'],[12.0,'point','surprise'],[13.5,'rest'],[14.2,'headHands','surprise'],[15.6,'shrug','sad'],[17.5,'phone','smile']] });
  const woman = makeActor(scene, { fps: FPS, seconds, phase: 1.7, look: { shirt: '#f0a92e', crease: '#c9861a', jeans: '#3b3f55', hair: '#6a3a1f', long: true, scale: 0.95 },
    path: [[0,7.0,0.3],[5.2,7.0,0.3],[6.8,7.7,-0.1],[20,7.7,-0.1]], facing: 0.2, acts: [[0,'rest','smile'],[5.6,'think'],[7.6,'flinch','surprise'],[9.0,'lookDown','sad'],[16.6,'cheer','happy']] });
  // a crate with something inside: the x-ray shows it
  const crate = new THREE.Group(); crate.position.set(0.9, 0.35, 0.2); scene.add(crate);
  const shell = [box(0.7,0.7,0.7, toon('#c9853f'), crate, [0,0,0], 0.012)]; for (const y of [-0.26, 0.26]) shell.push(box(0.73,0.07,0.73, toon('#8a5a2c'), crate, [0,y,0], 0.008));
  const inside = [ball(0.13, toon('#ff5a48'), crate, [-0.08,-0.12,0]), ball(0.1, toon('#ffd23a'), crate, [0.15,-0.16,0.1]), box(0.16,0.3,0.12, toon('#3fb8ff'), crate, [0.1,0.06,-0.14])];
  const steam = smoke(scene, '#ffffff', 8, 0.05), rain = weather(scene, { x: 0, z: 0, w: 5.2, d: 4.2, h: 3.6 });
  const word = label(scene, 'KOTAK', '#8fe36b', 0.9);
  return (f) => { const t = f / FPS; man(t); woman(t);
    xray(crate, t > 11.1 && t < 13.2, inside);
    const drop = k(t, 0.5, 1.05); crate.position.y = 0.35 + (1 - drop*drop)*3.5;
    steam(t, k(t,7.4,7.8)*(1-k(t,9.6,10)), 8.6, 0.9, -0.7, 0.8); rain(t, k(t,14.0,14.8));
    const u = k(t,4.2,4.5)*(1-k(t,5.0,5.2)); word.visible = u > 0.01; word.position.set(0.9, 0.6 + u*0.6, -0.1); word.scale.setScalar(Math.max(0.01,u)); };
}
