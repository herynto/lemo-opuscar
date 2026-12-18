// The closed engine (cm, the film's axes: x along the crank, front = +x; y up; z across, intake side = +z): the outer shell that stands over the
// section pieces at both ends of the film. One group on one block lattice, so a single cutting front runs across it. Not parts of the table:
// the section pieces stay as they are. The flywheel is a section piece and stays in the open at the rear.
// Every mesh is closed (voxel.js needs it); walls are .8 cm or thicker, so the occupancy bake (about .33 cm) holds them.
import * as THREE from 'three';
import { mergeG, exX, exY, exZ, box, rect, circ, fillet, rrect, offset, sheet, rev, ring, rod, wire, area, TAU, rad } from './geo.js';
import { hull, windows } from './gears.js';

const XC = [0, 13, 26, 39], X0 = -6.6, X1 = 47, XF = 51.3;          // cylinder centres; block rear and front face; timing cover face
const VX = 2.3, YR = 24.6;                                          // runner offset along x and height (engine.js runner pieces)
const both = f => [f(1), f(-1)].flat();
// a box given by |z|, on side s
const bz = (s, x0, x1, y0, y1, z0, z1) => s > 0 ? box(x0, x1, y0, y1, z0, z1) : box(x0, x1, y0, y1, -z1, -z0);
const ez = (s, pts, holes, z0, z1) => s > 0 ? exZ(pts, holes, z0, z1) : exZ(pts, holes, -z1, -z0);
// solids of revolution: prof [r, along]; about x, y or z, then moved
const lx = (p, x, y, z, n = 40) => rev(p, 0, 360, n).rotateY(Math.PI / 2).translate(x, y, z);
const ly = (p, x, y, z, n = 32) => rev(p, 0, 360, n).rotateX(-Math.PI / 2).translate(x, y, z);
const lz = (p, x, y, z, s = 1, n = 32) => rev(s > 0 ? p : p.map(([r, a, q]) => [r, -a, q]), 0, 360, n).translate(x, y, z);
const cyl = (r, a, b) => [[0, a], [r, a], [r, b], [0, b]];
const tube = (ro, ri, a, b) => [[ri, a], [ro, a], [ro, b], [ri, b]];
// closed outline moved out by d
const grow = (p, d) => { const q = area(p) < 0 ? p.slice().reverse() : p; return offset([q[q.length - 1], ...q, q[0]], -d).slice(1, -1); };
// a hex bolt head with its washer, standing on a face that looks along ax ('x' 'y' 'z' '-y' '-z')
const bolt = (ax, x, y, z, a = 1.05, h = .62) => {
  const g = mergeG([exZ(circ(a * .74, 20), [], 0, .16), exZ(circ(a / Math.sqrt(3), 6), [], .14, h), exZ(circ(a * .3, 12), [], h - .02, h + .07)]);
  if (ax === 'x') g.rotateY(Math.PI / 2); else if (ax === 'y') g.rotateX(-Math.PI / 2); else if (ax === '-y') g.rotateX(Math.PI / 2); else if (ax === '-z') g.rotateY(Math.PI);
  return g.translate(x, y, z); };
const zAx = s => s > 0 ? 'z' : '-z';
// points every `step` cm along a closed outline
const along = (p, step, first = 0) => { const out = []; let want = first, run = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  while (want < run + l) { const u = (want - run) / l; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); want += step; } run += l; }); return out; };
const mir = h => [...h, ...h.slice().reverse().map(([y, z, r]) => [y, -z, r])];   // a half outline [y, |z|, radius] to a whole one

export const COL = { block: '#8C97B2', head: '#A9B4CC', pan: '#66708F', timing: '#B0BBD4', valve: '#1FB8A4', coil: '#58608A', gold: '#F2A72E', intake: '#36B3F5', exhaust: '#DF5A38', steel: '#B4BED3', belt: '#4A4670', drive: '#3F78E8', filter: '#EFE8D8' };

export function buildCover(mesh, group) {
  const K = group(), spin = [];
  const add = (geo, hex, mat = 'cast', parent = K) => mesh(geo, hex, { mat, housing: true, parent });
  const turn = (ratio, y, z) => { const g = group(K); g.position.set(0, y, z); spin.push({ g, ratio }); return g; };

  // ═════ cylinder block: two side walls on a wider crankcase skirt, rear wall, front wall ═════
  { const g = [], bo = [];
    for (const s of [1, -1]) {
      const W = [[-3.4, 8.7], [3.8, 8.7], [5.8, 7.5], [22.3, 7.5], [22.3, 6.5], [5.5, 6.5], [3.5, 7.75], [-3.4, 7.75]].map(([y, z]) => [y, z * s]);
      g.push(exX(W, [], X0, X1), bz(s, X0, X1, 21.1, 22.2, 7.4, 8.15), bz(s, X0, X1, -3.4, -2.3, 8.6, 9.5), bz(s, X0 + .6, X1 - .6, 9.0, 9.7, 7.4, 8.0));
      for (const x of [-6.0, 6.5, 19.5, 32.5, 46.4]) g.push(exX([[21.2, 7.4], [21.2, 8.2], [8.4, 8.4], [4.0, 9.3], [-2.4, 9.3], [-2.4, 8.5], [3.6, 8.5], [5.6, 7.4]].map(([y, z]) => [y, z * s]), [], x - .5, x + .5));
      for (const x of [-3.0, 3.0, 10, 16, 23, 29, 36, 42]) g.push(exX([[4.9, 7.9], [3.7, 9.0], [-2.4, 9.0], [-2.4, 8.5], [3.6, 8.5]].map(([y, z]) => [y, z * s]), [], x - .28, x + .28));   // thin skirt webs
      for (const x of XC) g.push(lz([[1.8, 7.4], [2.5, 7.4], [2.5, 8.0], [2.3, 8.2], [1.8, 8.2]], x, 15.4, 0, s));                                                                    // core plug seats
      for (const x of [6.5, 19.5, 32.5]) { g.push(lz(cyl(1.15, 9.2, 9.65), x, .6, 0, s)); bo.push(bolt(zAx(s), x, .6, s * 9.65, 1.25)); }                                             // cross bolts at the main bearings
      for (const x of [0, 13, 26, 39]) for (const dx of [-4.2, 4.2]) g.push(bz(s, x + dx - .22, x + dx + .22, 10.2, 20.6, 7.4, 7.85));                                                // cast ribs beside each bore
    }
    const O = mir([[-3.4, 8.7], [3.8, 8.7], [5.8, 7.5], [22.3, 7.5]]);
    g.push(exX(O, [circ(1.75, 32)], X0, X0 + .85), exX(O, [mir([[-2.4, 6.6], [21.4, 6.4]])], 46.0, X1));
    // bell housing: an open rim round the flywheel with bolted ears, flat at the foot; the toothed wheel turns inside it, seen from the rear
    const low = p => p.map(([y, z]) => [Math.max(y, -9.75), z]), rim = low(circ(10.5, 72));
    g.push(exX(rim, [low(circ(9.2, 72)).map(([y, z]) => [Math.max(y, -8.95), z])], -10.2, X0 + .2), exX(low(circ(11.1, 72)), [circ(8.95, 72)], -10.6, -9.6), exX(low(circ(11.1, 72)), [circ(7.0, 48)], X0 - .75, X0 + .25));
    for (let k = 0; k < 24; k++) { const a = k * TAU / 24; if (Math.cos(a) > -.8) g.push(box(-9.8, X0 - .6, 10.3, 10.95, -.2, .2).rotateX(a)); }
    for (let k = 0; k < 9; k++) { const a = rad(-112 + k * 28), y = 10.6 * Math.cos(a), z = 10.6 * Math.sin(a); g.push(lx(cyl(1.0, X0 - .75, X0 + .6), 0, y, z, 20)); bo.push(bolt('x', X0 + .6, y, z, 1.0)); }
    add(mergeG(g), COL.block); add(mergeG(bo), COL.steel, 'steel');
    add(mergeG(both(s => XC.map(x => lz([[0, 7.4], [1.82, 7.4], [1.82, 8.0], [1.6, 8.0], [1.4, 7.72], [0, 7.72]], x, 15.4, 0, s)))), COL.steel, 'steel');   // core plugs, dished
  }

  // ═════ oil pan: finned sides, flange with bolts, drain plug ═════
  { const g = [], bo = [], wall = s => exX([[-3.3, 8.6], [-4.2, 8.2], [-9.78, 7.3], [-9.78, 6.35], [-4.4, 7.3], [-3.3, 7.65]].map(([y, z]) => [y, z * s]), [], X0 + .2, 46.6);
    for (const s of [1, -1]) { g.push(wall(s), bz(s, X0 - .1, X1, -4.15, -3.35, 7.6, 9.75));
      for (let x = -5.2; x < 46; x += 1.72) g.push(exX([[-4.1, 8.1], [-4.1, 8.95], [-8.9, 8.1], [-9.3, 7.3]].map(([y, z]) => [y, z * s]), [], x - .24, x + .24));
      for (let x = -5.0; x < 46.5; x += 7.35) { g.push(ly(cyl(.85, -4.6, -3.3), x, 0, s * 9.35, 20)); bo.push(bolt('-y', x, -4.6, s * 9.35, .95, .5)); } }
    const E = mir([[-3.3, 8.6], [-4.2, 8.2], [-9.78, 7.3]]);
    g.push(exX(E, [], X0 + .2, X0 + 1.1), exX(E, [], 45.8, 46.7), box(X0 + .3, 46.5, -9.79, -9.35, -7.2, 7.2));
    for (let k = -3; k <= 3; k++) g.push(box(46.6, 47.25, -9.2, -5.2, k * 1.9 - .22, k * 1.9 + .22));
    add(mergeG(g), COL.pan);
    bo.push(bolt('z', 30.0, -7.2, 8.75, 1.5, .85)); add(mergeG(bo), COL.steel, 'steel');
    add(mergeG([lz(cyl(1.35, 7.4, 8.75), 30.0, -7.2, 0, 1, 28)]), COL.pan);
  }

  // ═════ cylinder head ═════
  { const g = [], bo = [];
    for (const s of [1, -1]) { const vx = s > 0 ? -VX : VX;
      g.push(ez(s, rect(X0, X1, 22.3, 31), XC.map(x => circ(2.02, 32, x + vx, YR)), 6.7, 7.7), bz(s, X0, X1, 30.1, 31.05, 5.6, 8.1), bz(s, X0, X1, 22.35, 23.1, 7.6, 8.2));
      for (const x of XC) { g.push(ez(s, rrect(x + vx - 3.1, x + vx + 3.1, 22.5, 26.8, .9), [circ(2.02, 32, x + vx, YR)], 7.6, 8.5));
        g.push(bz(s, x - vx * 1.35 - .3, x - vx * 1.35 + .3, 23, 30.2, 7.6, 8.05), bz(s, x + vx - .25, x + vx + .25, 26.7, 30.2, 7.6, 8.1));
        g.push(lz(cyl(.95, 7.6, 8.35), x + (s > 0 ? 3.9 : -3.9), 28.2, 0, s, 20)); bo.push(bolt(zAx(s), x + (s > 0 ? 3.9 : -3.9), 28.2, s * 8.35, .95)); } }
    const H = rect(22.3, 31, -7.7, 7.7); g.push(exX(H, [], X0, X0 + .9), exX(H, [rect(23.2, 30.2, -6.2, 6.2)], 46.1, X1));
    add(mergeG(g), COL.head); add(mergeG(bo), COL.steel, 'steel');
    // head gasket: a thin steel edge between block and head
    add(mergeG(both(s => [bz(s, X0 - .05, X1, 22.0, 22.42, 7.0, 8.32)])), COL.steel, 'steel');
  }

  // ═════ valve cover: ribbed, with its bolts, coils, wiring and filler cap ═════
  { const out = fillet([[31.6, -6.1], [37.9, -5.8, 1.6], [40.7, -3.6, 1.3], [40.7, 3.6, 1.3], [37.9, 5.8, 1.6], [31.6, 6.1]], false), side = d => [offset(out, d), offset(out, -d)].sort((a, b) => a[0][1] - b[0][1]);   // [outside, inside]: the first point stands at z = -6.1
    const g = [exX([...out, ...side(.9)[1].reverse()], [], X0 + .4, 46.8), exX(out, [], X0 + .3, X0 + 1.3), exX(out, [], 45.9, 46.9)], band = [...side(.45)[0], ...side(.1)[1].reverse()];
    for (const x of [-6.0, 6.5, 19.5, 45.9]) g.push(exX(band, [], x - .42, x + .42));
    for (const dx of [-3.9, -1.3, 1.3, 3.9]) for (const x of XC) g.push(exX([...side(.45)[0], ...side(.1)[1].reverse()], [], x + dx - .24, x + dx + .24));
    for (const s of [1, -1]) { g.push(bz(s, X0 + .1, 46.95, 31.0, 31.95, 5.0, 7.9));
      for (let k = 0; k < 8; k++) { const x = -5.2 + k * 7.2; g.push(ly(cyl(1.0, 31, 32.3), x, 0, s * 7.2, 22)); } }
    for (const x of XC) g.push(exY(rrect(x - 2.5, x + 2.5, -3.2, 3.2, .7), [], 40.5, 41.25));                    // coil seats
    g.push(ly([[1.7, 40.6], [2.75, 40.6], [2.75, 41.5], [2.45, 41.8], [1.7, 41.8]], 32.5, 0, 0, 36));             // filler neck
    add(mergeG(g), COL.valve);
    const bo = []; for (const s of [1, -1]) for (let k = 0; k < 8; k++) bo.push(bolt('y', -5.2 + k * 7.2, 32.3, s * 7.2, .95));
    for (const x of XC) bo.push(bolt('y', x - 1.55, 41.7, -2.35, .8, .5), bolt('y', x + 1.55, 41.7, -2.35, .8, .5));
    add(mergeG(bo), COL.steel, 'steel');
    // coils: a foot, a ribbed body, a plug connector toward the intake side
    const co = [], cn = []; for (const x of XC) {
      co.push(exY(rrect(x - 2.15, x + 2.15, -2.9, 2.5, .5), [], 41.2, 41.75), exY(rrect(x - 1.75, x + 1.75, -1.6, 2.1, .5), [], 41.7, 44.3), exY(rrect(x - 1.35, x + 1.35, -1.2, 1.7, .4), [], 44.25, 44.75));
      for (const y of [42.3, 43.05, 43.8]) co.push(exY(rrect(x - 1.95, x + 1.95, -1.8, 2.3, .55), [], y - .16, y + .16));
      cn.push(box(x - .85, x + .85, 42.1, 43.5, 2.1, 3.5), box(x - 1.05, x + 1.05, 42.0, 43.6, 2.7, 3.05)); }
    add(mergeG(co), COL.coil, 'paint'); add(mergeG(cn), COL.gold, 'paint');
    const loom = [wire([[-5.0, 41.6, 4.6], [-2, 42.2, 4.5], ...XC.flatMap(x => [[x, 42.45, 4.35], [x + 6.5, 41.9, 4.5]]).slice(0, -1), [43.5, 42.0, 4.6], [45.0, 41.0, 5.6]], .38, 90, 10)];
    for (const x of XC) loom.push(rod(.3, [x, 42.8, 3.4], [x, 42.45, 4.4], 10)); add(mergeG(loom), COL.belt, 'paint');
    // oil filler cap
    add(mergeG([ly([[0, 41.7], [2.5, 41.7], [2.5, 42.8], [2.2, 43.1], [0, 43.1]], 32.5, 0, 0, 36), box(30.6, 34.4, 43.0, 43.75, -.42, .42), ...Array.from({ length: 14 }, (_, k) => box(2.42, 2.72, 41.8, 42.75, -.22, .22).rotateY(k * TAU / 14).translate(32.5, 0, 0))]), COL.gold, 'paint');
  }

  // ═════ timing cover over the chain, with bosses and bolts ═════
  { const O = fillet(mir([[-5.2, 4.6, 2.2], [-1.2, 7.9, 2], [7, 7.6, 2], [26, 7.0, 3], [32, 8.2, 2.5], [39, 8.2, 3.4], [43.3, 4.2, 3.2]]), true, 12), I = grow(O, -.95), g = [];
    g.push(exX(O, [I], X1 - .1, XF + .4), exX(grow(O, -.5), [circ(1.3, 28)], XF - .85, XF));
    const F = grow(O, .75); g.push(exX(F, [I], X1 - .05, X1 + 1.1));
    const P = along(grow(O, .35), 6.35, 2.2), bo = [];
    for (const [y, z] of P) { g.push(lx(cyl(1.05, X1, X1 + 1.5), 0, y, z, 20)); bo.push(bolt('x', X1 + 1.5, y, z, .95)); }
    // back plate, inside the silhouette of the head and the valve cover
    g.push(exX(O, [fillet(mir([[-2.2, 6.2, 1], [31, 5.9, 1], [38.6, 4.2, 1.5]]), true, 4)], X1 - .25, X1 + .35));
    const f = XF - .05;
    g.push(lx([[4.9, f], [6.6, f], [6.2, f + .7], [5.5, f + .7]], 0, 35, 0, 64), lx([[0, f], [3.5, f], [2.9, f + .9], [0, f + .9]], 0, 35, 0, 40));        // cam sprocket boss; sloped walls, so every edge is seen and lined from the side
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + .5; g.push(box(f, f + .5, 3.0, 5.4, -.25, .25).rotateX(a).translate(0, 35, 0)); bo.push(bolt('x', f + .55, 35 + 4.35 * Math.cos(a + TAU / 12), 4.35 * Math.sin(a + TAU / 12), .8, .5)); }
    bo.push(bolt('x', f + .9, 35, 0, 2.0, .7));
    for (const s of [1, -1]) g.push(exX([[8.5, s * 5.4], [28.2, s * 3.9], [28.2, s * 3.35], [8.5, s * 4.85]], [], f, f + .5));
    for (const y of [20.5, 24.6]) g.push(box(f, f + .4, y - .25, y + .25, -4.4, 4.4));
    g.push(lx(tube(3.0, 1.3, f, f + .7), 0, 0, 0, 40), exX(rrect(26.1, 28.4, -1.9, 1.9, .5), [], f, f + .45));
    g.push(lx([[0, f], [2.6, f], [2.6, f + .4], [1.5, f + .7], [0, f + .7]], 0, 13.6, -2.6, 36));                                                   // water pump housing
    add(mergeG(g), COL.timing); add(mergeG(bo), COL.steel, 'steel');
  }

  // ═════ front drive: crank pulley, water pump, alternator, belt ═════
  const XB = 52.7, BW = 2.0, ALT = [9.8, 14.4, 2.5], WP = [13.6, -2.6, 10 / 3], CR = 5;
  const sheave = (r, web) => [[web, XB], [r - .45, XB], [r + .22, XB + .02], [r + .22, XB + .26], [r - .12, XB + .34], ...[0, 1, 2].flatMap(k => [[r - .12, XB + .5 + k * .42], [r - .3, XB + .6 + k * .42]]), [r - .12, XB + BW - .32], [r + .22, XB + BW - .24], [r + .22, XB + BW], [r - .45, XB + BW], [web, XB + BW]];
  const wheel = (r, n, rim, hub, ratio, y, z) => { const G = turn(ratio, y, z), body = mergeG([rev(sheave(r, rim), 0, 360, 72).rotateY(Math.PI / 2), exX(circ(rim + .05, 72), windows(n, hub, rim - .25, .42), XB + .35, XB + BW - .45), lx(cyl(hub + .05, XB - .9, XB + BW - .2), 0, 0, 0, 32)]);
    return [G, body]; };
  { const [G, b] = wheel(CR, 5, 4.2, 2.0, 1, 0, 0); add(b, COL.drive, 'paint', G); add(mergeG([bolt('x', XB + BW - .2, 0, 0, 1.9, .85), box(XB + BW - .02, XB + BW + .1, 4.3, 5.1, -.16, .16)]), COL.steel, 'steel', G); }
  { const [G, b] = wheel(WP[2], 4, 2.6, 1.35, 1.5, WP[0], WP[1]); add(b, COL.drive, 'paint', G); add(mergeG([0, 1, 2].map(k => bolt('x', XB + BW - .2, .85 * Math.cos(k * TAU / 3), .85 * Math.sin(k * TAU / 3), .55, .4))), COL.steel, 'steel', G); }
  { const G = turn(2, ALT[0], ALT[1]); add(mergeG([rev(sheave(ALT[2], 0), 0, 360, 48).rotateY(Math.PI / 2), lx(cyl(.8, 50.2, XB + .1), 0, 0, 0, 20)]), COL.drive, 'paint', G); add(bolt('x', XB + BW, 0, 0, 1.5, .7), COL.steel, 'steel', G); }
  { const C = [[0, 0, CR], [WP[0], WP[1], WP[2]], ALT], at = d => hull(C.map(([y, z, r]) => [y, z, r + d]), 72);
    add(exX(at(.42), [at(0)], XB + .3, XB + BW - .28), COL.belt, 'paint'); }
  // alternator: two end shells with cooling slots round a stator band, on a bracket
  { const [ay, az] = ALT, sh = [lx([[0, 40.2], [3.2, 40.2], [4.1, 41.0], [4.1, 43.4], [0, 43.4]], 0, ay, az, 48), lx([[0, 45.4], [4.1, 45.4], [4.1, 48.4], [3.1, 49.6], [1.6, 49.6], [1.6, 50.4], [0, 50.4]], 0, ay, az, 48)];
    for (let k = 0; k < 16; k++) for (const [a, b] of [[41.2, 43.2], [45.7, 48.2]]) sh.push(box(a, b, 4.0, 4.42, -.36, .36).rotateX(k * TAU / 16).translate(0, ay, az));
    for (let k = 0; k < 12; k++) sh.push(box(48.3, 49.95, 1.7, 3.55, -.2, .2).rotateX(k * TAU / 12).translate(0, ay, az));
    sh.push(box(43.6, 48.2, 4.4, 5.9, 8.0, 14.2), box(44.2, 47.6, 5.4, 6.6, 12.6, 15.4), box(44.0, 46.4, 12.6, 13.9, 7.6, 12.6));
    add(mergeG(sh), COL.head); add(lx(cyl(3.85, 43.2, 45.6), 0, ay, az, 48), COL.gold, 'paint'); add(mergeG([bolt('z', 45.9, 5.1, 14.2, 1.1), bolt('z', 45.2, 13.2, 12.6, 1.1), ...[0, 1, 2].map(k => { const a = k * TAU / 3 + .4; return lx(cyl(.36, 40.6, 49.2), 0, ay + 4.25 * Math.cos(a), az + 4.25 * Math.sin(a), 12); })]), COL.steel, 'steel'); }

  // ═════ intake: flanged runners into a ribbed plenum, throttle body at the front; fuel rail with injectors ═════
  { const g = [], bo = [], x0 = -5.6, x1 = 43.2, P = d => rrect(20.9 - d, 28.5 + d, 14.0 - d, 20.0 + d, 2.3 + d, 7);
    for (const x of XC) { const cx = x - VX; g.push(lz(tube(2.75, 2.02, 8.3, 14.6), cx, YR, 0), lz(tube(3.05, 2.02, 11.2, 11.8), cx, YR, 0), ez(1, rrect(cx - 3.1, cx + 3.1, 22.5, 26.8, .9), [circ(2.02, 32, cx, YR)], 8.5, 9.3));
      for (const [dx, dy] of [[-2.4, 1.45], [2.4, -1.45]]) bo.push(bolt('z', cx + dx, YR + dy, 9.3, .9)); }
    g.push(exX(P(0), [P(-.85)], x0, x1), exX(P(0), [], x0 - .3, x0 + .6), exX(P(0), [], x1 - .6, x1 + .3));
    for (let x = -3.6; x < 42; x += 3.25) g.push(exX(P(.38), [P(-.1)], x - .28, x + .28));
    g.push(exX(rrect(21.6, 27.8, 13.9, 20.1, .9), [], x1 + .2, x1 + 1.2), lx(tube(2.75, 2.1, x1 + 1.1, x1 + 5.2), 0, 24.7, 17, 44), lx(tube(3.05, 2.1, x1 + 4.5, x1 + 5.5), 0, 24.7, 17, 44), lx(tube(3.0, 2.1, x1 + 2.0, x1 + 2.5), 0, 24.7, 17, 44));
    add(mergeG(g), COL.intake, 'paint');
    for (const [dy, dz] of [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]]) bo.push(bolt('x', x1 + 1.2, 24.7 + dy, 17 + dz, .9));
    bo.push(exX(circ(2.12, 36), [], -.14, .14).rotateZ(.5).translate(x1 + 3.6, 24.7, 17), rod(.3, [x1 + 3.6, 24.7, 13.6], [x1 + 3.6, 24.7, 20.6], 12));
    bo.push(box(x1 + 3.0, x1 + 4.2, 24.2, 25.2, 19.7, 20.6));
    bo.push(lx(cyl(.62, -5.0, 41.5), 0, 30.3, 11.2, 18), lx(cyl(.95, 41.3, 42.6), 0, 30.3, 11.2, 6));                                                // fuel rail
    for (const x of XC) bo.push(box(x + 3.0, x + 3.9, 29.2, 30.0, 8.0, 11.2)); add(mergeG(bo), COL.steel, 'steel');
    const inj = []; for (const x of XC) { const cx = x - VX; inj.push(rod(.62, [cx, 30.2, 11.2], [cx, 27.0, 10.2], 16), rod(.85, [cx, 29.2, 10.9], [cx, 28.0, 10.5], 16), box(cx - .4, cx + .4, 28.5, 29.3, 10.8, 12.1)); } add(mergeG(inj), COL.gold, 'paint'); }

  // ═════ exhaust manifold on the far side: flanged runners into a log, a downpipe ═════
  { const g = [], bo = []; for (const x of XC) { const cx = x + VX; g.push(lz(tube(2.7, 2.02, 8.3, 14.6), cx, YR, 0, -1), ez(-1, rrect(cx - 3.1, cx + 3.1, 22.5, 26.8, .9), [circ(2.02, 32, cx, YR)], 8.5, 9.3)); for (const [dx, dy] of [[-2.4, 1.45], [2.4, -1.45]]) bo.push(bolt('-z', cx + dx, YR + dy, -9.3, .9)); }
    g.push(lx(tube(2.9, 2.1, -2.2, 45), 0, 23.9, -16.2, 32), lx(cyl(2.9, -3, -2), 0, 23.9, -16.2, 32), lx(cyl(2.9, 44.6, 45.4), 0, 23.9, -16.2, 32), ly(tube(2.6, 1.9, 8, 23), 19.5, 0, -16.2, 32), ly(tube(3.6, 1.9, 7.2, 8.1), 19.5, 0, -16.2, 32));
    add(mergeG(g), COL.exhaust, 'paint'); add(mergeG(bo), COL.steel, 'steel'); }

  // ═════ on the block's side: oil filter, starter motor, engine mount, dipstick ═════
  { const fx = 12.6, fy = 3.2;
    add(mergeG([lz([[0, 8.4], [3.3, 8.4], [3.3, 9.9], [2.9, 10.3], [0, 10.3]], fx, fy, 0)]), COL.block);
    add(mergeG([lz([[0, 10.2], [2.75, 10.2], [2.75, 16.2], [2.3, 16.9], [0, 17.1]], fx, fy, 0, 1, 44), ...Array.from({ length: 15 }, (_, k) => box(2.62, 2.92, -.26, .26, 14.4, 16.1).rotateZ(k * TAU / 15).translate(fx, fy, 0))]), COL.filter, 'paint');
    add(lz(tube(2.86, 2.6, 11.4, 13.4), fx, fy, 0, 1, 44), COL.gold, 'paint');
    // starter: motor with its solenoid on top, a slim nose back to the ring gear; it stands forward so the flywheel's teeth show behind it
    const sy = 2.4, sz = 11.0; add(mergeG([lx([[0, -1.8], [2.3, -1.8], [2.3, 5.4], [1.9, 5.9], [0, 5.9]], 0, sy, sz, 40), lx(cyl(1.2, -1.6, 3.6), 0, sy + 3.3, sz - .6, 28), box(-.8, 2.6, sy + 1.6, sy + 3.0, sz - 1.3, sz + .1)]), COL.steel, 'steel');
    add(mergeG([lx(tube(2.45, 1.0, .6, 1.1), 0, sy, sz, 40), lx(tube(2.45, 1.0, 4.2, 4.7), 0, sy, sz, 40), lx([[0, -7.2], [1.5, -7.2], [1.5, -4.4], [2.2, -2.4], [2.2, -1.7], [0, -1.7]], 0, sy, sz, 36), exX(hull([[sy, sz, 2.75], [sy + 3.3, sz - .6, 1.6], [sy - 1, 8.4, 1.6]], 36), [], -2.5, -1.7)]), COL.block);
    add(mergeG([lx(cyl(.35, 3.5, 4.3), 0, sy + 3.7, sz - .6, 12), lx(cyl(.35, 3.5, 4.3), 0, sy + 2.8, sz - .6, 12)]), COL.gold, 'paint');
    // engine mount: a bracket on three bolts, a rubber block
    add(mergeG([exZ(fillet([[24.2, 3.9, .8], [33.6, 3.9, .8], [31.6, 10.8, .8], [26.2, 10.8, .8]]), [], 8.2, 9.2), exX([[9.6, 9], [6.2, 14.2], [5.2, 14.2], [4.2, 9]], [], 25.9, 26.6), exX([[9.6, 9], [6.2, 14.2], [5.2, 14.2], [4.2, 9]], [], 31.2, 31.9), box(25.2, 32.6, 5.2, 6.1, 9, 15)]), COL.timing);
    add(mergeG([ly([[0, 2.2], [2.3, 2.2], [2.3, 2.7], [2.0, 3.2], [2.0, 4.6], [2.3, 5.2], [0, 5.2]], 28.9, 0, 12.6, 32)]), COL.belt, 'paint');
    add(mergeG([bolt('z', 25.9, 5.0 + 2.2, 9.2, 1.0), bolt('z', 28.9, 9.4, 9.2, 1.0), bolt('y', 28.9, 6.1, 12.6, 1.3, .7)]), COL.steel, 'steel');
    // dipstick: a tube out of a boss on the skirt, up past the runners, a yellow pull ring
    add(rod(.8, [17.2, 1.3, 8.5], [17.2, 3.3, 9.3], 20), COL.block);
    add(wire([[17.2, 1.6, 8.6], [17.2, 4.4, 9.7], [17.2, 7, 10.4], [17.2, 14, 11.4], [17.2, 24, 11.9], [17.2, 33, 10.6]], .34, 40, 10), COL.steel, 'steel');
    add(mergeG([ly(cyl(.55, 32.6, 34.4), 17.2, 0, 10.5, 16), lz(tube(1.15, .62, -.22, .22), 17.2, 35.3, 10.5)]), COL.gold, 'paint');
  }
  return { obj: K, spin };
}
