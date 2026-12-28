// TEMPLATE: the smallest complete story. Copy this folder, rename it, change the words, then change this file.
import { toon, box, ball, k } from './kit.js';
import { platform } from './diorama.js';
import { makeActor } from './actions.js';
import { label } from './fx.js';

const S = {};   // positions filled in every frame, for the camera and the overlay
export const settings = {
  yard: false, sky: '#9ed3f2',                                     // own world instead of the backyard
  camera: { keys: [[0, [0.7,2.1,6.4, -0.2,0.85,0, -1]], [2.4, [-0.4,2.0,5.8, -0.1,0.9,0, 1]],
    [3.0, [1.0,1.7,4.5, 0.05,0.8,0.1, 0], { whip: true }], [6, [0.6,1.9,5.0, 0,0.85,0, 0]]], shake: [] },
  hud: [{ type: 'check', t0: 4.2, t1: 5.6, at: [0.85, 1.0, 0.3] }],
};
export function create(scene, fps, frames) {
  platform(scene, { w: 5, d: 4 });
  const man = makeActor(scene, { fps, seconds: frames / fps, path: [[0, -1.1, 0], [1.6, -0.4, 0], [6, -0.4, 0]],
    acts: [[0, 'rest', 'smile'], [2.0, 'think'], [3.2, 'point', 'surprise'], [4.4, 'cheer', 'happy']] });
  const crate = box(0.6, 0.6, 0.6, toon('#c9853f'), scene, [0.45, 0.3, 0.2]);
  const word = label(scene, 'MULAI', '#ffc52e', 0.95);
  ball(0.3, toon('#56a544'), scene, [-1.9, 0.24, -1.3], 0.014);
  return (f) => {
    const t = f / fps; S.man = man(t);
    const u = k(t, 0.3, 0.8); crate.position.y = 0.3 + (1 - u*u)*3;          // the crate drops in
    const w = k(t, 3.3, 3.6); word.visible = w > 0.01; word.scale.setScalar(Math.max(0.01, w)); word.position.set(0.45, 0.75 + w*0.45, 0.1);
  };
}
