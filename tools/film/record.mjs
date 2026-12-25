// Records the library film from the built packages, then encodes MP4 in the browser. No ffmpeg.
//   npm run build -w @pelagic-ui/core -w @pelagic-ui/icons -w @pelagic-ui/react
//   PHOTO=<portrait.jpg> MEDIABUNNY=<path to mediabunny.min.mjs> node tools/film/record.mjs <wide|tall|cover> <out.mp4> [fps=30] [frames folder to keep]
// WEB_OUT=<file.mp4> also writes a lighter 1280 x 720 copy. cover writes one 1200 x 627 card per portfolio theme into <out>.
// PUPPETEER_EXECUTABLE_PATH points at Edge or Chrome (H.264 needs a branded build).
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { makeMusic } from './music.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const puppeteer = createRequire(new URL('../../tests/e2e/', import.meta.url))('puppeteer');
const [shape = 'wide', out = 'film.mp4', fpsArg = '30', keep] = process.argv.slice(2);
const FPS = Number(fpsArg);
const view = shape === 'cover' ? { width: 1200, height: 627 } : shape === 'tall' ? { width: 720, height: 900 } : { width: 1280, height: 720 };
const work = keep ?? mkdtempSync(join(tmpdir(), 'pelagic-film-'));
mkdirSync(work, { recursive: true });

await build({ entryPoints: [join(here, 'stage.tsx')], bundle: true, outfile: join(work, 'stage.js'), jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'error' });
const fonts = readFileSync(join(here, '../../apps/docs/src/styles/site.css'), 'utf8').match(/@font-face \{[^}]+\}/g).join('\n');
const web = '@import url("https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/static/pretendard.css");@import url("https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@700&display=block");';
const css = [web, fonts, readFileSync(join(here, '../../packages/core/pelagic.css'), 'utf8'), readFileSync(join(here, 'stage.css'), 'utf8')].join('\n');
const files = {
  '/': ['text/html', () => `<!doctype html><html lang="en" data-theme="light" data-accent="violet"><meta charset="utf-8"><style>${css}</style><div id="root"></div><script src="/stage.js"></script>`],
  '/stage.js': ['text/javascript', () => readFileSync(join(work, 'stage.js'))],
  '/photo.jpg': ['image/jpeg', () => readFileSync(process.env.PHOTO)],
  '/encode': ['text/html', () => '<!doctype html><meta charset="utf-8">'],
  '/mb.mjs': ['text/javascript', () => readFileSync(process.env.MEDIABUNNY)],
  '/music.wav': ['audio/wav', () => readFileSync(join(work, 'music.wav'))],
};
const server = createServer((req, res) => {
  const f = files[req.url] ?? (/^\/f\d+\.jpg$/.test(req.url) ? ['image/jpeg', () => readFileSync(join(work, req.url.slice(1)))] : null);
  res.writeHead(f ? 200 : 404, { 'content-type': f?.[0] ?? 'text/plain' }).end(f?.[1]());
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await puppeteer.launch({ executablePath: process.env.PUPPETEER_EXECUTABLE_PATH, headless: true, args: ['--disable-gpu'] }); // without a graphics card a screenshot takes a tenth of the time
const page = await browser.newPage();
await page.setViewport({ ...view, deviceScaleFactor: shape === 'cover' ? 1 : 1.5 });
page.on('pageerror', (e) => console.error('page error:', e.message));
await page.evaluateOnNewDocument(readFileSync(join(here, 'clock.js'), 'utf8'));
await page.goto(origin, { waitUntil: 'networkidle0' });
await page.evaluate(async () => { await Promise.all([...document.fonts].map((f) => f.load().catch(() => {}))); });
await page.evaluate(() => window.__tick(1));

/* ---------- Camera and hand ---------- */
const cdp = await page.createCDPSession();
let n = 0;
let at = { x: view.width * 0.8, y: view.height * 1.05 };
const marks = [];
async function frame() {
  await page.evaluate((ms) => window.__tick(ms), 1000 / FPS);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, optimizeForSpeed: true });
  writeFileSync(join(work, `f${n++}.jpg`), Buffer.from(data, 'base64'));
}
const hold = async (s) => { for (let i = 0; i < Math.round(s * FPS); i++) await frame(); };
const put = (p, o = 1) => page.evaluate((q, v) => { const c = document.getElementById('cursor'); c.style.transform = `translate(${q.x - 6}px, ${q.y - 3}px)`; c.style.opacity = v; }, p, o);
async function glide(to, s) {
  const from = at;
  const steps = Math.max(2, Math.round(s * FPS));
  for (let i = 1; i <= steps; i++) {
    const p = i / steps;
    const e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
    at = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e };
    await page.mouse.move(at.x, at.y);
    await put(at);
    await frame();
  }
}
const spot = (sel, fx = 0.5, fy = 0.5) => page.evaluate((s, x, y) => { const el = document.querySelector(s); if (!el) throw new Error('not on stage: ' + s); const r = el.getBoundingClientRect(); return { x: r.left + r.width * x, y: r.top + r.height * y }; }, sel, fx, fy);
async function press() {
  await page.evaluate((p) => { const r = document.getElementById('ripple'); r.style.left = p.x + 'px'; r.style.top = p.y + 'px'; r.animate([{ opacity: 0.4, transform: 'scale(0.2)' }, { opacity: 0, transform: 'scale(1.3)' }], { duration: 450, easing: 'ease-out' }); }, at);
  await page.mouse.down();
  await hold(0.1);
}
async function click(sel, s = 0.45, fx, fy) { await glide(await spot(sel, fx, fy), s); await press(); await page.mouse.up(); await hold(0.12); }
async function type(text, each = 0.07) { for (const c of text) { await page.keyboard.type(c); await hold(each); } }
const go = async (i, skin) => {
  marks.push(n / FPS);
  await page.evaluate((s, t) => { window.film.skin(t); window.film.go(s); document.getElementById('cursor').style.opacity = 0; }, i, skin);
};
const set = (patch) => page.evaluate((p) => window.film.set(p), patch);
const wear = (skin) => page.evaluate((s) => window.film.skin(s), skin);

/* ---------- The film ---------- */
if (shape === 'cover') {
  // One card per portfolio theme, 1200 x 627, into the folder given as <out>.
  mkdirSync(out, { recursive: true });
  for (const skin of Object.keys(JSON.parse(readFileSync(join(here, 'skins.json'), 'utf8')))) {
    await page.evaluate(async (s) => { window.film.skin(s); for (let i = 0; i < 20; i++) await window.__tick(100); }, skin);
    await page.screenshot({ path: join(out, `pelagic-ui-featured-${skin}.jpg`), type: 'jpeg', quality: 94 });
  }
  await browser.close();
  server.close();
  process.exit(0);
}

await hold(3);

await go(1, 'lavender');
await hold(0.8);
await click('[data-t="key"]');
await click('[data-t="bold"]', 0.3);
await click('.pl-tactile, [role="switch"]', 0.3);
await click('.pl-qty button:last-of-type, [aria-label*="ncrease"]', 0.35);
await press(); await page.mouse.up(); await hold(0.12);
await glide(await spot('.pl-slide__thumb, .pl-slide [role="slider"]'), 0.4);
await press();
const end = await spot('.pl-slide', 0.98);
await glide({ x: end.x, y: at.y }, 0.7);
await page.mouse.up();
await hold(0.9);

await go(2, 'sky');
await hold(0.7);
await click('.scene--forms [role="combobox"]');
await hold(0.35);
await click('[role="option"]:nth-of-type(2)', 0.3);
await hold(0.2);
await click('.scene--forms input[type="tel"]', 0.35);
await type('0791234567', 0.05);
await click('.pl-otp__cell', 0.4);
await type('123456', 0.09);
await hold(1.5);

await go(3, 'deepsea');
await hold(1);
await click('.board > :nth-child(3)', 0.5);
await hold(0.35);
await click('.board > :nth-child(4)', 0.4);
await hold(0.35);
await click('.board > :nth-child(6)', 0.45);
await hold(1.3);

await go(4, 'peach');
await hold(0.6);
await set({ step: 1 });
await hold(0.55);
await set({ step: 2 });
await hold(0.6);
await click('.pl-post button[aria-pressed]', 0.45);
await click('.pl-command input', 0.45);
await type('new', 0.12);
await hold(1.1);

await go(5, 'lavender');
await hold(3.8);

await go(6, 'lavender');
await hold(1.5);
await set({ lang: 'ar', step: 1 });
await hold(1.6);
await set({ step: 2 });
await wear('night');
await hold(1.1);
await set({ step: 3 });
for (const skin of ['aurora', 'forest', 'ember', 'carbon', 'deepsea', 'sakura', 'mochi', 'sky', 'peach']) { await wear(skin); await hold(0.45); }

await go(7, 'night');
await hold(3.6);

/* ---------- Sound and file ---------- */
const seconds = n / FPS;
console.log(shape, n, 'frames', seconds.toFixed(1), 's; scenes at', marks.map((m) => m.toFixed(1)).join(' '));
if (out !== '-') {
  writeFileSync(join(work, 'music.wav'), makeMusic(seconds, marks));
  const enc = await browser.newPage();
  enc.on('pageerror', (e) => console.error('encoder:', e.message));
  await enc.goto(origin + '/encode');
  const encode = async (file, scale, bitrate) => {
  const b64 = await enc.evaluate(async ({ count, fps, w, h, bitrate }) => {
    const mb = await import('/mb.mjs');
    const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() });
    const canvas = new OffscreenCanvas(w, h);
    const g = canvas.getContext('2d', { alpha: false });
    g.imageSmoothingQuality = 'high';
    const video = new mb.CanvasSource(canvas, { codec: 'avc', bitrate, keyFrameInterval: 2 });
    output.addVideoTrack(video, { frameRate: fps });
    const sound = new mb.AudioBufferSource({ codec: 'aac', bitrate: 128_000 });
    output.addAudioTrack(sound);
    await output.start();
    const music = await new OfflineAudioContext(2, 44100, 44100).decodeAudioData(await (await fetch('/music.wav')).arrayBuffer());
    const audio = sound.add(music);
    for (let i = 0; i < count; i++) {
      const bmp = await createImageBitmap(await (await fetch(`/f${i}.jpg`)).blob());
      g.drawImage(bmp, 0, 0, w, h);
      bmp.close();
      await video.add(i / fps, 1 / fps);
    }
    await audio;
    await output.finalize();
    const u8 = new Uint8Array(output.target.buffer);
    let s = '';
    for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode(...u8.subarray(i, i + 32768));
    return btoa(s);
  }, { count: n, fps: FPS, w: view.width * scale, h: view.height * scale, bitrate });
  writeFileSync(file, Buffer.from(b64, 'base64'));
  console.log('wrote', file);
  };
  await encode(out, 1.5, 6_000_000);
  if (process.env.WEB_OUT) await encode(process.env.WEB_OUT, 1, 1_500_000); // the lighter copy for the docs
}
await browser.close();
server.close();
if (!keep) rmSync(work, { recursive: true, force: true });
