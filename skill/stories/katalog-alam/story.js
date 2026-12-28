// Catalogue 2 (not narrated): animals with a gait, a giant hand, a vehicle, rippling water.
import { THREE, toon, ball, box, cyl, k } from './kit.js';
import { platform } from './diorama.js';
import { makeAnimal } from './animals.js';
import { makeGiantHand } from './hand.js';
import { makeVehicle } from './vehicle.js';
import { makeWater } from './water.js';
const S = {};   // where the subjects are, filled in every frame
export const settings = {
  yard: false, sky: '#9ed3f2',
  camera: { beats: false, keys: [[0,[0.2,1.9,5.8, -0.35,0.3,0.4, -1]],[3.0,[0.9,1.6,4.3, 0.35,0.3,0.35, 1]],
    [3.6,[-5.6,2.0,6.2, -6.1,0.45,0.2, 0],{whip:true}],[6.4,[-4.6,1.7,4.7, -4.95,0.5,0.3, -1.5]],
    [7.0,[6.1,4.2,6.0, 6,0,0.1, 0],{whip:true}],[9.6,[5.5,3.6,5.3, 6,0,0.1, 1.5]],
    [10.3,[0.6,2.6,7.4, -0.2,0.6,-1.6, 0],{whip:true}],[12.4,[-0.4,2.3,6.4, 0,0.6,-1.6, -1]],
    [13.0,[1.0,2.4,5.6, 0.3,0.75,0.2, 0],{whip:true}],[16,[0.4,2.6,6.2, 0.3,0.85,0.2, 1]]], shake: [[11.8, 0.02]],
    follow: [{ t0: -1, t1: 3.4, at: () => S.pets, ease: 0.5, amount: 0.9 }, { t0: 3.5, t1: 6.9, at: () => S.tiger, ease: 0.45 }, { t0: 10.4, t1: 12.8, at: () => S.car, ease: 0.5, amount: 0.7 }] },
  hud: [{ type: 'note', size: 72, t0: 0.6, t1: 2.8, xy: [0.5, 0.14], text: 'KUCING & ANJING', color: '#ffc52e' }, { type: 'note', size: 72, t0: 3.8, t1: 6.2, xy: [0.5, 0.14], text: 'HARIMAU', color: '#ff8a3d' },
    { type: 'note', size: 72, t0: 7.2, t1: 9.4, xy: [0.5, 0.14], text: 'AIR BERIAK', color: '#6fd0ff' }, { type: 'note', size: 72, t0: 10.5, t1: 12.2, xy: [0.5, 0.14], text: 'KENDARAAN', color: '#ff6a4d' }, { type: 'note', size: 72, t0: 13.2, t1: 15.8, xy: [0.5, 0.14], text: 'TANGAN RAKSASA', color: '#8fe36b' }],
};
export function create(scene) {
  platform(scene, { x: 0, z: -0.4, w: 5, d: 4.6 }); platform(scene, { x: -5.6, w: 4, d: 3.4 }); platform(scene, { x: 6, w: 4.4, d: 3.6 });
  box(5, 0.02, 1.1, toon('#6d7077'), scene, [0, 0.008, -1.75], 0);
  for (const [x, z] of [[-6.9,-1.1],[-4.2,-1.2],[-2.1,-2.5],[2.1,-2.5]]) { cyl(0.09, 0.9, toon('#8a5a34'), scene, [x, 0.45, z], 0.012); ball(0.45, toon('#56a544'), scene, [x, 1.15, z], 0.018, [1, 0.9, 1]); }
  const cat = makeAnimal(scene, { kind: 'cat', scale: 1.15, path: [[0,-1.6,0.7],[2.2,0.0,0.7],[3.2,0.05,0.7],[16,0.05,0.7]], acts: [[0,'stand'],[2.3,'sit']] });
  const dog = makeAnimal(scene, { kind: 'dog', path: [[0,2.0,-0.1],[0.6,1.8,-0.1],[2.4,0.85,0.1],[16,0.85,0.1]], facing: Math.PI, acts: [[0,'stand'],[2.5,'sniff']] });
  const tiger = makeAnimal(scene, { kind: 'tiger', path: [[0,-7.2,0.2],[3.4,-7.0,0.2],[5.6,-5.0,0.35],[16,-5.0,0.35]], acts: [[0,'stand'],[5.7,'look']] });
  const pool = makeWater(scene, { x: 6, z: 0, w: 2.8, d: 2.2, splashes: [{ t: 7.7, x: 5.6, z: 0.2, size: 1.4 }, { t: 8.5, x: 6.5, z: -0.3 }, { t: 9.1, x: 6.0, z: 0.4 }] });
  const stone = ball(0.11, toon('#8d8a84'), scene, [0, 0, 0]);
  const car = makeVehicle(scene, { kind: 'pickup', scale: 0.85, path: [[0,-1.9,-1.75],[10.2,-1.9,-1.75],[11.8,0.55,-1.75],[16,0.6,-1.75]] });
  const ballM = ball(0.17, toon('#e23b2e'), scene, [0.2, 0.17, 0.55]);
  const hand = makeGiantHand(scene, { size: 0.9, path: [[0,0.4,6,0.2],[12.9,0.4,5,0.2],[13.9,0.45,0.43,0.5],[14.35,0.45,0.40,0.5],[15.4,0.1,1.9,0.4],[16,0.1,2.0,0.4]], curl: [[0,0.1],[13.6,0.05],[14.3,0.75],[16,0.75]] });
  // put the ball where the pinch will be at grab time
  hand(14.3); const grab = hand.pinch(); ballM.position.set(grab.x, 0.17, grab.z);
  const rest = ballM.position.clone();
  return (f) => { const t = f / 60; const a = cat(t), b = dog(t), c = tiger(t); pool(t); const d = car(t); hand(t);
    S.pets = [(Math.max(a.x, -0.9) + b.x)/2, 0, 0.35]; S.tiger = [c.x + 0.15, 0, c.z]; S.car = [d.x, 0, d.z*0.5]; car.root.visible = t > 10.0;
    const u = k(t, 7.35, 7.7); stone.visible = t > 7.35 && t < 7.72; stone.position.set(4.7 + 0.9*u, 0.9 - 0.85*u*u + Math.sin(u*Math.PI)*0.6, 0.2);
    ballM.position.copy(rest).lerp(hand.pinch(), k(t, 14.3, 14.6)); };
}
