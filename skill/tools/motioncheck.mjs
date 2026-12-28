// node motioncheck.mjs      (in a project folder): runs every frame without drawing and reports motion and framing problems.
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.resolve('web'), types = { '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.html': 'text/html' };
const srv = http.createServer((q, s) => { const p = path.join(root, q.url.split('?')[0]); if (!p.startsWith(root) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage();
pg.on('pageerror', (e) => { console.error('page error:', e.message); process.exit(1); });
await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
const r = await pg.evaluate(() => window.probe());
const group = (list, key) => { const out = []; for (const x of list) { const last = out[out.length - 1]; if (last && x.t - last.t1 < 0.25 && key(x) === last.k) { last.t1 = x.t; last.n++; } else out.push({ k: key(x), t0: x.t, t1: x.t, n: 1 }); } return out; };
const show = (name, rows) => { console.log(`${name}: ${rows.length}`); rows.slice(0, 25).forEach((g) => console.log(`  ${g.t0}-${g.t1}s ${g.k} (${g.n})`)); };
show('object jumps (> 0.3 m in one frame)', group(r.jumps.sort((a, b2) => a.t - b2.t), (x) => `${x.what} r=${x.r}`));
show('camera jumps', group(r.camera, () => 'camera'));
show('3D words cut off by the frame', group(r.words, (x) => x.word));
const q = [...r.speed].sort((a, b2) => a - b2), at = (k) => Math.round(q[Math.floor(q.length*k)] ?? 0);
console.log(`picture speed px/s: median ${at(0.5)}  p90 ${at(0.9)}  p99 ${at(0.99)}   (references: median 65-183, p90 160-1060)`);
const h = r.head; console.log(`first person's head off screen: ${(r.main.off*100/Math.max(1, r.main.seen)).toFixed(1)}%`);
console.log(`heads: off screen ${(h.off*100/Math.max(1, h.seen)).toFixed(1)}%  under captions ${(h.caption*100/Math.max(1, h.seen)).toFixed(1)}%  | ${h.spans.slice(0, 30).join(', ')}`);
fs.writeFileSync('motion.json', JSON.stringify(r)); await b.close(); srv.close();
