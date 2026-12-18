// Geometry helpers (cm) for cover.js, copied from films/dslr-camera/geo.js: prisms along each axis, fillets, solids of revolution, tubes. x runs along the crank, y up, z across.
// Every helper returns a closed mesh (the voxel build needs that).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const TAU = Math.PI * 2, rad = d => d * Math.PI / 180;
export const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
const V2 = ([a, b]) => new THREE.Vector2(a, b);
const strip_ = g => { const h = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(h.attributes)) if (k !== 'position' && k !== 'normal') h.deleteAttribute(k); h.clearGroups(); return h; };
export const mergeG = gs => mergeGeometries(gs.flat().map(strip_));
function extrude(pts, holes, d) {
  const s = new THREE.Shape((area(pts) < 0 ? pts.slice().reverse() : pts).map(V2));
  for (const h of holes || []) s.holes.push(new THREE.Path((area(h) > 0 ? h.slice().reverse() : h).map(V2)));
  return strip_(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 1 }));
}
// prisms along each axis. exX: pts [y, z]; exY: pts [x, z]; exZ: pts [x, y]
export const exX = (pts, holes, x0, x1) => extrude(pts.map(([y, z]) => [-z, y]), (holes || []).map(h => h.map(([y, z]) => [-z, y])), x1 - x0).rotateY(Math.PI / 2).translate(x0, 0, 0);
export const exY = (pts, holes, y0, y1) => extrude(pts.map(([x, z]) => [x, -z]), (holes || []).map(h => h.map(([x, z]) => [x, -z])), y1 - y0).rotateX(-Math.PI / 2).translate(0, y0, 0);
export const exZ = (pts, holes, z0, z1) => extrude(pts, holes, z1 - z0).translate(0, 0, z0);
export const box = (x0, x1, y0, y1, z0, z1) => strip_(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
export const rect = (a0, a1, b0, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export const circ = (r, n = 48, cx = 0, cy = 0, a0 = 0, a1 = 360) => { const full = a1 - a0 >= 360; return Array.from({ length: full ? n : n + 1 }, (_, i) => { const a = rad(a0 + (a1 - a0) * i / n); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }); };
// polygon / path with filleted corners: pts [a, b, radius]
export function fillet(pts, closed = true, n = 7) {
  const out = [], N = pts.length;
  pts.forEach((p, i) => {
    const r = p[2] || 0; if (!r || (!closed && (i === 0 || i === N - 1))) { out.push([p[0], p[1]]); return; }
    const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
    u[0] /= lu; u[1] /= lu; v[0] /= lv; v[1] /= lv; const th = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))), d = Math.min(r / Math.tan(th / 2), lu * .49, lv * .49), R = d * Math.tan(th / 2);
    const m = [u[0] + v[0], u[1] + v[1]], lm = Math.hypot(...m), c = [p[0] + m[0] / lm * R / Math.sin(th / 2), p[1] + m[1] / lm * R / Math.sin(th / 2)];
    const s = Math.atan2(p[1] + u[1] * d - c[1], p[0] + u[0] * d - c[0]); let e = Math.atan2(p[1] + v[1] * d - c[1], p[0] + v[0] * d - c[0]) - s; while (e > Math.PI) e -= TAU; while (e < -Math.PI) e += TAU;
    for (let k = 0; k <= n; k++) out.push([c[0] + R * Math.cos(s + e * k / n), c[1] + R * Math.sin(s + e * k / n)]);
  });
  return out;
}
export const rrect = (a0, a1, b0, b1, r, n = 6) => fillet([[a0, b0, r], [a1, b0, r], [a1, b1, r], [a0, b1, r]], true, n);
// open path offset to one side (d > 0: to the left of its direction), mitred
export const offset = (path, d) => path.map((p, i) => {
  const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], nrm = (q, r) => { const x = r[0] - q[0], y = r[1] - q[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; };
  const n1 = i ? nrm(a, p) : nrm(p, b), n2 = i < path.length - 1 ? nrm(p, b) : n1, m = [n1[0] + n2[0], n1[1] + n2[1]], l2 = m[0] * m[0] + m[1] * m[1];
  return [p[0] + 2 * m[0] * d / l2, p[1] + 2 * m[1] * d / l2]; });
export const sheet = (path, th) => [...path, ...offset(path, th).reverse()];       // a folded sheet of thickness th along a path
// triangle soup with given normals; the winding always follows the normal
export class Soup {
  p = []; n = [];
  tri(a, b, c, na, nb = na, nc = na) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    if (x * x + y * y + z * z < 1e-14) return;
    if (x * (na[0] + nb[0] + nc[0]) + y * (na[1] + nb[1] + nc[1]) + z * (na[2] + nb[2] + nc[2]) < 0) { [b, c] = [c, b]; [nb, nc] = [nc, nb]; }
    this.p.push(...a, ...b, ...c); this.n.push(...na, ...nb, ...nc);
  }
  quad(a, b, c, d, na, nb = na, nc = na, nd = na) { this.tri(a, b, c, na, nb, nc); this.tri(a, c, d, na, nc, nd); }
  poly(pts2, to3, n) { const f = THREE.ShapeUtils.triangulateShape(pts2.map(V2), []); for (const [i, j, k] of f) this.tri(to3(pts2[i]), to3(pts2[j]), to3(pts2[k]), n); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); return g; }
}
// solid of revolution round z from a closed (r, z) profile, swept a0..a1 degrees (from +x toward +y); 90..270 is the kept half, with real cut
// faces on x = 0. A point with a third value is smooth (a lens surface), the others are hard corners.
export function rev(prof, a0 = 90, a1 = 270, n = 0) {
  const P = area(prof) < 0 ? prof.slice().reverse() : prof, full = a1 - a0 >= 359.99, N = n || Math.max(4, Math.round((a1 - a0) / 5)), S = new Soup(), M = P.length;
  const sn = P.map((p, i) => { const b = P[(i + 1) % M], l = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1; return [(b[1] - p[1]) / l, -(b[0] - p[0]) / l]; });
  const avg = (a, b) => { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const cs = Array.from({ length: N + 1 }, (_, k) => { const a = a0 + (a1 - a0) * k / N, q = ((a % 360) + 360) % 360; return [q === 90 || q === 270 ? 0 : Math.cos(rad(a)), Math.sin(rad(a))]; });
  for (let i = 0; i < M; i++) {
    const p = P[i], q = P[(i + 1) % M]; if (p[0] < 1e-6 && q[0] < 1e-6) continue;
    const np = p[2] ? avg(sn[(i + M - 1) % M], sn[i]) : sn[i], nq = q[2] ? avg(sn[i], sn[(i + 1) % M]) : sn[i];
    for (let k = 0; k < N; k++) { const [c, s] = cs[k], [d, t] = cs[k + 1], V = (r, C, Z) => [r[0] * C, r[0] * Z, r[1]], W = (m, C, Z) => [m[0] * C, m[0] * Z, m[1]];
      S.quad(V(p, c, s), V(q, c, s), V(q, d, t), V(p, d, t), W(np, c, s), W(nq, c, s), W(nq, d, t), W(np, d, t)); }
  }
  if (!full) for (const [k, sg] of [[0, 1], [N, -1]]) { const [c, s] = cs[k]; S.poly(P.map(p => [p[0], p[1]]), ([r, z]) => [r * c, r * s, z], [s * sg, -c * sg, 0]); }
  return S.geo();
}
export const ring = (ro, ri, z0, z1, a0 = 90, a1 = 270, n = 0) => rev([[ri, z0], [ro, z0], [ro, z1], [ri, z1]], a0, a1, n);
export const disc = (r, z0, z1, n = 24) => rev([[0, z0], [r, z0], [r, z1], [0, z1]], 0, 360, n);
export const rod = (r, a, b, n = 14) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A); return strip_(new THREE.CylinderGeometry(r, r, d.length(), n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...A.add(B).multiplyScalar(.5).toArray())); };
// loft between polygons of equal point count standing at x = xs[i]; polys in [y, z]; closed at both ends
export function loftX(polys, xs) {
  const S = new Soup(), M = polys[0].length, P3 = polys.map((p, i) => p.map(([y, z]) => [xs[i], y, z])), sg = area(polys[0].map(([y, z]) => [-z, y])) > 0 ? 1 : -1;
  for (let i = 0; i < polys.length - 1; i++) for (let k = 0; k < M; k++) { const a = P3[i][k], b = P3[i][(k + 1) % M], c = P3[i + 1][(k + 1) % M], d = P3[i + 1][k];
    const u = new THREE.Vector3(b[0] - a[0] + c[0] - d[0], b[1] - a[1] + c[1] - d[1], b[2] - a[2] + c[2] - d[2]), v = new THREE.Vector3(d[0] - a[0] + c[0] - b[0], d[1] - a[1] + c[1] - b[1], d[2] - a[2] + c[2] - b[2]), n = u.cross(v).normalize();
    if (n.lengthSq() < .5) continue; const e = (P3[i + 1][0][0] - P3[i][0][0] > 0 ? 1 : -1) * sg; n.multiplyScalar(e); S.quad(a, b, c, d, n.toArray()); }
  const up = xs[xs.length - 1] > xs[0] ? 1 : -1;
  polys[0] && S.poly(polys[0], ([y, z]) => [xs[0], y, z], [-up, 0, 0]); S.poly(polys[polys.length - 1], ([y, z]) => [xs[xs.length - 1], y, z], [up, 0, 0]);
  return S.geo();
}
// round wire along points, both ends closed
export function wire(pts, r, seg = 0, n = 8) {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg || pts.length * 2, r, n), P = g.attributes.position, S = new Soup(), at = i => [P.getX(i), P.getY(i), P.getZ(i)], R = n + 1, T = P.count / R;
  for (const [o, q] of [[0, 1], [(T - 1) * R, T - 2]]) { const c = [0, 0, 0], m = [0, 0, 0]; for (let k = 0; k < n; k++) { const a = at(o + k), b = at(q * R + k); for (let i = 0; i < 3; i++) { c[i] += a[i] / n; m[i] += b[i] / n; } }
    const nn = [c[0] - m[0], c[1] - m[1], c[2] - m[2]]; for (let k = 0; k < n; k++) S.tri(c, at(o + k), at(o + k + 1), nn); }
  return mergeG([g, S.geo()]);
}
// coil round the z axis: N turns, pitch, coil radius R, wire r
export const coil = (N, pitch, R, r, a0 = 0, z0 = 0, per = 18) => { const p = []; for (let i = 0; i <= N * per; i++) { const a = rad(a0) + i / per * TAU; p.push([R * Math.cos(a), R * Math.sin(a), z0 + pitch * i / per]); } return p; };
// pan-head screw, axis +z, head seat at z = 0: washer step, dome, real cross slot, short thread behind
export function screw(d, hh = d * .42, len = d * .9) {
  const r = d / 2, w = r * .2, l = r * .66, X = [[w, w], [l, w], [l, -w], [w, -w], [w, -l], [-w, -l], [-w, -w], [-l, -w], [-l, w], [-w, w], [-w, l], [w, l]];
  return mergeG([rev([[0, 0], [r * 1.16, 0], [r * 1.16, hh * .2], [0, hh * .2]], 0, 360, 22), disc(r, hh * .2, hh * .55, 22), exZ(circ(r * .94, 22), [X], hh * .55, hh), rev([[0, -len], [r * .4, -len], [r * .5, -len + .04], [r * .5, 0], [0, 0]], 0, 360, 12)]);
}
