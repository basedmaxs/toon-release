// node render.mjs <outdir> <frames: "a-b" or "1,2,3">   (run in a project folder that has web/)
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, outdir, spec] = process.argv;
if (!outdir || !/^\d+(-\d+)?(,\d+(-\d+)?)*$/.test(spec || '')) { console.error('usage: node render.mjs <outdir> <frames>   e.g. stills 40,300  |  frames 0-611'); process.exit(2); }
const frames = spec.split(',').flatMap((p) => { const [a, b = a] = p.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
const total = fs.existsSync('project.json') ? JSON.parse(fs.readFileSync('project.json')).frames : Infinity;
if (frames.some((f) => f >= total)) { console.error(`frame out of range: the video has ${total} frames (0-${total - 1})`); process.exit(2); }
const root = path.resolve('web'), types = { '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.html': 'text/html' };
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(root) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', (e) => { console.error('page error:', e.message); process.exit(1); });
await pg.goto(`http://localhost:${srv.address().port}/index.html`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
if (await pg.evaluate(() => window.err)) { console.error('page error:', await pg.evaluate(() => window.err)); process.exit(1); }
{ const c = await pg.evaluate(() => window.camInfo); if (c) console.log(`camera: ${c.keys} keys, ${c.whips} whips, ${c.cuts} cuts`); }
fs.mkdirSync(outdir, { recursive: true }); const t0 = Date.now();
for (const f of frames) { const d = await pg.evaluate((f) => { window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', 0.95); }, f); fs.writeFileSync(path.join(outdir, `f${String(f).padStart(4, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
console.log(`done ${frames.length} frames, ${((Date.now() - t0) / frames.length / 1000).toFixed(2)} s/frame`);
await b.close(); srv.close();
