// Films tools/reel/reel.html frame by frame and encodes it.
//   node tools/reel/film.mjs <config.json> <out dir> film            one mp4 per scene, then reel.mp4 (+ cover.jpg)
//   node tools/reel/film.mjs <config.json> <out dir> stills 0,60,95  full-size stills of those frames
// The config and its asset paths are relative to tools/reel. Needs ffmpeg and Playwright.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const [cfgName, outDirArg, mode = 'film', list = ''] = process.argv.slice(2);
const OUT = path.resolve(outDirArg || 'reel-out');
const CFG = JSON.parse(fs.readFileSync(path.join(HERE, cfgName), 'utf8'));
const PAGE = CFG.page || 'reel.html'; // biz.html: the business reel (clocks into office maps)
fs.mkdirSync(OUT, { recursive: true });

// tiny static server on the repo root (fonts, room photos, assets)
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', e => console.log('page error:', e.message));
await page.goto(`http://127.0.0.1:${port}/tools/reel/${PAGE}?cfg=${encodeURIComponent(cfgName)}`);
await page.waitForFunction(() => window.REEL_READY || window.REEL_ERROR, null, { timeout: 120000 });
const err = await page.evaluate(() => window.REEL_ERROR);
if (err) { console.error(err); process.exit(1); }
const info = await page.evaluate(() => ({ frames: REEL.frames, fps: REEL.fps, starts: REEL.starts, PB: REEL.PB, WALL: REEL.WALL, end: REEL.end }));
console.log('frames', info.frames, 'seconds', info.end.toFixed(2), 'strips at', info.starts.map(s => s.toFixed(2)).join(' '), 'pull back', info.PB.toFixed(2), 'wall', info.WALL.toFixed(2));

const step = i => page.evaluate(i => { REEL.step(i); }, i);
const grab = () => page.evaluate(() => REEL.jpeg(0.92));

if (mode === 'stills') {
  const want = list.split(',').map(Number).filter(n => n >= 0 && n < info.frames);
  const max = Math.max(...want);
  for (let i = 0; i <= max; i++) {
    await step(i);
    if (want.includes(i)) { fs.writeFileSync(path.join(OUT, `still-${String(i).padStart(4, '0')}.jpg`), Buffer.from(await grab(), 'base64')); console.log('still', i); }
  }
} else {
  const fps = info.fps;
  const cuts = [0, ...info.starts.slice(1).map(s => Math.round(s * fps)), Math.round(info.PB * fps), info.frames];
  const scenes = [];
  for (let k = 0; k < cuts.length - 1; k++) if (cuts[k + 1] > cuts[k]) scenes.push({ name: `scene${k + 1}`, from: cuts[k], to: cuts[k + 1] });
  let i = 0;
  for (const sc of scenes) {
    const tmp = path.join(OUT, `${sc.name}.part.mp4`), fin = path.join(OUT, `${sc.name}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps), '-movflags', '+faststart', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise(r => ff.on('close', r));
    for (; i < sc.to; i++) {
      await step(i);
      const buf = Buffer.from(await grab(), 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    const code = await done;
    if (code !== 0) { console.error('ffmpeg failed on', sc.name); process.exit(1); }
    fs.renameSync(tmp, fin);
    console.log('scene', sc.name, sc.from, '-', sc.to);
  }
  fs.writeFileSync(path.join(OUT, 'list.txt'), scenes.map(s => `file '${s.name}.mp4'`).join('\n') + '\n');
  await new Promise((res, rej) => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c', 'copy', '-movflags', '+faststart', 'reel.part.mp4'], { cwd: OUT, stdio: 'inherit' })
    .on('close', c => c === 0 ? res() : rej(new Error('concat failed'))));
  fs.renameSync(path.join(OUT, 'reel.part.mp4'), path.join(OUT, 'reel.mp4'));
  if (CFG.cover) fs.writeFileSync(path.join(OUT, 'cover.jpg'), Buffer.from(await page.evaluate(t => REEL.cover(t), CFG.cover), 'base64'));
  console.log('done', path.join(OUT, 'reel.mp4'));
}
await browser.close();
server.close();
