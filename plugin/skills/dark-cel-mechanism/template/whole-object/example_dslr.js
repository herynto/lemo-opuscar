// Excerpts from the DSLR film v3 as working examples; not a module to import.

// ═════ model.js: the covering half ═════
  // ═════ the covering half (x >= 0): the missing outer half of the closed camera, one group and one block lattice, so a single cutting front runs across it.
  // Not parts of the table: the half-section pieces above stay as they are, and this shell only stands in front of them at the start and at the end of the film ═════
  K.cover = group();
  { const X1 = 5.4, cv = (geo, hex, o = {}) => mesh(geo, hex, { mat: 'cast', housing: true, parent: K.cover, ...o }), st = (geo, o = {}) => mesh(geo, o.hex || C.steel, { mat: 'steel', housing: true, parent: K.cover, ...o });
    const flip = g => { const P = g.attributes.position, N = g.attributes.normal; for (const a of [P, N]) { for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i)); for (let i = 0; i < a.count; i += 3) for (const k of ['getX', 'getY', 'getZ']) { const s = k.replace('get', 'set'), v = a[k](i + 1); a[s](i + 1, a[k](i + 2)); a[s](i + 2, v); } } return g; };   // the same solid on the other side of x = 0
    const knob = (p, x, y, z) => rev(p, 0, 360, 40).rotateX(-Math.PI / 2).translate(x, y, z);
    // body: a wall with round corners, the floor, the rear door
    const wall = fillet([[3.7, 2.87], [X1, 2.87, .75], [X1, -2.46, .75], [3.7, -2.46]], false), plan = fillet([[0, 2.6], [X1, 2.6, .75], [X1, -2.4, .75], [0, -2.4]]);
    cv(mergeG([exY(sheet(wall, -.28), [], -4.14, 4.05), exY(plan, [], -4.4, -4.12), ...[-3.95, 3.55].map(y => exY(sheet(offset(wall, .07), -.1), [], y, y + .12))]), C.cast);
    cv(mergeG([exX([[-3.6, -2.46], [2.9, -2.46], [2.9, -2.78], [2.35, -2.78], [2.2, -2.62], [-2.9, -2.62], [-3.05, -2.78], [-3.6, -2.78]], [], 0, 4.5)]), C.cast);
    // front: the same plate as on the kept side, mirrored, down to the step beside it
    const hole = circ(2.7, 40, 0, 0, 90, 270), hole2 = circ(2.98, 40, 0, 0, 90, 270), Tp = h => [[0, 3.45], [-1.98, 3.45], [-1.98, 4.04], ...fillet([[-1.98, 4.04], [-3.9, 4.04, .5], [-3.9, -4.1, .7], [0, -4.1]], false).slice(1), ...h.slice().reverse()];
    cv(flip(mergeG([exZ(Tp(hole), [], 4.22, 4.4), exZ(Tp(hole2), [], 4.4, 4.5), ring(3.46, 2.98, 4.5, 4.64, 90, 270, 48), ring(3.62, 3.46, 4.5, 4.57, 90, 270, 48), box(-3.9, -3.62, -3.7, 3.8, 2.6, 4.24), box(-3.7, 0, -4.1, -3.82, 2.6, 4.24), box(-3.7, -2.0, 3.78, 4.04, 2.6, 4.24),
      box(-3.4, 0, -3.92, -3.74, 4.5, 4.58), box(-3.74, -3.58, -3.0, 3.0, 4.5, 4.58), ...[-2.2, -2.5, -2.8].map(y => box(-3.4, -2.7, y, y + .12, 4.5, 4.57))])), C.cast);
    st(mergeG([rev([[0, 4.5], [.4, 4.5], [.4, 4.72], [.32, 4.8], [0, 4.8]], 0, 360, 26).translate(3.2, 2.7, 0)]));                                      // the lens release
    // skin on the side: two port doors with grip bands, screws at the corners
    const bands = (y0, y1, z0, z1, x) => Array.from({ length: Math.floor((y1 - y0) / .42) }, (_, k) => box(x, x + .07, y0 + .1 + k * .42, y0 + .34 + k * .42, z0, z1));
    cv(mergeG([exX(rrect(-3.55, 2.95, -1.65, 2.0, .35), [], X1 - .04, X1 + .1), exX(rrect(.0, 2.75, -1.4, 1.75, .3), [], X1 + .08, X1 + .22), exX(rrect(-3.35, -.2, -1.4, 1.75, .3), [], X1 + .08, X1 + .22), ...bands(.1, 2.6, -1.1, 1.1, X1 + .2), ...bands(-3.25, -.3, -1.1, 1.1, X1 + .2)]), C.castD);
    st(mergeG([[3.42, 1.75], [3.42, -1.45], [-3.8, 1.75], [-3.8, -1.45]].map(([y, z]) => screw(.4).rotateY(Math.PI / 2).translate(X1, y, z))));
    // top: the plate, the mode dial, the strap lug
    cv(mergeG([exY(fillet([[X1, -2.4, .8], [2.0, -2.4], [2.0, 4.5], [3.9, 4.5, .5], [3.95, 2.62, .25], [X1, 2.62, .8]]), [], 4.03, 4.42), exY(fillet([[X1 - .2, -2.2, .7], [3.1, -2.2, .2], [3.1, 2.4, .2], [X1 - .2, 2.4, .7]]), [], 4.41, 4.48)]), C.cast);
    cv(mergeG([knob([[0, 0], [.98, 0], [.98, .62], [.88, .72], [0, .72]], 4.22, 4.47, -.5), ...Array.from({ length: 24 }, (_, k) => box(.95, 1.05, .06, .58, -.06, .06).rotateY(k * TAU / 24).translate(4.22, 4.47, -.5))]), C.castD);
    st(mergeG([knob([[0, .71], [.5, .71], [.5, .77], [0, .77]], 4.22, 4.47, -.5), box(-.07, .07, .71, .78, .55, .84).rotateY(.7).translate(4.22, 4.47, -.5), knob([[0, 0], [.34, 0], [.34, .22], [.26, .3], [0, .3]], 4.3, 4.47, 1.35)]), { hex: C.steelL });
    st(mergeG([ring(.34, .2, -.07, .07, 0, 360, 22).translate(X1 + .3, 3.45, .2), box(X1 - .05, X1 + .2, 3.33, 3.57, .05, .35)]));
    // finder: prism cover, hot shoe, eyecup
    { const base = [[3.52, 4.68], [4.5, 5.0, .3], [6.05, 5.62, .4], [7.4, 4.3, .5], [6.15, .85, .4], [5.8, .3, .4], [5.8, -2.42]], low = base.map(([y, z, r]) => [y > 4.6 ? 4.6 + (y - 4.6) * .5 : y, z > 4.6 ? 4.6 + (z - 4.6) * .72 : z, r]), F = b => fillet(b, false, 6);
      const shell = (xs, ds, th, off = 0) => loftX(xs.map((x, i) => { const p = F(base).map((v, k) => { const w = F(low)[k]; return [v[0] + (w[0] - v[0]) * ds[i], v[1] + (w[1] - v[1]) * ds[i]]; }); return sheet(off ? offset(p, off) : p, th); }), xs), endP = [...offset(F(low), .25), [4.44, -2.42], [4.44, 4.5]];
      cv(flip(mergeG([shell([0, -1.25, -2.42], [0, 0, 1], .25), exX(endP, [], -2.6, -2.4), shell([-.5, -.62], [0, 0], .07, .25), shell([-1.1, -1.22], [0, 0], .07, .25), box(-2.95, -2.4, 4.42, 4.56, -2.3, 4.2), exX([[5.97, -2.1], [6.16, -2.1], [6.16, -.3], [5.97, -.3]], [], -1.0, 0), exX([[6.16, -2.1], [6.24, -2.1], [6.24, -.3], [6.16, -.3]], [], -1.0, -.62)])), C.cast); }
    cv(flip(mergeG([cs(1.5, 3.2, 5.6, -2.62, -2.44, .3), cs(1.72, 3.0, 5.8, -2.98, -2.6, .3), cs(1.62, 3.1, 5.7, -3.12, -2.96, .26), cs(1.72, 3.0, 5.8, -3.28, -3.1, .34)])), C.castDD);
    // lens: mount ring, barrels, focus ring with its ribs, front rim, front glass
    const R = (p, n = 48) => rev(p, -90, 90, n);
    st(R([[2.7, 4.66], [3.36, 4.66], [3.36, 4.9], [3.28, 4.98], [2.86, 4.98], [2.86, 5.02], [2.7, 5.02]]));
    cv(R([[2.5, 4.72], [2.64, 4.72], [2.64, 5.24], [3.0, 5.24], [3.0, 7.5], [2.94, 7.54], [2.94, 7.62], [3.0, 7.66], [3.0, 7.98], [2.66, 7.98], [2.66, 5.62], [2.5, 5.5]]), C.cast);
    cv(mergeG([R([[2.76, 8.02], [3.12, 8.02], [3.12, 8.4], [3.3, 8.5], [3.3, 9.16], [3.2, 9.2], [3.2, 9.3], [3.3, 9.34], [3.3, 10.5], [3.2, 10.54], [3.2, 10.64], [3.3, 10.68], [3.3, 10.98], [2.72, 10.98], [2.72, 10.18], [2.76, 9.2]]), ...Array.from({ length: 23 }, (_, k) => box(3.28, 3.38, -.07, .07, 9.5, 10.36).rotateZ(rad(277.5 + k * 7.5))),
      exZ([...circ(3.1, 10, 0, 0, -21, 9).reverse(), ...fillet([[3.1 * Math.cos(rad(-21)), 3.1 * Math.sin(rad(-21))], [4.04, -1.02, .22], [4.08, .42, .22], [3.1 * Math.cos(rad(9)), 3.1 * Math.sin(rad(9))]], false)], [], 8.52, 9.34), ...[-.62, -.3, .02].map(y => box(4.0, 4.12, y, y + .16, 8.68, 9.18))]), C.cast);   // with the switch block that houses the aperture lever
    cv(R([[2.86, 11.02], [3.4, 11.02], [3.4, 11.24], [3.32, 11.34], [2.98, 11.34], [2.98, 11.28], [2.9, 11.26], [2.98, 11.23], [2.98, 11.2], [2.9, 11.18], [2.98, 11.15], [2.98, 11.12], [2.86, 11.08]]), C.cast);
    cv(R([[3.06, 5.42], [3.42, 5.42], [3.5, 5.5], [3.5, 5.62], [3.42, 5.68], [3.42, 7.18], [3.5, 7.22], [3.5, 7.34], [3.42, 7.42], [3.06, 7.42]]), C.castD);
    cv(mergeG(Array.from({ length: 15 }, (_, k) => mergeG([box(3.38, 3.58, -.15, .15, 5.76, 7.1), box(3.56, 3.64, -.1, .1, 5.82, 7.04)]).rotateZ(rad(276 + k * 12)))), C.castD);
    { const [RR, z, e, f, b] = G[0], N = 12, p = []; for (let i = 0; i <= N; i++) { const r = RR * (1 - i / N); p.push([r, z + e / 2 + f * (1 - (r / RR) ** 2), i && i < N ? 1 : 0]); } for (let i = 0; i <= N; i++) { const r = RR * i / N; p.push([r, z - e / 2 - b * (1 - (r / RR) ** 2), i && i < N ? 1 : 0]); }
      mesh(rev(p, -90, 90, 40), C.inflow, { mat: 'glass', parent: K.cover }); const z0 = z + e / 2 + .03; st(mergeG([ring(2.7, RR - .2, z0, z0 + .09, -90, 90), ...[[-90, -52], [-44, 42], [50, 90]].map(([a, b]) => ring(2.7, RR - .2, z0 + .08, z0 + .19, a, b))])); } }
  return { K, T };
}

// ═════ engine.js: register it, give it its voxel build, list its blocks for the sound ═════
piece('cover', K.cover, { size: 'L' }).stage = true;
  else if (p.id === 'cover') { const spec = SH.COVER, g = SH.OPEN[1] - SH.OPEN[0]; p.vox = makeVox(FS, { obj: p.obj, meshes: ownMeshes(p), spec, T: timing(g, 0, spec.cls, 2 * FR) }); p.vox.spec = spec;
    if (p.vox.open > .03) throw new Error(`the cover: a mesh is not closed (${(100 * p.vox.open).toFixed(0)} % of the columns)`); }
// the cover's blocks in the order the front passes them: [film second, screen x, 1 where the block is front glass]; OPEN runs the build backwards
window.COVERLIFE = 0; for (const p of pieces) if (p.id === 'cover' && p.vox) window.COVERLIFE = 1 - Math.max(...p.vox.cells.map(c => p.vox.tOf(c)));   // how long a block stands loose, as a share of the build
window.COVERPOPS = (span, open) => { const p = byId.cover, V = p.vox, g = span[1] - span[0], w = new THREE.Vector3(), o = []; for (const c of V.cells) { const k = V.tOf(c) * g, t = open ? span[1] - k : span[0] + k; w.set(c[0] + .5, c[1] + .5, c[2] + .5).applyMatrix4(V.l2o); const gl = w.z > 9.8 && Math.hypot(w.x, w.y) < 2.6;
  const cm = SH.camAt(t); setCam(cm, cm.d); o.push([r4(t), Math.round(scr(p.obj.localToWorld(w.clone()).toArray())[0]), +gl]); } return o.sort((a, b) => a[0] - b[0] || a[1] - b[1]); };

// ═════ render/events.mjs ═════
// the opening and the closing cut: every block of the cover as the front passes it; the closing ends on a seat
E.cover = []; for (const [kind, span, open] of [['cut open', S.OPEN, true], ['close', S.SHUT, false]]) E.cover.push({ kind, t0: r(span[0]), t1: r(span[1]), material: 'cast metal', glass: 'glass', life: await page.evaluate(g => window.COVERLIFE * g, span[1] - span[0]), pops: await page.evaluate(([s, o]) => window.COVERPOPS(s, o), [span, open]), ...(open ? {} : { seat: r(span[1]) }) });

// ═════ shots.js: no light rays through the closed body ═════
// while the front glass stands closed no ray is drawn between the splash and the lens (path corners 0 to 1); behind the cover the rays are hidden by it
const shut = t => t < 12 ? 1 - lin(t, 2.75, 3.05) : lin(t, SHUT[0], SHUT[0] + .25);
export function lightAt(t) { const L = lightOf(t); if (L && L.win && shut(t) > 0) L.win = [Math.max(L.win[0], shut(t)), L.win[1]]; return L; }

// ═════ engine.js, per frame: the blocks' progress and the line, read from pieceAt's { e, g } ═════
    K.grain.forEach((m, i) => { const u = (t - M.fall - fallOrder[i] * .012) / .34; m.visible = done && u > 0; m.position.z = .23 + 2.3 * (1 - clamp(u) ** 2); });   // grey cubes of light fall in and are caught
    const seen = { red: 0, green: 0, blue: 0 }; for (const T of K.tiles) set(T.g, seedPop(t, M[T.col] + seen[T.col]++ / PACE.run)); }
  // distance-merge rule, highlight lines, voxel progress
  root.updateMatrixWorld(true); const camPos = camera.position, pxCm = H * PR / (2 * Math.tan(rad(11)));
  for (const p of pieces) { if (!p.obj.visible) { if (p.vox) p.vox.swap(false); continue; }
    const merge = p.fine < 99 && p.fine * ppc(camPos.distanceTo(p.obj.localToWorld(tmpV.copy(p.ctr)))) < 7; for (const m of ownMeshes(p)) m.userData.merge = merge;
    const hs = p.now ? clamp(1 - (p.now.e - p.now.g) / PACE.voxFade) : 0;
    if (p.hl) { p.hl.forEach(fn => fn(hs, merge)); if (hs) for (const m of ownMeshes(p)) m.userData.merge = false; }
    else if (hs > 0) { p.vox.set(p.now.e / p.now.g, hs, pxCm); p.vox.sync(); } else p.vox.swap(false); }
  voxCubes(); drawLight(t, st, cam.d);
