// See-through: xray(group, true) turns everything in the group into a glassy ghost so the inside (kept objects) is visible.
import { THREE } from './kit.js';
const ghost = new THREE.MeshBasicMaterial({ color: '#bfe2ff', transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
export function xray(group, on, keep = []) {
  if (group.userData.xray === on) return; group.userData.xray = on;
  const skip = new Set(); keep.forEach((k) => k.traverse((o) => skip.add(o)));
  group.traverse((o) => {
    if (!o.isMesh || skip.has(o)) return;
    const ink = o.parent?.isMesh && o.material.isMeshBasicMaterial && o.material.side === THREE.BackSide;
    if (ink) { o.visible = !on; return; }
    if (on) { o.userData.solid ??= o.material; o.material = ghost; o.castShadow = false; } else if (o.userData.solid) { o.material = o.userData.solid; o.castShadow = true; }
  });
}
