// The film's shots, timed to SCRIPT.md (v12: one shared pace; v13: every housing part enters already cut; v14: parts build up out of small
// blocks; v15: the voice is the master clock and the last frame leads into frame 0). engine.js reads this: render(t) builds every pose from t
// alone (crank angle from the one master clock, each sub-part's grow-in, the camera holds and glides, the texts), so any frame can be drawn
// on its own. Screen positions are px in the 1080×1920 frame.
import { COVER as COVER0, makeCover, makeSway } from './whole_object.js';
import TIMING from './audio/voice/draft3/timing.json' with { type: 'json' };
export const FPS = 24, FR = 1 / FPS;
// ───────── one clock: the voice (v15) ─────────
// Every time is in film seconds. The takes of audio/voice/draft3 lie end to end over the whole film (timing.json: line starts, lengths, word
// times), and the builds, camera, crank, labels and subtitles are placed from those words. The film is as long as the voice, and it loops:
// t = DUR is t = 0 again.
export const DUR = TIMING.total;
const LINES = Object.fromEntries(TIMING.lines.map(l => [l.id, l]));
const bare = s => s.toLowerCase().replace(/[^a-z'-]/g, '');
// when a word of a line starts (n: its n-th use in the line); a word that is not there stops the film, so a new take cannot slip by unseen
export function W(line, word, n = 0) {
  const w = LINES[line] && LINES[line].words.filter(x => bare(x.w) === word)[n];
  if (!w) throw new Error(`timing.json: no word "${word}" in ${line}`);
  return w.t0;
}
export const OFF = [0, 540, 180, 360];                  // where each cylinder sits in the 720° cycle (firing order 1-3-4-2)
export const cyc = (i, th) => { let p = (th - OFF[i]) % 720; if (p < 0) p += 720; return p; };
// working fluid of cylinder i at crank angle th (what a real cycle would hold)
export function chargeAt(i, th) {
  const p = cyc(i, th);
  if (p >= 540) return { kind: 'in', n: 48 };
  if (p >= 360) return { kind: 'in', n: Math.round(48 * (p - 360) / 180), fill: 1 };
  if (p >= 180) return { kind: 'out', n: Math.round(44 * (1 - (p - 180) / 200)) };
  return { kind: 'burn', n: Math.round(44 * (1 - p / 260)) };
}
export const sparkAt = th => [0, 1, 2, 3].find(i => { const p = cyc(i, th); return p < 12 || p > 708; }) ?? -1;
const AUTO4 = th => [0, 1, 2, 3].map(i => chargeAt(i, th));

// piecewise linear through [t, value] keys
export function lin(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let k = 1; k < keys.length; k++) if (t <= keys[k][0]) {
    const [a, x] = keys[k - 1], [b, y] = keys[k]; return x + (y - x) * (t - a) / (b - a);
  }
  return keys[keys.length - 1][1];
}

// ───────── PACE (v12): the one rule every animated part follows ─────────
// Up to v11 each build carried hand-typed start and end times squeezed into the slot a fixed 80 s clock left over. Now a duration comes
// only from the KIND of motion and its size, travel or piece count; the schedule below chains the motions one after another.
// Nothing in the schedule may type a duration of its own: v15 makes room for the voice by starting earlier and overlapping, never by rushing.
export const PACE = {
  grow: { S: 6 * FR, M: 7 * FR, L: 8 * FR },      // a piece swelling from a dot to full size, by the piece's size class
  bounce: 4 * FR,                                 // the small settle after every landing
  step: 3 * FR, stepL: 5 * FR,                    // from one landing to the next in a train of pieces: small and medium / large
  seed: 4 * FR,                                   // the dot-to-full growth of a piece that then travels (bolt, ring, keeper), and of a tooth or link
  boltTurn: 8 * FR, torque: 2 * FR, boltW: 22 * FPS,   // a bolt: 8 frames down its thread, 2 of torque, 22 deg a frame (a hex under 30 reads the right way)
  snap: 2 * FR,                                   // a piston ring closing in its groove
  run: 40,                                        // pieces a second in a long run of identical ones (gear teeth, chain links)
  vox: { L: 28 * FR, M: 20 * FR, S: 13 * FR, K: 10 * FR },   // v14, a voxel build (VOX below) by its length class: long enough to read the seed and the front. K: the shot-12 kits
  seedHold: { L: 5 * FR, M: 5 * FR, S: 4 * FR, K: 2 * FR },  //   of it: the first blocks stand alone before the front runs
  lap: 6 * FR,                                    //   the next voxel build starts this long before the one before it completes: its seed stands while the last front closes
  voxFade: 6 * FR,                                //   the highlight line fades to the dark one after a piece lands (light pieces too)
  move: [.25, .8],                                // a travel: .25 s + .8 s per 1000 px of screen travel, smoothstep
  settle: 3 * FR,                                 // rest after the last landing before the assembly moves or the camera leaves (v15: 5 -> 3 frames, the bounce nearly over; the voice never waits)
  ramp: .5,                                       // every change of crank speed is spread over half a second
};
export const ease = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };   // every travel
const q = v => Math.round(v * FPS) / FPS, r4 = v => +v.toFixed(4);
// a travel of cm centimetres seen from camera distance d (1080×1920, fov 22: 4939 / d px per cm)
export const moveDur = (cm, d) => q(PACE.move[0] + PACE.move[1] * cm * 4939 / d / 1000);
export const BOLT_DUR = PACE.seed + PACE.boltTurn + PACE.torque, BOLT_W = PACE.boltW, TOOTH_G = PACE.seed;

// ───────── SECTION (v13): the one cut rule ─────────
// The film shows the engine cut open, so every housing part is in its section shape from the frame it appears to the last one (v15: no
// closing reveal, the end is frame 0 again): nothing is built whole and cut afterwards. A part's section plane is fixed to it (x = 0 below; the runners are cut along
// their own axis) and moves with it, at the bench too. HOUSING: each housing piece's x range from its plane, cm (engine.js checks it against
// the geometry at load). A piece wholly on the camera side (x >= 0) is not there while the section is open: the schedule skips it, so it
// has no landing, no event, no sound and no label, and the pieces after it close up at the shared pace.
export const HOUSING = { plateF: [-3.75, -2.35], plateN: [2.85, 4.25], liner: [-4.35, 4.35], ring1: [-5.75, 5.75], ring2: [-5.75, 5.75], ring3: [-5.75, 5.75], ring4: [-5.75, 5.75],
  head: [-5.4, 5.4], gasket: [-5.4, 5.4], hbolt1: [-4.62, -2.45], hbolt2: [-4.62, -2.45], hbolt3: [2.45, 4.62], hbolt4: [2.45, 4.62], portI: [-3.6, -1], portE: [1, 3.6],
  runnerI: [-3, 3], runnerE: [-3, 3], rnbI1: [-2.9, -1.5], rnbI2: [1.5, 2.9], rnbE1: [-2.9, -1.5], rnbE2: [1.5, 2.9],
  towerF: [-4.6, -3.4], towerN: [3.4, 4.6], camCapF: [-4.6, -3.4], camCapN: [3.4, 4.6], kbolt1: [-4.7, -3.3], kbolt2: [-4.7, -3.3], kbolt3: [3.3, 4.7], kbolt4: [3.3, 4.7] };
export const inSection = id => !(HOUSING[id] && HOUSING[id][0] >= 0);   // is anything of the piece left in the section?

// ───────── the build schedule (cylinder 1), in film time ─────────
// BUILD: piece id → landing time; GROW: its growth length. NB: the pieces with a motion of their own (engine.js customPose): ring [start,
// snap], bolt [start, seated], keeper [start, landing], teeth (the landing time of each tooth). BENCH: a sub-assembly's move to its place.
// SLIDES: a part that grows beside its place (full size at `at`), then slides in over `move`.
export const BUILD = {}, GROW = {}, NB = { ring: {}, bolt: {}, keeper: {}, teeth: {} }, STAGES = [];
// ───────── VOX (v14): the parts that build up out of small blocks (voxel.js) ─────────
// cls: the length class (PACE.vox); seed: where the first block stands, 0..1 of the part's box (a spot the camera sees); dir + k: the way the front runs (k 0: round, out
// from the seed, 1: flat, along dir); cell: block edge in cm (about 24-34 px on screen at the shot's distance, smaller on slim parts); n: cubes
// drawn in, burst: cubes thrown off as it completes; dark: how far the blocks at the front are shaded down, so the highlight reads on a light
// colour. Every other piece is light: its quick growth, the highlight line and a few tiny cubes as it lands (engine.js).
const vx = (cls, cell, seed, dir, k, n, burst, o = {}) => ({ cls, cell, seed, dir, k, n, burst, ...o });
const RING = vx('S', .8, [.4, 0, .9], [0, 1, 0], .75, 6, 4), WEB = vx('S', .5, [.5, .5, .5], [0, 1, 0], 0, 5, 4), CAP = vx('S', .45, [1, .3, .9], [0, -1, 0], .1, 4, 3);
const VALVE = vx('S', .34, [.5, 1, .5], [0, -1, 0], .8, 6, 4), BUCKET = vx('S', .38, [.5, 1, .5], [0, -1, 0], .3, 4, 3), LOBE_V = vx('S', .42, [.5, .4, .5], [0, 1, 0], 0, 4, 3);
export const VOX = {
  plateF: vx('M', .8, [.5, 0, .9], [0, 1, 0], .6, 10, 5), liner: vx('M', .8, [.4, 0, .9], [0, 1, 0], .75, 10, 5), ring1: RING, ring2: RING, ring3: RING, ring4: RING,
  piston: vx('M', .66, [.5, 1, .5], [0, -1, .2], .45, 12, 7, { dark: .42 }),
  head: vx('L', .74, [.5, 0, .5], [0, 1, .5], .45, 18, 10), plugBody: vx('S', .4, [.5, 0, .5], [0, 1, 0], .7, 4, 3), plugIns: vx('S', .36, [.5, 0, .5], [0, 1, 0], .8, 4, 3),
  rod: vx('M', .55, [.5, .55, .5], [0, 1, 0], 0, 10, 5), pin: vx('S', .45, [1, .5, .5], [-1, 0, 0], .7, 4, 3),
  journalR: vx('S', .55, [0, .75, 1], [1, 0, 0], .7, 5, 4), journalF: vx('S', .55, [0, .5, .5], [1, 0, 0], .7, 5, 4), webR: WEB, webF: WEB, cwR: WEB, cwF: WEB, crankPin: vx('S', .5, [0, .5, .5], [1, 0, 0], .6, 4, 3),
  capF: CAP, capN: CAP, rodCap: CAP,
  fwDisc: vx('L', .7, [.5, .5, .5], [1, 0, 0], 0, 18, 10),
  portI: vx('S', .42, [1, .5, .5], [0, 0, 1], .1, 4, 3), portE: vx('S', .42, [1, .5, .5], [0, 0, -1], .1, 4, 3),
  valveI: VALVE, valveE: VALVE, bucketI: BUCKET, bucketE: BUCKET, runnerI: vx('S', .5, [.5, .5, 0], [0, 0, 1], .6, 5, 4), runnerE: vx('S', .5, [.5, .5, 1], [0, 0, -1], .6, 5, 4),
  towerF: vx('M', .45, [1, .6, 1], [0, 1, 0], .1, 8, 5), towerN: vx('M', .45, [1, .6, 1], [0, 1, 0], .1, 8, 5), camTube: vx('M', .45, [0, .5, .5], [1, 0, 0], .8, 10, 5), lobeI: LOBE_V, lobeE: LOBE_V,
  camCapF: vx('S', .45, [1, .4, 1], [0, 1, 0], .1, 4, 3), camCapN: vx('S', .45, [1, .4, 1], [0, 1, 0], .1, 4, 3),
  sprCrank: vx('S', .6, [1, .8, .5], [1, 0, 0], 0, 5, 4), sprCam: vx('M', .7, [1, .64, .5], [1, 0, 0], 0, 10, 6),
  guideRail: vx('S', .55, [.5, 0, .5], [0, 1, 0], .8, 5, 4), tensioner: vx('S', .55, [.5, 0, .5], [0, 1, 0], .8, 5, 4),
};
const P = PACE, growOf = (id, size) => VOX[id] ? P.vox[VOX[id].cls] : P.grow[size], stage = (name, a, b) => { STAGES.push([name, r4(a), r4(b)]); return b; };
// a train of pieces, the first starting at t0; returns the last landing. A light piece lands one step after the piece before it (so it never
// lands before the part it sits on is finished); a voxel build starts one lap before the piece before it lands. [a, b]: two halves of one
// part (a web and its counterweight), built as one.
const land = (all, t0, size, step = size === 'L' ? P.stepL : P.step) => { const set = all.map(x => [].concat(x).filter(inSection)).filter(x => x.length); let e = null;
  for (const ids of set) { const at = e; for (const id of ids) { const g = growOf(id, size), a = at == null ? t0 : VOX[id] ? at - P.lap : Math.max(at + step - g, t0); const l = at == null ? a + g : Math.max(a + g, at + step);
    e = Math.max(e ?? 0, l); BUILD[id] = r4(l); GROW[id] = g; } }
  return stage(set.flat().join(' '), t0, e); };
const early = t => t - P.seedHold.M;                                 // the first build of a beat: its seed is already there as the camera settles (the last 5 frames of the glide, 1 % of its way)
const then = t => t - P.lap;                                          // a voxel build that follows a landing in the same beat
const train = (into, all, t0, dur, step = P.step) => { const ids = all.filter(inSection); ids.forEach((id, k) => { into[id] = [r4(t0 + k * step), r4(t0 + k * step + dur)]; BUILD[id] = into[id][1]; }); return stage(ids.join(' '), t0, t0 + (ids.length - 1) * step + dur); };
const bolts = (ids, t0) => train(NB.bolt, ids, t0, BOLT_DUR);
const run = (id, n, t0) => { NB.teeth[id] = Array.from({ length: n }, (_, j) => r4(t0 + P.seed + j / P.run)); return stage(n + ' teeth ' + id, t0, t0 + P.seed + (n - 1) / P.run); };
const move = (name, t0, cm, d) => { const m = [r4(t0), r4(t0 + moveDur(cm, d))]; stage('move ' + name, ...m); return m; };
const rest = t => t + P.settle;

// v15: what a beat waits for. cue: the film time the voice wants a landing at; ready: when the beat before it allows the start. A build of
// length g starts at cue - g, or as soon as it can.
const from = (cue, g, ready = 0) => Math.max(q(cue - g), ready);
const G = id => growOf(id, 'S');

// ───────── STRIP (v17): shot 1 takes the engine apart, one layer at a time, from the outside in ─────────
// Every piece goes away in its place: the voxel build run backwards (light pieces shrink to a dot, bolts turn out first). A layer starts as the
// last pieces of the layer before it go, so each one lays bare what stood behind or under it. Inside a layer the pieces go from cylinder 4 to
// cylinder 1 (SWEEP apart), towards the cylinder that shot 2 builds. A row: [ids, start in frames after its cylinder's turn, length in frames,
// 1 = a single piece of the engine, without the sweep]. sweep: a layer's own step. up: the calm lift (cm, world) its pieces make as they go.
const SWEEP = 1.5;
export const STRIP = [
  { name: 'runners', f: 119, up: [0, 0, 0], rows: [[/^rnb/, 0, 4], [/^runner/, 2, 7]] },
  { name: 'timing chain', f: 132, up: [0, 0, 0], links: [0, 8], teeth: { sprCam: [3, 8], sprCrank: [4, 8] },
    rows: [[/^(tensBolt|sprBolt)$/, 1, 4, 1], [/^(guideRail|tensioner)$/, 4, 6, 1], [/^spr(Cam|Crank)$/, 6, 7, 1]] },
  { name: 'camshaft', f: 142, up: [0, .8, 0], rows: [[/^kbolt/, 0, 3], [/^camCap/, 1, 5], [/^(lobe|camTube)/, 3, 6], [/^(tower|bucket)/, 4, 6]] },
  { name: 'head and valves', f: 151, up: [0, .8, 0], rows: [[/^(hbolt|plugStrap|keep|ret)/, 0, 4], [/^(spring|plug[BI])/, 1, 5], [/^(valve|guide|port)/, 2, 6], [/^(head|gasket)$/, 3, 7]] },
  { name: 'cylinder block', f: 161, up: [0, 0, 0], rows: [[/^ring4$/, 0, 5], [/^ring3$/, 1, 5], [/^ring2$/, 2, 5], [/^ring1$/, 3, 5], [/^(liner|plate[FN])$/, 2, 7]] },
  { name: 'pistons and rods', f: 169, up: [0, 0, 0], rows: [[/^(ring(Oil|Mid|Top)|rail|clip|rbolt)/, 0, 4], [/^(pin|bush|rshell|rodCap)/, 2, 5], [/^piston$/, 1, 7], [/^rod$/, 3, 6]] },
  { name: 'crankshaft and flywheel', f: 177, sweep: 2.5, up: [0, 0, 0], teeth: { ringGear: [6, 8] }, rows: [[/^journalF$/, 0, 4, 1], [/^cbolt/, 0, 3], [/^(cap[FN]|shell)/, 0, 5], [/^(web|cw|crankPin|journalR)/, 0, 6], [/^fbolt/, 9, 3, 1], [/^ringGear$/, 10, 6, 1], [/^fwDisc$/, 9, 8, 1]] },
];
// when a piece leaves: [start, end, its layer]. The flywheel ends the strip.
export function stripWin(id, cyl) {
  for (const [k, l] of STRIP.entries()) for (const [re, at, len, one] of l.rows) if (re.test(id)) { const a = l.f + at + (one ? 0 : (3 - cyl) * (l.sweep || SWEEP)); return [r4(a * FR), r4((a + len) * FR), k]; }
  throw new Error('shots.js STRIP: no layer takes ' + id);
}
export const STRIP_RUN = (l, [a, n]) => [r4((l.f + a) * FR), r4((l.f + a + n) * FR)];   // a run of teeth or links: first one starts, last one gone
export const STRIP_T = { rest: 5.5, start: r4(STRIP[0].f * FR), end: r4(194 * FR) };   // rest: the crank stands still (THETA1); end: nothing of shot 1's engine is left
// The trains below name every piece of the engine; land and train leave out the ones the section removes (inSection).
// shot 2: block ("a cylinder, a smooth round hole"), the piston at its bench, five ring parts, the piston into the bore ("seal it tight")
land(['plateF', 'plateN'], 7.6, 'L');
let t = land(['liner', 'ring1', 'ring2', 'ring3', 'ring4'], 7.6 + P.lap, 'L');   // the cylinder itself comes up while its side plate does
const BLOCK_UP = r4(t);
t = land(['piston'], from(W('L2c', 'piston') + .1, G('piston'), then(t)), 'M');
t = train(NB.ring, ['ringOil', 'railLo', 'railUp', 'ringMid', 'ringTop'], t - P.step, P.seed + moveDur(2, 106) + P.snap);
const MV_PISTON = move('piston', rest(t), 9.1, 105);
const G1 = [r4(MV_PISTON[1] + FR), r4(MV_PISTON[1] + FR + 1.2)];
// shot 3: the head high over its bore, then down to a hand's width above it ("goes on top"; v16: on the cylinder's own axis, so both stay in one close frame), its plug there; air and fuel fall from under it into the open bore, the head
// comes down on them, its bolts; then the spark. The two legs of the head's way are two moves now, each on its own words.
t = land(['head'], from(W('L3b', 'head') + .25, growOf('head')), 'L');
export const HEAD_OVER = move('head over', rest(t), 6, 78);
t = land(['plugBody', 'plugIns', 'plugStrap'], from(W('L3b', 'spark') - .1, G('plugBody'), HEAD_OVER[1] - P.lap), 'S');
export const PLUG_SCREW = [r4(t), r4(t + P.boltTurn + P.torque)];   // the plug turns home like any bolt
land(['gasket'], t - P.grow.S, 'S');
export const BALL_T = r4(W('L3c', 'fuel') - .15), SPARK_T = W('L3c', 'spark');
const MV_HEAD = move('head down', BALL_T + .5, 7, 75);
t = bolts(['hbolt1', 'hbolt4', 'hbolt2', 'hbolt3'], MV_HEAD[1]);
const G2 = [r4(SPARK_T + .5), r4(SPARK_T + 2.1)];
// shot 4: the spark shoves the piston down, it pumps twice (THETA) on "only goes up and down" and stops at the bottom; rod, bush, shell, the
// slide onto the pin bosses, the pin
const PUMP = [r4(W('L4a', 'but') - .2), r4(W('L4a', 'down') + .37)];
t = land(['rod'], from(W('L4b', 'rod') + .2, G('rod'), PUMP[1] - P.lap), 'M'); const ROD_G = t;
t = land(['bush', 'rshellU'], t, 'S');
const MV_ROD = move('rod', t, 3, 93); BUILD.rod = MV_ROD[1];
t = land(['pin', 'clipN', 'clipF'], then(MV_ROD[1]), 'S');
//   v16: the big end in the order of the sentence, all in one hold (no glide in between). "The other end grips": the crank pin, the lower
//   shell, the rod cap; "the crankshaft": the two journals in their saddles; "its offset arms": the webs with their counterweights, which
//   join pin and journals (a built-up crank goes together in this order); then the lower shells, the main caps and all six bolts as one train
t = land(['crankPin', 'rshellL', 'rodCap'], from(W('L4c', 'grips') + .05, G('rodCap') + P.step + G('crankPin') - P.lap, then(t)), 'S'); const GRIP = t;
land(['shellUF', 'shellUN'], t, 'S');
t = land(['journalR', 'journalF'], then(t), 'M');
t = land([['webR', 'cwR'], ['webF', 'cwF']], from(W('L4c', 'arms') - .15, G('webR'), then(t)), 'M');
const MV_CRANK = [r4(t), r4(t)];                                    // it is built in its place: no move, the moment it is complete
t = land(['shellLF', 'shellLN', ['capF', 'capN']], t, 'S');
t = bolts(['rbolt1', 'rbolt2', 'cbolt1', 'cbolt4', 'cbolt2', 'cbolt3'], BUILD.capF);
const SPIN0 = r4(t - P.torque - P.ramp / 2);                        // the crank takes up its turn as the last bolt is torqued
const G4 = [r4(t), r4(t + 1.2)];
// shot 5: flywheel and ring-gear band, the slide onto the flange, six bolts in star order; it turns; then 48 teeth round its rim on "teeth"
t = land(['fwDisc', 'ringGear'], early(G4[1]) + 2 * FR, 'L');
const MV_FW = move('flywheel', rest(t), 8 * .8, 85);                // it slides 37 degrees away from the picture plane: .8 of it is seen
export const FW_AT = MV_FW[0];                                      // from here on the flywheel turns with the crank
t = bolts(['fbolt1', 'fbolt4', 'fbolt2', 'fbolt5', 'fbolt3', 'fbolt6'], MV_FW[1] - P.seed);
const FW_RUN = r4(t - P.ramp / 2);                                  // it takes up speed over the last torque (a turn starts half a ramp before its key)
run('ringGear', 48, from(W('L5b', 'teeth') + .2, P.seed + 24 / P.run, t));
NB.teeth.ringGear = NB.teeth.ringGear.map((_, k, T) => T[(k + 24) % 48]);   // half a turn on: they come up at the bottom of the turning wheel and ride up the side the camera sees
const TEETH0 = Math.min(...NB.teeth.ringGear) - P.seed;
const G5 = [r4(W('L5b', 'motor')), r4(W('L5b', 'motor') + 2)];
// shot 7: ports, guides, then the two valves: each slides in on its own word and hangs open (HANG: nothing holds it up yet), the spent gas
// leaves by the exhaust one; both springs at once on "springs", pressed down, locked by the keepers, let go: they snap the valves shut
export const HANG = 1.1;                                            // cm, the lift a lobe gives later
const G6 = [r4(W('L6', 'no')), r4(W('L6', 'no') + 1.2)];
const VALVE_D = moveDur(5 + HANG, 61.5);
export const SPRING_LOCK = {}, SLIDES = { rod: { off: [0, -3, 0], at: r4(ROD_G), move: MV_ROD } };
t = land(['portI', 'portE', 'guideI', 'guideE'], early(G6[1]), 'S');   // a port is a housing part like the others: it grows in, in its section shape
const valve = (k, cue, ready) => { const t0 = from(cue, G('valve' + k) + VALVE_D, ready), t = land(['valve' + k], t0, 'M'), mv = move('valve' + k, t, 5 + HANG, 61.5);
  SLIDES['valve' + k] = { off: [0, 5, 0], at: mv[0], move: mv }; return BUILD['valve' + k] = mv[1]; };
valve('I', W('L7a', 'in'), BUILD.guideI); valve('E', W('L7a', 'out'), BUILD.guideE);
export const GAS_OUT = [BUILD.valveE, r4(BUILD.valveE + 1.2)];        // the spent gas is gone by the time the springs bite
t = land(['springI', 'springE', 'retI', 'retE'], from(W('L7b', 'springs') - .15, P.grow.S), 'S');
{ const pr = move('press I, E', t, 2.4 + HANG, 61.5);                // the retainers press the springs down
  const kd = P.seed + moveDur(1.1, 61.5), kp = k => train(NB.keeper, ['keep' + k + '1', 'keep' + k + '2'], pr[1] - P.seed, kd);   // they appear as it bottoms, then slide in
  const ke = Math.max(kp('I'), kp('E')), re = move('snap shut I, E', ke, .4 + HANG, 61.5);
  SPRING_LOCK.I = SPRING_LOCK.E = [...pr, ...re];
  t = land([['bucketI', 'bucketE']], then(re[1]), 'S'); }
const SHUT = SPRING_LOCK.E[3];
const runner = (k, t0) => bolts(['rnb' + k + '1', 'rnb' + k + '2'], land(['runner' + k], t0, 'M'));
runner('I', BUILD.valveI); runner('E', BUILD.valveE);                // the runners go on outside while the valves wait for their springs
const G7 = [r4(rest(BUILD.bucketE)), r4(rest(BUILD.bucketE) + 1.1)];   // v16: the buckets land and rest before the camera leaves (v15 left as the valves snapped shut)
// shot 8: the tower, the cam tube and lobes at the bench, into the tower, its cap and bolts; then the cam turns
t = land(['towerF', 'towerN'], from(W('L8b', 'camshaft') - .25, G('towerF'), G7[0] + .55), 'L');
t = land(['camTube'], then(t), 'L');
t = land(['lobeI', 'lobeE'], from(W('L8b', 'lobes') - .45, G('lobeI'), then(t)), 'M');
const MV_CAM = move('cam', rest(t), 9, 72);
t = land(['camCapF', 'camCapN'], then(MV_CAM[1]), 'S');
t = bolts(['kbolt1', 'kbolt2', 'kbolt3', 'kbolt4'], t);
export const CAM_RUN = r4(t - P.ramp / 2);                          // from here the lobes open the valves
const CAM0 = 2260, CAM1 = 2860, CAM_END = r4(CAM_RUN + .1 + (CAM1 - CAM0) / 360);   // crank keys: from just before the exhaust lobe bites to short of the next bang, at the running speed of shots 1 and 12-14 (360 degrees a second)
const G8 = [r4(W('L8c', 'it') - .1), r4(W('L8c', 'it') + 2)];        // the long way out (d x 1.8): 2.1 s, while the cam keeps turning
// shot 9: the cam sprocket and its teeth, the cam bolt, the crank sprocket and its teeth, the guide rail and the tensioner, 80 links, the
// tensioner in against them; then the crank turns
t = land(['sprCam'], from(W('L9b', 'sprocket') + .05, G('sprCam')), 'M');
t = run('sprCam', 32, t);
t = bolts(['sprBolt'], t - BOLT_DUR + 4 * P.step);                   // the cam bolt seats as the last teeth are in
t = land(['sprCrank'], from(W('L9b', "crank's"), G('sprCrank')), 'M');
t = run('sprCrank', 16, t);
land(['guideRail'], BUILD.sprCrank - P.lap, 'M');
const WRAP_D = P.seed + 79 / P.run;
export const CHAIN_WRAP = [r4(from(W('L9b', 'half') - .25, WRAP_D, BUILD.sprCrank)), 0];   // [first link starts, last link lands], from the bottom of the crank sprocket
CHAIN_WRAP[1] = r4(CHAIN_WRAP[0] + WRAP_D); stage('80 links', ...CHAIN_WRAP);
{ const d = moveDur(6.8, 133); land(['tensioner'], CHAIN_WRAP[1] - d - G('tensioner'), 'M'); }
export const TENS_SWING = move('tensioner', BUILD.tensioner, 6.8, 133);   // 28 degrees in against the slack side, home as the chain closes
bolts(['tensBolt'], TENS_SWING[1] - P.seed);
export const CHAIN_RUN = r4(CHAIN_WRAP[1] + P.settle);              // the crank starts to turn with the chain on
const G9 = [r4(W('L9b', 'fast') - .05), r4(W('L9b', 'fast') + 2.2)];

// sub-assemblies built at a bench point: offset (cm, world) from their place, and the move to the place [start, land]
export const BENCH = {
  piston: { off: [0, 9.1, 0], move: MV_PISTON },                // skirt 2.7 cm over the bore mouth, on the bore axis
  head: { off: [0, 13, 0], hover: [0, 7, 0], over: HEAD_OVER, move: MV_HEAD },   // v16: on the bore axis; down to 7 cm over the deck first, then home
  crank: { off: [0, 0, 0], move: MV_CRANK },                    // v16: comes together in its place, round the crank pin the rod already grips
  flywheel: { off: [-8, 0, 0], move: MV_FW },                   // bench point (-17.4, 0, 0) on the crank axis: bench and place fit one close frame
  cam: { off: [0, 9, 0], move: MV_CAM },                        // bench point (0, 44, 0), axis along x
};
// ───────── the voice lines and their subtitles ─────────
// VO: the film start of every take (timing.json; a take file is placed at start - file_offset); VO_END: where its speech ends
export const VO = Object.fromEntries(TIMING.lines.map(l => [l.id, l.start])), VO_END = Object.fromEntries(TIMING.lines.map(l => [l.id, +(l.start + l.dur).toFixed(4)]));
// the voice never stops, so neither do the subtitles: each is up from 0.05 s before its first word until the next one, the last hands over to
// the first at the seam. [take, its first word, the words' text]
const SUBTEXT = [['L1a', 'at', 'At 3,000 RPM, a car engine\nsets off 100 bangs a second.'], ['L1b', "that's", 'That\'s what moves your car,\nso let\'s take one apart.'],
  ['L2a', 'how', 'How does it work? We start with\na cylinder, a smooth round hole.'], ['L2c', 'then', 'Then a piston, with rings\nto seal it tight.'],
  ['L3a', 'what', 'What makes it push? The head\ngoes on top, with a spark plug.'], ['L3c', 'fuel', 'Fuel and air drop in, and\none spark shoves it down.'],
  ['L4a', 'but', 'But a piston only\ngoes up and down.'], ['L4b', 'so', 'So a rod hangs from\na pin inside it.'], ['L4c', 'the', 'The other end grips the\ncrankshaft, and its offset arms'], ['L4c', 'turn', 'turn every push into a spin.'],
  ['L5a', 'but', 'But bangs come only\nnow and then.'], ['L5b', 'a', 'A heavy flywheel keeps it\nturning between them,'], ['L5b', 'and', 'and its teeth are where the\nstarter motor grabs.'],
  ['L6', 'but', 'But now the burnt gas is stuck,\nwith no way out.'], ['L7a', 'two', 'Two valves fix that, one lets\nair in, one lets gas out.'], ['L7b', 'springs', 'Springs snap them shut again.\nBut who opens them on time?'],
  ['L8b', 'a', 'A camshaft, with lobes like eggs.'], ['L8c', 'each', 'Each one pushes its valve\nas it turns.'], ['L9a', 'what', 'What turns the camshaft?\nA sprocket twice the size'],
  ['L9b', 'of', 'of the crank\'s, and an 80-link\nchain, so it turns half as fast.'], ['L10a', 'now', 'Now it runs. Credit goes to\nNikolaus Otto, in 1876.'], ['L11a1', 'down', 'Down, it draws air in.\nUp, it squeezes.'],
  ['L11b1', 'bang', 'Bang, it\'s shoved down.\nUp, it pushes gas out.'], ['L11c', 'two', 'Two turns of the crank,\none bang.'], ['L12', "that's", 'That\'s a bumpy ride, so four\ncylinders take turns.'],
  ['L13a', 'at', 'At 3,000 RPM, each cylinder\nfires 25 times a second.'], ['L13b', 'times', 'Times four, a hundred.'], ['L14a', 'those', 'Those tiny explosions are\nwhat move your car.'], ['L14b', 'so', 'So next time you hit the\nhighway, just remember that']];
export const SUBS = SUBTEXT.map(([id, w, text], i) => { const nx = SUBTEXT[i + 1], a = W(id, w), b = nx ? W(nx[0], nx[1]) : DUR, e = Math.max(...TIMING.lines.flatMap(l => l.words).filter(x => x.t0 < b - 1e-6).map(x => x.t1));
  return { id, t0: i ? r4(a - .05) : 0, t1: nx ? r4(b - .05) : DUR, vo: [a, r4(Math.min(e, DUR))], text }; });
// a label's or display word's span in film time
export const filmSpans = o => [o.f || [o.t0, o.t1]];

// ───────── the loop (v15) ─────────
// From shot 12 on the crank runs at shot 1's speed and is on shot 1's count: at t = DUR it stands where frame 0 has it (TH0 degrees of the
// 720-degree cycle). RUN_V degrees a second; FIRE(n): the n-th last top centre of the running engine before the seam (one bang every half
// turn, in firing order; n = 0 is cylinder 1's last bang).
const TH0 = 40, RUN_V = 360, FIRE = n => DUR - TH0 / RUN_V - n * 180 / RUN_V;
// shot 12: three more cylinders as kits. v16: one after the other instead of all at once. Each kit goes up as one wave from the crank to the
// camshaft, the next one starts as the wave of the one before it reaches its last parts; every build keeps its PACE time.
const KIT0 = W('L12', 'four') - 1.06;
export const KITS = { 1: r4(KIT0), 2: r4(KIT0 + .9), 3: r4(KIT0 + 1.8) }, KIT_G = P.grow.M, kitGrow = id => VOX[id] ? P.vox.K : KIT_G;
export const KIT_STEP = { throw: 0, block: 4, piston: 8, head: 12, valve: 15, cam: 17, bolts: 19 };   // frames after the kit's first landing
// the chain and its sprockets slide out by one cylinder (13 cm) right before each kit, which then builds in the gap. [film time, cm] keys
const SLIDE_D = moveDur(13, 290);
export const XEND = [1, 2, 3].flatMap(k => { const b = KITS[k] - P.vox.K; return [[r4(b - SLIDE_D), 13 * (k - 1)], [r4(b), 13 * k]]; });
// the closed engine (cover.js): whole at rest to 1.5 s, cut open to 3.25 s, closed again before the last frame, whole at rest into frame 0.
// The cut starts on the block wall over cylinder 2, under the intake runners: the bangs of the first line are behind it.
export const COVER_T = { open: [1.5, 3.25], shut: [r4(DUR - 1.9), r4(DUR - .6)] };
export const COVER = { ...COVER0, cell: 2.05, seed: [.35, .43, .62] };
export const coverAt = makeCover(COVER_T);

// ───────── crank angle: one master clock (degrees, film time), continuous across every cut and across the seam ─────────
// The keys are joined by straight lines and then averaged over PACE.ramp, so every change of speed is a smooth half-second ramp and no
// run stops or starts dead. JUMPS: whole turns added while no cam is in yet (unseen) to keep the four-stroke count: from the second one on
// thetaAt = the key + 720, so a key that is a whole number of 720s is cylinder 1's bang, and + 360 is the start of its intake.
const LAST = FIRE(24);                                              // cylinder 1's bang in shot 12: the engine is at full speed from here
export const THETA = [
  [7.5, 0], [SPARK_T + .25, 0], [PUMP[0] - .1, 180], [PUMP[0], 180], [PUMP[1], 900],   // shots 2-4: the piston lands at the top; the spark pushes it down, it pumps twice
  [SPIN0, 900], [SPIN0 + .5, 1080], [W('L5a', 'now'), 1260],        // shots 4-5: "into a spin": half a turn up, one bang, and it runs out of push: it stalls on "only now and then"
  [FW_RUN, 1260], [W('L5b', 'grabs'), 1980], [W('L6', 'stuck'), 2100], [W('L6', 'stuck') + .55, 2078], [W('L6', 'stuck') + 1.1, 2100],   // shot 5: the flywheel carries it round, twice; shot 6: it creeps up on the stuck gas, is pushed back, tries again, and stands 60 degrees short of the top, clear of the open valves
  [SHUT, 2100], [CAM_RUN - .5, CAM0],                              // shots 7-8: the valves are shut: it creeps over the top
  [CAM_RUN + .1, CAM0], [CAM_END - 1 / 6, CAM1 - 60], [CAM_END + .9, CAM1],        // shot 8: the exhaust lobe, then the intake lobe; it runs out short of the next bang as the camera leaves
  [CHAIN_RUN + .15, 2860], [W('L10a', 'runs'), 3600],               // shot 9: two crank turns = one cam turn, first bang on "runs"
  [W('L11a1', 'down'), 4680],                                       // shot 10: a turn and a half of the cam
  [W('L11a2', 'up') - .05, 4860], [W('L11b1', 'bang') - .05, 5040], [W('L11b2', 'up') - .05, 5220], [W('L11c', 'two') - .1, 5400],   // shot 11: one cycle, a stroke per line
  [W('L11c', 'one'), 5760], [LAST, 6480], [DUR + 2, 6480 + (DUR + 2 - LAST) * RUN_V],   // round to the one bang; shots 12-14: shot 1's speed, on shot 1's count
];
const TH_REST = 1920, THETA1 = [[-2, TH0 - 2 * RUN_V], [(TH_REST - TH0) / RUN_V, TH_REST], [STRIP_T.end + 1, TH_REST]];   // shot 1: 3000 RPM at 1/50 = 1 turn/s; v17: runs down over 4.97-5.47 s, 60 degrees short of the next bang
const JUMPS = [[r4(BUILD.pin + .1), 360], [G7[1], 360]];
const areaOf = keys => { const A = [0]; for (let k = 1; k < keys.length; k++) A[k] = A[k - 1] + (keys[k][0] - keys[k - 1][0]) * (keys[k][1] + keys[k - 1][1]) / 2;
  return t => { if (t <= keys[0][0]) return (t - keys[0][0]) * keys[0][1]; for (let k = 1; k < keys.length; k++) if (t <= keys[k][0]) return A[k - 1] + (t - keys[k - 1][0]) * (keys[k - 1][1] + lin(keys, t)) / 2; return A[A.length - 1] + (t - keys[keys.length - 1][0]) * keys[keys.length - 1][1]; }; };
const A1 = areaOf(THETA1), A2 = areaOf(THETA), hw = PACE.ramp / 2;
export const thetaRun = t => t < STRIP_T.end ? (A1(t + hw) - A1(t - hw)) / (2 * hw) : (A2(t + hw) - A2(t - hw)) / (2 * hw);   // without the jumps
export const thetaAt = t => t < STRIP_T.end ? thetaRun(t) : thetaRun(t) + JUMPS.reduce((s, [at, d]) => t >= at ? s + d : s, 0);


// ───────── camera (SCRIPT.md v5 Production Setup, "Camera"): one continuous take ─────────
// One hold per subject: the part the narration and the assembly are on at that moment, framed close (the subject spans 70-90 % of the frame
// width, centred round row 850; neighbours may run off the edges). A hold has a target, d, az, el with a slow drift (log d, target, az and el
// change linearly between its two ends). Between two holds the camera glides with a smootherstep, which blends the first hold's drift into the
// second's (both run on past their ends), so position and speed are continuous everywhere. No cuts, whips, kicks or impacts.
// HOLDS[k]: [tgt0, tgt1, d0, d1, az0, az1, el0, el1, subject]. Framings from the v5 solver, hand-tuned in v14.
export const HOLDS = [
  [[21, 15, 1], [21, 15, 1], 345, 318.4, 44, 41.5, 24, 22.3, "1 the closed engine, then its section"],
  [[20, 15, 1], [19.4, 14.6, 1], 309, 302, 40.4, 39.6, 21.8, 21, "1b the section, stripped layer by layer"],
  [[0.12, 11.4709, -0.01], [0.12, 15.4, -0.01], 115.1329, 105, 35.5557, 33.1, 16.1785, 13.6, "2 block,  piston and rings at the bench"],
  [[0, 33.5, 0], [0, 29.5, 0], 79, 74, 32.3, 35.5, 13.3, 12.6, "3 head,  plug,  gasket,  bolts"],
  [[0, 6.5, 0], [1.1, .5, .5], 86, 92, 38.1, 46, 12, 12, "4 piston,  rod,  pin,  crank,  caps"],
  [[-13.2, 0.1, 0.35], [-11.2, 0.1, 0.35], 86, 84, 48.9, 52.3, 12, 12, "5 flywheel"],
  [[-0.86, 19.84, 0.12], [-0.86, 19.84, 0.12], 81.6, 80.3, 53.4, 52, 12, 12, "6 chamber,  stuck gas"],
  [[-0.92, 28, 0.92], [-0.92, 28, 0.92], 61.5, 61.5, 50.6, 44, 12.3, 13.6, "7 guides and both valve trains"],
  [[2.83, 38.79, -0.18], [2.83, 38.79, -0.18], 65, 79, 41.8, 38.4, 13.9, 12.8, "8 towers,  cam tube,  lobes,  caps,  bolts"],
  [[9.11, 20.3, -1.76], [9.11, 20.3, -1.76], 127, 137, 35.6, 29, 11.9, 11, "9 sprockets,  chain,  tensioner"],
  [[-0.22, 16.58, 0.51], [-0.22, 16.58, 0.51], 139.8, 179.9, 23.5, 33.4, 10.6, 13.2, "10 whole cylinder: runs,  four strokes"],
  [[20.74, 14, 0.07], [20.74, 24, 0.07], 289.5, 317.1, 38.4, 49.8, 14.2, 18.8, "12 inline four,  kits"],
];
// the glides between them. G1-G9: the schedule above
export const GLIDES10 = [[2.8, 3.9], [5.7, 9.5], G1, G2, G4, G5, G6, G7, G8, G9, [W('L11b2', 'gas'), XEND[1][0] - .02], [W('L13b', 'hundred') + .3, DUR - 1.2]].map(g => g.map(r4));
const hold = ([g0, g1, d0, d1, a0, a1, e0, e1, name], t0, t1) => ({ t0, t1, a: { tgt: g0, d: d0, az: a0, el: e0 }, b: { tgt: g1, d: d1, az: a1, el: e1 }, name });
export const CAM10 = HOLDS.map((h, k) => hold(h, k ? GLIDES10[k - 1][1] : 0, GLIDES10[k][0]));
// v15, the seam: the last hold is hold 1 itself, one film length later: the camera glides onto the path that leads into frame 0
CAM10.push({ ...CAM10[0], t0: CAM10[0].t0 + DUR, t1: CAM10[0].t1 + DUR, name: '14 into frame 0' });
const smoother = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (6 * u - 15) + 10);   // v8's glide ease
function holdAt(h, t) {                                            // a hold's drift, extended past its ends at the same rate
  const u = (t - h.t0) / (h.t1 - h.t0), a = h.a, b = h.b;
  return { tgt: a.tgt.map((v, j) => v + (b.tgt[j] - v) * u), ld: Math.log(a.d) + Math.log(b.d / a.d) * u, az: a.az + (b.az - a.az) * u, el: a.el + (b.el - a.el) * u };
}
// the slow sway (choice A of 2026-12-18): 8 whole swings over the film, +-10 degrees of azimuth where the path leaves room, +-1 degree of
// elevation, laid over the finished path; the holds and glides keep their times. amp: render/sway_fit.py on the path below (pathAt)
export const SWAY_AMP = [8.49, 9.35, 9.63, 9.16, 8.66, 9.02, 8.93, 9.51, 9.58, 8.82, 8.12, 9.23, 9.58, 9.39, 9.49, 8.58, 7.74, 9.04, 9.34, 8.35, 7.43, 8.86, 9.04, 9.32, 9.54, 8.85, 7.17, 8.37, 9.18, 8.35, 7.51, 8.47];
export const sway = makeSway({ DUR, amp: SWAY_AMP });
// the camera at t (film time): { tgt, d, az, el, fov } (pure; render/frame.mjs and engine.js both call it)
export function camAt(t) { const c = pathAt(t), s = sway(t); return { ...c, az: c.az + s.az, el: c.el + s.el }; }
export function pathAt(t) {
  let k = 0; while (k < GLIDES10.length && t >= GLIDES10[k][1]) k++;
  let c = holdAt(CAM10[k], t);
  if (k < GLIDES10.length && t > GLIDES10[k][0]) {                  // inside the glide k (between holds k and k + 1)
    const [gs, ge] = GLIDES10[k], w = smoother((t - gs) / (ge - gs)), p = holdAt(CAM10[k], t), q = holdAt(CAM10[k + 1], t);
    c = { tgt: p.tgt.map((v, i) => v + (q.tgt[i] - v) * w), ld: p.ld + (q.ld - p.ld) * w, az: p.az + (q.az - p.az) * w, el: p.el + (q.el - p.el) * w };
  }
  return { tgt: c.tgt, d: Math.exp(c.ld), az: c.az, el: c.el, fov: 22 };
}
// kept for the sound only (never the camera): sub-bass under the power-stroke bang and under the 100
export const KICKS = [[W('L11b1', 'bang'), 0.015, 2], [W('L13b', 'hundred'), 0.02, 8]];

// label: name, line under it, 3D anchor (null = no leader), times, box position
// pin: ['L' | 'R', row step]: the box keeps this side and this step (105 px) from its anchor's row for its whole span
const L = (name, line, at, t0, t1, o = {}) => ({ name, line, at, t0, t1, ...o });
const B = (html, t0, t1, o = {}) => ({ html, t0, t1, ...o });
// a label of a part that is built pops as its build starts, so it is the primary (the last label to pop) while it is built; the labels already
// up step back to a dim box (engine.js drawText). v15: the labels of all shots form one list, so each is listed once, in the shot it pops in.
const b0 = id => { const w = NB.ring[id] || NB.bolt[id] || NB.keeper[id]; return w ? w[0] : SLIDES[id] ? SLIDES[id].at - GROW[id] : BUILD[id] - GROW[id]; };   // when a piece first shows
const T0 = k => k === 1 ? 0 : k > 14 ? DUR : r4(Math.ceil((TIMING.shots[k][0] - .1) * FPS - .01) / FPS);   // a shot runs from 0.1 s before its first word, on a whole frame (SCRIPT.md timecodes)
const shot = (id, o) => ({ id, t0: T0(id), t1: T0(id + 1), ...o });
const LABEL1 = Math.max(W('L1a', 'car'), COVER_T.open[0] + 1.25);   // its leader points at the flywheel: it waits until the cut has laid that bare
const FIG1 = 'FIG. 1 · 3000 RPM · SLOW MOTION 1/50', OVER = T0(14);   // shots 1 and 14 show the same line: the end is the beginning
const spent = (th, t) => [{ kind: 'out', n: Math.round(44 * (1 - ease((t - GAS_OUT[0]) / (GAS_OUT[1] - GAS_OUT[0])))) }];

export const SHOTS = [
  shot(1, { fig: FIG1, cyls: [0, 1, 2, 3], charge: AUTO4, spark: 'auto', axle: [W('L1b', 'moves'), STRIP_T.rest],
    labels: [L('CAR ENGINE', 'MOVES YOUR CAR', [-9.4, 7.5, 4.2], LABEL1, STRIP_T.rest, { bx: 120, by: 336, sys: 'trans' })],
    big: [B('100', W('L1a', 'hundred'), STRIP_T.rest, { x: 888, y: 340, size: 96, color: '#E2B04A', right: 1 }), B('BANGS PER SECOND', W('L1a', 'bangs'), STRIP_T.rest, { x: 888, y: 452, size: 24, right: 1 }),
          B('395 PARTS', W('L1b', 'so'), STRIP_T.end - 4 * FR, { x: 888, y: 340, size: 64, right: 1 })] }),

  shot(2, { fig: 'FIG. 2 · ONE CYLINDER', cyls: [0],
    labels: [L('CYLINDER', null, [-1, 14, 5.2], b0('liner') + .1, G1[0], { keep: 1, bx: 888, by: 700, right: 1, sys: 'steel' }),
             L('PISTON RINGS', 'TOP · SECOND · OIL', '#ringOil', b0('ringOil'), MV_PISTON[0], { bx: 888, by: 560, right: 1, sys: 'steel' }),
             L('PISTON', '3 RINGS', [0, 'crown', 0], b0('piston') + .1, b0('head') + .1, { keep: 1, bx: 888, by: 760, right: 1, sys: 'energy' })] }),

  shot(3, { fig: 'FIG. 3 · AIR, FUEL, SPARK', cyls: [0],
    charge: (th, t) => t < SPARK_T ? [{ kind: 'drop', n: 56, t0: BALL_T, t }] : [{ kind: 'burn', n: 50 }],
    spark: (th, t) => t >= SPARK_T && t < SPARK_T + .7 ? 0 : -1,
    labels: [L('CYLINDER HEAD', null, '#head', b0('head') + .1, HEAD_OVER[0] + .25, { pin: ['R', 3], right: 1, sys: 'steel' }),
             L('SPARK PLUG', null, '#plugIns', b0('plugIns'), T0(4), { pin: ['L', -2], sys: 'steel' }),
             // v15: FUEL and AIR are up only while the balls are fuel and air (both end before the spark turns them into fire), stand left, clear of the chamber
             L('FUEL', null, null, BALL_T + .2, W('L3c', 'air') + .6, { ball: [0, 29], keep: 1, bx: 120, by: 900, sys: 'energy' }),
             L('AIR', null, null, W('L3c', 'air'), SPARK_T - .1, { ball: [0, 26], keep: 1, bx: 120, by: 980, sys: 'trans' })] }),

  shot(4, { fig: 'FIG. 4 · UP AND DOWN BECOMES SPIN', cyls: [0], charge: th => [th < 1440 ? null : chargeAt(0, Math.min(th, 1620))],
    labels: [L('CONNECTING ROD', 'WRIST PIN', 'rod', b0('rod') + .1, b0('crankPin') + .1, { pin: ['L', -1], sys: 'trans' }),
             L('CRANKSHAFT', 'WEBS · COUNTERWEIGHTS', '#journalF', b0('journalF'), b0('shellLF') + .6, { pin: ['L', -2], sys: 'trans' }),
             L('MAIN BEARINGS', 'SHELLS · CAPS · 4 BOLTS', '#capN', b0('shellLF'), G4[0] + .5, { pin: ['L', -1], sys: 'steel' }),
             L('ROD CAP', 'ROUND THE CRANK PIN', '#rodCap', b0('crankPin') + .1, b0('webR'), { pin: ['L', 0], sys: 'trans' })] }),

  shot(5, { fig: 'FIG. 5 · FLYWHEEL', cyls: [0], charge: th => [chargeAt(0, Math.min(th, 1620))],
    labels: [L('FLYWHEEL', 'HEAVY RIM', 'fw', b0('fwDisc') + .2, b0('fbolt1'), { keep: 1, bx: 120, by: 400, sys: 'trans' }),
             L('FLYWHEEL BOLTS', 'STAR ORDER', '#fbolt4', b0('fbolt4'), TEETH0, { pin: ['L', -2], sys: 'steel' }),
             L('RING GEAR', '48 TEETH', [-9.4, 0, 8.1], TEETH0, G5[0] + .7, { pin: ['L', -1], sys: 'trans' })] }),

  shot(6, { fig: 'FIG. 6 · STUCK GAS', cyls: [0], charge: () => [{ kind: 'out', n: 44 }],
    labels: [L('BURNT GAS', 'TRAPPED', [1.5, 'crown+2', -3.0], W('L6', 'burnt'), T0(7), { bx: 888, by: 560, right: 1, sys: 'steel' })],
    big: [B('?', W('L6', 'stuck'), b0('valveI'), { x: 888, y: 336, size: 200, color: '#E8472A', right: 1 })] }),

  shot(7, { fig: 'FIG. 7 · VALVES', cyls: [0], charge: spent,
    labels: [L('INTAKE VALVE', 'AIR IN', 'valveI', SLIDES.valveI.at, W('L7b', 'snap'), { pin: ['L', 1], own: 1, sys: 'intake' }),
             L('EXHAUST VALVE', 'GAS OUT', 'valveE', SLIDES.valveE.at, G7[0] + .7, { pin: ['R', 0], own: 1, right: 1, sys: 'exhaust' }),
             L('VALVE SPRING', '2 KEEPERS', 'springE', b0('springE'), G7[0] + .7, { pin: ['L', 0], own: 1, right: 1, sys: 'exhaust' })] }),

  shot(8, { fig: 'FIG. 8 · CAMSHAFT', cyls: [0], charge: th => [th < 2880 + 360 ? null : chargeAt(0, th)],   // the spent gas left in shot 7: empty until the intake lobe opens
    labels: [L('CAM TOWER', null, [-3.5, 34.5, 2.2], b0('towerF'), b0('camTube') + .1, { pin: ['L', -4], sys: 'steel' }),
             L('CAMSHAFT', 'IN ITS TOWER', '#camTube', b0('camTube') + .1, G8[0] + .6, { pin: ['R', -2], sys: 'ctrl' }),
             L('CAM CAP', '2 BOLTS', [-3.6, 37.2, 1.6], b0('camCapF'), CAM_RUN, { bx: 120, by: 400, sys: 'ctrl' }),
             L('EGG-SHAPED LOBES', null, 'lobeE', CAM_RUN, G8[1] - .2, { pin: ['R', -4], right: 1, sys: 'exhaust' })] }),

  shot(9, { fig: 'FIG. 9 · TIMING CHAIN', cyls: [0], charge: th => [chargeAt(0, th)],
    labels: [L('CAM SPROCKET', '32 TEETH', 'sprCam', b0('sprCam') + .3, G9[0] + .7, { pin: ['L', 0], right: 1, sys: 'trans' }),
             L('CRANK SPROCKET', '16 TEETH', '#sprCrank', b0('sprCrank'), G9[0] + .7, { pin: ['L', 0], right: 1, sys: 'trans' }),
             L('TIMING CHAIN', '80 LINKS', [10, .5, -3.6], CHAIN_WRAP[0], G9[0] + .7, { bx: 120, by: 640, sys: 'trans' }),
             L('HALF SPEED', null, null, CHAIN_RUN, G9[0] + 1.6, { bx: 120, by: 880 })],
    big: [B('2 : 1', CHAIN_RUN, G9[0] + 1.6, { x: 888, y: 960, size: 96, color: '#E2B04A', right: 1 })] }),   // v4: right, clear of the engine (the front end is framed left)

  shot(10, { fig: 'FIG. 10 · FOUR-STROKE CYCLE', cyls: [0], charge: th => [chargeAt(0, th)], spark: th => sparkAt(th) === 0 ? 0 : -1,
    labels: [L('NIKOLAUS OTTO', '1876', null, W('L10b', 'nikolaus'), T0(11), { bx: 888, by: 352, right: 1 })] }),

  shot(11, { fig: 'FIG. 11 · ONE CYCLE · SLOW 1/170', cyls: [0],       // 0.04 s of a real cycle, shown in 6.9 s
    charge: th => [chargeAt(0, th)], spark: th => { const p = cyc(0, th); return p < 18 || p > 710 ? 0 : -1; },
    labels: [L('1 INTAKE', null, null, W('L11a1', 'down'), T0(12), { bx: 120, by: 400, keep: 1 }),
             L('2 COMPRESSION', null, null, W('L11a2', 'up'), T0(12), { bx: 120, by: 480, keep: 1 }),
             L('3 POWER', null, null, W('L11b1', 'bang'), T0(12), { bx: 120, by: 560, keep: 1 }),
             L('4 EXHAUST', null, null, W('L11b2', 'up'), T0(12), { bx: 120, by: 640, keep: 1 }),
             L('2 TURNS', '= 1 BANG', null, W('L11c', 'turns'), T0(12), { bx: 888, by: 400, right: 1 })] }),

  shot(12, { fig: 'FIG. 12 · INLINE FOUR · FIRING 1-3-4-2', cyls: [0, 1, 2, 3], charge: AUTO4, spark: 'auto', bump: W('L12', 'bumpy'),
    tags: { t0: KITS[3], t1: W('L13a', 'rpm') - .05, row: 336, y: 38.6, order: [[0, FIRE(24)], [2, FIRE(23)], [3, FIRE(22)], [1, FIRE(21)]] } }),   // lit as each one fires

  shot(13, { fig: 'FIG. 13 · 50 TURNS / SECOND', cyls: [0, 1, 2, 3], charge: AUTO4, spark: 'auto',
    focus: [[FIRE(17), FIRE(16), 1], [FIRE(16), FIRE(15), 0], [FIRE(15), FIRE(14), 2], [FIRE(14), W('L13b', 'four'), 3]],   // each cylinder in turn, on its own bang; all four again on "four"
    big: [B('3000 RPM', W('L13a', 'rpm'), OVER, { x: 120, y: 336, size: 48 }),   // v16: three short rows over the engine, which the camera lets sink under them
          B('25 / SECOND', W('L13a', 'twenty-five'), OVER, { x: 120, y: 392, size: 48, color: '#E2B04A' }),
          B('PER CYLINDER', W('L13a', 'twenty-five'), OVER, { x: 888, y: 408, size: 16, color: '#8F86B3', right: 1 }),
          B('x 4', W('L13b', 'four'), OVER, { x: 888, y: 336, size: 48, right: 1 }),
          B('= 100 / SECOND', W('L13b', 'hundred'), W('L14a', 'explosions') + .5, { x: 120, y: 448, size: 48, color: '#E8472A' })] }),

  shot(14, { fig: FIG1, cyls: [0, 1, 2, 3], charge: AUTO4, spark: 'auto' }),   // shot 1's picture again: nothing lands, closes or signs off
];
export const LABELS = SHOTS.flatMap(s => s.labels || []), BIGS = SHOTS.flatMap(s => s.big || []), TAGS = SHOTS.find(s => s.tags).tags;
