// Cut audit (run from the library root): node films/engine-four-stroke/render/cut_audit.mjs [out.json]
// Samples engine.js window.CUTSTATE(tn) 48 times a second from the first build (7.6 s) to the end and follows every piece: when it enters,
// whether it enters whole or cut, whether a cut reaches it later, how much of it the cut removes, and whether a piece that was animated is
// hidden again. A piece fails if it is cut after it entered, if it is animated while wholly on the removed side, or if it vanishes.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const film = path.dirname(path.dirname(fileURLToPath(import.meta.url))), HZ = 48, T0 = 7.62;
const { browser, page } = await openDemo(path.relative(process.cwd(), film) || '.', { w: 1080, h: 1920 });
const S = await import('../shots.js'), N = Math.floor((S.DUR - T0) * HZ), R = [];
for (let a = 0; a < N; a += 240) R.push(...await page.evaluate(([a, b, hz, t0]) => { const o = []; for (let k = a; k < b; k++) o.push(window.CUTSTATE(t0 + k / hz)); return o; }, [a, Math.min(N, a + 240), HZ, T0]));
await browser.close(); closeServer();
for (const [k, r] of R.entries()) for (const id in r) { const [a, c] = id.split('@'); if (T0 + k / HZ < S.stripWin(a, +(c || 1) - 1)[1] + 1e-6) delete r[id]; }   // v17: shot 1's engine is still leaving
const T = k => +(T0 + k / HZ).toFixed(2), ids = [...new Set(R.flatMap(r => Object.keys(r)))], rows = [];
for (const id of ids) {
  const r = k => R[k][id]; let k0 = 0; while (!r(k0)) k0++;
  const share = R.map(x => x[id] && x[id].share).find(v => v != null) ?? 0, x = R.map(q => q[id] && q[id].x).find(Boolean) || null;
  const w = { id, enter: T(k0), as: r(k0).cut == null ? 'uncut part' : r(k0).cut ? 'cut' : 'whole', share: +share.toFixed(3), x, cuts: [], opens: [], gone: [], hiddenMotion: 0 };
  for (let k = k0 + 1; k < N; k++) { const p = r(k - 1), q = r(k);
    if (p && q && p.cut === 0 && q.cut === 1) w.cuts.push(T(k)); if (p && q && p.cut === 1 && q.cut === 0) w.opens.push(T(k)); if (p && !q) w.gone.push(T(k));
    if (q && q.cut === 1 && share > .999 && (q.gs !== 1 || q.off > .01)) w.hiddenMotion = T(k); }
  if (r(k0).cut === 1 && share > .999) w.hiddenMotion ||= T(k0);
  w.bad = w.cuts.length && share > 0 ? 'CUT AFTER ENTRY' : w.hiddenMotion ? 'ANIMATED UNSEEN' : w.gone.length ? 'REMOVED' : '';
  rows.push(w);
}
rows.sort((a, b) => a.enter - b.enter);
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(rows));
for (const w of rows) if (!w.id.includes('@')) console.log(`${w.enter.toFixed(2).padStart(6)} ${w.id.padEnd(11)} ${w.as.padEnd(10)} removed ${(100 * w.share).toFixed(0).padStart(3)} % x ${JSON.stringify(w.x)} cut at ${w.cuts.join(',') || '-'} closed ${w.opens.join(',') || '-'} gone ${w.gone.join(',') || '-'} ${w.bad}`);
const bad = rows.filter(w => w.bad); console.log(`${rows.length} pieces, ${bad.length} animated and then cut, removed or never seen (cylinder 1: ${bad.filter(w => !w.id.includes('@')).length}, shot-12 kits: ${bad.filter(w => w.id.includes('@')).length})`);
