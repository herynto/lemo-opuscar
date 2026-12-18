// Half-size preview (run from the library root): node films/dark-cel-mechanism-test/render/preview.mjs <out.mp4> <audio.wav> [workers]
// Every film frame, captured at 540 x 960, with one audio file under it as the only sound. Not the delivery render (core/render/video.mjs).
import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawn, execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const film = path.dirname(path.dirname(fileURLToPath(import.meta.url))), [out, wav, wk = '3'] = process.argv.slice(2), S = await import('../shots.js');
const N = Math.round(S.DUR * S.FPS), WK = +wk, per = Math.ceil(N / WK), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'preview-')), t0 = Date.now();
await Promise.all([...Array(WK)].map(async (_, w) => {
  const { browser, page } = await openDemo(path.relative(process.cwd(), film) || '.', { w: 1080, h: 1920 }), cdp = await page.context().newCDPSession(page);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(S.FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', path.join(tmp, `s${w}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise(r => ff.on('close', r));
  for (let f = w * per; f < Math.min(N, (w + 1) * per); f++) {
    await page.evaluate(t => window.render(t), f / S.FPS);
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: 1080, height: 1920, scale: .5 } });
    if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 200 === 0) console.log(`frame ${f}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  ff.stdin.end(); if (await done) throw new Error('ffmpeg failed'); await browser.close();
}));
closeServer();
fs.writeFileSync(path.join(tmp, 'l.txt'), [...Array(WK)].map((_, w) => `file 's${w}.mp4'`).join('\n'));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'l.txt'), '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], { stdio: ['ignore', 'inherit', 'inherit'] });
fs.rmSync(tmp, { recursive: true, force: true }); console.log('done', out, N, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + ' s'); process.exit(0);   // a kept-alive connection would hold the process open
