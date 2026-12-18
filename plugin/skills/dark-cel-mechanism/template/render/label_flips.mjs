// Labels that jump while they are up (run from the library root): node films/dark-cel-mechanism-test/render/label_flips.mjs
// Draws every film frame and lists each label whose box moves more than 120 px from one frame to the next.
import path from 'path'; import { fileURLToPath } from 'url';
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const film = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const { browser, page } = await openDemo(path.relative(process.cwd(), film) || '.', { w: 1080, h: 1920 });
const out = await page.evaluate(() => { let prev = {}; const o = []; for (let f = 0; f < window.DUR * 24; f++) { window.render(f / 24); const cur = {};
  for (const n of document.querySelectorAll('.tag')) { if (n.style.transform) continue; cur[n.dataset.name] = [parseFloat(n.style.left), parseFloat(n.style.top)]; }
  for (const k in cur) if (prev[k] && Math.hypot(cur[k][0] - prev[k][0], cur[k][1] - prev[k][1]) > 120) o.push([(f / 24).toFixed(2), k, prev[k].map(Math.round), cur[k].map(Math.round)]); prev = cur; } return o; });
for (const r of out) console.log(JSON.stringify(r)); console.log(out.length, 'label jumps'); await browser.close(); closeServer();
