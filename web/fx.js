import { THREE, toon, mesh, box, cyl, ball, canvasTex, rng, clamp, k, back, V, keyed, glide } from './kit.js';
// Effects any story can use: extruded word labels and impact bursts (stars, dust puffs, paper shards).
// 3D word labels
export function label(scene, text, color, width) {
  const g = new THREE.Group(), tex = (fill) => canvasTex(1024, 256, (c) => { c.font = '700 150px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#231a17'; c.lineWidth = 26; const s = Math.min(1, 960 / c.measureText(text).width); c.translate(512,128); c.scale(s,s); c.strokeText(text,0,0); c.fillStyle = fill; c.fillText(text,0,0); });
  const side = tex('#4a3020'), face = tex(color); for (let i = 7; i >= 0; i--) { const m = new THREE.Mesh(new THREE.PlaneGeometry(width, width/4), new THREE.MeshBasicMaterial({ map: i ? side : face, transparent: true, alphaTest: 0.5 })); m.position.z = -i*0.009; g.add(m); }
  g.name = 'label'; g.userData = { w: width, h: width/4, text }; scene.add(g); return g;
}
// hits: [{ t, stars:[x,y,z], starScale, shards:[x,y,z], puffs:true }]
export function impacts(scene, hits) {
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i*Math.PI/5 + Math.PI/2, r = i%2 ? 0.045 : 0.11; star[i ? 'lineTo' : 'moveTo'](Math.cos(a)*r, Math.sin(a)*r); }
  const geo = new THREE.ExtrudeGeometry(star, { depth: 0.025, bevelEnabled: false });
  const sets = hits.map((h) => ({ h,
    stars: Array.from({ length: 6 }, () => mesh(geo.clone(), toon('#ffd23a', { emissive: '#7a5600' }), scene, [0,0,0], 0.008)),
    puffs: h.puffs ? Array.from({ length: 14 }, () => ball(0.07, toon('#e9e2cf'), scene, [0,0,0], 0.006)) : [],
    shards: Array.from({ length: 8 }, (_, i) => box(0.09,0.012,0.03, toon(i%2 ? '#fff0b0' : '#ffffff'), scene, [0,0,0], 0.005)) }));
  return (t) => sets.forEach(({ h, stars, puffs, shards }, n) => {
    stars.forEach((s, j) => { const i = n*6 + j, u = (t - h.t) / 0.55, a = j * 1.05 + 0.3, c = h.stars; s.visible = u > 0 && u < 1;
      s.position.set(c[0] + Math.cos(a)*(0.45 + u*0.55), c[1] + Math.abs(Math.sin(a))*(0.25 + u*0.5), c[2]); s.scale.setScalar(Math.max(0.01, Math.sin(u*Math.PI)*(h.starScale ?? 1))); s.rotation.z = u*4 + i; });
    puffs.forEach((p, i) => { const u = (t - h.t)/0.6, a = i/14*6.283; p.visible = u > 0 && u < 1; p.position.set(Math.cos(a)*(0.55 + u*0.55), 0.06 + u*0.12, Math.sin(a)*(0.35 + u*0.4)); p.scale.setScalar(Math.max(0.01, (1-u)*(0.7 + (i%3)*0.35))); });
    shards.forEach((q, j) => { const i = n*8 + j, u = (t - h.t)/0.5, a = i*0.8 + 0.4, c = h.shards; q.visible = u > 0 && u < 1; q.position.set(c[0] + Math.cos(a)*u*1.0, c[1] + Math.abs(Math.sin(a))*u*0.8 - u*u*0.45, c[2] + 0.1); q.rotation.set(u*9 + i, u*5, a); q.scale.setScalar(Math.max(0.01, 1 - u*u)); });
  });
}

// a rising column of puffs: update(t, strength 0..1, x, y, z)
export function smoke(scene, color = '#d9dce2', n = 10, size = 0.075) {
  const puffs = Array.from({ length: n }, () => ball(size, toon(color), scene, [0,0,0], 0.006));
  return (t, on, x, y, z, rise = 0.85) => puffs.forEach((p, i) => { const u = (t*0.55 + i/n) % 1; p.visible = on > 0.02;
    p.position.set(x + Math.sin(i*2.3 + t*1.4)*0.13*u + u*0.12, y + u*rise, z + Math.cos(i*1.7)*0.07*u); p.scale.setScalar(Math.max(0.01, on*(0.35 + u*1.1)*(u > 0.85 ? (1-u)/0.15 : 1))); });
}
