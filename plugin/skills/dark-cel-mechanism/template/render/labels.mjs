// Label check for v4 (run from the library root): node films/dark-cel-mechanism-test/render/labels.mjs [out.txt]
// Prints the placer's LAYOUT_FAIL (labels whose best box still lies over a part or whose leader crosses one; the camera never moves
// for them) and, every 1/4 s of the film, each text box over a part (window.CHECK: share of the box over the part mask), grouped
// into time spans per text.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), film = path.dirname(here);
const out = process.argv[2];
const { browser, page } = await openDemo(path.relative(process.cwd(), film) || '.', { w: 1080, h: 1920 });
const L = [];
const fail = await page.evaluate(() => window.LAYOUT_FAIL);
const lay = await page.evaluate(() => window.LAYOUT);
const noLine = Object.entries(lay).flatMap(([k, v]) => v.filter(q => q.noLine).map(q => `${k} ${q.t0.toFixed(2)}-${q.t1.toFixed(2)}`));
L.push(`placer: ${fail.length} label stretches with no fully clear box (over = worst share of the box over a part, leader px over a part):`);
for (const f of fail) L.push(`  ${f.key.padEnd(28)} ${f.t0.toFixed(2)}-${f.t1.toFixed(2)}  over ${(f.over * 100).toFixed(1)} %  leader ${f.leaderOverPx} px`);
L.push(`second line dropped to clear a part: ${noLine.length ? noLine.join('; ') : 'none'}`);
const spans = new Map();
for (let t = 0.05; t < 80; t += .25) {
  const r = await page.evaluate(t => window.CHECK(t), +t.toFixed(3));
  for (const q of r) {
    let key = null, v = 0;
    if (/tag|big/.test(q.kind || '') && q.over > .01) { key = `${q.kind.split(' ')[0]} "${q.text}"`; v = q.over * 100; }
    if (q.kind === 'leader' && q.over_px > 12) { key = `leader ${q.name}`; v = q.over_px; }
    if (!key) continue;
    const a = spans.get(key) || []; const s = a[a.length - 1];
    if (s && t - s.t1 < .3) { s.t1 = t; s.max = Math.max(s.max, v); } else a.push({ t0: t, t1: t, max: v });
    spans.set(key, a);
  }
}
L.push('', 'texts over a part (sampled every 0.25 s; boxes: max % of the box, leaders: max px):');
for (const [k, a] of spans) for (const s of a) L.push(`  ${k.padEnd(40)} ${s.t0.toFixed(2)}-${s.t1.toFixed(2)}  ${k.startsWith('leader') ? s.max + ' px' : s.max.toFixed(1) + ' %'}`);
const txt = L.join('\n'); console.log(txt); if (out) fs.writeFileSync(out, txt + '\n');
await browser.close(); closeServer();
