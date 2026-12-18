// Determinism check (run from the library root): node films/dark-cel-mechanism-test/render/determinism.mjs
// 24 frames drawn in film order in one page and in a shuffled order in a fresh page must be the same picture, byte for byte.
import path from 'path'; import crypto from 'crypto'; import { fileURLToPath } from 'url';
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const film = path.dirname(path.dirname(fileURLToPath(import.meta.url))), S = await import('../shots.js'), N = Math.round(S.DUR * S.FPS);
const F = [...Array(22)].map((_, k) => Math.round((k + .37) * N / 22)).concat([0, N - 1]), mixed = F.map((f, k) => [((k * 7919 + 13) % 101), f]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const run = async list => { const { browser, page } = await openDemo(path.relative(process.cwd(), film) || '.', { w: 1080, h: 1920 }), o = {};
  for (const f of list) { await page.evaluate(t => window.render(t), f / S.FPS); o[f] = crypto.createHash('md5').update(await page.screenshot({ type: 'png' })).digest('hex'); } await browser.close(); return o; };
const a = await run([...F].sort((x, y) => x - y)), b = await run(mixed); closeServer();
const bad = F.filter(f => a[f] !== b[f]); console.log(`${F.length} frames drawn twice in different orders: ${F.length - bad.length} identical` + (bad.length ? `, DIFFERENT: ${bad.join(', ')}` : '')); process.exit(bad.length ? 1 : 0);
