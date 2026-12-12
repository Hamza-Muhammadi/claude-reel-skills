// Render a reel: node render.js <project_dir> <out.mp4> <seconds>   |  stills: node render.js <dir> <outdir> <seconds> --stills 1,4.5,9
// <project_dir> holds index.html, words.json, and optional c/<clip>/0001.jpg frame folders.
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
const [dir, out, secs] = process.argv.slice(2); const si = process.argv.indexOf('--stills'); const FPS = 30, END = parseFloat(secs);
const B = path.resolve(dir); const CL = {};
if (fs.existsSync(B + '/c')) for (const d of fs.readdirSync(B + '/c')) CL[d] = { n: fs.readdirSync(B + '/c/' + d).length };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + B + '/index.html');
  const words = fs.existsSync(B + '/words.json') ? JSON.parse(fs.readFileSync(B + '/words.json')) : [];
  await p.evaluate(([w, c]) => { window.WORDS = w; window.CLIPS = c; }, [words, CL]);
  await p.evaluate(() => Promise.all([...document.fonts].map(f => f.load())));
  const ready = () => p.evaluate(() => Promise.all([...document.images].map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r }))));
  const go = async (t, f) => { await p.evaluate(([t, f]) => render(t, f), [t, f]); await ready(); };
  if (si > 0) { fs.mkdirSync(out, { recursive: true }); for (const t of process.argv[si + 1].split(',').map(Number)) { await go(t, Math.round(t * FPS)); await p.screenshot({ path: `${out}/still_${t}.png` }); } await b.close(); return; }
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < Math.round(END * FPS); f++) { await go(f / FPS, f); const buf = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
})();
