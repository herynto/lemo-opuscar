// v3: parts flagged userData.merge (distance-merge rule) are left out of the normal/depth pass.
// Own-colour outline pass (copied from styles/precise-mechanism/demo/film-outline.js; MIT, see CREDITS).
// Change for Dark Cel Mechanism: the line is the part's colour x 0.52 mixed with the deep ground colour (never black, never light ink).
// Look C (paint = 1, 2026-12-17): dark navy lines, heavier (rD/rN from engine.js), more inner crease lines, stepped occlusion.
// Look variants b/c (aoK > 0): a light contact occlusion from the same normal + depth pass (creases, part-on-part, posts on the plinth),
// a fixed 16-tap spiral (no per-pixel noise, so it cannot crawl over moving parts), cooled like the cast shadow.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const fs = `
  #include <packing>
  varying vec2 vUv;
  uniform sampler2D tCol, tN, tD; uniform vec2 px; uniform float near, far, rD, rN, kD; uniform vec3 ink;
  uniform mat4 projInv; uniform vec2 pxy; uniform float aoK, aoR, rB, pz; uniform vec3 navy, hl;
  vec3 vpos(vec2 uv){ vec4 p = projInv * vec4(uv * 2. - 1., texture2D(tD, uv).x * 2. - 1., 1.); return p.xyz / p.w; }
  float occl(vec2 uv, vec3 n){
    vec3 pc = vpos(uv); float ao = 0.;
    vec2 r = aoR * pxy / (2. * max(-pc.z, 1.));
    for (int i = 0; i < 16; i++) {
      float a = float(i) * 2.39996, q = sqrt((float(i) + .5) / 16.);
      vec3 v = vpos(uv + vec2(cos(a), sin(a)) * q * r) - pc; float vv = dot(v, v);
      ao += max(0., dot(n, v) * inversesqrt(vv + 1e-4) - .18) * (1. - clamp(vv / (aoR * aoR * 2.25), 0., 1.));
    }
    return clamp(ao / 16. * 2.2, 0., 1.);
  }
  float lz(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tD, uv).x, near, far); }
  vec3 nn(vec2 uv){ return texture2D(tN, uv).xyz * 2. - 1.; }
  // voxel builds (voxel.js): the normal pass carries the highlight in alpha: x = silhouette, y = block, both 0..1 (y = 1/15: a merged piece)
  vec2 hi(vec2 uv){ float a = floor((1. - texture2D(tN, uv).a) * 255. + .5), s = floor(a / 16.); return vec2(s, a - s * 16.) / 15.; }
  void main(){
    vec3 col = texture2D(tCol, vUv).rgb;
    float zc = lz(vUv);
    // the highlight line also runs just outside the part under construction (a pixel whose nearer neighbour carries it)
    vec2 hc = hi(vUv); float ho = 0., es = 0.;
    if (hc.x == 0.) for (int i = 0; i < 8; i++) { float a = float(i) * .7853982; vec2 o = vUv + vec2(cos(a), sin(a)) * px * rD * .9; float zo = lz(o); if (zc - zo > .0044 * zo + .02) ho = max(ho, hi(o).x); }
    col = mix(col, hl, ho);
    if (zc > far * .98) { gl_FragColor = vec4(col, 1.); return; }
    vec3 nc = nn(vUv);
    // look C (pz): the contact occlusion is one flat cooled step (a painted crevice), not a soft gradient
    if (aoK > 0.) { float ao = occl(vUv, nc); col = mix(col, col * vec3(.58, .58, .76), aoK * (pz > .5 ? smoothstep(.26, .34, ao) : ao)); }
    float e = 0.;
    // v6: a thin flat lighter band on convex creases (a colour step, no gradient, no specular): a pixel within rB px of a crease whose far side
    // lies behind this face's plane (convex), on the same surface (no depth step, so never on a silhouette)
    vec3 pc0 = vpos(vUv); float cvx = 0.;
    vec2 dv[4]; dv[0] = vec2(1., 0.); dv[1] = vec2(0., 1.); dv[2] = vec2(.7071, .7071); dv[3] = vec2(.7071, -.7071);
    for (int i = 0; i < 4; i++) for (int sgn = 0; sgn < 2; sgn++) {
      vec2 uo = vUv + dv[i] * px * rB * (sgn == 0 ? 1. : -1.);
      vec3 nb = nn(uo); vec3 v = vpos(uo) - pc0; float vl = length(v);
      float crease = smoothstep(.22, .34, 1. - dot(nc, nb));
      float behind = smoothstep(.012, .05, -dot(nc, v) / (vl + 1e-4));
      float same = 1. - smoothstep(rB * .035 * zc * .02, rB * .035 * zc * .05, vl);
      cvx = max(cvx, crease * behind * same);
    }
    col = mix(col, min(col * 1.13 + vec3(.02, .02, .035), vec3(1.)), cvx);
    vec2 dirs[4]; dirs[0] = vec2(1., 0.); dirs[1] = vec2(0., 1.); dirs[2] = vec2(.7071, .7071); dirs[3] = vec2(.7071, -.7071);
    float thr = kD * zc;
    for (int i = 0; i < 4; i++) {
      vec2 o = dirs[i] * px * rD;
      float za = lz(vUv + o), zb = lz(vUv - o);
      float lap = za + zb - 2. * zc;
      es = max(es, smoothstep(thr, thr * 2.2, lap)); e = max(e, es);
      vec2 on = dirs[i] * px * rN;
      float dn = max(1. - dot(nc, nn(vUv + on)), 1. - dot(nc, nn(vUv - on)));
      float zn = abs(lz(vUv + on) - zc);
      e = max(e, pz > .5 ? smoothstep(.20, .40, dn) * (1. - smoothstep(thr, thr * 3., zn)) * .92    // look C: more inner crease lines
                         : smoothstep(.30, .55, dn) * (1. - smoothstep(thr, thr * 3., zn)) * .85);
    }
    // look C: dark navy line, mixed a little with the part's own hue; v6a and before: own colour x 0.52 toward the ground
    vec3 line = pz > .5 ? mix(navy, col * .30, .22) : mix(col * .52, ink, .28);
    if (hc.y > .05 && hc.y < .08) { line = hl; e = es * hc.x; }   // a piece with no line of its own: the highlight fades out
    else line = mix(line, hl, max(hc.y, hc.x * es));
    if (hc.y > .08) e = es;                                      // a block at the front draws its own edges (voxel.js): no crease line on top
    gl_FragColor = vec4(mix(col, line, e * (1. - ho)), 1.);
  }`;
export function makeOutline(renderer, scene, camera, w, h, inkHex, parts, rD = 2.6, rN = 1.6, aoK = 0, aoR = 1.4, paint = 0) {
  const rtC = new THREE.WebGLRenderTarget(w, h, { samples: 4 });
  const rtN = new THREE.WebGLRenderTarget(w, h, { depthTexture: new THREE.DepthTexture(w, h, THREE.FloatType) });
  const q = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { tCol: { value: rtC.texture }, tN: { value: rtN.texture }, tD: { value: rtN.depthTexture }, px: { value: new THREE.Vector2(1 / w, 1 / h) },
      near: { value: camera.near }, far: { value: camera.far }, rD: { value: rD }, rN: { value: rN }, kD: { value: .0022 }, ink: { value: new THREE.Color(inkHex) },
      projInv: { value: camera.projectionMatrixInverse }, pxy: { value: new THREE.Vector2() }, aoK: { value: aoK }, aoR: { value: aoR }, rB: { value: 4.5 },
      pz: { value: paint }, navy: { value: new THREE.Color('#10102E') }, hl: { value: new THREE.Color('#F5EAB2') } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: fs, depthTest: false, depthWrite: false }));
  return {
    render() {
      camera.layers.enableAll();
      renderer.setRenderTarget(rtC); renderer.clear(); renderer.render(scene, camera);
      camera.layers.set(0);
      const bg = renderer.getClearColor(new THREE.Color()), a = renderer.getClearAlpha();
      // v3 distance-merge rule: a part whose smallest feature projects under 12 px (userData.merge) stays out of the normal and
      // depth pass, so it draws as a colour band with no outline of its own (no outline flicker)
      const hid = [];
      for (const m of parts) if (m.visible) { if (m.userData.merge) { m.visible = false; hid.push(m); continue; } m.userData.cm = m.material; m.material = m.userData.nm; }
      renderer.setClearColor(0x8080ff, 1);
      renderer.setRenderTarget(rtN); renderer.clear(); renderer.render(scene, camera);
      for (const m of parts) if (m.userData.cm) { m.material = m.userData.cm; m.userData.cm = null; }
      for (const m of hid) m.visible = true;
      renderer.setClearColor(bg, a);
      camera.layers.enableAll();
      q.material.uniforms.pxy.value.set(camera.projectionMatrix.elements[0], camera.projectionMatrix.elements[5]);
      renderer.setRenderTarget(null); q.render(renderer);
    },
  };
}
