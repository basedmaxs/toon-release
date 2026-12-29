// Stylised water: a gently heaving surface with cel bands and foam rim, expanding rings, and splash drops.
// makeWater(scene, { x, z, w, d, y, splashes: [{ t, x, z, size }] }) -> update(t)
import { THREE, toon, mesh, ball, box, rng } from './kit.js';
export function makeWater(scene, { x = 0, z = 0, w = 3, d = 2.2, y = 0.06, splashes = [], rim = true, seed = 4 } = {}) {
  const R = rng(seed), g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const uni = { uT: { value: 0 }, uHit: { value: Array.from({ length: 4 }, () => new THREE.Vector3(0, 0, -100)) } };
  const mat = new THREE.ShaderMaterial({ uniforms: uni, transparent: true,
    vertexShader: `uniform float uT; uniform vec3 uHit[4]; varying vec2 vP; varying float vH;
      void main(){ vec3 p = position; vP = p.xz; float h = 0.014*sin(p.x*4.1 + uT*2.1) + 0.011*sin(p.z*5.3 - uT*1.7) + 0.007*sin((p.x+p.z)*8.0 + uT*3.0);
        for(int i=0;i<4;i++){ float age = uT - uHit[i].z; if(age>0.0 && age<2.2){ float r = distance(p.xz, uHit[i].xy), f = r - age*0.9; h += 0.05*exp(-f*f*40.0)*(1.0-age/2.2); } }
        p.y += h; vH = h; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }`,
    fragmentShader: `uniform float uT; uniform vec3 uHit[4]; varying vec2 vP; varying float vH;
      void main(){ vec3 c = vec3(0.24,0.66,0.86); c = mix(c, vec3(0.45,0.80,0.93), step(0.012, vH)); c = mix(c, vec3(0.17,0.52,0.74), step(vH, -0.012));
        float s = sin(vP.x*7.0 + sin(vP.y*3.0 + uT)*1.6 + uT*0.8)*sin(vP.y*9.0 - uT*1.2); c = mix(c, vec3(0.80,0.95,1.0), step(0.92, s)*0.7);
        for(int i=0;i<4;i++){ float age = uT - uHit[i].z; if(age>0.0 && age<2.2){ float r = distance(vP, uHit[i].xy);
          for(int k=0;k<3;k++){ float rr = age*0.9 - float(k)*0.16; if(rr>0.03){ c = mix(c, vec3(0.93,0.99,1.0), (1.0-step(0.012, abs(r-rr)))*(1.0-age/2.2)); } } } }
        gl_FragColor = vec4(c, 0.93); }` });
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(w, d, 70, 56).rotateX(-Math.PI/2), mat); surf.position.y = y; g.add(surf);
  if (rim) { const stone = ['#cfc7b4', '#b9b3a6', '#a9a294'];
    const n = Math.round((w + d)*2/0.19); for (let i = 0; i < n; i++) { const u = i/n*(2*w + 2*d); let px, pz; if (u < w) { px = u - w/2; pz = -d/2; } else if (u < w + d) { px = w/2; pz = u - w - d/2; } else if (u < 2*w + d) { px = w/2 - (u - w - d); pz = d/2; } else { px = -w/2; pz = d/2 - (u - 2*w - d); }
      ball(0.09 + R()*0.045, toon(stone[i % 3]), g, [px, y - 0.005, pz], 0.009, [1.15, 0.65, 1]); } }
  const drops = splashes.map((s) => Array.from({ length: 16 }, (_, i) => { const m = ball(0.03, toon('#cfeeff'), g, [0,0,0], 0.006); m.userData = { a: i/16*6.283 + R()*0.3, v: 0.5 + R()*0.7, h: 0.8 + R()*0.9 }; return m; }));
  return (t) => {
    uni.uT.value = t;
    const recent = splashes.filter((s) => s.t <= t).slice(-4); uni.uHit.value.forEach((v, i) => { const s = recent[i]; if (s) v.set(s.x - x, s.z - z, s.t); else v.set(0, 0, -100); });
    splashes.forEach((s, n) => drops[n].forEach((m) => { const u = (t - s.t)/0.65, q = m.userData, k = s.size ?? 1; m.visible = u > 0 && u < 1; m.position.set(s.x - x + Math.cos(q.a)*q.v*u*0.5*k, y + (q.h*u - q.h*u*u)*0.9*k, s.z - z + Math.sin(q.a)*q.v*u*0.5*k); m.scale.setScalar(Math.max(0.01, (1 - u*0.7)*k)); }));
  };
}
