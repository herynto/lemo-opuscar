// Cover check (run from the library root): node films/engine-four-stroke/render/cover_check.mjs
// 1. Nothing pokes or shows through the closed engine: a frame with every section piece and one without them (window.COVERSOLO) must be the same
//    picture, over a full cycle (720 degrees), at both ends of the film, with the sway's +-10 degrees of azimuth and +-1 degree of elevation on top.
// 2. The closed engine is the same picture at t = 0 and t = DUR. 3. No glide or cut depends on the order the frames are drawn in.
import path from 'path'; import crypto from 'crypto'; import { fileURLToPath } from 'url';
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const film = path.dirname(path.dirname(fileURLToPath(import.meta.url))), S = await import('../shots.js'), dir = path.relative(process.cwd(), film), open = () => openDemo(dir, { w: 1080, h: 1920 });
const { browser, page } = await open(); let bad = 0, n = 0;
const shot = async (pg, t, test, solo) => { await pg.evaluate(([t, T, s]) => { window.TEST = T; window.COVERSOLO = s; window.render(t); }, [t, test, solo]); return crypto.createHash('md5').update(await pg.screenshot({ type: 'png' })).digest('hex'); };
for (const t of [0, S.COVER_T.open[0] - .3, S.DUR - .2]) for (let th = 0; th < 720; th += 30) { const k = th / 30, T = { az: [-10, 0, 10][k % 3], el: [-1, 1, 0, -1][k % 4], th: th + 7, cover: 1 };
  for (const az of t === 0 ? [-10, 0, 10] : [T.az]) { n++; if (await shot(page, t, { ...T, az }, 0) !== await shot(page, t, { ...T, az }, 1)) { bad++; console.log('shows through: t', t, 'az', az, 'crank', T.th); } } }
console.log(`${n} closed frames with and without the inside: ${n - bad} identical`);
const a = await shot(page, 0, undefined, 0), b = await shot(page, S.DUR, undefined, 0); console.log('t = 0 and t = DUR:', a === b ? 'identical' : 'DIFFERENT'); bad += a !== b;
const F = [0, .9, 1.4, 1.5, 1.8, 2.2, 2.6, 3.1, 3.4, 5, 6.8, 40, S.DUR - 1.8, S.DUR - 1.3, S.DUR - .8, S.DUR - .4], q = await open(), h = {}, g = {}; for (const t of F) h[t] = await shot(page, t, undefined, 0);
for (const t of F.map((t, k) => [k * 7 % F.length, t]).sort((x, y) => x[0] - y[0]).map(x => x[1])) g[t] = await shot(q.page, t, undefined, 0);
const d = F.filter(t => h[t] !== g[t]); console.log(`${F.length} frames in two orders, two pages: ${F.length - d.length} identical`, d.join(' ')); bad += d.length;
await browser.close(); await q.browser.close(); closeServer(); process.exit(bad ? 1 : 0);
