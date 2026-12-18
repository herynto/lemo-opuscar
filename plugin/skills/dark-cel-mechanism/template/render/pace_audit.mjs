// Pace audit (run from the library root): node films/engine-four-stroke/render/pace_audit.mjs <out.json>
// Samples engine.js window.POSE(tn) at 96 Hz over the whole film (the poses only, nothing is drawn) and measures every animated beat from
// what moves, not from the schedule: grow-ins, slides, bench moves, bolt turns, tooth and link runs, camera glides, crank speed.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), film = path.dirname(here), HZ = 96, FPS = 24;
const { browser, page } = await openDemo(path.relative(process.cwd(), film) || '.', { w: 1080, h: 1920 });
const S = await import('../shots.js'), DUR = S.DUR, N = Math.floor(DUR * HZ), R = [];
for (let a = 0; a < N; a += 480) R.push(...await page.evaluate(([a, b, hz]) => { const o = []; for (let k = a; k < b; k++) o.push(window.POSE(k / hz)); return o; }, [a, Math.min(N, a + 480), HZ]));
await browser.close(); closeServer();
const T = k => k / HZ, r2 = v => +v.toFixed(2), glides = S.GLIDES10, beats = [];
const d3 = (a, b) => Math.hypot(...a.map((v, j) => v - b[j]));
// runs of samples where fn(k) (the change from sample k-1 to k) is true; short holes are joined
const runs = (fn, from = 1, to = N, hole = 3) => { const out = []; let s = -1, last = -1; for (let k = from; k < to; k++) { if (fn(k)) { if (s < 0) s = k - 1; last = k; } else if (s >= 0 && k - last > hole) { out.push([s, last]); s = -1; } } if (s >= 0) out.push([s, last]); return out; };
const peak = (a, b, v) => { const q = HZ / FPS; let m = 0; for (let k = a; k < b; k++) m = Math.max(m, v(k, Math.min(b, k + q))); return m; };   // per film frame
const ids = [...new Set(R.flatMap(r => Object.keys(r.P)))];
// v17: a piece is followed from the moment the strip-down of shot 1 has taken it
const goneAt = id => { const [a, c] = id.split('@'); return S.stripWin(a, +(c || 1) - 1)[1]; };
for (const id of ids) {
  const p = k => R[k].P[id], f0 = Math.ceil((goneAt(id) + .005) * HZ);
  let k0 = f0; while (k0 < N && !p(k0)) k0++; if (k0 >= N) continue;
  if (p(k0).vx != null) { let k1 = k0; while (k1 < N && p(k1) && p(k1).vx != null) k1++; beats.push({ kind: 'voxel', id, cls: id.includes('@') ? 'K' : S.VOX[id].cls, a: T(k0), b: T(k1) }); }   // v14: a build out of blocks
  else if (p(k0).gs < .99) { let k1 = k0; while (k1 < N && p(k1) && p(k1).gs < 1 - 1e-6 || (p(k1) && p(k1).gs > 1 + 1e-6)) k1++;   // the overshoot is over 1; the landing is the first exact 1 or the bounce under 1
    let e = k0, over = 0; for (let k = k0; k < N && p(k); k++) { if (p(k).gs > 1.005) over = 1; if (over && p(k).gs <= 1.0005) { e = k; break; } if (p(k).gs === 1 && k > k0) { e = k; break; } }
    beats.push({ kind: 'grow', id, a: T(k0), b: T(e) }); }
  for (const [a, b] of runs(k => p(k) && p(k - 1) && d3(p(k).off, p(k - 1).off) > 1e-4, f0 + 1)) { if (T(b) - T(a) < .02) continue; const cm = d3(p(a).off, p(b).off); if (cm < .2) continue; const q = R[a].ppc;
    beats.push({ kind: 'slide', id, a: T(a), b: T(b), cm, px: cm * q, pk: peak(a, b, (u, v) => d3(p(u).off, p(v).off)) * q }); }
  for (const [a, b] of runs(k => p(k) && p(k - 1) && Math.abs(p(k).rot - p(k - 1).rot) > 1e-4 && Math.abs(p(k).rot - p(k - 1).rot) < 1, f0 + 1)) if (T(b) - T(a) > .05)
    beats.push({ kind: 'turn', id, a: T(a), b: T(b), deg: Math.abs(p(a).rot - p(b).rot) * 57.2958, pkdeg: peak(a, b, (u, v) => Math.abs(p(u).rot - p(v).rot)) * 57.2958 });
}
for (const k of ['piston', 'head', 'crank', 'flywheel', 'cam']) for (const [a, b] of runs(i => R[i].B[k] && R[i - 1].B[k] && d3(R[i].B[k].off, R[i - 1].B[k].off) > 2e-3, Math.ceil((S.STRIP_T.end + .02) * HZ))) {
  const o = i => R[i].B[k].off, full = d3(o(a), [0, 0, 0]); if (full < 1) continue; let e = a; while (e < b && o(e)[0] * o(a)[0] + o(e)[1] * o(a)[1] + o(e)[2] * o(a)[2] > 1e-3) e++;   // ends at the landing (the 4-frame bounce that follows passes through its place)
  const px = (u, v) => Math.hypot(R[u].B[k].s[0] - R[u].B[k].s0[0] - R[v].B[k].s[0] + R[v].B[k].s0[0], R[u].B[k].s[1] - R[u].B[k].s0[1] - R[v].B[k].s[1] + R[v].B[k].s0[1]);
  beats.push({ kind: 'bench', id: k, a: T(a), b: T(e), cm: full, px: px(a, e), pk: peak(a, e, px) }); }
const scalar = (kind, id, get, eps, min, unit) => { for (const [a, b] of runs(i => Math.abs(get(i) - get(i - 1)) > eps, Math.ceil((S.STRIP_T.end + .02) * HZ))) { const tr = Math.abs(get(b) - get(a)); if (tr < min) continue; beats.push({ kind, id, a: T(a), b: T(b), [unit]: tr * (unit === 'deg' ? 57.2958 : 1), ['pk' + unit]: peak(a, b, (u, v) => Math.abs(get(u) - get(v))) * (unit === 'deg' ? 57.2958 : 1) }); } };
scalar('turn', 'plug', i => R[i].plug, 1e-4, .5, 'deg'); scalar('swing', 'tensioner', i => i / HZ < S.CHAIN_WRAP[0] || i / HZ > S.CHAIN_WRAP[1] + 2 ? 0 : R[i].tens, 1e-4, .1, 'deg'); scalar('slide', 'front end (chain)', i => R[i].xEnd, 1e-3, 1, 'cm');
for (const [k, g] of [['ringGear', 'teeth'], ['sprCrank', 'teeth'], ['sprCam', 'teeth'], ['links', 'links']]) { const v = i => g === 'links' ? R[i].links : R[i].teeth[k], n = v(0).length, land = [];
  const s0 = Math.ceil(Math.max(7.7, (g === 'links' ? S.CHAIN_WRAP[0] : Math.min(...S.NB.teeth[k]) - .3)) * HZ);
  for (let j = 0; j < n; j++) { let i = s0; while (i < N && v(i)[j] > 0) { i++; if (i > s0 + 4) break; } while (i < N && !(v(i)[j] > 0)) i++; land.push(T(i)); }
  const a = Math.min(...land), b = Math.max(...land); beats.push({ kind: 'run', id: k, a, b: b + (g === 'links' ? 4 : 3) / FPS, n, rate: (n - 1) / (b - a) }); }
// against the camera: a motion that is still running after a glide starts, or starts before the camera has arrived
for (const x of beats) { const gl = glides.find(([s, e]) => x.b > s + 1e-3 && x.a < e - 1e-3); x.glide = gl ? [gl[0], gl[1]] : null;
  x.cut = !!gl && x.a < gl[0] + .02 || !!gl && x.b < gl[1] && x.a > gl[0]; x.over = gl ? Math.min(x.b, gl[1]) - Math.max(x.a, gl[0]) : 0; const nx = glides.find(([s]) => s >= x.b - 1e-3); x.settle = nx ? nx[0] - x.b : null; }
beats.sort((a, b) => a.a - b.a);
// strip-down, crank speed (a frame), labels
const sp = []; for (let f = 1; f < DUR * FPS - 1; f++) { const th = t => R[Math.min(N - 1, Math.round(t * HZ))].th; let d = th(f / FPS) - th((f - 1) / FPS); d = ((d % 360) + 360) % 360; if (d > 300) d -= 360; sp.push([f / FPS, d * FPS]); }
const jumps = sp.slice(1).map(([t, v], i) => [t, sp[i][1], v, v - sp[i][1]]).filter(j => Math.abs(j[3]) > 25);
const strip = S.STRIP.map((l, k) => { const E = ids.filter(id => { const [a, c] = id.split('@'); return S.stripWin(a, +(c || 1) - 1)[2] === k; }).map(id => { let e = 0; const lim = Math.ceil((goneAt(id) + .005) * HZ); for (let i = 0; i < lim; i++) if (R[i].P[id]) e = i + 1; return [T(e), id]; }).sort((a, b) => a[0] - b[0]);
  return { name: l.name, start: r2(l.f / FPS), first: r2(E[0][0]), last: r2(E[E.length - 1][0]), n: E.length, atOnce: Math.max(...E.map(([t]) => E.filter(([u]) => u >= t && u < t + .9 / FPS).length)) }; });   // measured: when its pieces are gone, the most in one frame
const labels = []; for (const sh of S.SHOTS) for (const l of [...(sh.labels || []), ...(sh.big || [])]) for (const [a, b] of S.filmSpans(l)) labels.push([l.name || l.html, r2(a), r2(b), r2(b - a), sh.id]);
fs.writeFileSync(process.argv[2], JSON.stringify({ dur: DUR, beats, jumps, speeds: sp, strip, glides, labels }, null, 0));
for (const x of beats) if (!x.id.includes('@')) console.log(`${x.kind.padEnd(6)}${x.cls || ' '} ${x.id.padEnd(18)} ${x.a.toFixed(2)}-${x.b.toFixed(2)} ${(x.b - x.a).toFixed(2)}s ${x.cm ? x.cm.toFixed(1) + 'cm ' : ''}${x.px ? x.px.toFixed(0) + 'px ' : ''}${x.pk ? 'pk ' + x.pk.toFixed(0) + 'px/f ' : ''}${x.deg ? x.deg.toFixed(0) + 'deg pk ' + (x.pkdeg || 0).toFixed(0) + '/f ' : ''}${x.rate ? x.rate.toFixed(0) + '/s ' : ''}${x.over > .02 ? 'IN GLIDE ' + x.over.toFixed(2) : 'settle ' + (x.settle ?? 0).toFixed(2)}`);
console.log('strip-down (layer: starts, first piece gone, last gone, pieces, most gone in one frame)'); for (const l of strip) console.log(' ', l.name.padEnd(24), l.start, l.first, l.last, l.n, l.atOnce);
console.log('crank speed jumps > 25 deg/s a frame:', jumps.length); for (const j of jumps) console.log(j.map(r2).join(' '));
