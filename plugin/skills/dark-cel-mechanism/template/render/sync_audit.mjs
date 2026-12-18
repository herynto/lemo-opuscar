// Voice against picture (v15; run from the library root): node films/engine-four-stroke/render/sync_audit.mjs [out.txt]
// 1. every named part: when its word starts (timing.json) and when the part lands or the action starts, measured on the posed engine
//    (window.POSE) where it can be, else taken from the schedule in shots.js. Over 0.40 s apart is a miss.
// 2. the stretches in which nothing in the frame moves or builds (the camera's own drift does not count). Exits 1 if one is over 1.0 s.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const film = path.dirname(path.dirname(fileURLToPath(import.meta.url))), HZ = 48, LIMIT = .40, STILL = 1.0;
const { browser, page } = await openDemo(path.relative(process.cwd(), film) || '.', { w: 1080, h: 1920 });
const S = await import('../shots.js'), { W, BUILD, NB, BENCH } = S, N = Math.round(S.DUR * HZ), R = [];
for (let a = 0; a < N; a += 240) R.push(...await page.evaluate(([a, b, hz]) => { const o = []; for (let k = a; k < b; k++) { const p = window.POSE(k / hz); p.balls = window.BALLS(k / hz).filter(q => q.v).length; o.push(p); } return o; }, [a, Math.min(N, a + 240), HZ]));
await browser.close(); closeServer();
const at = t => R[Math.min(N - 1, Math.max(0, Math.round(t * HZ)))], first = (t0, fn) => { for (let k = Math.round(t0 * HZ); k < N; k++) if (fn(R[k], R[k - 1])) return k / HZ; return NaN; };
const y = id => (a, b) => b && a.P[id] && b.P[id] ? a.P[id].c[1] - b.P[id].c[1] : 0;                     // rise of a piece in one sample
const turning = (a, b) => b && Math.abs(a.th - b.th) * HZ > 40;
const rows = [
  ['L1b', 'so', 0, 'strip-down: the chain goes', first(5, a => a.links.some(v => v < 1))], ['L1b', 'apart', 0, 'the first head is gone', first(6, a => !a.P['head@4'])],
  ['L2b', 'cylinder', 0, 'liner', BUILD.liner], ['L2b', 'hole', 0, 'block complete round the bore', BUILD.ring4],
  ['L2c', 'piston', 0, 'piston', BUILD.piston], ['L2c', 'rings', 0, 'top ring', BUILD.ringTop], ['L2c', 'tight', 0, 'piston and rings home in the bore', BENCH.piston.move[1]],
  ['L3b', 'head', 0, 'cylinder head', BUILD.head], ['L3b', 'top', 0, 'head over the bore', BENCH.head.over[1]], ['L3b', 'spark', 0, 'spark plug', BUILD.plugIns],
  ['L3c', 'fuel', 0, 'first balls fall', first(16, a => a.balls > 0)], ['L3c', 'spark', 0, 'spark', S.SPARK_T], ['L3c', 'shoves', 0, 'piston starts down', first(S.SPARK_T, (a, b) => y('piston')(a, b) < -.02)],
  ['L4a', 'up', 0, 'piston rises', first(W('L4a', 'goes') - .1, (a, b) => y('piston')(a, b) > .05)], ['L4b', 'rod', 0, 'rod', S.SLIDES.rod.at], ['L4b', 'pin', 0, 'wrist pin', BUILD.pin],
  ['L4c', 'grips', 0, 'rod cap closes round the crank pin', BUILD.rodCap], ['L4c', 'crankshaft', 0, 'shaft (journals and pin)', BUILD.journalF], ['L4c', 'arms', 0, 'both offset arms', BUILD.webF],
  ['L4c', 'spin', 0, 'crank turns', first(26.7, turning)], ['L5a', 'only', 0, 'crank stalls', first(W('L5a', 'bangs'), (a, b) => !turning(a, b))],
  ['L5b', 'flywheel', 0, 'flywheel disc and rim', BUILD.ringGear], ['L5b', 'turning', 0, 'flywheel turns', first(31, turning)], ['L5b', 'teeth', 0, 'ring gear teeth, middle one', [...NB.teeth.ringGear].sort((a, b) => a - b)[24]],
  ['L6', 'stuck', 0, 'crank stops on the gas', first(W('L6', 'burnt'), (a, b) => !b || Math.abs(a.th - b.th) * HZ < 20)],
  ['L7a', 'in', 0, 'intake valve', BUILD.valveI], ['L7a', 'out', 0, 'exhaust valve', BUILD.valveE], ['L7b', 'springs', 0, 'both springs and retainers', BUILD.retE],
  ['L7b', 'shut', 0, 'valves start to snap shut', first(43.5, (a, b) => y('valveI')(a, b) > .01)], ['L7b', 'again', 0, 'valves on their seats', S.SPRING_LOCK.E[3]],
  ['L8b', 'camshaft', 0, 'cam tube', BUILD.camTube], ['L8b', 'lobes', 0, 'lobes', BUILD.lobeE], ['L8c', 'pushes', 0, 'exhaust lobe opens its valve', first(S.CAM_RUN - .3, (a, b) => y('valveE')(a, b) < -.01)],
  ['L8c', 'valve', 0, 'intake lobe opens its valve', first(S.CAM_RUN - .3, (a, b) => y('valveI')(a, b) < -.01)],
  ['L9b', 'sprocket', 0, 'cam sprocket', BUILD.sprCam], ['L9b', "crank's", 0, 'crank sprocket', BUILD.sprCrank], ['L9b', 'chain', 0, 'chain, middle link', (S.CHAIN_WRAP[0] + S.CHAIN_WRAP[1]) / 2], ['L9b', 'half', 0, 'crank and cam turn', first(55, turning)],
  ['L10a', 'runs', 0, 'first bang', first(57, a => a.th >= 3600)], ['L11a1', 'down', 0, 'intake stroke', first(61, a => a.th >= 4680)], ['L11a2', 'up', 0, 'compression stroke', first(61, a => a.th >= 4860)],
  ['L11b1', 'bang', 0, 'power stroke', first(61, a => a.th >= 5040)], ['L11b2', 'up', 0, 'exhaust stroke', first(61, a => a.th >= 5220)], ['L11c', 'one', 0, 'bang after the turn', first(61, a => a.th >= 5760)],
  ['L12', 'four', 0, 'second of the three kits lands', S.KITS[2] + .2],
];
const L = []; let miss = 0;
for (const [line, word, n, what, t] of rows) { const w = W(line, word, n), d = t - w, bad = !(Math.abs(d) <= LIMIT + 1e-6); miss += bad; L.push(`${w.toFixed(2).padStart(6)} ${(line + ' "' + word + '"').padEnd(20)} ${t.toFixed(2).padStart(6)} ${(d >= 0 ? '+' : '') + d.toFixed(2)} ${bad ? 'MISS ' : '     '}${what}`); }
L.push(`${rows.length} words, ${miss} over ${LIMIT.toFixed(2)} s from their picture`);
const inF = s => s[0] > 0 && s[0] < 1080 && s[1] > 100 && s[1] < 1700;
const moves = k => { const a = R[k - 1], b = R[k]; if (a.balls !== b.balls) return true; for (const id in b.P) { const p = b.P[id], q = a.P[id]; if (!inF(p.s)) continue; if (!q || p.vx !== q.vx || Math.abs(p.gs - q.gs) > 1e-4 || Math.abs(p.rot - q.rot) > 1e-3 || Math.hypot(...p.c.map((v, j) => v - q.c[j])) * b.ppc * HZ > 12) return true; }
  return b.links.some((v, j) => v !== a.links[j]) || Object.keys(b.teeth).some(g => b.teeth[g].some((v, j) => v !== a.teeth[g][j])) || Math.abs(b.tens - a.tens) > 1e-4 || Math.abs(b.th - a.th) * HZ > 20 || Math.abs(b.plug - a.plug) > 1e-4; };   // 12 px a second
const still = []; let s = -1; for (let k = 1; k <= N; k++) { const m = k < N && moves(k); if (!m && s < 0 && k < N) s = k - 1; if ((m || k === N) && s >= 0) { still.push([(k - 1 - s) / HZ, s / HZ, (k - 1) / HZ]); s = -1; } }
still.sort((a, b) => b[0] - a[0]); L.push('still stretches (nothing moves or builds in the frame, camera drift left out), longest first: ' + still.slice(0, 6).map(([d, a, b]) => `${d.toFixed(2)} s at ${a.toFixed(2)}-${b.toFixed(2)}`).join('; '));
const ok = !still.length || still[0][0] <= STILL; L.push(ok ? 'ok: none over 1.0 s' : 'FAIL: over 1.0 s');
const txt = L.join('\n'); console.log(txt); if (process.argv[2]) fs.writeFileSync(process.argv[2], txt + '\n'); process.exit(ok ? 0 : 1);
