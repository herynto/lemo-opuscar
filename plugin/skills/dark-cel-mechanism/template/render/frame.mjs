// Camera solver and checks for v5 (run from the library root):
// (v15: the solver that wrote the first HOLDS is gone, it only knew the old 80 s clock: render/frame.v14.mjs)
//   node films/dark-cel-mechanism-test/render/frame.mjs --check [out.txt]   framing, landing and camera speed report of the film camera
// SCRIPT.md v5 Production Setup, "Camera": one hold per SUBJECT (SEGS), the part the narration and the assembly are on at that
// moment, not the shot's whole sub-assembly. Each subject is framed close: its pooled points (every 1/6 s of its pool window,
// landed parts only) are fitted so the subject spans FRAC of the frame width (0.84; the height may use up to HCAP of the frame),
// centred on screen (540, 850). There is no safe box and no text region: neighbours may run off the frame, parts may cross the
// subtitle band and labels sit over parts. Between subjects the camera glides (>= 1.0 s, smootherstep), arriving before the next
// part grows in; a long change of d is carried by the slow drift of the holds beside the glide (<= 4.5 % of d a second).
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import * as THREE from '../../../node_modules/three/build/three.module.js';
import { openDemo, closeServer } from '../../../core/render/page.mjs';
import { BUILD, camAt, DUR, CAM10, GLIDES10 } from '../shots.js';
// v10: --check runs in film time (shots.js CAM10 / GLIDES10 / toNew / NB); --solve is still the v5 solver on the old clock (do not re-run it:
// it would rewrite the v5 HOLDS that CAM10 reads)
const here = path.dirname(fileURLToPath(import.meta.url)), film = path.dirname(here);
const W = 1080, H = 1920, ROW = 850, FPS = 24, rad = d => d * Math.PI / 180;
const args = process.argv.slice(2);
const FRAC = .84, HCAP = .9, DRIFT = .045, GLIDE_D = .15, GLIDE_TGT = .12, GLIDE_AZ = 8;   // d: share a second (peak of a glide), target: share of d a second, az: degrees a second

const R = ['ring1', 'ring2', 'ring3', 'ring4'], PR = ['piston', 'ringOil', 'ringMid', 'ringTop'], PLATES = ['plateF', 'plateN'];
const CRANK = ['journalF', 'journalR', 'webF', 'webR', 'crankPin'], CAPS = ['capF', 'capN', 'cbolt1', 'cbolt2', 'cbolt3', 'cbolt4'];
const VT = k => ['valve' + k, 'spring' + k, 'ret' + k, 'keep' + k + '1', 'keep' + k + '2', 'bucket' + k, 'guide' + k, 'runner' + k];
const VTN = k => VT(k).filter(x => !x.startsWith('runner'));   // the runners are long pipes: they run off the frame
const HB = ['hbolt1', 'hbolt2', 'hbolt3', 'hbolt4'], FB = ['fbolt1', 'fbolt2', 'fbolt3', 'fbolt4', 'fbolt5', 'fbolt6'];
// the camera's azimuth and elevation follow slow keys through the film (degrees; az rising = the camera drifts to its left)
const AZK = [[0, 44], [6.75, 38], [11.5, 32], [17.5, 38], [23, 46], [28, 56], [31.5, 52], [36.5, 42], [41.5, 36], [47.5, 22], [63.5, 38], [74.5, 58], [80, 66]];
const ELK = [[0, 24], [6.5, 20], [9, 14], [17.5, 12], [31.5, 12], [36.5, 14], [41.5, 12], [47.5, 10], [52.5, 12], [63.5, 14], [67.5, 18], [80, 22]];
const key = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let k = 1; k < K.length; k++) if (t <= K[k][0]) { const [a, x] = K[k - 1], [b, y] = K[k]; return x + (y - x) * (t - a) / (b - a); } return K[K.length - 1][1]; };
const azAt = t => key(AZK, t), elAt = t => key(ELK, t);
// The subjects, in film order. spec: piece ids (SUBJPTS), pool: the times whose posed points are pooled, own: the parts that
// grow in under this subject (the camera must have arrived 0.32 s before the first of them lands), arrive / leave override.
const SEGS = [
  { sh: 1, name: 'whole engine', spec: ['ALL'], pool: [0, 6.7], arrive: 0, leave: 2.8, hard: 1, frac: .9 },
  { sh: 2, name: 'block, piston and rings at the bench', spec: [...PLATES, 'liner', ...R, ...PR], pool: [7.5, 11.2], own: [...PLATES, 'liner', ...R, ...PR], leave: 11.0, landEnd: 11.0 },
  { sh: 3, name: 'head, plug, gasket, bolts', spec: ['head', 'plugBody', 'plugIns', 'plugStrap', 'gasket', ...HB], pool: [11.6, 17.5], own: ['head', 'plugBody', 'plugIns', 'plugStrap', 'gasket', ...HB], arrive: 11.8 },
  { sh: 4, name: 'piston, rod, pin, clips', spec: [...PR, 'rod', 'bush', 'pin', 'clipN', 'clipF'], pool: [17.5, 20.6], own: ['bush', 'rod', 'pin', 'clipN', 'clipF'], arrive: 17.6 },
  { sh: 4, name: 'crank, caps, rod cap', spec: ['shellUF', 'shellUN', ...CRANK, ...CAPS, 'rshellL', 'rodCap', 'rbolt1', 'rbolt2'], pool: [20.6, 24.5], own: ['shellUF', 'shellUN', ...CRANK, ...CAPS, 'rshellL', 'rodCap', 'rbolt1', 'rbolt2'], arrive: 21.0 },
  { sh: 5, name: 'flywheel', spec: ['fwDisc', 'ringGear', ...FB], pool: [24.5, 28.0], own: ['fwDisc', 'ringGear', ...FB], frac: .95 },
  { sh: 6, name: 'chamber, stuck gas', spec: ['head', 'piston', 'ring4', 'ring3', 'plugBody'], pool: [28.0, 31.5], arrive: 28.6, leave: 30.6 },
  { sh: 7, name: 'guides and both valve trains', spec: ['guideI', 'guideE', ...VTN('I'), ...VTN('E')], pool: [31.8, 36.5], own: ['guideI', 'guideE', ...VT('I'), ...VT('E')], arrive: 32.2 },
  { sh: 8, name: 'towers, cam tube, lobes, caps, bolts', spec: ['towerF', 'towerN', 'camTube', 'lobeI', 'lobeE', 'camCapF', 'camCapN', 'kbolt1', 'kbolt2', 'kbolt3', 'kbolt4'], pool: [36.9, 41.5], own: ['towerF', 'towerN', 'camTube', 'lobeI', 'lobeE', 'camCapF', 'camCapN', 'kbolt1', 'kbolt2', 'kbolt3', 'kbolt4'] },
  { sh: 9, name: 'sprockets, chain, tensioner', spec: ['sprCrank', 'sprCam', 'sprBolt', 'guideRail', 'tensioner'], pool: [41.7, 47.5], own: ['sprCrank', 'sprCam', 'sprBolt', 'guideRail', 'tensioner'], frac: .85 },
  { sh: 10, name: 'whole cylinder: runs, four strokes', spec: ['ALL'], pool: [47.5, 63.5], arrive: 49.0, leave: 58.3, frac: .9 },
  { sh: 12, name: 'inline four, kits', spec: ['ALL'], pool: [64.0, 74.5], arrive: 63.7, leave: 70.0 },
  { sh: 14, name: 'inline four, close', spec: ['ALL'], pool: [74.5, 80], arrive: 74.5, leave: 80 },
];
SEGS.forEach((s, i) => { s.i = i; s.frac ??= FRAC; });
const firstLand = ids => Math.min(...ids.map(id => (id in BUILD ? BUILD[id] : 1e9)));
const lastLand = ids => Math.max(-1, ...ids.map(id => (id in BUILD ? BUILD[id] : -1)));

const cam = new THREE.PerspectiveCamera(22, W / H, 4, 1400);
function setCam(c) {
  const el2 = rad(c.el), az = rad(c.az), tg = new THREE.Vector3(...c.tgt), d = c.d;
  cam.fov = 22; cam.position.set(tg.x + d * Math.cos(el2) * Math.cos(az), tg.y + d * Math.sin(el2), tg.z + d * Math.cos(el2) * Math.sin(az));
  cam.lookAt(tg); cam.setViewOffset(W, H, 0, 0, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  cam.setViewOffset(W, H, 0, H / 2 - ROW, W, H); cam.updateProjectionMatrix();
}
const v3 = new THREE.Vector3();
function bbox(c, pts) {
  setCam(c); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < pts.length; k += 3) { v3.set(pts[k], pts[k + 1], pts[k + 2]).project(cam); if (v3.z > 1) continue;
    const x = (v3.x + 1) / 2 * W, y = (1 - v3.y) / 2 * H; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return [x0, y0, x1, y1];
}
const uni = (bs) => bs.reduce((m, b) => [Math.min(m[0], b[0]), Math.min(m[1], b[1]), Math.max(m[2], b[2]), Math.max(m[3], b[3])]);

const { browser, page } = await openDemo(path.relative(process.cwd(), film) || '.', { w: W, h: H });
const subj = (t, spec) => page.evaluate(([t, s]) => window.SUBJPTS(t, s), [t, spec]);
const poolPts = async seg => {
  const pts = [], [p0, p1] = seg.pool;
  for (let t = p0 + .02; t < p1; t += 1 / 6) for (const v of await subj(+t.toFixed(4), seg.spec)) pts.push(v);
  for (const v of await subj(p1 - .02, seg.spec)) pts.push(v);
  return pts;
};

if (args.includes('--check')) {
  const out = args[args.indexOf('--check') + 1]; const L = [];
  const N = Math.round(DUR * FPS), pos = c => { const e = rad(c.el), a = rad(c.az); return [c.tgt[0] + c.d * Math.cos(e) * Math.cos(a), c.tgt[1] + c.d * Math.sin(e), c.tgt[2] + c.d * Math.cos(e) * Math.sin(a)]; };
  const speeds = async (camFn, nFrames) => { const rows = []; let prev = camFn(0);
    for (let f = 1; f <= nFrames - 1; f++) { const c = camFn(f / FPS), p0 = pos(prev), p1 = pos(c);
      rows.push({ f, t: f / FPS, dd: Math.abs(c.d / prev.d - 1) * 100, sd: Math.sign(c.d - prev.d), dt: Math.hypot(...c.tgt.map((v, j) => v - prev.tgt[j])) / c.d * 100, daz: Math.abs(c.az - prev.az), del: Math.abs(c.el - prev.el), dp: Math.hypot(...p1.map((v, j) => v - p0[j])) / c.d * 100 }); prev = c; }
    return rows; };
  const mx = (rs, k) => rs.reduce((m, r) => r[k] > m[k] ? r : m, rs[0]);
  const line = (name, rs) => !rs.length ? name : `${name.padEnd(34)} d ${mx(rs, 'dd').dd.toFixed(3)} %/fr @${mx(rs, 'dd').t.toFixed(2)}  tgt ${mx(rs, 'dt').dt.toFixed(3)} %d/fr @${mx(rs, 'dt').t.toFixed(2)}  az ${mx(rs, 'daz').daz.toFixed(3)} deg/fr @${mx(rs, 'daz').t.toFixed(2)}  el ${mx(rs, 'del').del.toFixed(3)} deg/fr  pos ${mx(rs, 'dp').dp.toFixed(3)} %d/fr @${mx(rs, 'dp').t.toFixed(2)}`;
  const rows = await speeds(camAt, N);
  L.push('Camera speed, film camera (shots.js camAt), per frame at 24 fps. d: change of d in %; tgt: target move in % of d; az / el: degrees;', 'pos: camera position move in % of d. Hard cuts: none (one continuous take). 1 % a frame = 24 % a second.', '', line('whole film', rows));
  const inHold = rows.filter(r => !GLIDES10.some(([a, b]) => r.t >= a - .05 && r.t <= b + .05));
  L.push(line('inside holds (all)', inHold));
  for (let k = 0; k < GLIDES10.length; k++) { const [a, b] = GLIDES10[k], rs = rows.filter(r => r.t >= a - .05 && r.t <= b + .05); const signs = new Set(rows.filter(r => r.t > a + .05 && r.t < b - .05 && r.dd > .03).map(r => r.sd));
    L.push(line(`glide ${a.toFixed(2)}-${b.toFixed(2)} (${(b - a).toFixed(1)} s)`, rs) + (signs.size > 1 ? '  ZOOM REVERSES' : '')); }
  const v4 = await import('../shots.v4.js');
  const rows4 = await speeds(v4.camAt, 80 * FPS);
  L.push('', line('v4 whole film', rows4), line('v4 inside holds', rows4.filter(r => !v4.GLIDES.some(([a, b], k) => { const tb = v4.HOLDS[k][1]; return r.t >= tb - a - .05 && r.t <= tb + b + .05; }))));
  const over = (rs, k, v) => rs.filter(r => r[k] > v).length;
  L.push(`frames with d change > 2 %: v4 ${over(rows4, 'dd', 2)}, v5 ${over(rows, 'dd', 2)}; > 1 %: v4 ${over(rows4, 'dd', 1)}, v5 ${over(rows, 'dd', 1)}; az > 1 deg/frame: v4 ${over(rows4, 'daz', 1)}, v5 ${over(rows, 'daz', 1)}; per second: max d change v4 ${(mx(rows4, 'dd').dd * 24).toFixed(1)} %, v5 ${(mx(rows, 'dd').dd * 24).toFixed(1)} %`);
  // per second: the largest d change inside any 1 s window, v5 (zoom share a second)
  let w1 = 0, w1t = 0; for (let f = 0; f + 24 < N; f++) { const r = Math.abs(Math.log(camAt((f + 24) / FPS).d / camAt(f / FPS).d)) * 100; if (r > w1) { w1 = r; w1t = f / FPS; } }
  L.push(`largest d change over any 1 s window (v5): ${w1.toFixed(1)} % at ${w1t.toFixed(2)} s`);
  // subjects: how much of the frame width each spans with the film camera, sampled every 0.5 s of its hold
  L.push('', 'Subject width in the frame (share of 1080 px) and centre row, samples every 0.25 s inside each hold (glide ends to glide starts):');
  // v10: one subject per CAM10 hold: a v5 hold keeps its SEGS spec, a v10 close hold names the pieces it builds
  const V10 = { 'v10 piston rings': ['ringOil', 'railLo', 'railUp', 'ringMid', 'ringTop'], 'v10 head bolts': HB, 'v10 crankshaft built up': CRANK.concat(['cwF', 'cwR']),
    'v10 main shells, caps, cap bolts': ['shellUF', 'shellUN', 'shellLF', 'shellLN', ...CAPS], 'v10 rod shells, rod cap, rod bolts': ['rshellU', 'rshellL', 'rodCap', 'rbolt1', 'rbolt2'],
    'v10 ring gear': ['ringGear', 'fwDisc'], 'v10 flywheel bolts': FB, '5 flywheel on the flange, turning': ['fwDisc', 'ringGear'], '2 block': [...PLATES, 'liner', ...R, 'piston'],
    '7 both valve trains': [...VTN('I'), ...VTN('E')], 'v10 exhaust spring': ['springE', 'retE'], 'v10 exhaust keepers': ['keepE1', 'keepE2', 'retE'], 'v10 cam caps and bolts': ['kbolt1', 'kbolt2', 'camCapF'],
    'v10 cam sprocket teeth and bolt': ['sprCam', 'sprBolt'], 'v10 crank sprocket teeth': ['sprCrank'] };
  const subjects = CAM10.map(h => ({ s: { sh: '', name: h.name, spec: V10[h.name] || h.name === '14 into frame 0' && ['ALL'] || (SEGS.find(g => h.name === `${g.sh} ${g.name}`.replace(/, /g, ',  '))).spec }, t0: h.t0, t1: Math.min(h.t1, DUR - .1) }));
  for (const { s, t0, t1 } of subjects) {
    const ws = [], cs = [], hs = [];
    for (let t = t0 + .05; t <= t1 + 1e-6; t += .25) { const p = await subj(+Math.min(t, DUR - .05).toFixed(3), s.spec); if (!p.length) continue; const b = bbox(camAt(t), p); ws.push((b[2] - b[0]) / W); hs.push((b[3] - b[1]) / H); cs.push((b[1] + b[3]) / 2); }
    if (!ws.length) { L.push(`  shot ${s.sh} ${s.name}: no points`); continue; }
    L.push(`  shot ${String(s.sh).padStart(2)} ${s.name.padEnd(38)} ${t0.toFixed(1)}-${t1.toFixed(1)} s  width ${(Math.min(...ws) * 100).toFixed(0)}-${(Math.max(...ws) * 100).toFixed(0)} %  height ${(Math.max(...hs) * 100).toFixed(0)} %  centre row ${Math.round(cs.reduce((a, b) => a + b) / cs.length)}`);
  }
  // landings: every part of the single cylinder as it lands (and 0.15 s before): how much of its box is inside the frame
  L.push('', 'Landings (single cylinder, BUILD): share of the landing part\'s own box inside the frame at its landing time; parts under 90 % listed:');
  let nl = 0, nbad = 0;
  const landT = (id, ta) => ta;                                      // BUILD is film time (v12)
  for (const [id, ta0] of Object.entries(BUILD)) {
    const ta = landT(id, ta0); nl++; const p = await subj(+(ta + .02).toFixed(3), [id]); if (!p.length) { L.push(`  ${ta.toFixed(2)} ${id}: no points`); continue; }
    const b = bbox(camAt(ta), p), a = (b[2] - b[0]) * (b[3] - b[1]), i = Math.max(0, Math.min(b[2], W) - Math.max(b[0], 0)) * Math.max(0, Math.min(b[3], H) - Math.max(b[1], 0));
    if (i / a < .9) { nbad++; L.push(`  ${ta.toFixed(2)} ${id.padEnd(10)} ${(100 * i / a).toFixed(0)} % inside  box ${b.map(Math.round)}`); }
  }
  L.push(`  ${nl} landings, ${nbad} under 90 % inside the frame`);
  const txt = L.join('\n'); console.log(txt); if (out && !out.startsWith('--')) fs.writeFileSync(out, txt + '\n');
}
await browser.close(); closeServer();
