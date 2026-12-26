import { THREE, toon, mesh, box, cyl, ball, canvasTex, rng, clamp, k, back, V, keyed, glide } from './kit.js';
// The persistent backyard: built once, stays for the whole video. update(t) moves clouds, bird and butterflies.
export function buildYard(scene, opt = {}) {
opt = { seed: 7, birdLeaves: [1e9, 1e9 + 1], ...opt };
const R = rng(opt.seed); let signTex; const clouds = [];
// ---------- backyard ----------
const grassT = canvasTex(1024, 1024, (c, w) => { c.fillStyle = '#84c24e'; c.fillRect(0,0,w,w);
  for (let i = 0; i < 90; i++) { c.fillStyle = R() < 0.5 ? 'rgba(150,205,90,.35)' : 'rgba(110,170,62,.3)'; c.beginPath(); c.ellipse(R()*w, R()*w, 30+R()*70, 20+R()*50, R()*3, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(70,128,44,.55)'; c.lineWidth = 2; for (let i = 0; i < 900; i++) { const x = R()*w, y = R()*w; c.beginPath(); c.moveTo(x-5,y-7); c.lineTo(x,y); c.lineTo(x+5,y-8); c.stroke(); } }, 5, 5);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI/2), toon('#ffffff', { map: grassT })); ground.receiveShadow = true; scene.add(ground);
const leafT = canvasTex(512, 512, (c) => { c.fillStyle = 'rgba(30,80,20,.28)'; for (let i = 0; i < 150; i++) { const a = R()*6.3, r = Math.pow(R(), 0.6)*230; c.beginPath(); c.ellipse(256+Math.cos(a)*r, 256+Math.sin(a)*r, 16+R()*16, 8+R()*8, R()*3, 0, 7); c.fill(); } });
for (const [x,z,s] of [[1.9,0.3,2.6],[-2.6,1.8,2.2],[2.6,-2,2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s,s).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({ map: leafT, transparent: true, depthWrite: false })); m.position.set(x,0.004,z); scene.add(m); }
const woodT = (base, line) => canvasTex(128, 512, (c,w,h) => { c.fillStyle = base; c.fillRect(0,0,w,h); c.strokeStyle = line; c.lineWidth = 2.5; for (let i = 0; i < 26; i++) { const x = R()*w, y = R()*h; c.beginPath(); c.moveTo(x,y); c.bezierCurveTo(x+6,y+30,x-6,y+60,x+2,y+40+R()*90); c.stroke(); } });
const planks = [['#c9854a','#96582c'],['#bd7a41','#8c5028'],['#d29255','#9c6031']].map(([a,b]) => toon('#ffffff', { map: woodT(a,b) }));
for (let x = -5.5, i = 0; x <= 5.5; x += 0.24, i++) { const h = 1.72 + R()*0.06; box(0.225, h, 0.05, planks[i%3], scene, [x, h/2, -3], 0.01); mesh(new THREE.ConeGeometry(0.155, 0.1, 4).rotateY(Math.PI/4).scale(1,1,0.24), planks[i%3], scene, [x, h+0.05, -3], 0.01); }
for (const y of [0.45, 1.45]) box(11.2, 0.09, 0.05, toon('#a2632f'), scene, [0, y, -2.94]);
const siding = canvasTex(256, 256, (c,w) => { c.fillStyle = '#f2c35a'; c.fillRect(0,0,w,w); c.fillStyle = '#d19c3c'; for (let y = 0; y < w; y += 32) c.fillRect(0,y,w,3); }, 3, 2);
const roofT = canvasTex(256, 256, (c,w) => { c.fillStyle = '#b4523c'; c.fillRect(0,0,w,w); c.strokeStyle = '#8a3728'; c.lineWidth = 3; for (let y = 0; y < w; y += 28) for (let x = (y/28%2)*18; x < w+36; x += 36) c.strokeRect(x-36,y,36,28); }, 4, 1.5);
const house = (hx, hz, w, wall) => { box(w, 1.9, 1.4, toon(wall, { map: siding }), scene, [hx, 0.95, hz], 0.02); box(w+0.35, 0.85, 0.1, toon('#ffffff', { map: roofT }), scene, [hx, 2.2, hz+0.82], 0.02).rotation.x = -0.55; box(w+0.4, 0.08, 0.14, toon('#f4e7cf'), scene, [hx, 1.86, hz+1.08]); box(0.28, 0.6, 0.28, toon('#a4492f'), scene, [hx+w*0.25, 2.65, hz+0.4]);
  for (const dx of [-w*0.24, w*0.24]) { box(0.55, 0.46, 0.05, toon('#f4e7cf'), scene, [hx+dx, 1.55, hz+0.72]); box(0.45, 0.36, 0.05, toon('#7fc4e8'), scene, [hx+dx, 1.55, hz+0.74], 0); box(0.03, 0.37, 0.06, toon('#f4e7cf'), scene, [hx+dx, 1.55, hz+0.75], 0); } };
house(-1.15, -6.6, 2.6, '#ffffff'); house(3.6, -8.5, 2.4, '#bfe0ee');
for (let i = 0; i < 9; i++) ball(1.1, toon(i%2 ? '#8fc978' : '#7dbb6c'), scene, [-10 + i*2.5, -0.1 + R()*0.4, -12], 0.02, [1.5,1,0.6]);
for (const x of [-1.75, 1.75]) cyl(0.025, 2.5, toon('#33302f'), scene, [x, 1.25, -2.75]);
{ const wire = (a, b) => { const pts = Array.from({length: 20}, (_, i) => a.clone().lerp(b, i/19).add(V(0, -0.22*Math.sin(Math.PI*i/19), 0))); mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.008, 5), toon('#33302f'), scene, [0,0,0], 0);
    for (let i = 2; i < 19; i += 3) { const p = pts[i]; ball(0.038, toon('#ffd65a', { emissive: '#c98f10' }), scene, [p.x, p.y-0.07, p.z], 0.007, [1,1.3,1]); cyl(0.016, 0.035, toon('#33302f'), scene, [p.x, p.y-0.02, p.z], 0); } };
  wire(V(-4.5,2.45,-2.75), V(-1.75,2.5,-2.75)); wire(V(-1.75,2.5,-2.75), V(1.75,2.5,-2.75)); wire(V(1.75,2.5,-2.75), V(4.5,2.4,-2.75)); }
const bush = (x, z, s, flower) => { for (let i = 0; i < 9; i++) ball(0.2*s*(0.7+R()*0.6), toon(['#4f9a43','#5cab4a','#458a3c'][i%3]), scene, [x+(R()-0.5)*0.6*s, 0.16*s+R()*0.3*s, z+(R()-0.5)*0.3], 0.012);
  for (let i = 0; i < 14; i++) ball(0.028, toon(flower), scene, [x+(R()-0.5)*0.75*s, 0.18*s+R()*0.45*s, z+0.22*s+R()*0.06], 0.004); };
bush(-2.0, -2.65, 1.1, '#e8473c'); bush(1.45, -2.6, 1.2, '#ffc62e'); bush(2.7, -2.6, 1, '#f27aa6');
{ const cloth = canvasTex(128,128,(c)=>{ c.fillStyle='#f6ead8'; c.fillRect(0,0,128,128); c.fillStyle='rgba(214,58,45,.6)'; for(let i=0;i<128;i+=32){c.fillRect(i,0,16,128);c.fillRect(0,i,128,16);} }, 4, 2); const wood = toon('#a86a36'), g = new THREE.Group(); g.position.set(-1.75,0,-1.85); g.rotation.y = 0.25; scene.add(g);
  box(1.3,0.06,0.62,wood,g,[0,0.74,0]); box(1.34,0.015,0.66,toon('#ffffff',{map:cloth}),g,[0,0.78,0]); for (const s of [-1,1]) { box(1.3,0.05,0.2,wood,g,[0,0.43,s*0.5]); for (const x of [-0.5,0.5]) box(0.07,0.86,0.06,wood,g,[x,0.38,s*0.28]).rotation.x = -s*0.5; } }
{ const g = new THREE.Group(); g.position.set(1.4,0,-1.35); g.rotation.y = -0.3; scene.add(g); for (const [y,w] of [[0.17,0.55],[0.44,0.48]]) { box(w,0.22,0.34,toon('#2f9e9a'),g,[0,y,0]); box(w+0.04,0.06,0.37,toon('#f1ead8'),g,[0,y+0.14,0]); box(w*0.7,0.06,0.005,toon('#e0452f'),g,[0,y,0.173],0); } }
{ const pink = toon('#f47fae'), g = new THREE.Group(); g.position.set(1.9,0,-2.1); scene.add(g); for (const x of [-0.04,0.04]) cyl(0.009,0.5,toon('#d0668c'),g,[x,0.25,0],0.004,8); ball(0.13,pink,g,[0,0.58,0],0.01,[1.4,0.9,0.8]);
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.1,0.6,0),V(0.22,0.75,0),V(0.13,0.9,0),V(0.2,1.02,0)]),20,0.028,8),pink,g,[0,0,0],0.007); ball(0.055,pink,g,[0.21,1.03,0],0.008); mesh(new THREE.ConeGeometry(0.025,0.09,8),toon('#33302f'),g,[0.27,0.99,0],0.005).rotation.z = -2.2; }
for (const [x,z,s] of [[-3.6,-4.6,1.2],[3.0,-4.8,1.35]]) { cyl(0.18, 2.4, toon('#8a5a34'), scene, [x,1.2,z], 0.02); for (let i = 0; i < 6; i++) ball(0.6*s*(0.7+R()*0.4), toon(i%2 ? '#62ad48' : '#56993f'), scene, [x+(R()-0.5)*1.2, 2.6+R()*0.9, z+(R()-0.5)], 0.025); }
for (const [x,y] of [[-3.4,2.9],[1.0,3.3]]) for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.34+R()*0.2, 16, 12).scale(1.3,0.6,0.5), new THREE.MeshBasicMaterial({ color: '#ffffff' })); m.position.set(x+i*0.36, y+R()*0.14, -11); scene.add(m); clouds.push([m, m.position.x]); }
for (let i = 0; i < 70; i++) { const x = (R()-0.5)*7, z = -2.4 + R()*5.5; if (Math.abs(x) < 1.2 && Math.abs(z) < 0.9) continue; for (let j = -1; j <= 1; j++) { const m = mesh(new THREE.ConeGeometry(0.012, 0.09+R()*0.05, 4), toon('#5ea238'), scene, [x+j*0.022, 0.045, z], 0.003); m.rotation.z = -j*0.35; } }

{ const g = new THREE.Group(); g.position.set(0.95, 1.32, -2.9); scene.add(g); box(0.24,0.24,0.16,toon('#2f9e9a'),g,[0,0,0]); mesh(new THREE.ConeGeometry(0.21,0.16,4).rotateY(Math.PI/4), toon('#e0452f'), g, [0,0.2,0]); ball(0.045, toon('#241a17'), g, [0,0.01,0.08], 0, [1,1,0.3]); }
{ signTex = canvasTex(512,160,()=>{}); box(0.72,0.23,0.04,toon('#2f7f86'),scene,[-0.85,1.22,-2.9]); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.72,0.225), new THREE.MeshBasicMaterial({ map: signTex })); f.position.set(-0.85,1.22,-2.875); scene.add(f); }
for (const [x,z,c] of [[-1.05,-2.55,'#e8473c'],[0.55,-2.6,'#ffc62e'],[0.85,-2.45,'#b46ee0'],[-2.4,-0.7,'#f27aa6'],[2.3,-0.5,'#ffc62e']]) { mesh(new THREE.CylinderGeometry(0.12,0.085,0.2,18), toon('#c0653c'), scene, [x,0.1,z]); ball(0.13, toon('#4f9a43'), scene, [x,0.27,z], 0.01, [1,0.8,1]); for (let i=0;i<6;i++) ball(0.035, toon(c), scene, [x+(R()-0.5)*0.2, 0.31+R()*0.09, z+0.09], 0.005); }
for (let i = 0; i < 9; i++) ball(0.16, toon('#cfc7b4'), scene, [-2.5 + i*0.16 + R()*0.1, 0.0, 1.6 - i*0.5], 0.009, [1.25,0.13,0.95]);
for (let i = 0; i < 16; i++) ball(0.06 + R()*0.05, toon('#b9b3a6'), scene, [(R()-0.5)*6, 0.02, -2.72 + R()*0.15], 0.008, [1.3,0.6,1]);
{ const pink = toon('#f47fae'), g = new THREE.Group(); g.position.set(-1.0,0,-2.35); g.scale.set(-0.85,0.85,0.85); scene.add(g); for (const x of [-0.04,0.04]) cyl(0.009,0.5,toon('#d0668c'),g,[x,0.25,0],0.004,8); ball(0.13,pink,g,[0,0.58,0],0.01,[1.4,0.9,0.8]); mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.1,0.6,0),V(0.22,0.75,0),V(0.13,0.9,0),V(0.2,1.02,0)]),20,0.028,8),pink,g,[0,0,0],0.007); ball(0.055,pink,g,[0.21,1.03,0],0.008); }
for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.17 - i*0.012, 0.022, 8, 30).rotateX(Math.PI/2), toon('#3f8f5a'), scene, [1.85, 0.03+i*0.04, -0.55], 0.006);
const bird = new THREE.Group(); scene.add(bird); ball(0.07, toon('#4a86d8'), bird, [0,0,0], 0.007, [1.3,1,1]); const bh = ball(0.048, toon('#4a86d8'), bird, [0.08,0.055,0], 0.006); mesh(new THREE.ConeGeometry(0.018,0.05,8).rotateZ(-Math.PI/2), toon('#f2a63a'), bh, [0.06,0,0], 0.003); ball(0.008, toon('#241a17'), bh, [0.03,0.012,0.042], 0);
const flies = ['#ffb13d','#f7f1ff'].map((c) => { const g = new THREE.Group(); scene.add(g); const w = [-1,1].map((d) => { const p = new THREE.Group(); g.add(p); ball(0.038, toon(c), p, [d*0.032,0,0], 0.004, [1,0.12,0.75]); return p; }); return { g, w }; });
const update = (t) => {
  // micro-motion: clouds, bird, butterflies, dust and paper at impacts
  for (const [m, x0] of clouds) m.position.x = x0 + t*0.06;
  const fly = k(t, opt.birdLeaves[0], opt.birdLeaves[1]); bird.position.set(0.3 + fly*2.6, 1.84 + Math.abs(Math.sin(t*9))*0.03*(t % 3 < 0.5 ? 1 : 0) + Math.sin(fly*Math.PI)*0.9 + fly*0.8, -2.9 + fly*0.8); bird.rotation.y = -0.4 + Math.sin(t*2.4)*0.5*(1-fly); bird.visible = fly < 1;
  flies.forEach((q, i) => { q.g.position.set((i ? 1.25 : -1.45) + Math.sin(t*1.3 + i*2)*0.45, 0.85 + i*0.35 + Math.sin(t*3.1 + i)*0.13, -1.4 + Math.cos(t*1.1 + i)*0.4); q.w.forEach((p, j) => p.rotation.z = (j ? 1 : -1) * Math.sin(t*28 + i)*0.9); });
};
const paintSign = (text) => { const c = signTex.image.getContext('2d'); c.fillStyle='#2f7f86'; c.fillRect(0,0,512,160); c.strokeStyle='#f4e7cf'; c.lineWidth=12; c.strokeRect(12,12,488,136); c.fillStyle='#fff3d8'; c.font='700 46px Cap'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(text,256,82); signTex.needsUpdate = true; };
return { update, paintSign };
}
