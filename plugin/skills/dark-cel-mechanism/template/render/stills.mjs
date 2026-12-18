// poster.jpg (the film at 0.5 s: the whole closed engine, without subtitles) and subtitles_en.srt (run from the library root): node films/engine-four-stroke/render/stills.mjs
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url'; import { openDemo, closeServer } from '../../../core/render/page.mjs';
const film = path.dirname(path.dirname(fileURLToPath(import.meta.url))), S = await import('../shots.js'), T = .5;
const { browser, page } = await openDemo(path.relative(process.cwd(), film), { w: 1080, h: 1920 });
await page.evaluate(t => { window.render(t); document.querySelectorAll('.sub').forEach(n => n.remove()); }, T); await page.screenshot({ path: path.join(film, 'poster.jpg'), type: 'jpeg', quality: 92 }); await browser.close(); closeServer();
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'srt-')), 'cues.json'); fs.writeFileSync(tmp, JSON.stringify(S.SUBS.map(({ t0, t1, text }) => ({ t0, t1, text }))));
console.log(execFileSync('python3', ['core/render/srt.py', tmp, path.join(film, 'subtitles_en.srt')]).toString().trim()); fs.rmSync(path.dirname(tmp), { recursive: true }); process.exit(0);
