import { THREE, toon, mesh, box, cyl, ball, canvasTex, rng, clamp, k, back, V, keyed, glide } from './kit.js';
import { makeMan, makeCat } from './actors.js';
const W = 1080, H = 1920, FPS = 60;
const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); gl.setSize(W, H); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#9ed3f2');
const cam = new THREE.PerspectiveCamera(40, W / H, 0.1, 200);
scene.add(new THREE.HemisphereLight('#f4f8ff', '#8aa45c', 1.55));
const sun = new THREE.DirectionalLight('#fff0d2', 1.7); sun.position.set(3.5, 6, 3.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4; scene.add(sun);
const R = rng(7); let signTex; const clouds = [];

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
const puffs = Array.from({ length: 14 }, () => ball(0.07, toon('#e9e2cf'), scene, [0,0,0], 0.006));
const shards = Array.from({ length: 16 }, (_, i) => box(0.09,0.012,0.03, toon(i%2 ? '#fff0b0' : '#ffffff'), scene, [0,0,0], 0.005));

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
// impact stars
const starShape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i*Math.PI/5 + Math.PI/2, r = i%2 ? 0.045 : 0.11; starShape[i ? 'lineTo' : 'moveTo'](Math.cos(a)*r, Math.sin(a)*r); }
const starG = new THREE.ExtrudeGeometry(starShape, { depth: 0.025, bevelEnabled: false });
const stars = Array.from({ length: 12 }, () => mesh(starG.clone(), toon('#ffd23a', { emissive: '#7a5600' }), scene, [0,0,0], 0.008));
// steak
const steak = new THREE.Group(); scene.add(steak); ball(0.115, toon('#f3dccd'), steak, [0,0,0], 0.009, [1.3,0.3,0.95]); ball(0.098, toon('#c8423f'), steak, [0,0.008,0], 0, [1.28,0.33,0.93]); box(0.11,0.02,0.022, toon('#f3dccd'), steak, [0.015,0.038,0], 0).rotation.y = 0.5;
// sardine tin (the analogy)
const tin = new THREE.Group(); scene.add(tin); box(0.46,0.09,0.27, toon('#d8412f'), tin, [0,0,0]); box(0.42,0.02,0.23, toon('#f2c94c'), tin, [0,0.05,0], 0.004);
for (let i = 0; i < 4; i++) ball(0.04, toon('#b9c6d2'), tin, [-0.02,0.075,-0.078+i*0.052], 0.005, [3.6,0.5,0.55]); const peel = box(0.2,0.014,0.25, toon('#c9ced6'), tin, [0.2,0.12,0], 0.006); peel.rotation.z = 0.75; cyl(0.03,0.27, toon('#c9ced6'), tin, [0.29,0.19,0], 0.006).rotation.x = Math.PI/2;
// 3D word labels
function label(text, color, width) {
  const g = new THREE.Group(), tex = (fill) => canvasTex(1024, 256, (c) => { c.font = '700 150px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#231a17'; c.lineWidth = 26; const s = Math.min(1, 960 / c.measureText(text).width); c.translate(512,128); c.scale(s,s); c.strokeText(text,0,0); c.fillStyle = fill; c.fillText(text,0,0); });
  const side = tex('#4a3020'), face = tex(color); for (let i = 7; i >= 0; i--) { const m = new THREE.Mesh(new THREE.PlaneGeometry(width, width/4), new THREE.MeshBasicMaterial({ map: i ? side : face, transparent: true, alphaTest: 0.5 })); m.position.z = -i*0.009; g.add(m); }
  scene.add(g); return g;
}
const man = makeMan(scene), cat = makeCat(scene);
let grillL, lidL;

const out = document.getElementById('c'), ctx = out.getContext('2d');
let words = [], groups = [];
// camera: never still. [time, [pos xyz, look xyz, roll deg]] - a push or pull for every phrase, a new angle each time
const CAM = [[0,[2.3,1.75,5.9, -0.5,0.95,-0.6, -1.5]],[0.55,[1.5,2.05,5.4, -0.1,0.8,-0.3, 0]],[0.95,[1.2,1.85,4.7, 0,0.55,-0.1, 1.2]],[1.5,[-0.3,2.0,5.0, -0.15,0.75,-0.3, -0.8]],
  [2.35,[-1.15,1.75,4.1, 0.05,0.68,-0.15, -2]],[2.75,[-0.5,2.0,5.2, 0,0.82,-0.35, 0]],[3.15,[0.3,1.8,4.3, 0,0.85,-0.4, 1]],[3.75,[1.25,2.2,4.3, 0,0.66,-0.3, 2.2]],[4.5,[0.7,1.9,3.75, 0,0.66,-0.2, 0.6]],
  [5.05,[-0.2,1.85,5.3, -0.1,1.0,-0.4, -1.2]],[5.55,[-1.0,1.7,5.0, -0.1,1.15,-0.4, -2.2]],[6.1,[-0.2,1.9,4.35, 0,0.85,-0.1, 1.5]],[6.6,[0.55,2.15,4.9, 0.45,0.45,0.1, 0.5]],[7.2,[1.5,1.7,4.5, 0.45,0.55,-0.2, -1.5]],
  [7.75,[0.7,1.75,3.8, 0,0.5,0.1, 0]],[8.3,[-0.9,2.3,5.4, -0.15,0.85,-0.3, 1.6]],[8.9,[-0.45,2.35,4.5, 0.05,0.85,-0.35, 0]],[9.4,[0.25,2.15,4.7, 0,0.9,-0.4, -1]],[10.2,[1.0,2.3,4.95, 0,0.85,-0.4, 0]]];
const SHAKE = [[0.9, 0.05], [4.45, 0.012], [4.72, 0.012], [6.08, 0.03], [8.45, 0.012]];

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
  return { v: keyed(K, t), walk, x, z, sw };
}
const TRACK = [];
{ let cur = null, vel = null; for (let f = 0; f < 613; f++) { const t = f/FPS, T = target(t);
    if (!cur) { cur = T.v.slice(); vel = cur.map(() => 0); }
    for (let i = 0; i < cur.length; i++) { const stiff = i < 6 ? 260 : i >= 10 ? 130 : 150, damp = i < 6 ? 21 : i >= 10 ? 17 : 19; vel[i] += ((T.v[i] - cur[i])*stiff - vel[i]*damp)/FPS; cur[i] += vel[i]/FPS; }
    TRACK.push({ ...T, v: cur.slice() }); } }
function pose(t, f) {
  const T = TRACK[f], v = T.v, sw = T.sw, walk = T.walk, br = Math.sin(t*2.7)*0.009, idle = Math.sin(t*1.35)*0.022*(1 - walk);
  const surprise = k(t,6.08,6.18) * (1 - k(t,6.9,7.1)) + k(t,7.6,7.8) * (1 - k(t,8.3,8.6));
  const talk = (t > 2.6 && t < 3.0) || t > 9.3 ? 0.4 + Math.sin(t*18)*0.15 : 0;
  const step = (s) => [s*0.13 + (s*0.06)*(1-walk), 0.05 + Math.max(0, s*sw)*0.14, s*sw*0.28 + (t > 5.3 && t < 6.5 ? s*0.12 : 0)];
  return { x: T.x, z: T.z, yaw: walk*0.6, lh: [v[0] + walk*0.02, v[1] + br + walk*sw*0.04, v[2] + walk*sw*0.3], rh: [v[3], v[4] + br, v[5] - walk*sw*0.3],
    lean: v[6] + walk*0.06, crouch: v[7] + Math.abs(sw)*0.035, twist: v[8] + walk*sw*0.15, sway: v[9] + idle, turn: v[10] + Math.sin(t*1.9)*0.05, nod: v[11] + 0.1*v[6] + walk*Math.abs(sw)*0.04, roll: idle*0.7,
    lf: step(1), rf: step(-1), mouth: Math.max(surprise, talk), wide: surprise, frown: (t > 3.3 && t < 5.0) || (t > 6.9 && t < 7.6) ? 1 : 0,
    brow: surprise - (t > 3.35 && t < 4.9 ? 0.9 : 0) - (t > 5.3 && t < 5.9 ? 0.6 : 0), gx: t > 6.5 && t < 8.3 ? 0.9 : 0, gy: (t > 1.5 && t < 2.4) || (t > 6.6 && t < 7.6) ? -0.9 : 0,
    blink: (t % 2.1) < 0.11 || Math.abs(t - 4.95) < 0.06 };
}

window.renderFrame = (f) => {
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
  // stars: at the landing and where the steak hits
  stars.forEach((s, i) => { const hit = i < 6 ? 0.9 : 6.08, u = (t - hit) / 0.55, a = (i % 6) * 1.05 + 0.3, c = i < 6 ? V(0, 0.2, 0.35) : V(0, 0.82, 0.2); s.visible = u > 0 && u < 1;
    s.position.set(c.x + Math.cos(a)*(0.45 + u*0.55), c.y + Math.abs(Math.sin(a))*(0.25 + u*0.5), c.z); s.scale.setScalar(Math.max(0.01, Math.sin(u*Math.PI)*(i < 6 ? 1.1 : 0.7))); s.rotation.z = u*4 + i; });
  // steak: in the hand, thrown, bounces off the closed drum, taken by the cat
  const hit = V(-0.08, DR*2 + 0.05, 0.08), land = V(0.82, 0.045, 0.55);
  steak.visible = t >= 4.85; steak.rotation.set(0,0,0); steak.scale.setScalar(back(t, 4.85, 0.25) || 0.01);
  if (t < 5.66) steak.position.copy(held.r).add(V(0, 0.02, 0.03));
  else if (t < 6.08) { const u = (t-5.66)/0.42, from = V(-0.1, 1.34, -0.1); steak.position.copy(from).lerp(hit, u); steak.position.y += Math.sin(u*Math.PI)*0.35; steak.rotation.set(u*9, 0, u*6); }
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
  // micro-motion: clouds, bird, butterflies, dust and paper at impacts
  for (const [m, x0] of clouds) m.position.x = x0 + t*0.06;
  const fly = k(t, 6.25, 7.6); bird.position.set(0.3 + fly*2.6, 1.84 + Math.abs(Math.sin(t*9))*0.03*(t % 3 < 0.5 ? 1 : 0) + Math.sin(fly*Math.PI)*0.9 + fly*0.8, -2.9 + fly*0.8); bird.rotation.y = -0.4 + Math.sin(t*2.4)*0.5*(1-fly); bird.visible = fly < 1;
  flies.forEach((q, i) => { q.g.position.set((i ? 1.25 : -1.45) + Math.sin(t*1.3 + i*2)*0.45, 0.85 + i*0.35 + Math.sin(t*3.1 + i)*0.13, -1.4 + Math.cos(t*1.1 + i)*0.4); q.w.forEach((p, j) => p.rotation.z = (j ? 1 : -1) * Math.sin(t*28 + i)*0.9); });
  puffs.forEach((p, i) => { const u = (t - 0.9)/0.6, a = i/14*6.283; p.visible = u > 0 && u < 1; p.position.set(Math.cos(a)*(0.55 + u*0.55), 0.06 + u*0.12, Math.sin(a)*(0.35 + u*0.4)); p.scale.setScalar(Math.max(0.01, (1-u)*(0.7 + (i%3)*0.35))); });
  shards.forEach((s2, i) => { const hitT = i < 8 ? 0.9 : 6.08, u = (t - hitT)/0.5, a = i*0.8 + 0.4, base2 = i < 8 ? V(0, 0.35, 0.3) : V(-0.08, 0.82, 0.1); s2.visible = u > 0 && u < 1; s2.position.set(base2.x + Math.cos(a)*u*1.0, base2.y + Math.abs(Math.sin(a))*u*0.8 - u*u*0.45, base2.z + 0.1); s2.rotation.set(u*9 + i, u*5, a); s2.scale.setScalar(Math.max(0.01, 1 - u*u)); });
  // camera
  const c = glide(CAM, t);
  // travel scaled so the measured pan/zoom/roll matches the reference (median pan ~120 px/s, zoom ~9 %/s)
  const AMP = [0.45,0.7,0.55, 0.6,0.8,0.6, 0.6], MID = [0.15,1.95,4.75, 0,0.78,-0.25, 0]; for (let i = 0; i < 7; i++) c[i] = MID[i] + (c[i] - MID[i])*AMP[i]; c[4] -= 0.2; let sx = 0, sy = 0; for (const [at1, amp] of SHAKE) if (t > at1 && t < at1 + 0.35) { const d = (1 - (t-at1)/0.35)**2 * amp; sx += Math.sin((t-at1)*75)*d; sy += Math.cos((t-at1)*63)*d; }
  cam.position.set(c[0] + Math.sin(t*1.7)*0.01 + sx*0.6, c[1] + Math.sin(t*2.3)*0.007 + sy*0.6, c[2] + Math.sin(t*1.1)*0.008); cam.up.set(Math.sin(c[6]*Math.PI/180), Math.cos(c[6]*Math.PI/180), 0); cam.lookAt(c[3] + sx*0.6, c[4] + sy*0.6, c[5]);
  gl.render(scene, cam);
  ctx.drawImage(gl.domElement, 0, 0);
  const gi = groups.findIndex((g, i) => t >= g[0].s - 0.03 && t < (groups[i+1] ? groups[i+1][0].s - 0.03 : g[g.length-1].e + 0.6));
  if (gi >= 0) { ctx.save(); ctx.font = '700 78px Cap'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const txt = groups[gi].filter((w) => t >= w.s - 0.03).map((w) => ({ w, s: w.w.replace(/[.,]$/,'').toLowerCase() })), sp = 24, wid = txt.map((x) => ctx.measureText(x.s).width);
    let x = W/2 - (wid.reduce((p, v) => p + v, 0) + sp*(txt.length-1))/2;
    txt.forEach((q, i) => { const u = clamp((t - q.w.s + 0.03)/0.12), pop = 0.55 + 0.45*u + 0.18*Math.sin(u*Math.PI); ctx.save(); ctx.translate(x + wid[i]/2, H*0.745); ctx.scale(pop, pop); ctx.lineWidth = 15; ctx.strokeStyle = '#1b1512'; ctx.strokeText(q.s, -wid[i]/2, 0); ctx.fillStyle = '#fff'; ctx.fillText(q.s, -wid[i]/2, 0); ctx.restore(); x += wid[i] + sp; });
    ctx.restore(); }
};
(async () => { try { const font = new FontFace('Cap', 'url(font.ttf)'); await font.load(); document.fonts.add(font); words = await (await fetch('words.json')).json(); for (const w of words) { const g = groups[groups.length-1]; if (g && g.length < 2 && !/[.,]$/.test(g[0].w) && w.s - g[0].e < 0.35 && (g[0].w + w.w).length < 17) g.push(w); else groups.push([w]); }
  { const c = signTex.image.getContext('2d'); c.fillStyle='#2f7f86'; c.fillRect(0,0,512,160); c.strokeStyle='#f4e7cf'; c.lineWidth=12; c.strokeRect(12,12,488,136); c.fillStyle='#fff3d8'; c.font='700 46px Cap'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('DAPUR HALAMAN',256,82); signTex.needsUpdate = true; } grillL = label('PEMANGGANG', '#ffc52e', 1.2); lidL = label('TUTUP', '#ff7fae', 1.3); window.ready = true; } catch (e) { console.log(e.stack); window.err = String(e); } })();
