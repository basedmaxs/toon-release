// "toon one-take" style kit: cel materials, ink outlines, painted textures, simple helpers
import * as THREE from './three.module.js';
export { THREE };
const grad = new THREE.DataTexture(new Uint8Array([150,150,150,255, 205,205,205,255, 255,255,255,255]), 3, 1); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
export const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...o });
const inkCache = new Map();
function ink(w) {
  if (!inkCache.has(w)) { const m = new THREE.MeshBasicMaterial({ color: '#231a17', side: THREE.BackSide });
    m.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec3 onormal;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + onormal * ${w.toFixed(4)};`); };
    m.customProgramCacheKey = () => 'ink' + w; inkCache.set(w, m); }
  return inkCache.get(w);
}
function smoothNormals(g) {   // averaged per position, so box edges do not split the outline
  const p = g.attributes.position, n = g.attributes.normal, key = (i) => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`, m = new Map();
  for (let i = 0; i < p.count; i++) { const k = key(i), v = m.get(k) ?? new THREE.Vector3(); v.add(new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i))); m.set(k, v); }
  const o = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) m.get(key(i)).clone().normalize().toArray(o, i * 3);
  g.setAttribute('onormal', new THREE.BufferAttribute(o, 3));
}
export function mesh(geo, mat, parent, pos = [0,0,0], outline = 0.012) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.castShadow = m.receiveShadow = true; parent?.add(m);
  if (outline) { if (!geo.attributes.onormal) smoothNormals(geo); const l = new THREE.Mesh(geo, ink(outline)); m.add(l); }
  return m;
}
export const box = (w,h,d,mat,p,pos,o) => mesh(new THREE.BoxGeometry(w,h,d), mat, p, pos, o);
export const cyl = (r,h,mat,p,pos,o,seg=24) => mesh(new THREE.CylinderGeometry(r,r,h,seg), mat, p, pos, o);
export const ball = (r,mat,p,pos,o,s=[1,1,1]) => mesh(new THREE.SphereGeometry(r,24,18).scale(...s), mat, p, pos, o);
export function canvasTex(w, h, draw, rx = 1, ry = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const k = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const back = (t, a, d = 0.35) => { const x = clamp((t - a) / d) - 1; return t < a ? 0 : 1 + 2.7 * x * x * x + 1.7 * x * x; };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
// values keyed in seconds, smooth between keys: [[t, [..]], ...]
export function keyed(keys, t) {
  let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
  const [ta, a] = keys[i], [tb, b] = keys[i + 1], u = clamp((t - ta) / (tb - ta)), s = u * u * (3 - 2 * u);
  return a.map((v, j) => v + (b[j] - v) * s);
}
// Catmull-Rom through time keys: the camera never stops dead at a key
export function glide(keys, t) {
  let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
  const P = (j) => keys[clamp(j, 0, keys.length - 1)], [t1, p1] = P(i), [t2, p2] = P(i + 1), [t0, p0] = P(i - 1), [t3, p3] = P(i + 2), h = t2 - t1, u = clamp((t - t1) / h), u2 = u * u, u3 = u2 * u;
  return p1.map((v, j) => { const m1 = (p2[j] - p0[j]) / (t2 - t0 || h) * h, m2 = (p3[j] - v) / (t3 - t1 || h) * h;
    return (2*u3 - 3*u2 + 1) * v + (u3 - 2*u2 + u) * m1 + (-2*u3 + 3*u2) * p2[j] + (u3 - u2) * m2; });
}
