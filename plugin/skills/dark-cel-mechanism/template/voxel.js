// Voxel build: a part grows out of one small block into its exact final shape.
// Technique: the visible surface is (part solid) ∩ (set of lattice blocks that are in), solved per fragment. A fragment of the real mesh whose
// block is in is drawn as it is (so the finished part IS the real mesh: no hand-over). Where its block is missing, the view ray walks the
// lattice from there through the part until it enters a block that is in, and that cube face is drawn instead, with its own depth, normal and
// shadow. Whether a cube face lies inside the part is read from a 3D occupancy texture baked once per geometry. Section faces: the ray starts
// on the cut plane. Pure in the build progress uU; the lattice hash is an integer hash, the same in GLSL and JS.
import * as THREE from 'three';

// One build in time (fractions of its length; uT = [hold, end, life, jitter], from frames: see timing()): the seed block pops in at once, its
// neighbours one by one, and they stand alone until `hold`; then the front runs through the part and reaches its last block at `end`. A block
// lives `life`: it pops to GAP of its cell, stands with gaps, and closes flush, so only a thin band at the front is loose and all behind it is solid.
export const VT = { gap: .80, pop: .30, seal: .45, sealJ: .25, close: .30, jit: .10 };   // pop, seal, sealJ, close: shares of a block's life
export const LIFE = { L: 3.4, M: 2.8, S: 2.2, K: 2 };                                    // a block's life in frames, by the build's class
export const timing = (g, hold, cls, fr) => { const l = LIFE[cls] * fr / g; return [hold / g, 1 - l, l, VT.jit]; };
const f = v => v.toFixed(4);

export const VOX_GLSL = `
  precision highp sampler3D;
  uniform sampler3D uOcc; uniform mat4 uLat, uLatInv, uTex, projectionMatrix; uniform vec3 uDim, uSeed, uDir; uniform vec4 uOrd;
  uniform float uU, uVox, uHs, uPx, uTone, uDark, uOpen; uniform vec4 uT;
  bool ff; float gTone = 0., gHb = 0., gEdge = 0.;
  float vhash(ivec3 c, int k){
    uint h = uint(c.x) * 374761393u + uint(c.y) * 668265263u + uint(c.z) * 2246822519u + uint(k) * 3266489917u;
    h = (h ^ (h >> 13)) * 1274126177u; h ^= h >> 16; return float(h & 0xffffffu) / 16777216.;
  }
  float vT(ivec3 c){                                         // when block c comes in (0 .. uT.y)
    vec3 p = vec3(c) + .5 - uSeed; float r = length(p);
    if (r < 1.2 && uOrd.y < 1.5) return r < .5 ? 0. : uT.x * (.25 + .5 * vhash(c, 1));      // the seed and the blocks on its faces
    float m = clamp(((1. - uOrd.y) * r * uOrd.x + uOrd.y * dot(p, uDir) * uOrd.x - uOrd.z) * uOrd.w, 0., 1.);
    return uT.x + (m * (1. - uT.w) + vhash(c, 1) * uT.w * smoothstep(0., .12, m)) * (uT.y - uT.x);
  }
  float vAge(ivec3 c){                                       // age in block lives; the seed blocks stand loose until the front runs
    float T = vT(c), a = (uU - T) / uT.z;
    return T < uT.x - 1e-4 ? min(a, ${f(VT.pop)}) + max(0., uU - uT.x) / uT.z : a;
  }
  float vSize(float a, ivec3 c){                             // edge of the block (1 = fills its cell), a = its age
    if (a < 0.) return 0.;
    float u = min(a / ${f(VT.pop)}, 1.), s = mix(.45, ${f(VT.gap)}, 1. - (1. - u) * (1. - u));
    float k = (a - ${f(VT.seal)} - ${f(VT.sealJ)} * vhash(c, 2)) / ${f(VT.close - .01)};
    return k >= 1. ? 1. : s + ${f(1 - VT.gap)} * max(k, 0.);     // exactly 1 when closed: no hairline gaps
  }
  void vCell(ivec3 c, float a, vec3 q, vec3 n, float s, float dist){   // what a block adds to a fragment: tone step, highlight, edge line
    float hb = 1. - clamp((a - ${f(VT.seal)} - ${f(VT.sealJ)} * vhash(c, 2)) / ${f(VT.close - .01)}, 0., 1.);   // the line thins out as the block closes
    gHb = hb;
    float T = uU - a * uT.z, off = mix(T + uT.z * 1.5, 1.02, vhash(c, 3));  // a flat tone step per block, dropped block by block, the last just after the build
    gTone = uU < off ? (vhash(c, 4) - .56) * .30 * uTone : 0.;
    vec3 e = (.5 * s - abs(q - vec3(c) - .5)) / max(sqrt(1. - min(n * n, 1.)), vec3(.35));
    e += step(.92, abs(n)) * 1e3;
    float px = min(e.x, min(e.y, e.z)) * uPx / dist;
    gEdge = hb > 0. ? 1. - smoothstep(2. * hb - .5, 2. * hb + .5, px) : 0.;
  }
  // turns the globals vW / vL / vN / ff into the fragment the build shows here; false = nothing. z: its depth
  bool voxel(inout vec3 W_, inout vec3 L_, inout vec3 N_, float cutOn_, float xc_, mat4 w2l, out float z){
    z = gl_FragCoord.z; ff = gl_FrontFacing;
    if (uVox < .5) return true;
    vec3 rd = isOrthographic ? -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) : normalize(W_ - cameraPosition);
    vec3 s0 = W_, nl; mat3 R = mat3(uLat); vec3 d = normalize(R * rd);
    float cell = 1. / length(R[0]);
    vec3 wn = normalize(N_ * mat3(viewMatrix)); nl = normalize(R * wn);
    if (!ff) {                                               // only a section shows the inside of the part: the ray starts on the cut plane
      if (cutOn_ < .5 || (uOpen > .5 && rd.x >= 0.)) {                                   // uncut: a wall seen from behind (a mesh with an open or turned face) shows once its block is closed
        vec3 qb = (uLat * vec4(W_, 1.)).xyz + nl * .03; ivec3 cb = clamp(ivec3(floor(qb)), ivec3(0), ivec3(uDim) - 1);
        float ab = vAge(cb); if (vSize(ab, cb) < 1.) return false; vCell(cb, ab, qb, nl, 1., max(dot(W_ - cameraPosition, rd), 1.)); return true;
      }
      if (rd.x >= 0.) return false;
      s0 = W_ + rd * ((xc_ - W_.x) / rd.x); nl = vec3(1., 0., 0.);
    }
    vec3 q = (uLat * vec4(s0, 1.)).xyz + (ff ? -nl : d) * .03;  // a hair inside the solid, so a face on a lattice plane has one clear owner
    float dist = max(dot(s0 - cameraPosition, rd), 1.);
    ivec3 c = ivec3(floor(q)), dim = ivec3(uDim); c = clamp(c, ivec3(0), dim - 1);
    float a = vAge(c), s = vSize(a, c);
    vec3 b = abs(q - vec3(c) - .5);
    bool solid = ff || texture(uOcc, (uTex * vec4(q, 1.)).xyz).x > .5;
    if (solid && (s >= 1. || (s > 0. && max(b.x, max(b.y, b.z)) <= .5 * s))) { vCell(c, a, q, nl, s, dist); return true; }
    if (!solid && uOpen > .5) {                              // an open tube seen through its end: its far wall shows as in the finished part, once its block is closed
      vec3 qb = (uLat * vec4(W_, 1.)).xyz; ivec3 cb = clamp(ivec3(floor(qb)), ivec3(0), dim - 1); float ab = vAge(cb);
      if (vSize(ab, cb) < 1.) return false; vCell(cb, ab, qb, nl, 1., dist); return true;
    }
    if (!solid) return false;                                // in a hollow: what lies behind has its own fragment
    vec3 inv = 1. / (d + vec3(equal(d, vec3(0.))) * 1e-7); ivec3 st = ivec3(sign(d));
    for (int i = 0; i < 72; i++) {
      a = vAge(c); s = vSize(a, c);
      if (s > 0.) {
        vec3 t1 = (vec3(c) + .5 - .5 * s - q) * inv, t2 = (vec3(c) + .5 + .5 * s - q) * inv, tn = min(t1, t2), tf = max(t1, t2);
        float ta = max(tn.x, max(tn.y, tn.z)), tb = min(tf.x, min(tf.y, tf.z));
        if (ta < tb && ta > -.001) {
          vec3 p = q + d * ta; vec3 w = (uLatInv * vec4(p, 1.)).xyz;
          if (texture(uOcc, (uTex * vec4(p + d * .04, 1.)).xyz).x > .5 && !(cutOn_ > .5 && w.x > xc_ + 1e-3)) {
            vec3 n = -sign(d) * vec3(tn.x >= ta, tn.x < ta && tn.y >= ta, tn.x < ta && tn.y < ta);
            vec4 cp = projectionMatrix * viewMatrix * vec4(w, 1.); z = cp.z / cp.w * .5 + .5;
            W_ = w; L_ = (w2l * vec4(w, 1.)).xyz; N_ = normalize(mat3(viewMatrix) * (n * R)); ff = true;
            vCell(c, a, p, n, s, dist + ta * cell); return true;
          }
        }
      }
      vec3 tx = (vec3(c) + vec3(greaterThan(st, ivec3(0))) - q) * inv;
      if (texture(uOcc, (uTex * vec4(q + d * min(tx.x, min(tx.y, tx.z)), 1.)).xyz).x < .35) return false;   // the ray has left the part
      if (tx.x < tx.y && tx.x < tx.z) c.x += st.x; else if (tx.y < tx.z) c.y += st.y; else c.z += st.z;
      if (any(lessThan(c, ivec3(0))) || any(greaterThanEqual(c, dim))) return false;
    }
    return false;
  }`;
export const HL = '#F5EAB2';                                         // the pale-yellow highlight line

// the film's surface shader (engine.js VS / FS) with the varyings turned into globals the build may move
const VS2 = `varying vec3 iN, iW, iL; void main(){ iN = normalize(normalMatrix * normal); iL = position; vec4 wp = modelMatrix * vec4(position, 1.); iW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp; }`;
const sub = (s, a, b) => { if (!s.includes(a)) throw new Error('voxel.js: shader anchor not found: ' + a); return s.replace(a, () => b); };
function colorFS(FS) {
  let s = sub(FS, 'varying vec3 vN; varying vec3 vW; varying vec3 vL;', `varying vec3 iN, iW, iL; vec3 vN, vW, vL; uniform mat4 uW2L; uniform vec3 uHL; ${VOX_GLSL}`);
  s = sub(s, 'void main(){', 'void surface(){');
  s = sub(s, 'if (cutOn > .5 && vW.x > xc) discard;', `vN = normalize(iN); vW = iW; vL = iL; if (cutOn > .5 && vW.x > xc) discard;
    float z; if (!voxel(vW, vL, vN, cutOn, xc, uW2L, z)) discard; gl_FragDepth = z;`);
  s = sub(s, 'vec3 n = normalize(vN);\n', 'pw += gTone; vec3 n = normalize(vN);\n');
  s = sub(s, 'if (!gl_FrontFacing)', 'if (!ff)');
  s = sub(s, 'vec3 base = mix(col, vec3(1.), .16);', 'vec3 base = mix(col, vec3(1.), .16) * (1. + gTone * 1.6);');
  return s + `\nvoid main(){ surface(); gl_FragColor.rgb = mix(gl_FragColor.rgb * (1. - uDark * step(.02, gHb)), uHL, gEdge); }`;
}
// normal pass: same output as MeshNormalMaterial, plus the highlight in alpha: 1 - (16 * silhouette + block) / 255 (other parts write 1 = none)
const NFS = `varying vec3 iN, iW, iL; uniform mat4 uW2L; uniform float cutOn, xc; ${VOX_GLSL}
  void main(){ if (cutOn > .5 && iW.x > xc) discard; vec3 n = normalize(iN), w = iW, l = iL; float z;
    if (!voxel(w, l, n, cutOn, xc, uW2L, z)) discard; gl_FragDepth = z;
    float hs = floor(uHs * 15. + .5), hb = floor(gHb * 15. * step(.5, uVox) + .5);
    gl_FragColor = vec4((ff ? n : -n) * .5 + .5, 1. - (hs * 16. + hb) / 255.); }`;
const DFS = `varying vec3 iN, iW, iL; uniform mat4 uW2L; uniform float cutOn, xc; ${VOX_GLSL}
  void main(){ if (cutOn > .5 && iW.x > xc) discard; vec3 n = normalize(iN), w = iW, l = iL; float z;
    if (!voxel(w, l, n, cutOn, xc, uW2L, z)) discard; gl_FragDepth = z; gl_FragColor = vec4(1.); }`;

// ───────── occupancy of a closed geometry: 3D texture, coverage per voxel (winding number along x, 2 x 2 columns a voxel) ─────────
const occCache = new Map();
// geo.userData.solid: a closed stand-in for an open surface (a tube with its ends capped), read by the bake only, never drawn
export function bakeOcc(mesh, N = 88) {
  if (occCache.has(mesh)) return occCache.get(mesh);
  const geo = mesh.userData.solid || mesh;
  geo.computeBoundingBox(); const bb = geo.boundingBox, sz = bb.getSize(new THREE.Vector3()), vx = Math.max(sz.x, sz.y, sz.z) / N;
  const n = [sz.x, sz.y, sz.z].map(v => Math.max(4, Math.ceil(v / vx) + 2)), o = [bb.min.x, bb.min.y, bb.min.z].map((v, i) => v - (n[i] * vx - [sz.x, sz.y, sz.z][i]) / 2);
  const SS = 2, ny = n[1] * SS, nz = n[2] * SS, h = vx / SS, cols = new Map(), P = geo.attributes.position, I = geo.index, cnt = I ? I.count : P.count;
  const at = k => { const i = I ? I.getX(k) : k; return [P.getX(i), P.getY(i), P.getZ(i)]; };
  const oy = o[1] + h * (.5 + 1.3e-4), oz = o[2] + h * (.5 + 2.7e-4);        // a hair off the lattice, so no column runs along an edge
  for (let k = 0; k < cnt; k += 3) {
    const a = at(k), b = at(k + 1), c = at(k + 2), ar = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
    if (Math.abs(ar) < 1e-12) continue;
    const j0 = Math.max(0, Math.ceil((Math.min(a[1], b[1], c[1]) - oy) / h)), j1 = Math.min(ny - 1, Math.floor((Math.max(a[1], b[1], c[1]) - oy) / h));
    const k0 = Math.max(0, Math.ceil((Math.min(a[2], b[2], c[2]) - oz) / h)), k1 = Math.min(nz - 1, Math.floor((Math.max(a[2], b[2], c[2]) - oz) / h));
    for (let j = j0; j <= j1; j++) for (let l = k0; l <= k1; l++) {
      const y = oy + j * h, z = oz + l * h;
      const u = ((b[1] - y) * (c[2] - z) - (b[2] - z) * (c[1] - y)) / ar, v = ((c[1] - y) * (a[2] - z) - (c[2] - z) * (a[1] - y)) / ar, w = 1 - u - v;
      if (u < 0 || v < 0 || w < 0) continue;
      const key = j * nz + l; if (!cols.has(key)) cols.set(key, []); cols.get(key).push([u * a[0] + v * b[0] + w * c[0], ar > 0 ? 1 : -1]);
    }
  }
  const cov = new Float32Array(n[0] * n[1] * n[2]); let open = 0;
  for (const [key, xs] of cols) {
    const j = Math.floor(key / nz / SS), l = Math.floor((key % nz) / SS); xs.sort((p, q) => p[0] - q[0]);
    let wd = 0; const net = xs.reduce((q, x) => q + x[1], 0); if (net) open++;
    for (let i = 0; i < xs.length - 1; i++) { wd += xs[i][1]; if (!wd) continue;
      const a = (xs[i][0] - o[0]) / vx, b = (xs[i + 1][0] - o[0]) / vx;
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(n[0] - 1, Math.floor(b)); x++) cov[x + n[0] * (j + n[1] * l)] += Math.max(0, Math.min(b, x + 1) - Math.max(a, x)) / (SS * SS); }
  }
  const data = new Uint8Array(cov.length); for (let i = 0; i < cov.length; i++) data[i] = Math.min(255, Math.round(cov[i] * 255));
  const tex = new THREE.Data3DTexture(data, ...n); tex.format = THREE.RedFormat; tex.type = THREE.UnsignedByteType; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
  const r = { tex, data, n, o, vx, open: open / Math.max(1, cols.size) };   // open: share of columns that never close (0 for a closed part)
  occCache.set(mesh, r); return r;
}
export function vhash(c, k) {
  let h = (Math.imul(c[0], 374761393) + Math.imul(c[1], 668265263) + Math.imul(c[2], 2246822519) + Math.imul(k, 3266489917)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h & 0xffffff) / 16777216;
}

// ───────── one build: makeVox({ obj, meshes, spec, T, xcl }) ─────────
// spec.k = 2 with dir [0, 0, 0]: the order runs inward, the block at the seed comes last (the cover: played backwards, the cut starts there).
// spec: shots.js VOX; T: timing(); xcl: x of the section plane in obj's own space (blocks beyond it are never seeded or counted)
export function makeVox(FS, { obj, meshes, spec, T, xcl = Infinity }) {
  const inv = obj.matrixWorld.clone().invert(), box = new THREE.Box3(), C = spec.cell;
  const list = meshes.map(m => { const rel = inv.clone().multiply(m.matrixWorld), occ = bakeOcc(m.geometry); box.union(m.geometry.boundingBox.clone().applyMatrix4(rel)); return { m, rel, occ }; });
  const sz = box.getSize(new THREE.Vector3()), dim = [sz.x, sz.y, sz.z].map(v => Math.max(1, Math.ceil(v / C - 1e-4)));
  const org = box.getCenter(new THREE.Vector3()).sub(new THREE.Vector3(...dim).multiplyScalar(C / 2));
  const o2l = new THREE.Matrix4().makeScale(1 / C, 1 / C, 1 / C).multiply(new THREE.Matrix4().makeTranslation(-org.x, -org.y, -org.z)), l2o = o2l.clone().invert();
  // blocks that hold some of the part (on the kept side of its section)
  const fill = new Map(), v = new THREE.Vector3();
  for (const { rel, occ } of list) { const [nx, ny, nz] = occ.n;
    for (let z = 0, i = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, i++) if (occ.data[i] > 127) {
      v.set(occ.o[0] + (x + .5) * occ.vx, occ.o[1] + (y + .5) * occ.vx, occ.o[2] + (z + .5) * occ.vx).applyMatrix4(rel); if (v.x > xcl) continue;
      v.applyMatrix4(o2l); const c = [v.x, v.y, v.z].map((q, k) => Math.min(dim[k] - 1, Math.max(0, Math.floor(q)))), key = c.join(); fill.set(key, (fill.get(key) || 0) + 1); } }
  const cells = [...fill.keys()].map(k => k.split(',').map(Number));
  const want = new THREE.Vector3(...spec.seed).multiply(sz).add(box.min); if (want.x > xcl) want.x = xcl - C / 2; want.applyMatrix4(o2l);
  const dd = c => (c[0] + .5 - want.x) ** 2 + (c[1] + .5 - want.y) ** 2 + (c[2] + .5 - want.z) ** 2;
  const seed = cells.reduce((b, c) => dd(c) < dd(b) ? c : b).map(q => q + .5), dir = new THREE.Vector3(...(spec.dir || [0, 1, 0])).normalize(), K = spec.k ?? .5;
  const iL = 1 / Math.hypot(...dim), raw = c => { const p = c.map((q, i) => q + .5 - seed[i]); return ((1 - K) * Math.hypot(...p) + K * (p[0] * dir.x + p[1] * dir.y + p[2] * dir.z)) * iL; };
  const ms = cells.map(raw), m0 = Math.min(...ms), m1 = Math.max(...ms, m0 + 1e-3);
  const tOf = c => { const r = Math.hypot(...c.map((q, i) => q + .5 - seed[i])); if (r < 1.2 && K < 1.5) return r < .5 ? 0 : T[0] * (.25 + .5 * vhash(c, 1));
    const m = Math.min(1, Math.max(0, (raw(c) - m0) / (m1 - m0))), e = Math.min(1, m / .12); return T[0] + (m * (1 - T[3]) + vhash(c, 1) * T[3] * e * e * (3 - 2 * e)) * (T[1] - T[0]); };
  const has = new Set(fill.keys()), skin = cells.filter(([x, y, z]) => [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].some(([a, b, c]) => !has.has([x + a, y + b, z + c].join())));
  const ctr = new THREE.Vector3(); skin.forEach(c => ctr.add(v.set(c[0] + .5, c[1] + .5, c[2] + .5))); ctr.divideScalar(skin.length).applyMatrix4(l2o);
  const S = { uLat: { value: new THREE.Matrix4() }, uLatInv: { value: new THREE.Matrix4() }, uDim: { value: new THREE.Vector3(...dim) }, uSeed: { value: new THREE.Vector3(...seed) }, uDir: { value: dir },
    uOrd: { value: new THREE.Vector4(iL, K, m0, 1 / (m1 - m0)) }, uU: { value: 0 }, uVox: { value: 1 }, uHs: { value: 0 }, uPx: { value: 1 }, uTone: { value: 1 }, uDark: { value: spec.dark ?? .16 }, uT: { value: new THREE.Vector4(...T) }, uHL: { value: new THREE.Color(spec.hl || HL) } };
  const cfs = colorFS(FS);
  for (const L of list) {
    const { m, rel, occ } = L, u0 = m.material.uniforms, l2m = rel.clone().invert().multiply(l2o);
    const l2t = new THREE.Matrix4().makeScale(1 / (occ.n[0] * occ.vx), 1 / (occ.n[1] * occ.vx), 1 / (occ.n[2] * occ.vx)).multiply(new THREE.Matrix4().makeTranslation(-occ.o[0], -occ.o[1], -occ.o[2])).multiply(l2m);
    L.m2t = new THREE.Matrix4().makeScale(1 / (occ.n[0] * occ.vx), 1 / (occ.n[1] * occ.vx), 1 / (occ.n[2] * occ.vx)).multiply(new THREE.Matrix4().makeTranslation(-occ.o[0], -occ.o[1], -occ.o[2]));
    const u = { ...u0, ...S, uOcc: { value: occ.tex }, uOpen: { value: m.geometry.userData.solid ? 1 : 0 }, uTex: { value: l2t }, uW2L: { value: new THREE.Matrix4() } };
    const mk = fs => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS2, fragmentShader: fs, side: THREE.DoubleSide });
    L.u = u; L.on = { m: mk(cfs), nm: mk(NFS), dm: mk(DFS) }; L.off = { m: m.material, nm: m.userData.nm, dm: m.userData.dm };
  }
  let state = false;
  const swap = on => { if (on === state) return; state = on; for (const L of list) { const k = on ? L.on : L.off; L.m.material = k.m; L.m.userData.nm = k.nm; L.m.userData.dm = k.dm; } };
  return { cells, skin, dim, cell: C, l2o, ctr, tOf, swap, hold: T[0], open: Math.max(...list.map(L => L.occ.open)),
    // u: build progress (> 1: done), hs: the silhouette highlight 0..1, pxCm: render px per cm at distance 1
    set(u, hs, pxCm) { swap(true); S.uU.value = u; S.uHs.value = hs; S.uPx.value = pxCm * C; S.uVox.value = u >= 1.5 ? 0 : 1; },
    // after the pose is final
    // live: meshes that turn inside the group (the cover's pulleys) read their occupancy where they stand now; the blocks keep their lattice
    sync(live) { S.uLatInv.value.multiplyMatrices(obj.matrixWorld, l2o); S.uLat.value.copy(S.uLatInv.value).invert(); for (const L of list) { L.u.uW2L.value.copy(L.m.matrixWorld).invert(); if (live) L.u.uTex.value.copy(L.m2t).multiply(L.u.uW2L.value).multiply(S.uLatInv.value); } } };
}

// the highlight alone (the light version, for bolts, links, teeth, thin shells): the real mesh, silhouette line only. merged: the piece is under
// the distance-merge size and has no line of its own afterwards (alpha's low bits = 1: outline.js fades the line out instead of to navy)
export function makeHL(m) {
  const on = { nm: null }, off = m.userData.nm, u0 = m.material.uniforms, hs = { value: 0 }, mg = { value: 0 };
  on.nm = new THREE.ShaderMaterial({ uniforms: { cutOn: u0.cutOn, xc: u0.xc, uHs: hs, uMg: mg }, side: THREE.DoubleSide, vertexShader: VS2,
    fragmentShader: `varying vec3 iN, iW, iL; uniform float cutOn, xc, uHs, uMg; void main(){ if (cutOn > .5 && iW.x > xc) discard; vec3 n = normalize(iN); if (!gl_FrontFacing) n = -n;
      gl_FragColor = vec4(n * .5 + .5, 1. - (floor(uHs * 15. + .5) * 16. + uMg) / 255.); }` });
  return (v, merged) => { hs.value = v; mg.value = merged ? 1 : 0; m.userData.nm = v > 0 ? on.nm : off; };
}
