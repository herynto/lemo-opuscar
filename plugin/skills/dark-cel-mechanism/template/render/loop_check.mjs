// The seam check (v15; run from the library root): node films/dark-cel-mechanism-test/render/loop_check.mjs [out.txt]
// The film loops, so the step from the last frame to frame 0 must be an ordinary frame step. Three tests; exits 1 if one fails:
//  1. voice: no gap between two takes, the seam included, is over 0.30 s (audio/voice/draft3/timing.json)
//  2. state: the steps last -> 0 of camera, crank, cam, chain, gas balls and piece positions against the steps beside it
//  3. pixels: the drawing at t = DUR is the drawing at t = 0, and the step last -> 0 is as large as its neighbours (subtitles left out of the
//     picture test: the line changes there, on purpose, as it does at every cue)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const film = path.dirname(path.dirname(fileURLToPath(import.meta.url))), MAX_GAP = .30, TOL = .05;
const S = await import('../shots.js'), TM = JSON.parse(fs.readFileSync(path.join(film, 'audio/voice/draft3/timing.json'))), DUR = S.DUR, N = Math.round(DUR * S.FPS);
const L = []; let bad = 0; const say = (ok, s) => { L.push((ok ? 'ok    ' : 'FAIL  ') + s); bad += !ok; };
// 1. voice
const K = [...TM.lines].sort((a, b) => a.start - b.start), gaps = K.map((l, i) => { const n = K[i + 1], end = l.start + l.dur; return [n ? n.start - end : DUR - end + K[0].start, `${l.id} > ${n ? n.id : K[0].id + ' (seam)'}`]; });
const worst = gaps.reduce((a, b) => b[0] > a[0] ? b : a), seam = gaps[gaps.length - 1];
say(gaps.every(g => g[0] <= MAX_GAP), `voice gaps: ${gaps.length}, largest ${worst[0].toFixed(3)} s (${worst[1]}), seam ${seam[0].toFixed(3)} s, limit ${MAX_GAP.toFixed(2)} s`);
say(Math.abs(DUR * S.FPS - N) < 1e-6, `film ${DUR} s = ${N} whole frames`);
// 2. state: frames last - 2, last - 1, last, 0, 1, 2
const { browser, page } = await openDemo(path.relative(process.cwd(), film) || '.', { w: 1080, h: 1920 });
const FR = [N - 3, N - 2, N - 1, 0, 1, 2], st = [];
for (const f of FR) { const t = f / S.FPS, c = S.camAt(t), s = await page.evaluate(t => ({ P: window.POSE(t), B: window.BALLS(t) }), t); st.push({ f, c, th: S.thetaAt(t), ...s }); }
const wrap = d => ((d % 720) + 1080) % 720 - 360;                    // degrees of the four-stroke cycle
const steps = st.slice(1).map((b, i) => { const a = st[i], ids = Object.keys(b.P.P), both = ids.filter(k => a.P.P[k]);
  const ball = b.B.filter(q => q.v).map(q => a.B.find(r => r.k === q.k && r.v && r.kind === q.kind)).filter(Boolean).length;
  return { name: `${a.f}>${b.f}`, 'cam d %': 100 * Math.log(b.c.d / a.c.d), 'cam az': b.c.az - a.c.az, 'cam el': b.c.el - a.c.el, 'cam tgt cm': Math.hypot(...b.c.tgt.map((v, j) => v - a.c.tgt[j])), 'crank deg': wrap(b.th - a.th), 'cam deg': wrap(b.th - a.th) / 2,
    'pieces in/out': ids.length - both.length + Object.keys(a.P.P).filter(k => !b.P.P[k]).length, 'piece move cm (max)': Math.max(...both.map(k => Math.hypot(...b.P.P[k].c.map((v, j) => v - a.P.P[k].c[j])))),
    'balls shown': b.B.filter(q => q.v).length, 'balls kept': ball }; });
const keys = Object.keys(steps[0]).slice(1);
L.push('      step            ' + steps.map(s => s.name.padStart(12)).join('') + '   (the third one is the seam)');
for (const k of keys) L.push('      ' + k.padEnd(20) + steps.map(s => s[k].toFixed(4).padStart(10)).join('  '));
for (const k of ['cam d %', 'cam az', 'cam el', 'cam tgt cm', 'crank deg', 'pieces in/out']) { const m = (steps[1][k] + steps[3][k]) / 2, e = Math.abs(steps[2][k] - m); say(e <= Math.max(1e-6, TOL * Math.abs(m)), `${k}: seam step ${steps[2][k].toFixed(4)}, neighbours' mean ${m.toFixed(4)}`); }
// 3. pixels
const shots = {}; const px = async t => { await page.evaluate(t => { window.render(t); document.querySelectorAll('.sub').forEach(n => n.remove()); }, t); return (await page.screenshot({ type: 'png' })).toString('base64'); };
for (const f of [...FR, N]) shots[f] = await px(f / S.FPS);
const diff = (a, b) => page.evaluate(async ([a, b]) => { const rd = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
  const A = await rd(a), B = await rd(b); let s = 0, n = 0; for (let k = 0; k < A.length; k += 4) { const d = Math.abs(A[k] - B[k]) + Math.abs(A[k + 1] - B[k + 1]) + Math.abs(A[k + 2] - B[k + 2]); s += d / 3; n += d > 24; } return { mean: s / (A.length / 4), share: 100 * n / (A.length / 4) }; }, [a, b]);
const same = await diff(shots[N], shots[0]);
say(same.share < .01, `drawing at t = ${DUR} against t = 0: mean difference ${same.mean.toFixed(4)} of 255, ${same.share.toFixed(4)} % of the pixels changed`);
const pd = []; for (let i = 1; i < FR.length; i++) pd.push(await diff(shots[FR[i - 1]], shots[FR[i]]));
L.push('      pixel steps (mean of 255 / % changed): ' + pd.map((d, i) => `${steps[i].name} ${d.mean.toFixed(2)} / ${d.share.toFixed(1)}`).join('   '));
const nb = [pd[0], pd[1], pd[3], pd[4]].map(d => d.mean); say(pd[2].mean <= 1.25 * Math.max(...nb) && pd[2].mean >= .6 * Math.min(...nb), `pixel step over the seam ${pd[2].mean.toFixed(2)}, neighbours ${Math.min(...nb).toFixed(2)}-${Math.max(...nb).toFixed(2)}`);
await browser.close(); closeServer();
const txt = L.join('\n'); console.log(txt); console.log(bad ? `${bad} FAILED` : 'the loop holds'); if (process.argv[2]) fs.writeFileSync(process.argv[2], txt + '\n'); process.exit(bad ? 1 : 0);
