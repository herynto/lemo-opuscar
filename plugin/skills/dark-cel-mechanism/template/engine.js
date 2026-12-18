// Dark Cel Mechanism: a 4-stroke engine built from code (one cylinder up to an inline four), v3: every sub-part of the parts table
// (SCRIPT.md v4) is its own piece that grows in on its own time; benches, one open section (v13), kits, the come-apart, one continuous camera.
// Cel + dye + section hatching + own-colour outlines come from styles/precise-mechanism/demo (film.js, film-outline.js; MIT).
// Changes: dark ground + purple grid floor, wooden plinth, painterly grain in the cel surface, organic-capable materials,
// Silkscreen label boxes, bold Inter subtitles. ?base=1 renders the same scene with the base style's palette, no grain, no plinth, base type.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { involute, circle, hull, windows } from './gears.js';
import { makeOutline } from './outline.js';
import { makeVox, makeHL, vhash, timing, bakeOcc } from './voxel.js';
import { buildCover } from './cover.js';
import { SHOTS, DUR, FR, FPS, sparkAt, OFF, BUILD, GROW, PACE, ease, HOUSING, inSection, BENCH, PLUG_SCREW, CHAIN_WRAP, CHAIN_RUN, TENS_SWING, SPRING_LOCK, CAM_RUN,
  KITS, kitGrow, KIT_STEP, VOX, XEND, STRIP, STRIP_T, STRIP_RUN, stripWin, SLIDES, thetaAt, thetaRun, camAt, pathAt, sway, KICKS, NB, BOLT_W, TOOTH_G, HANG, SPARK_T,
  FW_AT, BALL_T, COVER, COVER_T, coverAt, VO, VO_END, SUBS, LABELS, BIGS, TAGS, filmSpans } from './shots.js';

THREE.ColorManagement.enabled = false;
const QS = new URLSearchParams(location.search);
const W = 1080, H = 1920, PR = 2, TAU = Math.PI * 2;
const rad = d => d * Math.PI / 180;
const BASE = QS.has('base');
// The film's look is B (chosen 2026-12-17): stepped cel + cast shadows + contact occlusion, key light az ~129° el ~51.5°. No URL param needed.
// ?look=base|a|c|d: the earlier two-tone cel and the other proposed variants in style/look/ (kept for comparison only).
//   a: stepped cel, three bands (lit / mid / core) with a sharp terminator and a cool rim on the shadow side
//   b: a + cast shadows from the key light (shadow map, PCF) on parts, plinth and floor, + screen-space contact occlusion
//   c: b with deeper core shadow and a slightly brighter lit tone
//   d: b with the key light moved to the front upper left of the film's cameras (az 70°, el 50°), so the faces the camera sees
//      are lit, round parts show their terminator and the cast shadows fall back and right onto the plinth top
// Look C (2026-12-17, ?look=p, the default): b's light and cast shadows, but painted: continuous key + fill + a fake studio reflection
// on metal, warped by part-space noise and posterized into PZ_N flat value patches through a per-part colour ramp (see paint() below).
const LOOK = BASE ? 'base' : ({ base: 'base', a: 'a', b: 'b', c: 'c', d: 'd', p: 'p' }[QS.get('look')] || 'p');
const LK = {
  base: { band: 0, sh: 0, ao: 0, lit: 1, mid: [.80, .80, .86], core: [.72, .72, .77], cast: [.72, .73, .82], rim: 0 },
  a:    { band: 1, sh: 0, ao: 0, lit: 1, mid: [.80, .81, .88], core: [.60, .60, .72], cast: [.70, .71, .82], rim: .55 },
  b:    { band: 1, sh: 1, ao: .80, lit: 1, mid: [.78, .79, .87], core: [.54, .55, .70], cast: [.56, .58, .77], rim: .60 },   // v6: wider band steps, more contact occlusion
  c:    { band: 1, sh: 1, ao: .80, lit: 1.07, mid: [.76, .77, .86], core: [.47, .47, .62], cast: [.52, .53, .70], rim: .60 },
  p:    { band: 1, sh: 1, ao: .70, lit: 1, mid: [.78, .79, .87], core: [.54, .55, .70], cast: [.56, .58, .77], rim: 0, paint: 1 },
  d:    { band: 1, sh: 1, ao: .65, lit: 1, mid: [.76, .77, .87], core: [.56, .56, .70], cast: [.62, .63, .78], rim: .40, light: [70, 50], thr: [.20, .00] },
}[LOOK];
// look-round tuning only: ?lz=az_el_litT_midT overrides look d's light and band thresholds (style/look/look.mjs bands)
if (LOOK === 'd' && QS.has('lz')) { const [az, el, lt, mt] = QS.get('lz').split('_').map(Number); LK.light = [az, el]; LK.thr = [lt, mt]; }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export const PAL = BASE ? {
  ground: '#F3F0EA', grid: '#F3F0EA', steel: '#DDD8CF', energy: '#E6B94F', trans: '#79B09F', ctrl: '#8A97D4', accent: '#E8472A', wood: '#DDD8CF',
  ink: '#25282D', grey: '#7A756D', box: '#F3F0EA', air: '#B7CBE4', fuel: '#F1E3BE', gas: '#B9B4AA', cast: '#DDD8CF', intake: '#8A97D4', exhaust: '#8A97D4', ceramic: '#F3F0EA',
} : {
  // look C: the same colour per system, pushed in saturation (steel cooler, gold warmer, blue and teal deeper); BASE keeps the old values
  ground: '#17122B', grid: LOOK === 'p' ? '#552F74' : '#3A2F5C', steel: LOOK === 'p' ? '#B4BED3' : '#C9CCD3', energy: LOOK === 'p' ? '#F2A72E' : '#E2B04A',
  trans: LOOK === 'p' ? '#3F78E8' : '#5E8FD6', ctrl: LOOK === 'p' ? '#1FB8A4' : '#4FB3A9', accent: '#E8472A', wood: LOOK === 'p' ? '#BD8248' : '#B9875A',
  ink: '#EDE8F7', grey: '#8F86B3', box: '#0F0B1E', air: '#9DB9EA', fuel: '#F3E6C0', gas: LOOK === 'p' ? '#A08683' : '#8B8798',
  // v6c (look C): the cast housing is a cooler, darker cast iron than the machined steel parts; the valve train splits by side,
  // intake a light cyan-blue (air in), exhaust a warm red-orange (gas out); the cam tube stays control teal
  cast: LOOK === 'p' ? '#8C97B2' : '#C9CCD3', intake: LOOK === 'p' ? '#36B3F5' : '#4FB3A9', exhaust: LOOK === 'p' ? '#DF5A38' : '#4FB3A9',
  ceramic: '#EFE8D8',                                             // v8: the spark plug's insulator (white alumina ceramic)
};

// ───────── renderer, camera ─────────
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(PR); renderer.setSize(W, H);
renderer.setClearColor(new THREE.Color(PAL.ground), 1);
renderer.localClippingEnabled = true;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(22, W / H, 4, 1400);

// ───────── material: soft cel + painterly grain + dye front + section hatching ─────────
// studio key light: upper left, a little in front. Look d sets it by azimuth (deg round from +x toward +z, the cameras' convention)
// and elevation: one fixed world direction for the whole film, never moved per shot.
const LIGHT = LK.light ? new THREE.Vector3(Math.cos(rad(LK.light[1])) * Math.cos(rad(LK.light[0])), Math.sin(rad(LK.light[1])), Math.cos(rad(LK.light[1])) * Math.sin(rad(LK.light[0])))
  : new THREE.Vector3(-0.5, 1.0, 0.62).normalize();
const lightView = { value: new THREE.Vector3() };
// shared look uniforms (one object for every part material, so a variant is set in one place)
const LU = { band: { value: LK.band }, litK: { value: LK.lit }, midK: { value: new THREE.Vector3(...LK.mid) }, coreK: { value: new THREE.Vector3(...LK.core) },
  castK: { value: new THREE.Vector3(...LK.cast) }, rimK: { value: LK.rim }, litT: { value: (LK.thr || [.20, -.28])[0] }, midT: { value: (LK.thr || [.20, -.28])[1] }, dbg: { value: 0 }, shOn: { value: LK.sh }, LW: { value: LIGHT.clone() },
  shMap1: { value: null }, shMap2: { value: null }, shMat: { value: new THREE.Matrix4() }, shTex: { value: 1 / 4096 },
  pz: { value: LK.paint ? 1 : 0 } };
// cast-shadow lookup: world point + world normal → 0 (in shadow) .. 1 (lit). Normal offset + a small depth bias against acne,
// a 5x5 PCF on a fixed world-space shadow camera (it never moves, so the shadows cannot swim when the film camera does).
const SHADOW_GLSL = `
  uniform sampler2D shMap1, shMap2; uniform mat4 shMat; uniform float shTex, shOn; uniform vec3 LW;
  float shadowVis(vec3 wp, vec3 wn, float which){
    if (shOn < .5) return 1.;
    float ndl = dot(wn, LW);
    vec3 p = wp + wn * (.045 + .09 * (1. - abs(ndl)));       // normal offset, in cm: larger at grazing light
    vec4 lc = shMat * vec4(p, 1.); vec3 s = lc.xyz / lc.w * .5 + .5;
    if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1. || s.z > 1.) return 1.;
    float z = s.z - .00035, v = 0.;
    for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) {
      vec2 o = vec2(float(i), float(j)) * shTex * 1.6;
      float d = which > .5 ? texture2D(shMap2, s.xy + o).x : texture2D(shMap1, s.xy + o).x;
      v += step(z, d);
    }
    return smoothstep(.15, .85, v / 25.);                    // a soft-ish but still cel-clean edge
  }`;
const VS = `
  varying vec3 vN; varying vec3 vW; varying vec3 vL;
  void main(){
    vN = normalize(normalMatrix * normal); vL = position;
    vec4 wp = modelMatrix * vec4(position, 1.); vW = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;
const FS = `
  uniform vec3 colA, colB, Ld, O; uniform float R, cutOn, xc, grain, wood, inner; uniform vec3 gAxis, gA; uniform vec2 gS;
  uniform float band, litK, rimK, litT, midT, dbg, pz, metal, seam, castM; uniform vec3 midK, coreK, castK;
  varying vec3 vN; varying vec3 vW; varying vec3 vL;
  ${SHADOW_GLSL}
  float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
  vec3 cel(vec3 col, float d){
    float lit = smoothstep(0.02, 0.30, d);
    float deep = smoothstep(-0.55, -0.05, d);
    vec3 shade = col * vec3(.80, .80, .86) * mix(.90, 1., deep);
    vec3 c = mix(shade, col, lit);
    return mix(c, min(col * 1.04 + .015, vec3(1.)), smoothstep(.85, .97, d) * .6);
  }
  // stepped cel: lit / mid / core with a sharp (anti-aliased) terminator; a cast shadow knocks lit down to the cooled cast tone;
  // a thin cool rim on the side turned from the light keeps the dark side readable against the violet ground
  vec3 cel3(vec3 col, float d, float vis, vec3 n){
    float aa = fwidth(d) * .75 + .004;
    float litM = smoothstep(litT - aa, litT + aa, d), midM = smoothstep(midT - aa, midT + aa, d);
    if (dbg > .5) return litM * vis > .5 ? vec3(1., 0., 0.) : midM > .5 ? (vis < .5 ? vec3(1., 1., 0.) : vec3(0., 1., 0.)) : vec3(0., 0., 1.);
    // v6: bands tinted by the part's own hue: lit a touch warmer, core and cast cooler and richer in the part's own chroma
    float lum = dot(col, vec3(.299, .587, .114)); vec3 chroma = col / (lum + .02) - 1.;
    vec3 lit = min(col * litK * vec3(1.04, 1.01, .94) + (litK - 1.) * .08, vec3(1.)), mid = col * midK;
    vec3 core = col * coreK * (1. + chroma * .22), castC = col * castK * (1. + chroma * .14);
    vec3 c = mix(core, mid, midM);
    c = mix(c, castC, (1. - vis) * midM);
    c = mix(c, lit, litM * vis);
    // look C: the v6 shadow hatching on exterior surfaces is gone (engine.v6a.js keeps it); cut faces still hatch in main()
    float rf = 1. - max(n.z, 0.);
    float rimM = smoothstep(.60, .60 + fwidth(rf) * 1.5 + .01, rf) * (1. - litM * vis);
    c = mix(c, mix(c, col * vec3(.80, .90, 1.10), .55), rimM * rimK);   // v6: the rim is the part's own hue, cooler and lighter than core
    return c;
  }
  // ── look C: painted posterize ──
  // A per-part colour ramp of 6 flat stops, dark core → highlight: the core is deep and cooled toward navy, the light side warms, the top
  // stop is a near-white warm highlight (wider on metal). Every stop keeps the part's own hue, saturated a little past the base.
  vec3 sat(vec3 c, float k){ float l = dot(c, vec3(.299, .587, .114)); return max(mix(vec3(l), c, k), 0.); }
  // v6c: the core stop stays in the part's own hue (x 0.36, only 15 % navy; it was x 0.26 with 35 % navy, near black on saturated blue);
  // cast housing (castM) spreads its shadow steps further down for a deeper cast-iron value range
  vec3 stopC(vec3 col, float i){
    if (i < .5) return mix(sat(col, 1.30) * mix(.36, .30, castM), vec3(.07, .07, .20), .15);
    if (i < 1.5) return sat(col, 1.30) * mix(.52, .44, castM) * vec3(.86, .92, 1.16);
    if (i < 2.5) return sat(col, 1.20) * mix(.74, .64, castM) * vec3(.94, .97, 1.06);
    if (i < 3.5) return sat(col, 1.10);
    if (i < 4.5) return min(sat(col, 1.05) * 1.16 * vec3(1.05, 1.02, .93) + .035, vec3(1.));
    return min(mix(col, vec3(1., .97, .90), .55 + .15 * metal), vec3(1.));
  }
  // octave weight: fades a noise octave out once it would be smaller than about 3 px (no crawl at wide shots)
  float oct(float f){ float fp = length(fwidth(vL)) * f; return 1. - smoothstep(.18, .40, fp); }
  vec3 paint(vec3 col, vec3 n, float vis, float g){
    vec3 Lv = Ld;
    vec3 vp = (viewMatrix * vec4(vW, 1.)).xyz, wn = normalize(n * mat3(viewMatrix));
    float d = dot(n, Lv);
    // continuous light: half-lambert key knocked down by the cast shadow, a sky fill from above, a faint fall-off with height
    float key = pow(clamp(d * .5 + .5, 0., 1.), 1.6) * mix(.30, 1., vis);
    float dif = .10 + .72 * key + .16 * (.5 + .5 * wn.y) + clamp((vW.y - 14.) * .0035, -.06, .06);
    // fake studio reflection (metal): the view-space reflection vector against two tall strip lights and a top softbox, a dark gap
    // between them; strips are vertical in view space, so round parts get vertical streaks
    vec3 r = reflect(normalize(vp), n);
    float h = r.x + g * .7, aw = fwidth(h) + .02;
    float s1 = smoothstep(-.62 - aw, -.62 + aw, h) * (1. - smoothstep(-.30 - aw, -.30 + aw, h));
    float s2 = smoothstep(.22 - aw, .22 + aw, h) * (1. - smoothstep(.40 - aw, .40 + aw, h));
    float top = smoothstep(.45, .75, r.y + g);
    float refl = .30 + .62 * s1 + .36 * s2 + .28 * top;
    float mt = metal * (1. - smoothstep(.25, .60, length(fwidth(n))));
    float v0 = mix(dif, refl * mix(.62, 1., vis) * .85 + dif * .30, mt), v = v0 + g;
    if (dbg > .5) return vec3(clamp(v, 0., 1.));
    // posterize into 6 flat stops, edges anti-aliased over about one pixel.
    // v6c: the warp moves a pixel at most one stop from its own unwarped stop: the darkest stop (0) only inside a real cast shadow whose
    // unwarped light is already low, the highlight (5) only where the unwarped light is already bright. Before, shaded faces turned from the
    // key sat at v ~ .17-.25 and the warp dropped them across 1/6 into the near-black core stop: dark blotches that read as grime.
    float x0 = clamp(v0, 0., .999) * 6., lo = max(vis < .5 && x0 < 1.3 ? 0. : 1., floor(x0) - 1.), hi = min(x0 > 3.7 ? 5.999 : 4.999, floor(x0) + 1.999);
    float x = clamp(v * 6., lo, hi), i = floor(x), f = x - i, w = max(fwidth(x) * .75, 1e-3);
    vec3 c = stopC(col, i);
    c = mix(c, stopC(col, min(i + 1., floor(hi))), clamp(.5 + (f - 1.) / w, 0., 1.));
    c = mix(c, stopC(col, max(i - 1., lo)), clamp(.5 - f / w, 0., 1.));
    return c;
  }
  void main(){
    if (cutOn > .5 && vW.x > xc) discard;
    float dd = distance(vW, O);
    float k = 1. - smoothstep(R - .05, R + .05, dd);
    float rim = smoothstep(R - .55, R - .04, dd) * k;
    vec3 col = mix(colA, colB, k);
    col = mix(col, min(colB * 1.10 + .10, vec3(1.)), rim * .55);
    // painterly grain (v6): smooth value noise in the part's own space (it moves with the part, never with the screen) at two scales plus a
    // streak stretched along the part's own long axis (machined lines on steel). Per-material amplitudes (gA = low, mid, streak) sum to <= 5 %.
    vec3 sq = vL * gS.y + gAxis * dot(vL, gAxis) * (.45 - gS.y);
    float g = (vn(vL * 1.6) * 2. - 1.) * gA.x + (vn(vL * gS.x) * 2. - 1.) * gA.y + (vn(sq + 7.) * 2. - 1.) * gA.z;
    if (wood > .5) {
      float st = sin((vL.z * 1.9 + vn(vL * vec3(.10, .45, .45)) * 8.) * 1.7);
      g += -.16 * smoothstep(.15, 1., st) + (vn(vL * vec3(.25, 3., 3.)) - .5) * .08;
      float sm = abs(fract(vL.z / 5. + .5) - .5) * 5.;            // plank seams every 5 cm along z: a plain dark joint, no knots
      col *= 1. - .22 * (1. - smoothstep(.05, .05 + fwidth(vL.z) * 1.2 + .02, sm));
    }
    // look C: the paint warp: low-frequency noise in the part's own space (stable on the part, never swims) that bends the light value
    // before it is posterized, so patch edges come out ragged; a streak stretched along the part's axis gives machined-metal streaks
    float pw = 0.;
    if (pz > .5) {
      // v6c: brush strokes, not specks: two low octaves stretched about 3x along the part's own long axis (no fine octave), the metal
      // streak at a lower frequency across the axis; cast housing warps a little harder (rough casting)
      vec3 b1 = vL * .34 - gAxis * dot(vL, gAxis) * .23, b2 = vL * 1.05 - gAxis * dot(vL, gAxis) * .72;
      vec3 sk = vL * min(gS.y * .3, 4.) + gAxis * dot(vL, gAxis) * (.3 - min(gS.y * .3, 4.));
      pw = ((vn(b1 + 3.1) - .5) * .34 + (vn(b2 + 11.) - .5) * .10 * oct(1.05)) * (1. + .25 * castM)
         + (vn(sk + 7.) - .5) * .07 * metal * oct(min(gS.y * .3, 4.));
      if (wood > .5) pw += g * .9;
    } else col *= 1. + g * grain;
    vec3 n = normalize(vN);
    if (!gl_FrontFacing) {
      if (cutOn > .5) {
        vec3 rd = normalize(vW - cameraPosition);
        float s = (xc - cameraPosition.x) / rd.x;
        vec3 hp = cameraPosition + rd * s;                         // where the view ray meets the cut plane, in world units
        // v6c (look C): finer, lighter hatching (0.42 cm pitch, thin lines, lighter ink) so close-ups are not filled by it; lines fade
        // out where the pitch drops under ~6 px. Look b and before keep the old bold 0.62 cm hatch.
        float hp0 = pz > .5 ? .42 : .62, u = (hp.y + hp.z) / hp0, f = abs(fract(u) - .5), fu = fwidth(u);
        float line = pz > .5 ? (1. - smoothstep(.055, .055 + fu * 1.2, .5 - f)) * (1. - smoothstep(.10, .18, fu)) : 1. - smoothstep(.13, .21, f);
        vec3 base = mix(col, vec3(1.), .16);
        gl_FragColor = vec4(mix(base, col * (pz > .5 ? .62 : .52), line * (pz > .5 ? .70 : .85)), 1.);
        return;
      }
      n = -n;
    }
    if (band < .5) { gl_FragColor = vec4(cel(col, dot(n, Ld)), 1.); return; }
    vec3 wn = normalize(n * mat3(viewMatrix));               // view → world (the view matrix is orthonormal)
    if (pz > .5) {
      vec3 pc = paint(col, n, shadowVis(vW, wn, inner), pw);
      // look C: segmentation gap line where two stacked block rings meet (local y = 0 and y = seam), on the side walls only
      if (seam > 0.) {
        vec3 nl = cross(dFdx(vL), dFdy(vL)); nl = abs(nl) / (length(nl) + 1e-8);
        float dy = min(abs(vL.y), abs(seam - vL.y)), fw = fwidth(vL.y);
        pc = mix(pc, mix(vec3(.06, .06, .18), col * .25, .25), (1. - smoothstep(.07, .07 + fw * 1.2, dy)) * (1. - smoothstep(.5, .8, nl.y)));
      }
      gl_FragColor = vec4(pc, 1.); return;
    }
    gl_FragColor = vec4(cel3(col, dot(n, Ld), shadowVis(vW, wn, inner), n), 1.);
  }`;
const dyeU = {};
function dye(g, hexB, hexA) {
  if (!dyeU[g]) dyeU[g] = { colA: { value: new THREE.Color(hexA) }, colB: { value: new THREE.Color(hexB) }, O: { value: new THREE.Vector3() }, R: { value: 1e4 } };
  return dyeU[g];
}
// a cut: the plane x = xc; everything on the camera side (x > xc) of a housing part is removed while `on`
const newCut = () => ({ pl: new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1e4), on: { value: 0 }, xc: { value: 1e4 } });
const nMatPlain = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });
const dMatPlain = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
// per-material grain (v6): amplitudes (low, mid, streak; each sum <= 0.05) and scales (mid octave, streak across the axis, per cm)
const GA = { paint: [.016, .014, .018], steel: [.010, .008, .030], cast: [.020, .016, .010] }, GS = { paint: [5.5, 4.2], steel: [7.5, 14], cast: [3.2, 5] };
function material(sysHex, o = {}) {
  const u = dye(o.g || sysHex + (o.wood ? 'w' : ''), sysHex, PAL.steel);
  const c = o.cut || null;
  const m = new THREE.ShaderMaterial({
    uniforms: { ...u, ...LU, Ld: lightView, cutOn: c ? c.on : { value: 0 }, xc: c ? c.xc : { value: 1e4 }, grain: { value: BASE ? 0 : 1 }, wood: { value: o.wood ? 1 : 0 },
      inner: { value: o.inner ? 1 : 0 }, seam: { value: o.seam || 0 }, castM: { value: o.mat === 'cast' && LOOK === 'p' ? 1 : 0 }, metal: { value: o.metal ?? { steel: 1, cast: .40, paint: .35 }[o.mat || 'paint'] },
      gAxis: { value: o.axis || new THREE.Vector3(0, 1, 0) }, gA: { value: new THREE.Vector3(...GA[o.mat || 'paint']) }, gS: { value: new THREE.Vector2(...GS[o.mat || 'paint']) } },
    vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide });
  const nm = c ? new THREE.MeshNormalMaterial({ side: THREE.DoubleSide, clippingPlanes: [c.pl] }) : nMatPlain;
  const dm = c ? new THREE.MeshDepthMaterial({ side: THREE.DoubleSide, clippingPlanes: [c.pl] }) : dMatPlain;
  return { m, nm, dm };
}

// ───────── geometry helpers (every axis of the engine runs along x; cylinders stand along y) ─────────
const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
const V2 = ([a, b]) => new THREE.Vector2(a, b);
const mergeG = gs => mergeGeometries(gs.map(g => (g.index ? g.toNonIndexed() : g)));
// plate in the (y, z) plane, thickness along +x from 0 to th. pts are [y, z]
function plateYZ(pts, holes, th) {
  const sp = pts.map(([y, z]) => [-z, y]), sh = (holes || []).map(h => h.map(([y, z]) => [-z, y]));
  const s = new THREE.Shape((area(sp) < 0 ? sp.slice().reverse() : sp).map(V2));
  for (const h of sh) s.holes.push(new THREE.Path((area(h) > 0 ? h.slice().reverse() : h).map(V2)));
  const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 1 });
  g.rotateY(Math.PI / 2); g.computeVertexNormals(); return g;
}
const cylX = (r, len, n = 40, x0 = 0) => { const g = new THREE.CylinderGeometry(r, r, len, n); g.rotateZ(Math.PI / 2); g.translate(x0 + len / 2, 0, 0); return g; };
const cylY = (r, h, n = 48, y0 = 0) => { const g = new THREE.CylinderGeometry(r, r, h, n); g.translate(0, y0 + h / 2, 0); return g; };
const hexY = (across, h, y0 = 0) => { const g = new THREE.CylinderGeometry(across / Math.sqrt(3), across / Math.sqrt(3), h, 6); g.rotateY(Math.PI / 6); g.translate(0, y0 + h / 2, 0); return g; };
function tubeY(ro, ri, h, y0 = 0, n = 72) {                // hollow cylinder along y
  const s = new THREE.Shape(circle(ro, n).map(V2));
  s.holes.push(new THREE.Path(circle(ri, n).reverse().map(V2)));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 1 });
  g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); g.computeVertexNormals(); return g;
}
// annular sector along y, angles in radians (shape angle; symmetric sets only)
function sectorY(ro, ri, a0, a1, h, y0 = 0, n = 32) {
  const p = [];
  for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; p.push([ro * Math.cos(a), ro * Math.sin(a)]); }
  for (let k = n; k >= 0; k--) { const a = a0 + (a1 - a0) * k / n; p.push([ri * Math.cos(a), ri * Math.sin(a)]); }
  const s = new THREE.Shape((area(p) < 0 ? p.reverse() : p).map(V2));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 1 });
  g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); g.computeVertexNormals(); return g;
}
// annular arc in the (y, z) plane (angles from +y toward +z), thickness along +x
function arcYZ(ro, ri, a0, a1, th, n = 32) {
  const p = [];
  for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; p.push([ro * Math.cos(a), ro * Math.sin(a)]); }
  for (let k = n; k >= 0; k--) { const a = a0 + (a1 - a0) * k / n; p.push([ri * Math.cos(a), ri * Math.sin(a)]); }
  return plateYZ(p, [], th);
}
// solid of revolution round y from a closed (r, y) profile; every corner kept hard (points doubled, so normals never blend)
function latheY(pts, n = 64) {
  const p = area(pts) < 0 ? pts.slice().reverse() : pts;
  const q = []; for (const [r, y] of p) q.push(new THREE.Vector2(r, y), new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(q, n);
}
// a ring of rectangular section round y (piston rings, gasket bands): ro, ri, y0..y1
const ringY = (ro, ri, y0, y1, n = 72) => latheY([[ri, y0], [ro, y0], [ro, y1], [ri, y1]], n);
// bolt along y: hex head from 0 to hh, shank from -len to 0 (turn it over for a bolt fitted from below)
// v6: a washer face under the head (r = 0.6 x across, 0.14 high) makes the head a two-step shape; head height stays hh
// v8: a loose flat washer (r 0.78 x across, 0.12 high) under the washer face, and a cut thread on the shank: trapezoid teeth (crest rs,
// root 0.8 rs, pitch 0.75 rs, at least 0.22 cm: drawn coarser than real so it reads at 10-20 px) over the lower part (all of a short bolt)
const threadY = (rs, y0, y1, pt) => { const rr = rs * .8, n = Math.max(1, Math.floor((y1 - y0) / pt)), p = [[0, y0]];
  for (let k = 0; k < n; k++) { const y = y0 + k * pt; p.push([rr, y], [rs, y + .3 * pt], [rs, y + .7 * pt]); }
  p.push([rr, y0 + n * pt], [0, y0 + n * pt]); return latheY(p, 16); };
const boltY = (across, hh, rs, len) => { const pt = Math.max(.22, rs * .75), tl = len < 3 ? len - .05 : Math.max(1.4, len * .45);
  return mergeG([cylY(across * .78, .12, 32, 0), cylY(across * .6, .14, 24, .12), hexY(across, hh - .14, .26), threadY(rs, -len, -len + tl, pt), cylY(rs * .97, len - tl + .02, 16, -len + tl - .02)]); };
// v6: modelled detail on the big castings, kept >= 12 px at 1080 (closest shots: 1 cm = 80-125 px). No bevels (STYLE.md §2); steps, ribs, bosses only.
const boxAt = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const ribRing = (n, a0, r0, r1, w, y0, y1) => mergeG(Array.from({ length: n }, (_, k) => { const a = a0 + k * TAU / n, rm = (r0 + r1) / 2;
  return new THREE.BoxGeometry(r1 - r0, y1 - y0, w).translate(rm, (y0 + y1) / 2, 0).rotateY(-a); }));
const convex = P => {
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of P.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};
const circPts = (r, cy = 0, cz = 0, n = 48, a0 = 0, a1 = TAU) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (a1 - a0 >= TAU - 1e-6 ? n : n - 1); return [cy + r * Math.cos(a), cz + r * Math.sin(a)]; });

// ───────── the engine's dimensions (cm) ─────────
const RC = 4.3, LR = 14, BORE = 4.0, SPAN = 13, YH = 22.3, YCAM = 35, R0 = 2.0, HL = 1.1;
const PHI = [0, 180, 180, 0];                                      // crank throw angle per cylinder
const XI = i => i * SPAN, VX = 2.3, VZ = 0.9, XSP = 9.5, X_FW = -9.4;
const Z1 = 16, Z2 = 32, MSP = .4, RS1 = Z1 * MSP / 2, RS2 = Z2 * MSP / 2;   // 2:1 chain drive
const YSEAT = 27.0, YRET = 31.6, YSTEM = 32.6;                     // spring seat, retainer underside, stem top (valve closed)
const LOBE = [];                                                   // egg profile in the (y, z) plane: nose at +y
for (let k = 0; k < 120; k++) { const a = k / 120 * 360, d = a > 180 ? a - 360 : a, b = Math.abs(d) < 55 ? Math.cos(Math.PI / 2 * d / 55) ** 2 : 0;
  const r = R0 + HL * b; LOBE.push([r * Math.cos(rad(a)), r * Math.sin(rad(a))]); }
const lobeLow = ang => { let m = 1e9; for (const [y, z] of LOBE) m = Math.min(m, y * Math.cos(ang) - z * Math.sin(ang)); return m; };

// ───────── part registry ─────────
const root = new THREE.Group(); scene.add(root);
const parts = [];                                                  // every mesh (the outline and shadow passes walk this list)
const C = PAL;
function mesh(geo, hex, o = {}) {
  geo.computeBoundingBox(); const bs = geo.boundingBox.getSize(new THREE.Vector3()), ax = bs.x >= bs.y && bs.x >= bs.z ? [1, 0, 0] : bs.y >= bs.z ? [0, 1, 0] : [0, 0, 1];
  const mat = o.mat ? o.mat : o.wood ? 'paint' : hex !== C.steel ? 'paint' : o.housing ? 'cast' : 'steel';   // system colours: painted; neutral: cast housing or machined steel
  if (mat === 'cast' && !o.mat) hex = C.cast;                       // o.mat: the cover names its own material and colour
  const { m, nm, dm } = material(hex, { g: o.g, wood: o.wood, metal: o.wood ? 0 : undefined, seam: o.seam, cut: o.cut, inner: !o.housing && !o.stage, axis: new THREE.Vector3(...ax), mat });
  const ms = new THREE.Mesh(geo, m); ms.userData = { nm, dm, housing: !!o.housing };
  (o.parent || root).add(ms); parts.push(ms); return ms;
}
const group = (parent = root) => { const g = new THREE.Group(); parent.add(g); return g; };
// a piece: one sub-part from the parts table that lands on its own. obj is a mesh or a group of meshes.
//   from: the direction it was fitted from (the come-apart in shot 1 sends it back out that way); size: L / M / S (sub hit); snd: SFX family
//   fine: its smallest feature (cm) for the distance-merge rule; kit: which shot-12 kit carries it; cutX: () => x of its cut plane
const pieces = [], byId = {};
function piece(id, cyl, obj, o) {
  const p = { id, cyl, obj, from: o.from, size: o.size || 'S', snd: o.snd || 'K-S', fine: o.fine ?? 99, kit: o.kit, kin: !!o.kin,
    cut: o.cut || null, cutX: o.cutX || null, home: obj.position.clone(), label: o.label || id };
  obj.userData.piece = p; pieces.push(p); (byId[id] ||= [])[cyl] = p; return p;
}
// meshes of a piece share one cut object (housing only)
function hmesh(geo, cut, o = {}) { return mesh(geo, o.hex || C.steel, { ...o, cut, housing: true }); }

// ───────── stage: plinth, grid floor ─────────
const PLINTH_TOP = -9.8, PL_T1 = 1.4, PL_T2 = 1.6, PL_D1 = 20, PL_D2 = 23, FLOOR_Y = PLINTH_TOP - PL_T1 - PL_T2;
const plinth = group(); plinth.userData = {};
if (!BASE) {
  plinth.userData.top = mesh(new THREE.BoxGeometry(1, PL_T1, PL_D1), C.wood, { wood: true, g: 'wood', parent: plinth, stage: true });
  plinth.userData.low = mesh(new THREE.BoxGeometry(1, PL_T2, PL_D2), C.wood, { wood: true, g: 'wood2', parent: plinth, stage: true });
}

// ───────── shared geometry ─────────
// side plate (crankcase half): A-frame on two feet, open-bottom saddle r 1.6 at y 0, a notch for the bolted cap. pts [y, z]
const PLATE_PTS = (() => {
  const zy = [[-6, -9.8], [-3.0, -9.8], [-2.6, -1.2], [-1.8, -1.2], [-1.8, 0], [-1.6, 0]];
  for (let k = 1; k < 24; k++) { const a = Math.PI - Math.PI * k / 24; zy.push([1.6 * Math.cos(a), 1.6 * Math.sin(a)]); }
  zy.push([1.6, 0], [1.8, 0], [1.8, -1.2], [2.6, -1.2], [3.0, -9.8], [6, -9.8], [3.2, 6.0], [-3.2, 6.0]);
  return zy.map(([z, y]) => [y, z]);
})();
// side plate (v6): a raised rim along the two slanted edges and the top, a boss ring round the saddle, bolt heads on the legs and the web
const plateRib = (A, B, n, w0, w1, th) => plateYZ([[A[0] + n[0] * w0, A[1] + n[1] * w0], [B[0] + n[0] * w0, B[1] + n[1] * w0], [B[0] + n[0] * w1, B[1] + n[1] * w1], [A[0] + n[0] * w1, A[1] + n[1] * w1]], [], th).translate(.9, 0, 0);
const headX = (across, hh, y, z) => mergeG([cylY(across * .6, .1, 24, 0), hexY(across, hh - .1, .1)]).rotateZ(-Math.PI / 2).translate(.9, y, z);
const plateGeo = mergeG([plateYZ(PLATE_PTS, [circPts(.42, -4.6, -4.2, 16), circPts(.42, -4.6, 4.2, 16)], .9),
  plateRib([6.0, -3.2], [6.0, 3.2], [-1, 0], .3, .85, .3),
  plateRib([6.0, -3.2], [-9.8, -6.0], [0, 1], .3, .85, .3), plateRib([6.0, 3.2], [-9.8, 6.0], [0, -1], .3, .85, .3),
  arcYZ(2.75, 1.7, -Math.PI / 2, Math.PI / 2, .3, 32).translate(.9, 0, 0),
  headX(.9, .45, 4.0, -1.5), headX(.9, .45, 4.0, 1.5), headX(1.0, .5, -8.3, -4.35), headX(1.0, .5, -8.3, 4.35)]);
// main bearing cap: tongue in the notch, ears under the plate, half-bore r 1.6 on top
const CAP_PTS = (() => {
  const zy = [[-2.6, -2.0], [2.6, -2.0], [2.6, -1.2], [1.8, -1.2], [1.8, 0], [1.6, 0]];
  for (let k = 1; k < 24; k++) { const a = Math.PI * k / 24; zy.push([1.6 * Math.cos(a), -1.6 * Math.sin(a)]); }
  zy.push([-1.6, 0], [-1.8, 0], [-1.8, -1.2], [-2.6, -1.2]);
  return zy.map(([z, y]) => [y, z]);
})();
const capGeo = plateYZ(CAP_PTS, [], .9);
const capBoltGeo = boltY(.9, .6, .36, 2.4).rotateX(Math.PI);       // fitted from below: head 0..-0.6, shank 0..2.4
const capBoltCutGeo = boltY(.9, .6, .36, .8).rotateX(Math.PI);     // v13: the near cap's bolts while the section is open: the part inside the cap's ear (the shank above it stands in the removed plate)
// v9: a bearing shell half: the band r ri..ro over the angles a0..a1 (from +y toward +z, as arcYZ), x from x0 to x0 + w, with a round
// oil hole (radius hr, 0 = none) through the middle of the band and the locating tab: a lug bent out past ro at one parting edge ('a0' or
// 'a1'), both halves of a pair on the same side. One mesh: the outer and inner faces share every seam vertex with the hole patch (no
// T-junction cracks for the outline to find); the walls (edges, parting faces, hole bore) are flat-shaded quads.
function shellGeo(ro, ri, a0, a1, w, x0, hr, tab) {
  const rm = (ro + ri) / 2, am = (a0 + a1) / 2, sL = (a0 - am) * rm, sR = (a1 - am) * rm, S = w / 2, V = [], T = [];
  const add = (u, v) => (V.push([u, v]), V.length - 1);
  const band = (u0, u1, col) => {                                  // a grid from u0 to u1 whose rows are the v values of col (vertex ids)
    const nc = Math.max(2, Math.ceil(Math.abs(u1 - u0) / .12)), rows = col.map(k => V[k][1]), grid = [];
    for (let c = 0; c <= nc; c++) grid.push(c === 0 ? col : rows.map(v => add(u0 + (u1 - u0) * c / nc, v)));
    for (let c = 0; c < nc; c++) for (let r = 0; r + 1 < rows.length; r++) { const a = grid[c][r], b = grid[c + 1][r], cc = grid[c + 1][r + 1], d = grid[c][r + 1];
      if (u1 > u0) T.push([a, b, cc], [a, cc, d]); else T.push([a, cc, b], [a, d, cc]); }
  };
  if (hr > 0) {                                                     // the hole patch: rings from the hole (j 0) out to the square |u|, |v| <= S
    const NP = 32, M = 3, ring = [];
    for (let i = 0; i < NP; i++) { const ph = i * TAU / NP, c = Math.cos(ph), sn = Math.sin(ph), tb = Math.min(S / Math.max(Math.abs(c), 1e-9), S / Math.max(Math.abs(sn), 1e-9));
      ring.push(Array.from({ length: M + 1 }, (_, j) => { const r = hr + (tb - hr) * j / M; return add(r * c, r * sn); })); }
    for (let i = 0; i < NP; i++) for (let j = 0; j < M; j++) { const a = ring[i][j], b = ring[(i + 1) % NP][j], c = ring[(i + 1) % NP][j + 1], d = ring[i][j + 1]; T.push([a, c, b], [a, d, c]); }   // CCW in (u, v), as the bands
    const edge = ids => ids.map(i => ring[(i + NP) % NP][M]);
    band(-S, sL, edge([20, 19, 18, 17, 16, 15, 14, 13, 12]));      // v ascending along u = -S (225 -> 135 deg)
    band(S, sR, edge([28, 29, 30, 31, 32, 33, 34, 35, 36]));        // along u = +S (-45 -> 45 deg)
  } else { const col = [-S, -S / 3, S / 3, S].map(v => add(sL, v)); band(sL, sR, col); }
  const P3 = (u, v, r) => { const a = am + u / rm; return [x0 + S + v, r * Math.cos(a), r * Math.sin(a)]; };
  const pos = [];
  const tri = (A, B, Cc) => pos.push(...A, ...B, ...Cc);
  const nrm = (A, B, Cc) => { const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [Cc[0] - A[0], Cc[1] - A[1], Cc[2] - A[2]]; return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; };
  // faces of the band: check the winding once against the outward radius
  const t0 = T[0], o0 = t0.map(k => P3(...V[k], ro)), n0 = nrm(...o0), c0 = o0[0], flip = n0[1] * c0[1] + n0[2] * c0[2] < 0;
  const surf = [];
  for (const [a, b, c] of T) { const o = [a, b, c].map(k => P3(...V[k], ro)), n = [a, b, c].map(k => P3(...V[k], ri));
    if (flip) { surf.push(o[0], o[2], o[1], n[0], n[1], n[2]); } else { surf.push(o[0], o[1], o[2], n[0], n[2], n[1]); } }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(surf.flat(), 3));
  // smooth normals on the round faces: the radial direction (outward on the outer face, inward on the inner one)
  const sn = []; for (let k = 0; k < surf.length; k++) { const q = surf[k], r = Math.hypot(q[1], q[2]), outer = (Math.floor(k / 3) % 2) === 0; sn.push(0, (outer ? 1 : -1) * q[1] / r, (outer ? 1 : -1) * q[2] / r); }
  sg.setAttribute('normal', new THREE.Float32BufferAttribute(sn, 3));
  // walls: every edge used by one triangle only, closed between the two faces, turned to face out of the band
  const cnt = new Map(), key = (a, b) => a < b ? a + ',' + b : b + ',' + a;
  for (const t of T) for (let e = 0; e < 3; e++) { const k = key(t[e], t[(e + 1) % 3]); cnt.set(k, (cnt.get(k) || 0) + 1); }
  for (const t of T) for (let e = 0; e < 3; e++) { const a = t[e], b = t[(e + 1) % 3]; if (cnt.get(key(a, b)) !== 1) continue;
    const Oa = P3(...V[a], ro), Ob = P3(...V[b], ro), Ia = P3(...V[a], ri), Ib = P3(...V[b], ri), cc = t[(e + 2) % 3];
    const mu = (V[a][0] + V[b][0]) / 2, mv = (V[a][1] + V[b][1]) / 2, out = [mu - V[cc][0], mv - V[cc][1]];   // away from the triangle's third vertex
    const M0 = P3(mu, mv, rm), M1 = P3(mu + out[0] * .05, mv + out[1] * .05, rm), d = [M1[0] - M0[0], M1[1] - M0[1], M1[2] - M0[2]], n = nrm(Oa, Ob, Ia);
    if (n[0] * d[0] + n[1] * d[1] + n[2] * d[2] >= 0) { tri(Oa, Ob, Ia); tri(Ob, Ib, Ia); } else { tri(Oa, Ia, Ob); tri(Ob, Ia, Ib); } }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); wg.computeVertexNormals();
  const ae = tab === 'a0' ? a0 : a1, sg2 = tab === 'a0' ? 1 : -1, tw = Math.min(.32, w * .3);
  const tg = arcYZ(ro + .16, ro - .03, ae + sg2 * .02 / rm, ae + sg2 * .3 / rm, tw, 6); tg.deleteAttribute('uv'); tg.translate(x0 + (w - tw) / 2 - w * .3, 0, 0);
  return mergeG([sg, wg, tg]);
}
const shellU = shellGeo(1.6, 1.45, -Math.PI / 2, Math.PI / 2, .9, 0, .17, 'a1');      // upper half (y ≥ 0): oil hole on top
const shellL = shellGeo(1.6, 1.45, Math.PI / 2, 3 * Math.PI / 2, .9, 0, 0, 'a0');
const linerGeo = tubeY(4.35, 4.02, YH - 5.0, 5.0);
const RING_H = 4.08, RING_Y0 = YH - 4 * RING_H;
// block ring (v6): cast lip at the top and six vertical ribs (30° + 60° k, so they sit in pairs either side of the cut plane)
const blockRingGeo = mergeG([tubeY(5.4, 4.37, RING_H - .02, 0), tubeY(5.75, 4.37, .36, RING_H - .02 - .36), ribRing(6, rad(30), 5.35, 5.75, .55, .4, RING_H - .42)]);
const gasketGeo = tubeY(5.4, 4.1, .3, YH - .15);
// piston: crown with three ring grooves (rings drawn 1.6x real height so they read), skirt with pin-boss windows, bosses
const G_TOP = [2.54, 2.86], G_MID = [2.04, 2.36], G_OIL = [1.30, 1.85];
const pistonGeo = mergeG([
  latheY([[0, 2.2], [3.44, 2.2], [3.44, 1.0], [3.94, 1.0], [3.94, G_OIL[0]], [3.58, G_OIL[0]], [3.58, G_OIL[1]], [3.94, G_OIL[1]],
    [3.94, G_MID[0]], [3.58, G_MID[0]], [3.58, G_MID[1]], [3.94, G_MID[1]], [3.94, G_TOP[0]], [3.58, G_TOP[0]], [3.58, G_TOP[1]], [3.94, G_TOP[1]],
    [3.94, 3.12], [3.84, 3.22], [0, 3.22]], 72),
  tubeY(3.94, 3.44, 1.3, -2.4),
  // the window sectors sit on the same 5-degree grid as the 72-segment lathe and skirt tube, so the seams at y 1.0 and -1.1 share
  // their vertices: no T-junction cracks for the coplanar inner caps to show through (they drew as dotted outlines on the skirt)
  sectorY(3.94, 3.44, rad(25), rad(155), 2.1, -1.1, 26), sectorY(3.94, 3.44, rad(205), rad(335), 2.1, -1.1, 26),
  plateYZ(circPts(1.3), [circPts(.9)], 2.6).translate(.9, 0, 0), plateYZ(circPts(1.3), [circPts(.9)], 2.6).translate(-3.5, 0, 0),
]);
// v8: split rings. Each ring is an open annulus with its end gap (0.3 cm, drawn wider than real) on the camera side, the gaps staggered
// (world angle from +x toward +z: top 20°, second 80°, oil -25°); the oil ring is three pieces in one: two thin rails and a slotted expander
// v9: every ring (and each oil-ring part) is two halves, split at its back (opposite the gap), so it can be spread open over the crown
// and snap shut in its groove (NB.ring). ringParts(...) → [[halfA, halfB], gap angle (deg, world from +x toward +z), y0, y1]
const gapHalves = (ro, ri, y0, y1, psi, gap = .3, n = 45) => { const g = gap / ro, a0 = -rad(psi) + g / 2, am = a0 + (TAU - g) / 2;
  return [sectorY(ro, ri, a0, am, y1 - y0, y0, n), sectorY(ro, ri, am, a0 + TAU - g, y1 - y0, y0, n)]; };
const pRing = (y0, y1, psi) => [gapHalves(3.99, 3.62, y0 + .01, y1 - .01, psi), psi, y0, y1];
const oilParts = (y0, y1, psi) => { const h = y1 - y0, rail = .13, ex = [[], []];
  for (let k = 0; k < 30; k++) { const a = -rad(psi + 20) + .15 + k * (TAU - .3) / 30; ex[k < 15 ? 0 : 1].push(sectorY(3.9, 3.62, a, a + (TAU - .3) / 30 - .07, h - 2 * rail - .04, y0 + .03 + rail, 4)); }
  return { ringOil: [ex.map(mergeG), psi + 20, y0, y1], railLo: [gapHalves(3.99, 3.62, y0 + .01, y0 + .01 + rail, psi), psi, y0, y0 + rail],
    railUp: [gapHalves(3.99, 3.62, y1 - .01 - rail, y1 - .01, psi + 40), psi + 40, y1 - rail, y1] }; };
const RING_OPEN = .075;                                           // rad each half swings out about the back while it is spread
const pinGeo = cylX(.9, 6.8, 32, -3.4);
// v8: a circlip, not a closed torus: open 40° at the top, with a lug on each end (round wire clips are fitted with pliers by their lugs)
const clipGeo = (() => { const gap = rad(40), d = Math.PI / 2 + gap / 2, lug = a => cylY(.15, .22, 12, -.11).rotateX(Math.PI / 2).translate(.86 * Math.cos(a), .86 * Math.sin(a), 0);
  return mergeG([new THREE.TorusGeometry(.86, .09, 8, 40, TAU - gap).rotateZ(d), lug(d), lug(d + TAU - gap)]).rotateY(Math.PI / 2); })();
// connecting rod (I-section): web 0.8 thick, rims 1.5 thick round the eyes and along both edges; upper half of the big eye only
const ROD_OUT = (() => {
  const P = [...circPts(2.8, 0, 0, 48, 0, Math.PI), ...circPts(1.7, LR, 0, 48)].filter(([y]) => y >= 0);
  const h = convex([...P, [0, 2.8], [0, -2.8]]);
  // replace the straight split edge by the bore notch: (0,-2.8) → (0,-1.75) → arc → (0,1.75) → (0,2.8)
  const out = h.filter(([y, z]) => !(Math.abs(y) < 1e-6 && Math.abs(z) < 2.79));
  const i0 = out.findIndex(([y, z]) => Math.abs(y) < 1e-6 && z < 0);
  const notch = []; for (let k = 0; k <= 24; k++) { const a = -Math.PI / 2 + Math.PI * k / 24; notch.push([1.75 * Math.cos(a), 1.75 * Math.sin(a)]); }
  return out;
})();
function rodBeamGeo() {
  // web: the outline minus nothing (0.8 thick); rims: eye rings and edge strips (1.5 thick)
  const web = plateYZ(ROD_OUT, [circPts(1.75, 0, 0, 40), circPts(1.15, LR, 0, 32)], .8).translate(-.4, 0, 0);
  const bigEye = arcYZ(2.8, 1.75, -Math.PI / 2, Math.PI / 2, 1.5, 32).translate(-.75, 0, 0);
  const smallEye = plateYZ(circPts(1.7, LR, 0, 40), [circPts(1.15, LR, 0, 32)], 1.5).translate(-.75, 0, 0);
  // edge strips between the eyes along both tangents
  const strip = s => { const a = [1.2, s * 2.55], b = [LR - 1.3, s * 1.45], n = [0, s * .42];
    return plateYZ([a, b, [b[0], b[1] - n[1]], [a[0], a[1] - n[1] * 1.3]], [], 1.5).translate(-.75, 0, 0); };
  return mergeG([web, bigEye, smallEye, strip(1), strip(-1)]);
}
const rodBeam = rodBeamGeo();
const bushGeo = plateYZ(circPts(1.15, LR, 0, 28), [circPts(.9, LR, 0, 28)], 1.5).translate(-.75, 0, 0);
const rodShellU = shellGeo(1.75, 1.6, -Math.PI / 2, Math.PI / 2, 1.5, -.75, .2, 'a1');   // v9: tab + oil hole, two halves
const rodShellL = shellGeo(1.75, 1.6, Math.PI / 2, 3 * Math.PI / 2, 1.5, -.75, 0, 'a0');
const rodCapGeo = arcYZ(2.8, 1.75, Math.PI / 2, 3 * Math.PI / 2, 1.5, 32).translate(-.75, 0, 0);
const rodBoltGeo = boltY(1.0, .6, .38, 3.0).rotateX(Math.PI);       // from below: head under the cap
// crank: web with counterweight (a pear: journal boss r 2.7, pin boss r 1.9, a 140° fan r 4.2 opposite the pin)
// v9: the web is the arm (journal boss + pin boss) and the counterweight its own piece: the rest of the old pear, a crescent that hugs
// the journal boss (same outline as v8 when both are on)
const ARM_PTS = [...circPts(2.7, 0, 0, 48), ...circPts(1.9, RC, 0, 36)], FAN_PTS = circPts(4.2, 0, 0, 24, Math.PI - rad(70), Math.PI + rad(70));
const WEB_PTS = convex([...ARM_PTS, ...FAN_PTS]), ARM = convex(ARM_PTS);
const CW_PTS = (() => {
  const fan = new Set(FAN_PTS), n = WEB_PTS.length, i0 = WEB_PTS.findIndex((q, i) => fan.has(q) && !fan.has(WEB_PTS[(i - 1 + n) % n])), run = [];
  for (let k = 0; k < n && fan.has(WEB_PTS[(i0 + k) % n]); k++) run.push(WEB_PTS[(i0 + k) % n]);
  const J1 = WEB_PTS[(i0 - 1 + n) % n], J2 = WEB_PTS[(i0 + run.length) % n], m = ARM.length, a1 = ARM.indexOf(J1), a2 = ARM.indexOf(J2), back = [];
  for (let k = (a1 + 1) % m; k !== a2; k = (k + 1) % m) back.push(ARM[k]);
  if (a1 < 0 || a2 < 0 || back.some(q => WEB_PTS.includes(q))) throw new Error('counterweight outline');
  return [J1, ...run, J2, ...back.reverse()];
})();
const webGeo = plateYZ(ARM, [], .8), cwGeo = plateYZ(CW_PTS, [], .8);
const crankPinGeo = cylX(1.6, 2.8, 36, -1.4).translate(0, RC, 0);
// flywheel: disc with 6 windows, ring gear 48 teeth, bolts on a Ø 4.4 circle
const fwWins = []; for (let i = 0; i < 6; i++) { const a0 = i * TAU / 6 + .2, a1 = a0 + TAU / 6 - .4, p = [];
  for (let k = 0; k <= 10; k++) { const a = a0 + (a1 - a0) * k / 10; p.push([6.9 * Math.cos(a), 6.9 * Math.sin(a)]); }
  for (let k = 10; k >= 0; k--) { const a = a0 + (a1 - a0) * k / 10; p.push([3.2 * Math.cos(a), 3.2 * Math.sin(a)]); } fwWins.push(p); }
const fwDiscGeo = plateYZ(circPts(8.0, 0, 0, 120), fwWins, 1.5);
// v9: the ring gear as a blank band (r 7.98-8.1, just proud of the disc rim) and 48 teeth that grow on it one by one (NB.teeth.ringGear);
// tooth 0 on angle 0, its outline the v8 involute's (the part above r 8.04, rooted in the band)
const ringBandGeo = plateYZ(circPts(8.1, 0, 0, 144), [circPts(7.98, 0, 0, 120)], 1.2);
const RG_TOOTH = (() => { const hp = Math.PI / 48, q = involute(48, .344, { steps: 3 }).pts.filter(([y, z]) => Math.abs(Math.atan2(z, y)) <= hp + 1e-6 && Math.hypot(y, z) > 8.05)
  .sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
  const a0 = Math.atan2(q[0][1], q[0][0]), a1 = Math.atan2(q[q.length - 1][1], q[q.length - 1][0]);
  return [...q, ...[1, .5, 0].map(u => { const a = a0 + (a1 - a0) * u; return [8.04 * Math.cos(a), 8.04 * Math.sin(a)]; })]; })();
const ringToothGeo = plateYZ(RG_TOOTH, [], 1.2);
const ringGearProxy = plateYZ(circPts(8.45, 0, 0, 120), [circPts(7.98, 0, 0, 120)], 1.2);
const fwBoltGeo = boltY(.85, .55, .38, 1.6).rotateZ(-Math.PI / 2);   // v9: along x, head toward +x (on the crank flange)
// head casting: deck with the combustion dome, plug well and a flange step at 26.1; open valve chamber (outer wall);
// spring seats with pockets; tappet bores. The intake port tube grows in on its own in shot 7, in its section shape.
const VALVES = [['I', -VX, VZ, 1.5], ['E', VX, -VZ, 1.3]];         // intake left on the cam axis, exhaust right; head radius
const headGeo = (() => {
  const dome = []; for (let k = 0; k <= 12; k++) { const r = .7 + (4.0 - .7) * k / 12; dome.push([r, YH + 1.2 * Math.cos(Math.PI / 2 * r / 4.0)]); }
  const deck = latheY([...dome, [5.4, YH], [5.4, 26.1], [1.3, 26.1], [1.3, 24.6], [.7, 24.6]], 72);
  // v6: flange spot faces under the four head bolts, a parting-line band and four ribs on the valve chamber wall, a plug boss collar
  const g = [deck, tubeY(4.4, 3.8, 31.0 - 26.1, 26.1), tubeY(1.8, 1.35, 31.0 - 26.1, 26.1, 32),
    tubeY(4.75, 3.8, .4, 28.3), ribRing(4, rad(45), 4.35, 4.85, .6, 26.1 + .3, 31.0 - .5), tubeY(2.15, 1.35, .5, 26.1, 32)];
  for (const a of [225, 135, 315, 45]) g.push(cylY(1.3, .22, 28, 26.1).translate(5.0 * Math.cos(rad(a)), 0, 5.0 * Math.sin(rad(a))));
  for (const [, vx, vz] of VALVES) {
    g.push(cylY(1.75, YSEAT - 26.1, 32, 26.1).translate(vx, 0, vz), tubeY(1.75, 1.3, 1.5, YSEAT, 32).translate(vx, 0, vz),
      tubeY(2.0, 1.56, 32.6 - 30.0, 30.0, 36).translate(vx, 0, vz));
  }
  return mergeG(g);
})();
const portCurve = (vx, vz, sg) => new THREE.CatmullRomCurve3([[vx, YH + .2, vz], [vx, YH + 1.4, vz + sg * .3], [vx, 24.3, sg * 3.2], [vx, 24.6, sg * 5.6]].map(p => new THREE.Vector3(...p)));
// v14: the port tube is an open surface; for its voxel build the bake reads a copy with both ends capped (userData.solid), the tube itself is drawn as before
function portGeo(vx, vz, sg) {
  const TS = 24, RS = 20, g = new THREE.TubeGeometry(portCurve(vx, vz, sg), TS, 1.3, RS, false), P = g.attributes.position, solid = g.clone(), v = [...P.array], ix = [...g.index.array];
  for (const [ring, flip] of [[0, 0], [TS, 1]]) { const s = ring * (RS + 1), m = [0, 0, 0]; for (let i = 0; i < RS; i++) for (let j = 0; j < 3; j++) m[j] += P.array[(s + i) * 3 + j] / RS;
    const ci = v.length / 3; v.push(...m); for (let i = 1; i <= RS; i++) ix.push(ci, ...(flip ? [s + i, s + i - 1] : [s + i - 1, s + i])); }
  solid.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); solid.setIndex(ix); g.userData.solid = solid; return g;
}
// runner: tube Ø 3.8 out to 8 cm, flange 6 × 4.5 × 0.6 (extruded along z from the head side outward)
function runnerGeo(sg) {
  const s = new THREE.Shape(circle(1.9, 48).map(V2)); s.holes.push(new THREE.Path(circle(1.5, 48).reverse().map(V2)));
  const tube = new THREE.ExtrudeGeometry(s, { depth: 8, bevelEnabled: false, curveSegments: 1 }); tube.computeVertexNormals();
  const fl = new THREE.Shape([[-3, -2.25], [3, -2.25], [3, 2.25], [-3, 2.25]].map(V2)); fl.holes.push(new THREE.Path(circle(1.5, 48).reverse().map(V2)));
  const flange = new THREE.ExtrudeGeometry(fl, { depth: .6, bevelEnabled: false, curveSegments: 1 }); flange.computeVertexNormals();
  const g = mergeG([tube, flange]);
  if (sg < 0) {                                                     // v14: mirrored, so every triangle is turned back; without that its outside was drawn as a section (hatched all over)
    g.scale(1, 1, -1); const ix = g.index; if (ix) for (let k = 0; k < ix.count; k += 3) { const q = ix.getX(k); ix.setX(k, ix.getX(k + 1)); ix.setX(k + 1, q); }
    else for (const A of Object.values(g.attributes)) for (let k = 0; k < A.count; k += 3) for (let j = 0; j < A.itemSize; j++) { const u = k * A.itemSize + j, v = u + A.itemSize, q = A.array[u]; A.array[u] = A.array[v]; A.array[v] = q; }
  }
  return g;
}
const runBoltGeo = boltY(.9, .5, .34, 1.4);                         // turned to point along z where used
const hboltGeo = boltY(1.4, .9, .4, 26.1 - 6.0);
// valves: head (intake larger), seat cone, stem Ø 0.68 up to 32.6; spring 7 coils; conical retainer; split keepers; bucket
const valveGeo = rh => mergeG([cylY(rh, .3, 40, 0), new THREE.CylinderGeometry(.38, rh - .15, .8, 32).translate(0, .7, 0), cylY(.34, YSTEM - YH - .9, 16, .9)]);
const SPRING_FIT = YRET - YSEAT;                                    // 4.6 fitted
// v8: 7.5 turns, the end 0.75 turn at each end closed (pitch = the wire, dead coils that sit flat on the seat and the retainer), 6 active
// turns between; round wire with 8 sides
const springGeo = (() => { const N = 7.5, E = .75, w = .27, act = (SPRING_FIT - .26 - 2 * E * w) / (N - 2 * E), pts = [];
  const yOf = n => n < E ? .13 + n * w : n > N - E ? SPRING_FIT - .13 - (N - n) * w : .13 + E * w + (n - E) * act;
  for (let q = 0; q <= 300; q++) { const n = q / 300 * N, a = n * TAU; pts.push(new THREE.Vector3(.82 * Math.cos(a), yOf(n), .82 * Math.sin(a))); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 420, .13, 8); })();
// v8: retainer: a stepped cup (a spigot that sits inside the top coil, a flange over it) with a taper bore the keepers wedge into
const retGeo = latheY([[.31, YRET], [.7, YRET], [.7, YRET + .14], [1.05, YRET + .2], [1.05, YRET + .44], [.46, YRET + .44]], 40);
// v8: split keepers: taper half-collets with a lip at the top that stands proud of the retainer, gap 0.1 between the halves
const keepGeo = s => mergeG([new THREE.CylinderGeometry(.45, .3, .62, 16, 1, false, s ? Math.PI : 0, Math.PI).translate(0, YRET + .31, 0),
  new THREE.CylinderGeometry(.52, .52, .18, 16, 1, false, s ? Math.PI : 0, Math.PI).translate(0, YRET + .71, 0)]).translate(0, 0, s ? -.05 : .05);
const bucketGeo = mergeG([cylY(1.5, .4, 40, YSTEM), tubeY(1.5, 1.3, YSTEM - 32.0, 32.0, 40)]);
const guideGeo = tubeY(.6, .36, 4.0, YSEAT + 1.2 - 4.0, 20);
// spark plug: threaded shell + gold hex, insulator with the centre tip, L-shaped ground strap (gap 0.1 under the tip)
// v8: threaded shell with a sealing washer; hex with the crimp collar over it; ribbed ceramic insulator with its nose in the shell, a steel
// terminal nut on top, the centre electrode below
const plugShellGeo = mergeG([threadY(.7, 22.9, 24.45, .26), cylY(.98, .15, 32, 24.45)]);
const plugHexGeo = mergeG([hexY(2.1, 1.0, 24.6), cylY(.82, .28, 32, 25.6), cylY(.64, .32, 32, 25.88)]);
const plugCerGeo = (() => { const p = [[0, 22.62], [.3, 22.62], [.42, 23.6], [.42, 26.2], [.5, 26.2]];
  for (let k = 0; k < 5; k++) { const y = 26.5 + k * .42; p.push([.5, y], [.58, y + .06], [.58, y + .2], [.5, y + .26]); }
  p.push([.5, 28.9], [.36, 29.05], [0, 29.05]); return latheY(p, 32); })();
const plugTermGeo = mergeG([cylY(.2, .3, 16, 29.0), cylY(.3, .22, 16, 29.3), cylY(.22, .08, 16, 29.52), cylY(.3, .2, 16, 29.6)]);
const plugTipGeo = cylY(.125, .35, 10, 22.55);
const plugStrapGeo = mergeG([new THREE.BoxGeometry(.25, .75, .15).translate(.6, 22.65, 0), new THREE.BoxGeometry(.85, .15, .25).translate(.25, 22.375, 0)]);
const Y_GAP = 22.5;
// camshaft: tube segment Ø 2.0 per cylinder, egg lobes, towers (lower halves) and caps with a half bore, cap bolts
const lobeGeo = plateYZ(LOBE, [], 1.5);
const towerGeo = (() => { const zy = [[-2, 31.0], [2, 31.0], [2, 35]];
  for (let k = 0; k <= 16; k++) { const a = Math.PI * k / 16; zy.push([1.05 * Math.cos(a), 35 - 1.05 * Math.sin(a)]); }
  zy.push([-2, 35]); return plateYZ(zy.map(([z, y]) => [y, z]), [], 1.2); })();
const camCapGeo = (() => { const zy = [[-2, 35]];
  for (let k = 16; k >= 0; k--) { const a = Math.PI * k / 16; zy.push([1.05 * Math.cos(a), 35 + 1.05 * Math.sin(a)]); }
  zy.push([2, 35], [2, 37.2], [-2, 37.2]); return plateYZ(zy.map(([z, y]) => [y, z]), [], 1.2); })();
const camBoltGeo = boltY(.9, .55, .34, 3.2);
// timing: sprockets (16 and 32 teeth, the big one with 4 windows), bolt, links, guide rail, tensioner
const sprBoltGeo = boltY(1.3, .5, .4, 1.6).rotateZ(-Math.PI / 2);   // along x: head toward +x
// chain path (in the (y, z) plane of the chain): crank sprocket (0,0) r1, cam sprocket (35,0) r2; s from the crank on the +z side
const CH = (() => {
  const r1 = RS1, r2 = RS2, Cd = YCAM, sb = (r2 - r1) / Cd, cb = Math.sqrt(1 - sb * sb);
  const dP = [-sb, cb], dM = [-sb, -cb];                           // tangent directions from each centre, [y, z]
  const P1 = [r1 * dP[0], r1 * dP[1]], P2 = [Cd + r2 * dP[0], r2 * dP[1]], P3 = [Cd + r2 * dM[0], r2 * dM[1]], P4 = [r1 * dM[0], r1 * dM[1]];
  const aP = Math.atan2(dP[1], dP[0]), aM = Math.atan2(dM[1], dM[0]);  // angle from +y toward +z
  const L1 = Math.hypot(P2[0] - P1[0], P2[1] - P1[1]);
  const A2 = r2 * (aP - (aM + TAU) + TAU), A4 = r1 * ((aM + TAU) - aP);  // cam: over the top (+y) from +z to −z; crank: under (−y)
  const L = 2 * L1 + A2 + A4, S4 = 2 * L1 + A2, pitch = L / 80, mod = (x, m) => ((x % m) + m) % m;
  const at = s => {                                                // position and tangent direction (direction of increasing s)
    s = ((s % L) + L) % L;
    if (s < L1) { const u = s / L1; return { p: [P1[0] + (P2[0] - P1[0]) * u, P1[1] + (P2[1] - P1[1]) * u], d: [(P2[0] - P1[0]) / L1, (P2[1] - P1[1]) / L1] }; }
    s -= L1;
    if (s < A2) { const a = aP - s / r2; return { p: [Cd + r2 * Math.cos(a), r2 * Math.sin(a)], d: [Math.sin(a), -Math.cos(a)] }; }
    s -= A2;
    if (s < L1) { const u = s / L1; return { p: [P3[0] + (P4[0] - P3[0]) * u, P3[1] + (P4[1] - P3[1]) * u], d: [(P4[0] - P3[0]) / L1, (P4[1] - P3[1]) / L1] }; }
    s -= L1;
    const a = aM - s / r1; return { p: [r1 * Math.cos(a), r1 * Math.sin(a)], d: [Math.sin(a), -Math.cos(a)] };
  };
  // v8: the rollers sit in the tooth gaps. sOff puts a roller on a gap of the crank sprocket at crank angle 0 (the chain moves rad(th) * r1,
  // the sprocket turns rad(th): they stay in mesh at every th); CAM_PHASE turns the cam sprocket's teeth so its gaps meet the rollers too.
  // The pitch L / 80 is the sprockets' circular pitch (pi x module 0.4) to 0.07 %.
  const sOff = mod(S4 + r1 * (aM - Math.PI / Z1), pitch);
  const camPhase = mod(aP - (sOff - L1) / r2 - Math.PI / Z2, TAU / Z2);
  // v15: the chain moves Z1 whole links a crank turn (it was rad(th) * r1, 0.07 % off: after the film's 32 turns a third of a link at the seam)
  const travel = th => th / 360 * Z1 * pitch;
  return { L, at, L1, A2, A4, S4, P1, P2, P3, P4, pitch, sOff, camPhase, mod, travel };
})();
// v8: a roller-chain sprocket, not an involute gear: each gap is a seat of radius 0.41 (the roller is 0.36) centred on the pitch circle,
// its flanks rise from the seat to a narrow tip land 0.55 over the pitch circle. Tooth 0 on angle 0, gaps half a pitch off (as involute()).
const sprProfile = (Z, R, rs = .41, add = .55) => {
  const hp = Math.PI / Z, ds = Math.asin(rs / R), dt = ds + (hp - ds) * .6, ra = R + add, r0 = R * Math.cos(ds);
  const rOf = d => { d = Math.abs(d); if (d <= ds) return R * Math.cos(d) - Math.sqrt(Math.max(0, rs * rs - (R * Math.sin(d)) ** 2));
    if (d >= dt) return ra; return r0 + (ra - r0) * Math.sin((d - ds) / (dt - ds) * Math.PI / 2); };
  const ds_ = [];                                                  // angular samples across one gap, from the tooth before to the tooth after
  for (let k = 0; k < 2; k++) ds_.push(-hp + (hp - dt) * k / 2);
  for (let k = 0; k < 8; k++) ds_.push(-dt + (dt - ds) * k / 8);
  for (let k = 0; k < 16; k++) ds_.push(-ds + 2 * ds * k / 16);
  for (let k = 0; k < 8; k++) ds_.push(ds + (dt - ds) * k / 8);
  for (let k = 0; k < 2; k++) ds_.push(dt + (hp - dt) * k / 2);
  return { hp, rOf, ds_, rRoot: R - rs };
};
// v9: the sprockets are a blank disc out to the seat bottoms (R - rs) and Z teeth that grow on it one by one (NB.teeth). A tooth runs from
// one gap's centre to the next (tooth 0 on angle 0, the v8 outline), closed along the seat-bottom circle
const sprTooth = (Z, R) => { const { hp, rOf, ds_, rRoot } = sprProfile(Z, R), pts = [];
  for (const d of ds_) if (d >= 0) { const r = rOf(d), a = -hp + d; pts.push([r * Math.cos(a), r * Math.sin(a)]); }
  for (const d of ds_) if (d <= 0) { const r = rOf(d), a = hp + d; pts.push([r * Math.cos(a), r * Math.sin(a)]); }
  for (let k = 0; k <= 8; k++) { const a = hp - 2 * hp * k / 8; pts.push([rRoot * Math.cos(a), rRoot * Math.sin(a)]); }
  return plateYZ(pts, [], .8); };
const spr1Geo = mergeG([plateYZ(circPts(sprProfile(Z1, RS1).rRoot - .003, 0, 0, 96), [circPts(1.02, 0, 0, 32)], .8), plateYZ(circPts(1.75, 0, 0, 40), [circPts(1.02, 0, 0, 32)], .5).translate(-.5, 0, 0)]);   // + a hub boss on the back
const spr2Geo = plateYZ(circPts(sprProfile(Z2, RS2).rRoot - .003, 0, 0, 192), windows(4, 2.0, 5.2, .7, Math.PI / 4), .8).rotateX(CH.camPhase);
const spr1ToothGeo = sprTooth(Z1, RS1), spr2ToothGeo = sprTooth(Z2, RS2);
// v8: roller chain link: a pair of figure-8 side plates (two end lobes, a waisted middle) and a roller. Inner links (even k): inner plates
// close to the roller, painted a darker steel; outer links (odd k): bright outer plates outside them and the two pins, whose riveted heads
// stand 0.08 proud of the outer plates. The link's roller sits at its own s, its plates run to the next roller (+y local).
const dogbone = (P, R, w, n = 12) => {
  const pts = [], h = y => R - (R - w) * Math.sin(Math.PI * y / P);
  for (let k = 0; k <= n; k++) { const a = Math.PI / 2 + Math.PI * k / n; pts.push([R * Math.cos(a), R * Math.sin(a)]); }
  for (let k = 1; k < n; k++) { const y = P * k / n; pts.push([y, -h(y)]); }
  for (let k = 0; k <= n; k++) { const a = -Math.PI / 2 + Math.PI * k / n; pts.push([P + R * Math.cos(a), R * Math.sin(a)]); }
  for (let k = n - 1; k > 0; k--) { const y = P * k / n; pts.push([y, h(y)]); }
  return pts;
};
const linkGeo = k => {
  const P = CH.pitch, roller = cylX(.36, .8, 16, -.4);
  if (k % 2 === 0) { const pl = plateYZ(dogbone(P, .4, .28), [], .09); return mergeG([roller, pl.clone().translate(.4, 0, 0), pl.translate(-.49, 0, 0)]); }
  const pl = plateYZ(dogbone(P, .44, .31), [], .09), pin = y => cylX(.17, 1.34, 12, -.67).translate(0, y, 0);
  return mergeG([roller, pl.clone().translate(.5, 0, 0), pl.translate(-.59, 0, 0), pin(0), pin(P)]);
};
const LINK_GEO = [linkGeo(0), linkGeo(1)];
// v8: the chain is built link by link: link k lands at LINK_T[k], in path order from the bottom of the crank sprocket against s (up the
// slack side, over the cam sprocket, down the guide side), each growing in over 4 frames as it slides 0.9 cm in onto the path
const LINK_G = PACE.seed, LINK_ST = 3 * FR;
const LINK_T = (() => {
  const tr0 = CH.travel(thetaAt(CHAIN_WRAP[0])), s0 = CH.S4 + CH.A4 / 2;
  const q = Array.from({ length: 80 }, (_, k) => [k, CH.mod(s0 - (k * CH.pitch + CH.sOff - tr0), CH.L)]).sort((a, b) => a[1] - b[1]);
  const T = []; q.forEach(([k], r) => { T[k] = CHAIN_WRAP[0] + LINK_G + (CHAIN_WRAP[1] - CHAIN_WRAP[0] - LINK_G) * r / 79; }); return T;
})();
const chainBandGeo = plateYZ(hull([[0, 0, RS1 + .5], [YCAM, 0, RS2 + .5]], 60), [hull([[0, 0, RS1 - .3], [YCAM, 0, RS2 - .3]], 60).reverse()], .9);
const guideRailGeo = new THREE.BoxGeometry(.8, 22, .5);
const tensGeo = mergeG([new THREE.BoxGeometry(.7, 14, .6).translate(0, 7, 0), new THREE.BoxGeometry(.8, 10, .35).translate(0, 7.5, .45)]);
const tensBoltGeo = boltY(1.0, .5, .36, 1.2).rotateZ(-Math.PI / 2);

// ───────── build: every sub-part of every cylinder ─────────
// world travel per piece (cm): drops come from above (+y), rises from below (−y), slides along the axis they fit on
const UP = h => [0, h, 0], DOWN = h => [0, -h, 0], AX = h => [h, 0, 0], AZ = h => [0, 0, h];
const crankAsm = group();                                          // the crank (all throws + the front journal): the bench offset moves it
const cyl = [];
const camG = group();
const fwG = group(); fwG.position.set(X_FW, 0, 0);
for (let i = 0; i < 4; i++) {
  const x = XI(i), c = { i };
  const cutX0 = () => XI(i);
  const H = (id, geo, o) => { const cut = newCut(); const m = hmesh(geo, cut, o); return piece(id, i, m, { ...o, cut, cutX: o.cutX || cutX0 }); };
  // block
  H('plateF', plateGeo, { from: UP(14), size: 'L', snd: 'K-L', kit: 'block' }).obj.position.set(x - 3.75, 0, 0);
  H('plateN', plateGeo, { from: UP(14), size: 'L', snd: 'K-L', kit: 'block' }).obj.position.set(x + 2.85, 0, 0);
  const ln = H('liner', linerGeo, { from: UP(18), size: 'L', snd: 'K-L', kit: 'block' }); ln.obj.position.x = x;
  for (let k = 0; k < 4; k++) { const r = H('ring' + (k + 1), blockRingGeo, { from: UP(16 + 2 * k), size: 'L', snd: 'K-L', kit: 'block', seam: RING_H - .02 }); r.obj.position.set(x, RING_Y0 + k * RING_H, 0); r.home.copy(r.obj.position); }
  const gk = H('gasket', gasketGeo, { from: UP(10), size: 'S', snd: 'K-S', kit: 'block', fine: .3 }); gk.obj.position.x = x; gk.home.copy(gk.obj.position);
  // main caps and their bolts are bearings and fasteners, not housing: they are never cut (STYLE.md §2: cut only the housing).
  // Cut, the near cap (x + 2.85..3.75, wholly on the camera side of the plane x = xi) and its two bolts vanished entirely, and the
  // far cap stood hidden behind the crank webs, so the caps could not be read in the shot 4 close-up.
  for (const [id, sx] of [['capF', -3.75], ['capN', 2.85]]) {
    const g = group(); g.position.set(x + sx, 0, 0);
    mesh(capGeo, C.steel, { parent: g });
    piece(id, i, g, { from: DOWN(10), size: 'S', snd: 'K-M', kit: 'throw' });
  }
  // v9: the lower main shells land on their own, just before their caps (two halves round the journal)
  for (const [id, sx] of [['shellLF', -3.75], ['shellLN', 2.85]]) { const m = mesh(shellL, C.steel, {}); m.position.set(x + sx, 0, 0); piece(id, i, m, { from: DOWN(6), size: 'S', snd: 'K-S', kit: 'throw', fine: .15 }); }
  [['cbolt1', -3.3, -2.2], ['cbolt2', -3.3, 2.2], ['cbolt3', 3.3, -2.2], ['cbolt4', 3.3, 2.2]].forEach(([id, bx, bz]) => {
    const p = piece(id, i, mesh(bx > 0 ? capBoltCutGeo : capBoltGeo, C.steel, {}), { from: DOWN(8), size: 'S', snd: 'RAT', kit: 'throw', fine: .9 }); p.obj.position.set(x + bx, -2.0, bz); p.home.copy(p.obj.position); p.spin = 1; if (bx > 0) p.sectionGeo = [capBoltCutGeo, capBoltGeo]; });
  for (const [id, sx] of [['shellUF', -3.75], ['shellUN', 2.85]]) { const m = mesh(shellU, C.steel, {}); m.position.set(x + sx, 0, 0); piece(id, i, m, { from: DOWN(6), size: 'S', snd: 'K-S', kit: 'throw', fine: .15 }); }
  // piston (its group is the piece that parks at the bench; rings, pin and clips land on it)
  c.piston = group(); c.piston.position.x = x;
  mesh(pistonGeo, C.energy, { parent: c.piston, g: 'pis' + i });
  piece('piston', i, c.piston, { from: UP(10), size: 'M', snd: 'K-L', kit: 'piston', kin: true });
  // v9: five ring pieces (oil ring: expander, lower rail, upper rail; second ring; top ring), each two halves on pivots at its back
  { const rp = { ...oilParts(...G_OIL, -25), ringMid: pRing(...G_MID, 80), ringTop: pRing(...G_TOP, 20) };
    for (const id of ['ringOil', 'railLo', 'railUp', 'ringMid', 'ringTop']) {
      const [hv, psi, y0, y1] = rp[id], g = group(c.piston), wb = rad(psi + 180), hx = 3.8 * Math.cos(wb), hz = 3.8 * Math.sin(wb);
      const pv = [0, 1].map(k => { const q = group(g); q.position.set(hx, 0, hz); mesh(hv[k], C.steel, { parent: q }).position.set(-hx, 0, -hz); return q; });
      const p = piece(id, i, g, { from: UP(5), size: 'S', snd: 'RING', kit: 'piston', fine: Math.min(.3, y1 - y0) }); p.halves = pv; p.ringY0 = y0; } }
  piece('pin', i, mesh(pinGeo, C.steel, { parent: c.piston }), { from: AX(10), size: 'S', snd: 'SLIDE', kit: 'piston' });
  const cl1 = mesh(clipGeo, C.steel, { parent: c.piston }); cl1.position.x = 3.5; piece('clipN', i, cl1, { from: AX(4), size: 'S', snd: 'SNAP', kit: 'piston', fine: .15 });
  const cl2 = mesh(clipGeo, C.steel, { parent: c.piston }); cl2.position.x = -3.5; piece('clipF', i, cl2, { from: AX(-4), size: 'S', snd: 'SNAP', kit: 'piston', fine: .15 });
  // rod: its group (beam + upper shell) rises from below; bush first, then the lower shell, cap and bolts in shot 5
  c.rod = group();
  mesh(rodBeam, C.trans, { parent: c.rod, g: 'rod' + i });
  piece('rod', i, c.rod, { from: DOWN(14), size: 'M', snd: 'K-M', kit: 'piston', kin: true });
  piece('bush', i, mesh(bushGeo, C.steel, { parent: c.rod }), { from: AX(5), size: 'S', snd: 'K-S', kit: 'piston' });
  piece('rshellU', i, mesh(rodShellU, C.steel, { parent: c.rod }), { from: DOWN(5), size: 'S', snd: 'K-S', kit: 'piston', fine: .15 });   // v9: its own piece
  piece('rshellL', i, mesh(rodShellL, C.steel, { parent: c.rod }), { from: DOWN(5), size: 'S', snd: 'K-S', kit: 'piston', fine: .15 });
  piece('rodCap', i, mesh(rodCapGeo, C.trans, { parent: c.rod, g: 'rod' + i }), { from: DOWN(7), size: 'M', snd: 'K-M', kit: 'piston' });
  for (const [id, bz] of [['rbolt1', -2.3], ['rbolt2', 2.3]]) { const m = mesh(rodBoltGeo, C.steel, { parent: c.rod }); m.position.set(0, -Math.sqrt(2.8 ** 2 - 2.3 ** 2), bz); const p = piece(id, i, m, { from: DOWN(6), size: 'S', snd: 'RAT', kit: 'piston', fine: 1.0 }); p.spin = 1; }
  // crank throw: webs with counterweights and the pin turn with the crank; the journal behind the throw (the rear end piece with
  // the flywheel flange for cylinder 1, a middle journal for the others)
  c.throw = group(crankAsm); c.throw.position.x = x;
  const wF = mesh(webGeo, C.trans, { parent: c.throw, g: 'crk' + i }); wF.position.x = 1.1; piece('webF', i, wF, { from: DOWN(9), size: 'M', snd: 'K-M', kit: 'throw' });
  const wR = mesh(webGeo, C.trans, { parent: c.throw, g: 'crk' + i }); wR.position.x = -1.9; piece('webR', i, wR, { from: DOWN(9), size: 'M', snd: 'K-M', kit: 'throw' });
  // v9: the counterweights are their own pieces (the crescent of each web)
  const cF = mesh(cwGeo, C.trans, { parent: c.throw, g: 'crk' + i }); cF.position.x = 1.1; piece('cwF', i, cF, { from: DOWN(9), size: 'M', snd: 'K-M', kit: 'throw' });
  const cR = mesh(cwGeo, C.trans, { parent: c.throw, g: 'crk' + i }); cR.position.x = -1.9; piece('cwR', i, cR, { from: DOWN(9), size: 'M', snd: 'K-M', kit: 'throw' });
  piece('crankPin', i, mesh(crankPinGeo, C.trans, { parent: c.throw, g: 'crk' + i }), { from: DOWN(9), size: 'M', snd: 'K-M', kit: 'throw' });
  const jR = i === 0 ? mergeG([cylX(1.45, 6.0, 40, -7.9), cylX(2.8, .7, 48, -7.9)]) : cylX(1.45, SPAN - 3.8, 40, -SPAN + 1.9);
  piece('journalR', i, mesh(jR, C.trans, { parent: c.throw, g: 'crk' + i }), { from: i === 0 ? AX(-12) : DOWN(9), size: 'M', snd: 'SLIDE', kit: 'throw' });
  // head: casting, plug, guides, head bolts, runners and their bolts, ports in one group (it parks at its bench)
  c.head = group(); c.head.position.x = x;
  const HC = (id, geo, o) => { const cut = newCut(); const m = hmesh(geo, cut, { ...o, parent: o.parent || c.head }); return piece(id, i, m, { ...o, cut, cutX: o.cutX || (() => c.head.position.x + (o.cdx || 0)) }); };
  HC('head', headGeo, { from: UP(12), size: 'L', snd: 'K-L', kit: 'head' });
  c.plug = group(c.head);
  { const g = group(c.plug); mesh(plugShellGeo, C.steel, { parent: g }); mesh(plugHexGeo, C.energy, { parent: g, g: 'plg' + i });
    piece('plugBody', i, g, { from: UP(9), size: 'S', snd: 'K-S', kit: 'head' }); }
  { const g = group(c.plug); mesh(plugCerGeo, C.ceramic, { parent: g, g: 'cer' }); mesh(plugTermGeo, C.steel, { parent: g }); mesh(plugTipGeo, C.steel, { parent: g });
    piece('plugIns', i, g, { from: UP(9), size: 'S', snd: 'K-S', kit: 'head' }); }
  piece('plugStrap', i, mesh(plugStrapGeo, C.steel, { parent: c.plug }), { from: UP(9), size: 'S', snd: 'K-S', kit: 'head', fine: .15 });
  c.tip = new THREE.Mesh(new THREE.SphereGeometry(.42, 12, 8), new THREE.MeshBasicMaterial({ color: C.accent })); c.tip.layers.set(1); scene.add(c.tip);
  for (const [k, vx, vz] of VALVES) {
    const gd = mesh(guideGeo, C.steel, { parent: c.head }); gd.position.set(vx, 0, vz); piece('guide' + k, i, gd, { from: UP(8), size: 'S', snd: 'K-S', kit: 'head', fine: .24 });
    const sg = k === 'I' ? 1 : -1;                                 // intake runner out to +z (screen left at the shot-7 azimuth), exhaust to −z
    HC('port' + k, portGeo(vx, vz, sg), { from: UP(12), kit: 'head', size: 'S' });
    const rn = HC('runner' + k, runnerGeo(sg), { from: AZ(sg * 12), size: 'M', snd: 'K-M', kit: 'head', cdx: vx });
    rn.obj.position.set(vx, 24.6, sg * 5.3); rn.home.copy(rn.obj.position);
    [[1, -2.2], [2, 2.2]].forEach(([n, dx]) => { const b = HC('rnb' + k + n, runBoltGeo.clone().rotateX(sg * Math.PI / 2), { from: AZ(sg * 5), size: 'S', snd: 'RAT', kit: 'head', cdx: vx, fine: .9 });
      b.obj.position.set(vx + dx, 24.6 + (n === 1 ? 1.6 : -1.6), sg * 5.9); b.home.copy(b.obj.position); b.spinAx = 'z'; b.spin = 1; });
  }
  [[1, 225], [2, 135], [3, 315], [4, 45]].forEach(([n, a]) => { const b = HC('hbolt' + n, hboltGeo, { from: UP(14), size: 'S', snd: 'RAT', kit: 'head', fine: 1.4 });
    b.obj.position.set(5.0 * Math.cos(rad(a)), 26.1, 5.0 * Math.sin(rad(a))); b.home.copy(b.obj.position); b.spin = 1; });
  // valve train (positions driven by the lobes in apply())
  c.vt = {};
  const VC = { I: C.intake, E: C.exhaust }, VG = { I: 'vin', E: 'vex' };   // v6c: valve train coloured by side
  for (const [k, vx, vz, rh] of VALVES) {
    const v = mesh(valveGeo(rh), VC[k], { g: VG[k] + i }); v.position.set(x + vx, YH, vz); piece('valve' + k, i, v, { from: UP(14), size: 'M', snd: 'K-S', kit: 'valve' });
    const sp = mesh(springGeo, VC[k], { g: VG[k] + i }); sp.position.set(x + vx, YSEAT, vz); piece('spring' + k, i, sp, { from: UP(9), size: 'S', snd: 'SPR', kit: 'valve', fine: .26 });
    const rt = mesh(retGeo, VC[k], { g: VG[k] + i }); rt.position.set(x + vx, 0, vz); piece('ret' + k, i, rt, { from: UP(6), size: 'S', snd: 'SPR', kit: 'valve', fine: .4 });
    for (const s of [0, 1]) { const kp = mesh(keepGeo(s), C.steel, {}); kp.position.set(x + vx, 0, vz); piece('keep' + k + (s + 1), i, kp, { from: UP(5), size: 'S', snd: 'SNAP', kit: 'valve', fine: .3 }); }
    const bk = mesh(bucketGeo, VC[k], { g: VG[k] + i }); bk.position.set(x + vx, 0, vz); piece('bucket' + k, i, bk, { from: UP(8), size: 'S', snd: 'K-M', kit: 'valve' });
    c.vt[k] = { v, sp, rt, bk, vx, vz };
  }
  // camshaft segment: tube and two lobes turn with the cam group; towers, caps and bolts stand on the head
  const tube = mesh(cylX(1.0, 9.8, 32, -4.9), C.ctrl, { parent: camG, g: 'vlv' + i }); tube.position.x = x;
  piece('camTube', i, tube, { from: UP(10), size: 'L', snd: 'K-L', kit: 'cam' });
  if (i === 0) { c.camNose = mesh(cylX(.8, XSP + .6 - 4.9, 24, 4.9), C.ctrl, { parent: tube, g: 'vlv0' }); }
  c.lobe = [];
  for (const [k, vx] of [['I', -VX], ['E', VX]]) { const lb = mesh(lobeGeo, k === 'I' ? C.intake : C.exhaust, { parent: camG, g: (k === 'I' ? 'vin' : 'vex') + i }); lb.position.x = x + vx - .75; lb.userData.k = k;
    piece('lobe' + k, i, lb, { from: AX(k === 'I' ? -6 : 6), size: 'M', snd: 'SLIDE', kit: 'cam' }); c.lobe.push(lb); }
  for (const [id, sx] of [['towerF', -4.6], ['towerN', 3.4]]) { const p = H(id, towerGeo, { from: UP(10), size: 'L', snd: 'K-M', kit: 'cam' }); p.obj.position.set(x + sx, 0, 0); p.home.copy(p.obj.position); }
  for (const [id, sx] of [['camCapF', -4.6], ['camCapN', 3.4]]) { const p = H(id, camCapGeo, { from: UP(8), size: 'S', snd: 'K-M', kit: 'cam' }); p.obj.position.set(x + sx, 0, 0); p.home.copy(p.obj.position); }
  [['kbolt1', -4.0, -1.5], ['kbolt2', -4.0, 1.5], ['kbolt3', 4.0, -1.5], ['kbolt4', 4.0, 1.5]].forEach(([id, bx, bz]) => {
    const p = H(id, camBoltGeo, { from: UP(6), size: 'S', snd: 'RAT', kit: 'cam', fine: .9 }); p.obj.position.set(x + bx, 37.2, bz); p.home.copy(p.obj.position); p.spin = 1; });
  // working fluid
  c.balls = [];
  for (let b = 0; b < 56; b++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.44, 14, 10)); root.add(m); m.visible = false; c.balls.push(m); }
  cyl.push(c);
}
// front end of the crank (journal + sprocket nose) and the timing set: they stay at the front end (x = xEnd)
const frontG = group(crankAsm);
mesh(mergeG([cylX(1.45, 3.0, 40, 1.9), cylX(1.0, XSP + .6 - 4.9, 32, 4.9)]), C.trans, { parent: frontG, g: 'crk0' });
piece('journalF', 0, frontG, { from: AX(12), size: 'M', snd: 'SLIDE', kit: 'throw', kin: true });
// flywheel at its bench: disc, ring gear (band proxy under 12 px pitch), six bolts on the outer face
const fwDisc = mesh(fwDiscGeo, C.trans, { parent: fwG, g: 'fw' }); fwDisc.position.x = 0;
piece('fwDisc', 0, fwDisc, { from: UP(10), size: 'L', snd: 'K-L', kit: 'none' });
const ringG = group(fwG); ringG.position.x = .15;
const rgTeethG = group(ringG); mesh(ringBandGeo, C.trans, { parent: rgTeethG, g: 'fw' });
const rgTeeth = Array.from({ length: 48 }, (_, k) => { const m = mesh(ringToothGeo, C.trans, { parent: rgTeethG, g: 'fw' }); m.rotation.x = k * TAU / 48; m.userData.tc = [.6, 8.32]; return m; });
const ringProxy = mesh(ringGearProxy, C.trans, { parent: ringG, g: 'fw' });
piece('ringGear', 0, ringG, { from: UP(8), size: 'M', snd: 'K-M', kit: 'none' });
// v9: the six bolts go in from the engine side, through the crank flange (face at x -7.2) into the flywheel: the camera sees this face
// (v8 had their heads on the flywheel's outer face, which no camera angle in the film shows)
for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + TAU / 12, m = mesh(fwBoltGeo, C.steel, { parent: fwG }); m.position.set(2.2, 2.15 * Math.cos(a), 2.15 * Math.sin(a));
  const p = piece('fbolt' + (k + 1), 0, m, { from: AX(5), size: 'S', snd: 'RAT', kit: 'none', fine: .85 }); p.spin = 1; p.spinAx = 'x'; }
const spr1 = group(), spr2 = group();
mesh(spr1Geo, C.trans, { parent: spr1, g: 'chn' }); mesh(cylX(.42, .5, 12, .4), C.steel, { parent: spr1 }).position.set(0, RS1 - 1.0, 0);
mesh(spr2Geo, C.trans, { parent: spr2, g: 'chn' }); mesh(cylX(.6, .5, 12, .4), C.steel, { parent: spr2 }).position.set(0, RS2 - 1.2, 0);
// v9: the sprocket teeth, one mesh each (NB.teeth.sprCrank / sprCam); tc: the tooth's centre (x, radius) for its grow-in
const sprTeeth = { sprCrank: Array.from({ length: Z1 }, (_, k) => { const m = mesh(spr1ToothGeo, C.trans, { parent: spr1, g: 'chn' }); m.rotation.x = k * TAU / Z1; m.userData.tc = [.4, RS1 + .15]; return m; }),
  sprCam: Array.from({ length: Z2 }, (_, k) => { const m = mesh(spr2ToothGeo, C.trans, { parent: spr2, g: 'chn' }); m.rotation.x = CH.camPhase + k * TAU / Z2; m.userData.tc = [.4, RS2 + .15]; return m; }) };
piece('sprCrank', 0, spr1, { from: AX(8), size: 'M', snd: 'K-M', kit: 'none', kin: true });
piece('sprCam', 0, spr2, { from: AX(8), size: 'M', snd: 'K-L', kit: 'none', kin: true });
const sprBolt = mesh(sprBoltGeo, C.steel, { parent: spr2 }); sprBolt.position.x = .8;
{ const p = piece('sprBolt', 0, sprBolt, { from: AX(3), size: 'S', snd: 'RAT', kit: 'none', fine: 1.3 }); p.spin = 1; p.spinAx = 'x'; }
const links = []; for (let k = 0; k < 80; k++) { const m = mesh(LINK_GEO[k % 2], k % 2 ? C.steel : C.cast, { g: k % 2 ? undefined : 'lnk' }); links.push(m); }   // v8: steel, not the sprockets' blue
const chainBand = mesh(chainBandGeo, C.steel, {});
// guide rail along the tight (+z) straight, tensioner on the slack (−z) side pivoting at its lower end
const railAng = Math.atan2(CH.P2[1] - CH.P1[1], CH.P2[0] - CH.P1[0]);
const rail = mesh(guideRailGeo, C.steel, {}); piece('guideRail', 0, rail, { from: AX(6), size: 'M', snd: 'K-M', kit: 'none', kin: true });
const tensG = group(); mesh(tensGeo, C.steel, { parent: tensG }); piece('tensioner', 0, tensG, { from: AX(0), size: 'M', snd: 'K-M', kit: 'none', kin: true });
const tensBolt = mesh(tensBoltGeo, C.steel, { parent: tensG }); tensBolt.position.x = .4;
{ const p = piece('tensBolt', 0, tensBolt, { from: AX(3), size: 'S', snd: 'RAT', kit: 'none', fine: 1.0 }); p.spin = 1; p.spinAx = 'x'; }
// ball materials (shared per colour)
const ballMat = {}; for (const [k, hex] of Object.entries({ air: C.air, fuel: C.fuel, burn: C.accent, gas: C.gas })) { const { m } = material(hex, { g: 'ball' + k, inner: true, metal: 0 }); ballMat[k] = m; }
for (const c of cyl) for (const b of c.balls) { b.userData.nm = nMatPlain; b.userData.dm = dMatPlain; parts.push(b); }
for (const p of pieces) if (!p.kin) p.home.copy(p.obj.position);
// each piece's own centre (local to its object: the bounding box of its own meshes, sub-pieces left out) and the piece it sits on
root.updateMatrixWorld(true);
for (const p of pieces) {
  const inv = p.obj.matrixWorld.clone().invert(), box = new THREE.Box3(), bb = new THREE.Box3();
  const walk = o => {
    if (o !== p.obj && o.userData.piece && o.userData.piece !== p) return;
    if (o.isMesh) { o.geometry.computeBoundingBox(); bb.copy(o.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); box.union(bb); }
    for (const ch of o.children) walk(ch);
  };
  walk(p.obj); p.ctr = box.isEmpty() ? new THREE.Vector3() : box.getCenter(new THREE.Vector3());
  let q = p.obj.parent; while (q && !q.userData.piece) q = q.parent; p.up = q ? q.userData.piece : null;
}
// ───────── voxel builds (voxel.js, shots.js VOX), the light version (highlight line) and the cubes of both ─────────
const ownMeshes = p => { const out = []; const w = o => { if (o !== p.obj && o.userData.piece) return; if (o.isMesh && !o.userData.tc) out.push(o); o.children.forEach(w); }; w(p.obj); return out; };
for (const p of pieces) if (VOX[p.id] && inSection(p.id)) {
  const kit = p.cyl > 0, spec = kit ? { ...VOX[p.id], cls: 'K', cell: Math.max(1.3, VOX[p.id].cell), n: 2, burst: 2 } : VOX[p.id], g = PACE.vox[spec.cls];
  p.vox = makeVox(FS, { obj: p.obj, meshes: ownMeshes(p), spec, T: timing(g, PACE.seedHold[spec.cls], spec.cls, FR), xcl: p.cut ? p.cutX() - p.obj.getWorldPosition(new THREE.Vector3()).x : Infinity }); p.vox.spec = spec;
  if (p.vox.open > .02) throw new Error(`voxel build of ${p.id}: its mesh is not closed (${(100 * p.vox.open).toFixed(0)} % of the columns); give it userData.solid`);
}
// v17: the strip-down reads the same builds backwards; the ring gear's band, a light piece when it is built, gets one for it
for (const p of pieces) p.sv = p.vox || (p.id === 'ringGear' ? makeVox(FS, { obj: p.obj, meshes: ownMeshes(p), spec: { cls: 'K', cell: .9, seed: [.5, 0, .5], dir: [0, 1, 0], k: .8, n: 2, burst: 0 }, T: timing(PACE.vox.K, PACE.seedHold.K, 'K', FR) }) : null);
for (const p of pieces) if (p.cyl === 0 && !p.vox && inSection(p.id)) {
  const ms = ownMeshes(p); p.hl = ms.map(makeHL);
  // four points on its surface, where its landing cubes come off (picked by hash, so they never change)
  p.spots = [0, 1, 2, 3].map(k => { const m = ms[k % ms.length], a = m.geometry.attributes.position, i = Math.floor(vhash([k, p.id.length, a.count], 5) * a.count); return p.obj.worldToLocal(m.localToWorld(new THREE.Vector3().fromBufferAttribute(a, i))); });
}
for (const m of [...rgTeeth, ...sprTeeth.sprCrank, ...sprTeeth.sprCam, ...links]) m.userData.hl = makeHL(m);
// ───────── the cover: the closed engine (cover.js, shots.js coverAt) ─────────
// One piece that stands outside `pieces`, so it is in no part count, come-apart, build schedule, label or event list; its meshes are in `parts`
// (outline and shadow passes). Its voxel build is driven by coverAt(t); the pulleys turn with the crank.
const cover = { id: 'cover', ...buildCover(mesh, group) }; cover.obj.userData.piece = cover; cover.ms = ownMeshes(cover); root.updateMatrixWorld(true);
for (const m of cover.ms) { m.geometry.computeBoundingBox(); const s = m.geometry.boundingBox.getSize(new THREE.Vector3()); bakeOcc(m.geometry, Math.round(clamp(Math.max(s.x, s.y, s.z) / .33, 88, 176))); }   // finer than the default bake: the walls are thin for their length
{ const g = COVER_T.open[1] - COVER_T.open[0]; cover.vox = makeVox(FS, { obj: cover.obj, meshes: cover.ms, spec: COVER, T: timing(g, 0, COVER.cls, 2 * FR) });
  if (cover.vox.open > .02) throw new Error(`the cover: a mesh is not closed (${(100 * cover.vox.open).toFixed(0)} % of the columns)`); }
const tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), CUBES = 160, cubeGeo = new THREE.BoxGeometry(1, 1, 1);
{ const n = cubeGeo.attributes.normal, c = []; for (let i = 0; i < n.count; i++) c.push(...new THREE.Color(n.getZ(i) > .5 ? '#FFF0B8' : Math.abs(n.getY(i)) > .5 ? '#E9CB7E' : '#B98F48').toArray()); cubeGeo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
const cubeMat = new THREE.MeshBasicMaterial({ vertexColors: true }), noShadow = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const cubes = Array.from({ length: CUBES }, () => { const m = new THREE.Mesh(cubeGeo, cubeMat); m.userData = { nm: nMatPlain, dm: noShadow }; m.visible = false; scene.add(m); parts.push(m); return m; });
// when a light piece starts and when it is seated (its slide or its thread included)
const lightWin = p => { if (p.cb) return p.cb.w; const G = growWin(p); return G ? [G[0] - G[1], landOf(p).ta] : null; };
// all cubes at t, from the schedule and the hash alone. A voxel build: n drawn in (each flies to the block it becomes and arrives as that block
// pops, never before the seed has stood), burst thrown off as it completes. A light piece: three off its surface as it seats; teeth and links: one
// off every fourth / fifth.
function voxCubes(t) {
  let q = 0; const c = new THREE.Vector3(), w = new THREE.Vector3(), o = new THREE.Vector3(), ctr = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), back = new THREE.Vector3();
  camera.matrixWorld.extractBasis(right, up, back);
  const pxAt = v => 2 * camera.position.distanceTo(v) * Math.tan(rad(11)) / H;
  const put = (s, r, spin) => { if (q >= CUBES) throw new Error('voxCubes: more than ' + CUBES + ' cubes at ' + t); const m = cubes[q++]; m.visible = true; m.position.copy(c); m.scale.setScalar(s);
    m.quaternion.copy(camera.quaternion).multiply(tmpQ.setFromEuler(tmpE.set(.15 + .3 * r(8), (r(6) < .5 ? -1 : 1) * (.15 + .3 * r(7)), (r(9) - .5) * .5 + spin * (r(7) - .5) * 1.2))); };
  const out = (a, r) => o.copy(right).multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a)).addScaledVector(back, .5 + .5 * r(5));
  // thrown off w at ta: out fast, slows, falls a little, shrinks away
  const off = (ta, r, a, px, size, reach, life) => { const u = (t - ta) / life; if (u < 0 || u >= 1) return; out(a, r); c.copy(w).addScaledVector(o, reach * (.2 + .8 * (1 - (1 - u) ** 2)) * px).addScaledVector(up, -.4 * reach * u * u * px); put(size * px * Math.min(1, (1 - u) * 2.2), r, t - ta); };
  // the cover's cubes: the same build, read backwards while it opens (so they fly off) and forwards while it closes
  const cv = TEST().cover ?? coverAt(t); if (cv && cv.g) { const V = cover.vox, { e, g } = cv, sp = COVER; cover.obj.localToWorld(ctr.copy(V.ctr));
    const px = pxAt(ctr); for (let k = 0; k < sp.n; k++) { const r = j => vhash([k, j, V.cells.length], 9), cell = V.skin[Math.floor(r(0) * V.skin.length)];
      const ta = Math.max(V.tOf(cell), .12) * g, life = Math.min((8 + 5 * r(3)) * FR, ta - .02), u = (e - ta + life) / life; if (u < 0 || u >= 1) continue;
      cover.obj.localToWorld(w.set(cell[0] + .5, cell[1] + .5, cell[2] + .5).applyMatrix4(V.l2o)); const a = Math.atan2(w.clone().sub(ctr).dot(up), w.clone().sub(ctr).dot(right)) + (r(1) - .5) * 1.5;
      out(a, r); c.copy(w).addScaledVector(o, (40 + 75 * r(4)) * sp.kit * px * (1 - u * u * (.35 + .65 * u))); put((9 + 6 * r(2)) * px * Math.min(1, .4 + u * 4), r, e); } }
  for (const p of pieces) {
    if (!p.obj.visible) continue;
    if (t < p.sw[1]) {                                             // the strip-down: two a piece fly off, as the cover's do
      if (!p.sv || t < p.sw[0] - .1) continue;
      const V = p.sv, g = p.sw[1] - p.sw[0], e = p.sw[1] - t; p.obj.localToWorld(ctr.copy(V.ctr)); const px = pxAt(ctr);
      for (let k = 0; k < 2; k++) {
        const r = j => vhash([k, j, V.cells.length + p.cyl], 9), cell = V.skin[Math.floor(r(0) * V.skin.length)], ta = Math.max(V.tOf(cell), .4) * g, life = Math.min((4 + 3 * r(3)) * FR, ta - .02), u = (e - ta + life) / life; if (u < 0 || u >= 1) continue;
        p.obj.localToWorld(w.set(cell[0] + .5, cell[1] + .5, cell[2] + .5).applyMatrix4(V.l2o)); out(Math.atan2(w.clone().sub(ctr).dot(up), w.clone().sub(ctr).dot(right)) + (r(1) - .5) * 1.5, r);
        c.copy(w).addScaledVector(o, (26 + 40 * r(4)) * px * (1 - u * u * (.35 + .65 * u))); put((7 + 5 * r(2)) * px * Math.min(1, .3 + u * 3), r, e);
      }
      continue;
    }
    if (p.vox) {
      const V = p.vox, [te, g] = growWin(p) || [1e9, 1], sp = V.spec, t0 = te - g; if (t < t0 || t > te + .6) continue;
      p.obj.localToWorld(ctr.copy(V.ctr)); const px = pxAt(ctr), kit = p.cyl > 0 ? .7 : 1;
      for (let k = 0; k < sp.n + sp.burst; k++) {
        const r = j => vhash([k, j, V.cells.length], 9), cell = V.skin[Math.floor(r(0) * V.skin.length)];
        p.obj.localToWorld(w.set(cell[0] + .5, cell[1] + .5, cell[2] + .5).applyMatrix4(V.l2o));
        const a = Math.atan2(w.clone().sub(ctr).dot(up), w.clone().sub(ctr).dot(right)) + (r(1) - .5) * 1.5, size = (9 + 6 * r(2)) * kit;
        if (k < sp.n) {
          const tc = V.tOf(cell), ta = t0 + Math.max(tc, V.hold + .12) * g, life = Math.min((8 + 5 * r(3)) * FR, ta - t0 - .6 * V.hold * g), u = (t - ta + life) / life; if (u < 0 || u >= 1) continue;
          out(a, r); c.copy(w).addScaledVector(o, (40 + 75 * r(4)) * kit * px * (1 - u * u * (.35 + .65 * u))); put(size * px * Math.min(1, .4 + u * 4), r, t - t0);
        } else off(te, r, a, px, size, (60 + 80 * r(4)) * kit, (7 + 5 * r(3)) * FR);
      }
    } else if (p.hl) {
      const L = t >= p.sw[1] && lightWin(p); if (!L || t < L[1] || t > L[1] + .5) continue;
      p.obj.localToWorld(ctr.copy(p.ctr)); const px = pxAt(ctr);
      for (let k = 0; k < 3; k++) { const r = j => vhash([k, j, p.id.charCodeAt(0) * 7 + p.id.length * 131 + p.id.charCodeAt(p.id.length - 1)], 9); p.obj.localToWorld(w.copy(p.spots[k]));
        off(L[1], r, Math.atan2(w.clone().sub(ctr).dot(up), w.clone().sub(ctr).dot(right)) + (r(1) - .5), px, 6 + 4 * r(2), 26 + 30 * r(4), (6 + 4 * r(3)) * FR); }
    }
  }
  if (t >= STRIP_T.end) for (const [list, T, every, loc] of [...Object.entries({ ringGear: rgTeeth, ...sprTeeth }).map(([k, l]) => [l, NB.teeth[k], 4, 1]), [links, LINK_T, 5, 0]]) list.forEach((m, k) => {
    if (k % every || !m.visible || t < T[k] || t > T[k] + .5) return; const r = j => vhash([k, j, every], 11);
    if (loc) { const [cx, rc] = m.userData.tc, a = m.rotation.x; m.parent.localToWorld(w.set(cx, rc * Math.cos(a), rc * Math.sin(a))); m.parent.localToWorld(ctr.set(cx, 0, 0)); } else { m.getWorldPosition(w); ctr.set(w.x, clamp(w.y, 0, YCAM), 0); }
    off(T[k], r, Math.atan2(w.clone().sub(ctr).dot(up), w.clone().sub(ctr).dot(right)) + (r(1) - .5), pxAt(w), 6 + 3 * r(2), 22 + 24 * r(4), (6 + 3 * r(3)) * FR); });
  for (; q < CUBES; q++) cubes[q].visible = false;
}
// v9: the pieces built step by step in film time (shots.js NB): cylinder 1 only (the shot-12 kits land whole, as before)
const BOLT_RISE = { hbolt: 1.2, cbolt: .9, rbolt: .9, fbolt: .7, kbolt: .8, rnb: .8, sprBolt: .7, tensBolt: .7 };
for (const p of pieces) if (p.cyl === 0) {
  const r = NB.ring[p.id], b = NB.bolt[p.id], k = NB.keeper[p.id];
  if (r) p.cb = { kind: 'ring', w: r, rise: 3.22 + .5 - p.ringY0 };
  else if (b) { const l = Math.hypot(...p.from); p.cb = { kind: 'bolt', w: b, dir: p.from.map(v => v / l), rise: BOLT_RISE[p.id.replace(/\d+$/, '').replace(/^rnb[IE]$/, 'rnb')] ?? .8 }; }
  else if (k) p.cb = { kind: 'keeper', w: k, side: /1$/.test(p.id) ? 1 : -1 };
}
// v13, the section rule (shots.js SECTION): the pieces that stand wholly on the camera side of their cut plane are gone while the section is
// open, in every cylinder and in the schedule alike. The geometry decides; the table the schedule reads must say the same.
for (const p of pieces) if (p.cut) {
  const b = new THREE.Box3().setFromObject(p.obj), xc = p.cutX(), x = [b.min.x - xc, b.max.x - xc], h = HOUSING[p.id];
  if (!h || Math.abs(h[0] - x[0]) > .06 || Math.abs(h[1] - x[1]) > .06) throw new Error(`shots.js HOUSING.${p.id} is ${h}, the geometry says ${x.map(v => v.toFixed(2))}`);
  p.gone = !inSection(p.id);
}
// v17, the strip-down of shot 1 (shots.js STRIP): when each piece leaves, and its calm lift (a piece on another one is carried by it)
for (const p of pieces) { p.sw = stripWin(p.id, p.cyl); p.lift = p.up ? [0, 0, 0] : STRIP[p.sw[2]].up; }
for (const p of pieces) if (!p.gone) {
  if (p.up && p.up.sw[1] < p.sw[1] - 1e-6) throw new Error(`strip: ${p.id} outlives ${p.up.id}, which carries it`);
  if (p.sw[1] > STRIP_T.end) throw new Error(`strip: ${p.id} is still there at STRIP_T.end`);
  if (p.cyl === 0 && BUILD[p.id] != null && BUILD[p.id] - (GROW[p.id] || 1.5) < p.sw[1]) throw new Error(`strip: ${p.id} is built again before it is gone`);
}
// how much of a piece is left: 1 until its turn, 0 when it is gone
const leftOf = (p, t) => clamp((p.sw[1] - t) / (p.sw[1] - p.sw[0]));
const TEETH_OFF = Object.fromEntries(STRIP.flatMap(l => Object.entries(l.teeth || {}).map(([k, w]) => [k, STRIP_RUN(l, w)]))), LINKS_OFF = STRIP.filter(l => l.links).map(l => STRIP_RUN(l, l.links))[0];
// a run of small pieces leaving one after the other: the size of number u (0..1 along the run) at t, each 4 frames from full to a dot
const runLeft = ([a, b], u, t) => { const s = a + u * (b - a - 4 * FR), v = clamp((t - s) / (4 * FR)); return v >= 1 ? 0 : 1 - .95 * ease(v); };

// soft contact shadow on the plinth
let shadow = null;
if (!BASE) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const x = cv.getContext('2d');
  x.filter = 'blur(26px)'; x.fillStyle = 'rgba(30,18,10,.55)'; x.fillRect(120, 70, 784, 116);
  shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
  shadow.layers.set(1); scene.add(shadow);
}
// grid floor: purple lines on the dark ground, fading into it with distance
const floor = (() => {
  const mat = new THREE.ShaderMaterial({ transparent: false, depthWrite: true,
    uniforms: { ...LU, gcol: { value: new THREE.Color(C.grid) }, bg: { value: new THREE.Color(C.ground) }, on: { value: BASE ? 0 : 1 }, ctr: { value: new THREE.Vector3() } },
    vertexShader: `varying vec3 vW; void main(){ vec4 wp = modelMatrix * vec4(position, 1.); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform vec3 gcol, bg, ctr; uniform float on; varying vec3 vW;
      ${SHADOW_GLSL}
      void main(){
        vec2 p = vW.xz / 9.; vec2 f = abs(fract(p - .5) - .5) / fwidth(p);
        float l = 1. - min(min(f.x, f.y) / 1.7, 1.);
        float fade = 1. - smoothstep(60., 330., distance(vW.xz, ctr.xz));
        vec3 c = mix(bg, gcol, l * fade * on);
        float sh = 1. - shadowVis(vW, vec3(0., 1., 0.), 0.);
        gl_FragColor = vec4(mix(c, c * vec3(.52, .50, .66), sh * .85), 1.);
      }` });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), mat); g.position.y = FLOOR_Y; g.layers.set(1); scene.add(g); return g;
})();

// ───────── time → pose ─────────
const cycA = (i, th) => { let p = (th - OFF[i]) % 720; if (p < 0) p += 720; return p; };
function seeded(i, b, k) { const s = Math.sin((i * 131 + b * 17.3 + k * 91.7) * 12.9898) * 43758.5453; return s - Math.floor(s); }
// a landing (SCRIPT.md v4 "Assembly"): every piece grows in at its place. grow(t, ta, g, st) is the scale at t (null before it
// appears): from 5 % (a dot of the part's colour) at ta - g, an overshoot ease (back-out) up to about 112 %, full size exactly on the
// landing time ta, then one small bounce under 100 % over st seconds. Lengths: shots.js PACE, by size class.
const BACK = 1.9;                                                  // back-out overshoot constant: peak about 1.12
const backOut = u => 1 + (BACK + 1) * (u - 1) ** 3 + BACK * (u - 1) ** 2;
export function grow(t, ta, g, st) {
  if (t < ta - g) return null;
  if (t < ta) { const u = (t - (ta - g)) / g; return .05 + .95 * backOut(u); }
  if (t < ta + st) { const v = (t - ta) / st; return 1 - .035 * Math.sin(Math.PI * v) * (1 - v); }
  return 1;
}
// when a piece lands: cylinder 1 from the build schedule, the others as shot-12 kits
function landOf(p) {
  if (p.cyl === 0) {
    if (p.cb) return null;                                         // v9: built step by step in film time (customPose)
    const ta = BUILD[p.id]; if (ta == null) return null;
    return { ta, fall: GROW[p.id], settle: PACE.bounce };
  }
  if (p.kit == null || KIT_STEP[p.kit] == null) return null;
  const on = p.up && p.up.cyl === p.cyl && VOX[p.up.id] ? PACE.step : 0;                                // a small piece lands a step after the voxel-built part it sits on
  const ta = KITS[p.cyl] + KIT_STEP[p.kit] * FR + on; return { ta, fall: kitGrow(p.id), settle: PACE.bounce };
}
const xEndAt = t => { if (t < STRIP_T.end) return XI(3); let x = XEND[0][1]; for (let k = 0; k < XEND.length; k += 2) x += (XEND[k + 1][1] - XEND[k][1]) * ease((t - XEND[k][0]) / (XEND[k + 1][0] - XEND[k][0])); return x; };   // v16: one eased slide a kit
function benchOff(name, t) {
  const b = BENCH[name]; if (t < STRIP_T.end || !b) return [0, 0, 0];
  const [m0, m1] = b.move, o = b.off;
  const h = b.over ? 1 - ease((t - b.over[0]) / (b.over[1] - b.over[0])) : 1;   // v15: the head goes over the bore first, on its own words
  if (b.hover) { const u = t < m0 ? 1 : 1 - ease((t - m0) / (m1 - m0)), w = b.hover; if (t < m1) return o.map((v, j) => (w[j] + (v - w[j]) * h) * u); }   // v16: down to a hover point, then home
  if (t < m0) return [o[0] * h, o[1], o[2] * h];
  if (t < m1) {
    const e = ease((t - m0) / (m1 - m0)); return [o[0] * h, o[1], o[2] * h].map(v => v * (1 - e));
  }
  if (t < m1 + PACE.bounce) { const s = (t - m1) / PACE.bounce, k = -.04 * Math.sin(Math.PI * s) * (1 - s); return [b.over ? 0 : o[0], o[1], b.over ? 0 : o[2]].map(v => v * k); }
  return [0, 0, 0];
}
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
function ancAngle(o) { let a = 0; for (let q = o.parent; q && q !== scene; q = q.parent) a += q.rotation.x; return a; }
const tmpV = new THREE.Vector3(), tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
// offset (world) of a piece at t, or null when it is not in the picture
function offsetOf(p, t) {
  const L = landOf(p);
  if (t < p.sw[1]) {                                               // shot 1: the finished engine, until the strip-down takes this piece
    const v = 1 - leftOf(p, t), e = ease(v); if (!v) return [0, 0, 0];
    if (p.spin) { const l = Math.hypot(...p.from); return p.from.map((q, j) => q / l * .8 * v + p.lift[j] * e); }   // a bolt backs out
    return p.lift.map(q => q * e);
  }
  if (!L) return null;
  const S = p.cyl === 0 && SLIDES[p.id];
  if (S) {                                                         // grows beside its place, then slides in (eased)
    const [m0, m1] = S.move; if (t < S.at - GROW[p.id]) return null;
    return S.off.map(v => v * (1 - ease((t - m0) / (m1 - m0))));
  }
  return t >= L.ta - L.fall ? [0, 0, 0] : null;                   // it grows in at its place (growWin() below): no travel
}
// when a piece grows: [end of the growth, its length, its bounce] (a sliding part grows before its slide, the rest end on the landing)
function growWin(p) {
  const L = landOf(p); if (!L) return null;
  const S = p.cyl === 0 && SLIDES[p.id];
  return S ? [S.at, L.fall, L.settle] : [L.ta, L.fall, L.settle];
}
// v9: the pose of a piece built step by step (shots.js NB), from film time tn; null before it appears
function customPose(p, tn) {
  const c = p.cb, [t0, ta] = c.w, g = PACE.seed;
  if (tn < t0) return null;
  if (c.kind === 'bolt') {                                         // grows raised over its hole, turns down its thread, the last 2 frames torque only
    const tot = BOLT_W * (ta - t0 - g), tq = BOLT_W * PACE.torque, rem = clamp(BOLT_W * (ta - tn), 0, tot), fr = clamp((rem - tq) / (tot - tq));
    return { off: c.dir.map(v => v * c.rise * fr), gs: grow(tn, t0 + g, g, 0), rot: rad(rem) };
  }
  if (c.kind === 'keeper') { const e = ease((tn - t0 - g) / (ta - t0 - g)); return { off: [c.side * 1.1 * (1 - e), 0, 0], gs: grow(tn, t0 + g, g, 0) }; }
  // ring: grows spread open over the crown, slides down to its groove (eased), snaps shut over the last 2 frames
  const sn = PACE.snap, e = ease((tn - t0 - g) / (ta - sn - t0 - g)), open = tn < ta - sn ? 1 : clamp((ta - tn) / sn);
  return { off: [0, c.rise * (1 - e), 0], gs: grow(tn, t0 + g, g, 0), open };
}
// v9: gear teeth of a sweep (NB.teeth): tooth k grows over TOOTH_G about its own centre, rising 0.25 cm out of the rim into place
// off: the strip-down's run over them
function teethPose(list, T, tn, all, off) {
  list.forEach((m, k) => {
    const sc = off && tn >= off[0] ? runLeft(off, k / (list.length - 1), tn) || null : all ? 1 : grow(tn, T[k], TOOTH_G, 2 * FR);
    m.visible = sc != null; if (sc == null) return;
    const [cx, rc] = m.userData.tc, a = m.rotation.x, lift = all ? 0 : .25 * clamp((T[k] - tn) / TOOTH_G), r = (1 - sc) * rc + lift;
    m.scale.setScalar(sc); m.position.set((1 - sc) * cx, r * Math.cos(a), r * Math.sin(a));
  });
}
const PLINTH_IN = [STRIP_T.end - .75, STRIP_T.end + .25];
function apply(t, sh) {                                         // t: film time (every pose runs on the one film clock)
  const th = TEST().th ?? thetaAt(t), xEnd = xEndAt(t), phaseA = t < STRIP_T.end;
  const cyls = sh.cyls;
  // shot 12's bump: the lone cylinder and its plinth hop on each of the two knocks (on "bumpy"), 3 frames up, settled by 0.2 s
  const hop = (sh.bump ? [sh.bump, sh.bump + .25] : []).reduce((h, a) => { const s = (t - a) / .2; return s >= 0 && s < 1 ? h + .35 * Math.sin(Math.PI * s) * (1 - s) : h; }, 0);
  root.position.y = hop;
  // kinematic homes: crank, rods, pistons, cam, flywheel, sprockets, benches
  crankAsm.position.set(...benchOff('crank', t));
  frontG.position.set(xEnd, 0, 0); frontG.rotation.x = rad(th);
  camG.position.set(...add3([0, YCAM, 0], benchOff('cam', t))); camG.rotation.x = rad(th / 2);
  // the flywheel slides onto the flange and takes the crank's turn from FW_AT on
  fwG.position.set(...add3([X_FW, 0, 0], benchOff('flywheel', t))); fwG.rotation.x = rad(phaseA ? th : thetaAt(Math.max(t, FW_AT)));
  spr1.position.set(xEnd + XSP - .4, 0, 0); spr1.rotation.x = rad(th);
  spr2.position.set(xEnd + XSP - .4, YCAM, 0); spr2.rotation.x = rad(th / 2);
  const P = { yp: [], pin: [] };
  for (const c of cyl) {
    const i = c.i, x = XI(i), a = rad(th + PHI[i]), yc = RC * Math.cos(a), zc = RC * Math.sin(a);
    const yp = yc + Math.sqrt(LR * LR - zc * zc);
    c.throw.rotation.x = a;
    const pb = i === 0 ? benchOff('piston', t) : [0, 0, 0];
    c.piston.position.set(x + pb[0], yp + pb[1], pb[2]);
    c.rod.position.set(x, yc, zc); c.rod.rotation.x = Math.atan2(-zc, yp - yc);
    c.head.position.set(...add3([x, 0, 0], i === 0 ? benchOff('head', t) : [0, 0, 0]));
    // the plug screws in at the rate of every bolt and seats
    const su = phaseA || i > 0 ? 1 : clamp((t - PLUG_SCREW[0]) / (PLUG_SCREW[1] - PLUG_SCREW[0]));
    c.plug.position.y = .5 * (1 - su); c.plug.rotation.y = -rad(BOLT_W * (PLUG_SCREW[1] - PLUG_SCREW[0])) * su;
    c.lobe.forEach(l => { const ph = l.userData.k === 'I' ? -OFF[i] / 2 - 45 : -OFF[i] / 2 + 45; l.rotation.x = rad(ph); l.userData.ang = rad(th / 2 + ph); });
    P.yp[i] = yp + pb[1]; P.pin[i] = [x, yc, zc];
  }
  rail.position.set(xEnd + XSP, (CH.P1[0] + CH.P2[0]) / 2, (CH.P1[1] + CH.P2[1]) / 2 + .75); rail.rotation.x = railAng;
  cyl[0].camNose.position.x = xEnd;
  root.updateMatrixWorld(true);
  // pieces: visibility, landing offset (world → local through the parents' turn about x), cut, distance merge
  const ppc = d => H / (2 * d * Math.tan(rad(11)));               // px per cm at distance d (fov 22)
  const camPos = camera.position;
  for (const p of pieces) {
    const inShot = t < p.sw[1] || p.cyl === 0 || cyls.includes(p.cyl);
    const strip = t < p.sw[1], cp = p.cb && !strip ? customPose(p, t) : undefined;   // v9: a step-by-step piece
    const off = p.gone ? null : cp !== undefined ? (cp ? cp.off : null) : inShot ? offsetOf(p, t) : null;
    p.obj.visible = off != null;
    p.off = off; p.obj.scale.set(1, 1, 1); p.gs = 1; p.sq = 0;
    if (p.halves) { p.halves[0].rotation.y = 0; p.halves[1].rotation.y = 0; }
    if (off == null) continue;
    if (cp) { p.gs = cp.gs; if (p.halves && cp.open) { p.halves[0].rotation.y = RING_OPEN * cp.open; p.halves[1].rotation.y = -RING_OPEN * cp.open; } }
    else {
      if (strip && !p.sv) p.gs = 1 - .95 * ease(1 - leftOf(p, t));   // a light piece shrinks to a dot
      const G = strip ? null : growWin(p), g = G ? grow(t, ...G) : null;
      if (g != null && !(p.up && !p.up.vox && growWin(p.up) && growWin(p.up)[0] === G[0])) {   // a kit piece on a parent growing with it: the parent's growth only
        p.gs = p.vox && t < G[0] ? 1 : g;                          // a voxel build has its full size from the first block on
        if (p.size === 'L' && t >= G[0] && t < G[0] + G[2]) { const v = (t - G[0]) / G[2]; p.sq = .06 * Math.sin(Math.PI * v) * (1 - v); }   // large parts squash a little on the settle
      }
    }
    const base = p.kin ? p.obj.position.clone() : p.home.clone();
    const ang = ancAngle(p.obj), v = new THREE.Vector3(...off).applyAxisAngle(new THREE.Vector3(1, 0, 0), -ang);
    p.obj.position.copy(base.add(v));
    if (cp && cp.rot != null) {                                    // v9: a bolt turning down its thread
      if (p.spinAx === 'x') p.obj.rotation.x = cp.rot; else if (p.spinAx === 'z') p.obj.rotation.z = cp.rot; else p.obj.rotation.y = cp.rot;
    } else if (p.spin) { const L = landOf(p), r = strip ? rad(BOLT_W * Math.max(0, t - p.sw[0])) : L && !phaseA ? rad(BOLT_W * Math.max(0, L.ta + PACE.bounce - t)) : 0;   // a kit's bolts turn at the rate of every bolt (v15: not in shot 1, where they are seated)
      if (p.spinAx === 'x') p.obj.rotation.x = r; else if (p.spinAx === 'z') p.obj.rotation.z = r; else p.obj.rotation.y = r; }
  }
  // kinematic pieces whose base moved: groups set above already include the kinematics (piston, rod, sprockets, front, rail)
  // the section (v13): open on every housing piece from the frame it appears to the last one (v15: shot 14 no longer closes it)
  for (const p of pieces) if (p.cut) { const xc = p.cutX(); p.cut.on.value = 1; p.cut.xc.value = xc; p.cut.pl.constant = xc; }
    else if (p.sectionGeo) p.obj.geometry = p.sectionGeo[0];
  // valve train: lift from the real lobe once the cam is in; the spring kit: retainer presses the spring, keepers drop, it locks
  for (const c of cyl) {
    const i = c.i, x = XI(i);
    const camIn = phaseA || (i === 0 ? t >= CAM_RUN : byId.camTube[i].obj.visible && t >= KITS[i] + KIT_STEP.cam * FR);
    for (const [q, k] of [[0, 'I'], [1, 'E']]) {
      const vt = c.vt[k], low = lobeLow(c.lobe[q].userData.ang), lift = camIn ? Math.max(0, (YCAM - R0) - (YCAM + low)) : 0;
      const o = id => byId[id][i].off;                              // world offsets (all straight down/up: no parent turn)
      const ov = o('valve' + k), osp = o('spring' + k), ort = o('ret' + k), obk = o('bucket' + k);
      const [p0, p1, r0, r1] = SPRING_LOCK[k];                     // pressed down p0-p1, let go onto the keepers r0-r1 (cylinder 1 in shot 7)
      // v15: the valve hangs open by HANG until its spring is let go. The spring snaps (u squared: it starts slow and hits the seat at speed);
      // the retainer takes up the .4 cm to the keepers first, then carries the valve up with it
      const kitted = !phaseA && i === 0, snap = kitted && t >= r0 ? Math.min(1, (t - r0) / (r1 - r0)) ** 2 : 0, low1 = .4 + HANG;
      const [s0, s1] = SLIDES['valve' + k].move, hang = kitted && t < r1 ? (t < r0 ? HANG * ease((t - s0) / (s1 - s0)) : Math.min(HANG, low1 * (1 - snap))) : 0;
      if (ov) vt.v.position.y = YH - lift + ov[1] - hang;
      // retainer: lands on the free spring top, presses down, then rises onto the keepers (cylinder 1 in shot 7)
      let rY = 0;
      if (kitted && t < r1) {
        if (t < p0) rY = 2.0 + (ort ? ort[1] : 0);
        else if (t < r0) rY = 2.0 - (2.0 + low1) * ease((t - p0) / (p1 - p0));
        else rY = -low1 * (1 - snap);
      } else if (ort) rY = ort[1];
      if (ort) vt.rt.position.y = rY - lift;
      for (const s of [1, 2]) { const kp = byId['keep' + k + s][i]; if (kp.off) kp.obj.position.y = kp.off[1] - lift - hang; }
      if (obk) vt.bk.position.y = obk[1] - lift;
      // spring: seat fixed; top under the retainer (or free 6.6 before the retainer lands)
      if (osp) { const free = !vt.rt.visible || (!phaseA && i === 0 && t < SPRING_LOCK[k][0]);
        vt.sp.position.y = YSEAT + osp[1]; vt.sp.scale.y = free ? 6.6 / SPRING_FIT : Math.max(.3, (YRET + rY - lift - (YSEAT + osp[1])) / SPRING_FIT); }
    }
  }
  // the timing chain: links at fixed pitch along the path, moving with the crank sprocket (rollers in the tooth gaps, CH.sOff);
  // v8: in shot 9 it is built link by link (LINK_T): each link grows in about its own centre while it slides 0.9 cm in onto the path
  const chainOn = phaseA || t >= CHAIN_WRAP[0];
  const travel = CH.travel(th), cx = xEnd + XSP;
  const off = phaseA && t >= LINKS_OFF[0];                         // the strip-down: link by link along the loop
  const building = !phaseA && t < CHAIN_WRAP[1] + LINK_ST;
  const pitchPx = CH.pitch * ppc(camPos.distanceTo(tmpV.set(cx, 17, 0)));
  const proxy = pitchPx < 12 && chainOn && !off && !building;
  links.forEach((m, k) => {
    const sk = CH.mod(k * CH.pitch + CH.sOff - travel, CH.L), st = CH.at(sk), nx = CH.at(sk + CH.pitch);
    let vis = chainOn && !proxy, sc = 1, lift = 0;
    if (vis && off) { sc = runLeft(LINKS_OFF, 1 - sk / CH.L, t); vis = sc > 0; }
    if (vis && building) { const g = grow(t, LINK_T[k], LINK_G, LINK_ST); if (g == null) vis = false; else { sc = g; lift = .9 * clamp((LINK_T[k] - t) / LINK_G); } }
    m.visible = vis; if (!vis) return;
    const dy = nx.p[0] - st.p[0], dz = nx.p[1] - st.p[1], phi = Math.atan2(dz, dy), hp = CH.pitch / 2;
    const yc = clamp(st.p[0], 0, YCAM), oy = st.p[0] - yc, oz = st.p[1], on = Math.hypot(oy, oz) || 1;   // outward: away from the sprocket centre line
    m.rotation.x = phi; m.scale.setScalar(sc);
    m.position.set(cx, st.p[0] + (1 - sc) * hp * Math.cos(phi) + lift * oy / on, st.p[1] + (1 - sc) * hp * Math.sin(phi) + lift * oz / on);
  });
  chainBand.visible = proxy; chainBand.position.set(cx - .45, 0, 0);
  // tensioner: swings in against the slack side; pivot at its lower end
  { const piv = [CH.P4[0] + 1.0, CH.P4[1] - .8], sw = phaseA ? 1 : clamp((t - TENS_SWING[0]) / (TENS_SWING[1] - TENS_SWING[0]));
    tensG.position.set(cx, piv[0], piv[1]); const base = Math.atan2(CH.P3[1] - CH.P4[1], CH.P3[0] - CH.P4[0]);
    tensG.rotation.x = base + rad(-28) * (1 - ease(sw)); }
  // grow-in: scale each growing piece about the centre of its own meshes, so it swells out of a dot at its place (squash: y down,
  // x and z out); the position is corrected so that centre stays put
  for (const p of pieces) {
    if (!p.obj.visible || (p.gs === 1 && !p.sq)) continue;
    const o = p.obj, sc = o.scale;
    tmpA.copy(p.ctr).multiply(sc);
    sc.set(sc.x * (p.gs + p.sq / 2), sc.y * (p.gs - p.sq), sc.z * (p.gs + p.sq / 2));
    tmpA.sub(tmpB.copy(p.ctr).multiply(sc)).applyQuaternion(o.quaternion);
    o.position.add(tmpA);
  }
  // ring gear teeth swap to a band under 12 px pitch; fine parts lose their outline under 12 px (distance-merge rule)
  { const d = camPos.distanceTo(fwG.getWorldPosition(tmpV)), T = NB.teeth.ringGear, bld = !phaseA && t < Math.max(...T) + TOOTH_G, sm = 1.08 * ppc(d) < 12 && !bld;
    rgTeethG.visible = !sm; ringProxy.visible = sm; teethPose(rgTeeth, T, t, phaseA || !bld, phaseA && TEETH_OFF.ringGear); }
  for (const k of ['sprCrank', 'sprCam']) { const T = NB.teeth[k]; teethPose(sprTeeth[k], T, t, phaseA || t >= T[T.length - 1] + TOOTH_G, phaseA && TEETH_OFF[k]); }   // v9
  for (const p of pieces) {
    if (!p.obj.visible || p.fine >= 99) continue;
    const merge = p.fine * ppc(camPos.distanceTo(p.obj.getWorldPosition(tmpV))) < 12;
    p.obj.traverse(o => { if (o.isMesh) o.userData.merge = merge; });
  }
  // v14: the highlight. Light pieces: on from their first frame to their seat, then it fades; a merged piece keeps its line only while it is lit
  for (const p of pieces) if (p.hl) {
    const L = t >= p.sw[1] && p.obj.visible ? lightWin(p) : null, hs = L && t >= L[0] ? clamp(1 - (t - L[1]) / PACE.voxFade) : 0;
    if (!hs && !p.lit) continue; p.lit = hs > 0; const ms = ownMeshes(p), mg = ms[0].userData.merge; p.hl.forEach(fn => fn(hs, mg)); if (hs) ms.forEach(m => { m.userData.merge = false; });
  }
  for (const [list, T, g] of [...Object.entries({ ringGear: rgTeeth, ...sprTeeth }).map(([k, l]) => [l, NB.teeth[k], TOOTH_G]), [links, LINK_T, LINK_G]]) list.forEach((m, k) => {
    const hs = t >= STRIP_T.end && m.visible && t >= T[k] - g ? clamp(1 - (t - T[k]) / PACE.voxFade) : 0; m.userData.hl(hs, false); });
  // the cover: gone, whole, or on its way (coverAt); its pulleys turn with the crank (th within one cycle: the same picture at both ends of the film)
  const cv = TEST().cover ?? coverAt(t); cover.obj.visible = cv != null;
  if (cv != null) for (const { g, ratio } of cover.spin) g.rotation.x = rad(+((((th % 720) + 720) % 720) * ratio).toFixed(6));
  // voxel builds: progress and highlight, then the final matrices
  const pxCm = H * PR / (2 * Math.tan(rad(11)));
  root.updateMatrixWorld(true);
  for (const p of pieces) if (p.sv) {
    if (t < p.sw[1]) {                                             // the strip-down: the same build backwards, its line fading up just before
      const g = p.sw[1] - p.sw[0], e = p.sw[1] - t; if (!p.obj.visible || e > g + PACE.voxFade) { p.sv.swap(false); continue; }
      p.sv.set(e / g, clamp(1 - (e - g) / PACE.voxFade), pxCm); p.sv.sync(); continue;
    }
    if (!p.vox) { p.sv.swap(false); continue; }
    const G = p.obj.visible ? growWin(p) : null, on = G && t >= G[0] - G[1] && t < G[0] + PACE.voxFade;
    if (!on) { p.vox.swap(false); continue; }
    p.vox.set((t - G[0] + G[1]) / G[1], clamp(1 - (t - G[0]) / PACE.voxFade), pxCm); p.vox.sync();
  }
  if (cv && cv.g) { cover.vox.set(cv.e / cv.g, clamp(1 - (cv.e - cv.g) / PACE.voxFade), pxCm); cover.vox.sync(true); } else cover.vox.swap(false);
  voxCubes(t);
  // the plinth fits the engine: from behind the flywheel to past the timing chain
  const pe = t < PLINTH_IN[1] ? XI(3) * (1 - ease((t - PLINTH_IN[0]) / (PLINTH_IN[1] - PLINTH_IN[0]))) : xEnd;   // v17: it draws in as the crank goes
  const xl = -13, xr = pe + XSP + 3.5;
  if (plinth.userData.top) { const tp = plinth.userData.top, l = plinth.userData.low;
    tp.scale.x = xr - xl; tp.position.set((xl + xr) / 2, PLINTH_TOP - PL_T1 / 2, 0); l.scale.x = xr - xl + 3; l.position.set((xl + xr) / 2, PLINTH_TOP - PL_T1 - PL_T2 / 2, 0); }
  if (shadow) { shadow.scale.set(xr - xl - 2, 1, 15); shadow.position.set((xl + xr) / 2, PLINTH_TOP + .03, 0); }
  floor.material.uniforms.ctr.value.set((xl + xr) / 2, 0, 0);
  // focus: only the cylinder being talked about keeps its colours
  const f = (sh.focus || []).find(([a, b]) => t >= a && t < b), focus = f ? f[2] : -1;
  for (let i = 0; i < 4; i++) for (const g of ['pis', 'rod', 'crk', 'plg', 'vlv', 'vin', 'vex']) if (dyeU[g + i]) dyeU[g + i].R.value = focus >= 0 && focus !== i ? -1 : 1e4;
  // working fluid and the spark
  const charge = sh.charge ? sh.charge(th, t) : null, spark = sh.spark === 'auto' ? sparkAt(th) : sh.spark ? sh.spark(th, t) : -1;
  for (const c of cyl) {
    const i = c.i, x = XI(i);
    const ready = phaseA ? t < STRIP_T.rest : i === 0 ? t >= BALL_T - .1 : byId.head[i].off && Math.abs(byId.head[i].off[1]) < .5 && byId.piston[i].off && Math.abs(byId.piston[i].off[1]) < .5;
    const mode = ready && charge ? charge[i] : null;
    const crown = P.yp[i] + 3.22, ceil = YH - .15;
    c.balls.forEach((m, b) => {
      let vis = false, kind = 'air', py = 0;
      if (mode && b < mode.n) {
        const r1 = seeded(i, b, 1), r2 = seeded(i, b, 2), r3 = seeded(i, b, 3), rr = Math.sqrt(r1) * (BORE - .7), an = r2 * TAU;
        const h0 = ceil - crown - .9; vis = true;
        if (mode.kind === 'in') { kind = b % 2 ? 'fuel' : 'air'; py = crown + .5 + r3 * Math.max(.2, h0) * (mode.fill ?? 1); }
        else if (mode.kind === 'drop') { kind = b % 2 ? 'fuel' : 'air'; const ts = mode.t0 + b * .015, rest = crown + .5 + r3 * Math.max(.2, h0) * 1.6;
          if (mode.t < ts) vis = false; else py = Math.max(rest, BALL_Y(ts) - 60 * (mode.t - ts) ** 2); }
        else if (mode.kind === 'burn') { kind = 'burn'; py = crown + .5 + r3 * Math.max(.2, ceil - crown - .9); }
        else if (mode.kind === 'out') { kind = 'gas'; py = crown + .5 + r3 * Math.max(.2, ceil - crown - .9); }
        m.position.set(x + rr * Math.cos(an), py, rr * Math.sin(an));
      }
      const burnt = phaseA ? clamp((STRIP_T.rest - .03 - .4 * seeded(i, b, 4) - t) / (4 * FR)) : 1;   // v17: the charge dies out, ball by ball, as the crank runs down
      m.scale.setScalar(burnt || 1); m.visible = vis && burnt > 0 && cyls.includes(i); if (vis) m.material = ballMat[kind];
    });
    c.tip.visible = spark === i && byId.plugStrap[i].obj.visible && cyls.includes(i);
    if (c.tip.visible) c.tip.position.set(c.head.position.x, Y_GAP + c.plug.position.y + c.head.position.y, c.head.position.z);
  }
  // label anchors (world points), re-projected every frame
  const rd = cyl[0].rod;
  P.anchor = {
    crown: P.yp[0] + 3.22,
    rod: rd.localToWorld(new THREE.Vector3(-.75, 7.5, 0)).toArray(),
    web: cyl[0].throw.localToWorld(new THREE.Vector3(-1.9, -2.6, 0)).toArray(),
    fw: fwG.localToWorld(new THREE.Vector3(-.2, 0, 0)).add(new THREE.Vector3(0, 8.6, 0)).toArray(),
    valveI: [XI(0) - VX, YH + 6.5 - 0, VZ], valveE: [XI(0) + VX, YH + 3.0, -VZ],
    springE: vtTop(cyl[0], 'E'),
    camL: camG.localToWorld(new THREE.Vector3(-4.6, 0, 0)).add(new THREE.Vector3(0, 0, 0)).toArray(),
    lobeE: camG.localToWorld(new THREE.Vector3(VX + .75, 0, 0)).toArray(),
    chainL: (() => { const st = CH.at(CH.L1 + CH.A2 + CH.L1 * .55); return [cx, st.p[0], st.p[1]]; })(),
    sprCam: [cx + .4, YCAM + RS2, 0], sprCrank: [cx + .4, -RS1, 0],
  };
  return P;
}
// shot 3: ball b starts right under the head, which hovers 9.7 cm over the deck and starts down on the last of them
const BALL_Y = ts => YH - .3 + benchOff('head', ts)[1];
function vtTop(c, k) { const vt = c.vt[k]; return [XI(c.i) + vt.vx, vt.sp.position.y + 2.3 * vt.sp.scale.y, vt.vz + .8]; }

// ───────── overlay ─────────
const ov = document.getElementById('ov'), svg = document.getElementById('lines'), NS = 'http://www.w3.org/2000/svg';
const el = (cls, html, css) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; Object.assign(d.style, css || {}); ov.appendChild(d); return d; };
const scr = ([x, y, z]) => { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const HEX = { energy: C.energy, trans: C.trans, ctrl: C.ctrl, intake: C.intake, exhaust: C.exhaust, accent: C.accent, steel: C.steel };
// entry: three hard steps, 0.7 → 1.08 → 1.0 over 6 frames
const pop = (t, t0) => { const f = Math.floor((t - t0) * 24 + 1e-6); return f < 3 ? .7 : f < 6 ? 1.08 : 1; };
function anchorOf(lb, P) {
  if (lb.ball) { const m = cyl[lb.ball[0]].balls[lb.ball[1]]; return m.visible ? scr(m.position.toArray()) : null; }
  if (typeof lb.at === 'string' && lb.at[0] === '#') {             // v10: '#pieceId' = the centre of that piece of cylinder 1, once it is in the picture
    const p = (byId[lb.at.slice(1)] || [])[0]; if (!p || !p.obj.visible) return null;
    return scr(p.obj.localToWorld(p.ctr.clone()).toArray());
  }
  if (typeof lb.at === 'string') return P.anchor[lb.at] ? scr(P.anchor[lb.at]) : null;
  if (Array.isArray(lb.at)) return scr(lb.at.map(v => typeof v === 'string' ? (v.startsWith('crown') ? P.anchor.crown + Number(v.slice(5) || 0) : 0) : v));
  return null;
}
// labels, display words and subtitles run in film time: a label's span comes from shots.js filmSpans, subtitles from shots.js SUBS
// (v15: the labels of all shots are one list, so one may stay up across a shot's edge)
function drawText(sh, t, P) {
  ov.querySelectorAll('.px,.sub,.big,.dot').forEach(n => n.remove()); svg.innerHTML = '';
  const spanAt = o => filmSpans(o).find(([a, b]) => t >= a && t < b);
  const vis = LABELS.map(l => { const sp = spanAt(l); return sp ? { ...l, t0: sp[0] } : null; }).filter(Boolean);
  if (t >= TAGS.t0 && t < TAGS.t1) {        // cylinder numbers over the heads, lit in firing order
    const lit = TAGS.order.filter(([, ts]) => t >= ts).pop();
    for (const [i] of TAGS.order) vis.push({ name: String(i + 1), at: [XI(i), TAGS.y, 0], t0: TAGS.t0, sy: -96, row: TAGS.row, center: 1, sec: !(lit && lit[0] === i), fixed: 1, sys: 'trans' });
  }
  // one primary: the label that popped last; everything already explained steps back to a dim box
  const prim = vis.filter(l => !l.sec && !l.card && !l.fixed).reduce((a, l) => (!a || l.t0 >= a.t0 ? l : a), null);
  // v5: no overlap logic against parts. A label with an anchor stands on the side of the frame its part is on, at the part's row
  // (a part cut by the frame edge points its leader at the edge); labels without an anchor keep the box the shot gives them.
  const placed = [];
  const order = [...vis.filter(l => !((l.at || l.ball) && !l.fixed)), ...vis.filter(l => (l.at || l.ball) && !l.fixed)];
  for (const lb of order) {
    const sec = lb.fixed ? lb.sec : lb.card ? false : (lb.sec || (lb !== prim && !(lb.pair && prim && prim.pair === lb.pair)));   // pair: two labels named in one breath stay lit together
    let an = lb.at || lb.ball ? anchorOf(lb, P) : null;
    if ((lb.at || lb.ball) && !an) continue;                    // the part is not in the picture yet
    if (an) an = [Math.min(Math.max(an[0], 40), W - 40), Math.min(Math.max(an[1], 150), 1800)];
    const d = el('px tag' + (sec ? ' sec' : '') + (lb.card ? ' card' : ''), `<b>${lb.name}</b>${lb.line ? `<i>${lb.line}</i>` : ''}`);
    d.dataset.name = lb.name;
    const w = d.offsetWidth, h = d.offsetHeight;
    let left, top;
    if (lb.center && an) { left = an[0] - w / 2 + (lb.sx || 0); top = lb.row != null ? lb.row : an[1] + (lb.sy || 0) - h; }
    else if (an && lb.pin) {                                       // v13: a fixed side and row step for the whole span, so the box only follows its part (no jump when a neighbour pops or the box steps back)
      left = lb.pin[0] === 'R' ? 888 - w : 120; top = Math.min(Math.max(an[1] - h / 2 + lb.pin[1] * 105, 336), 1040 - h);
    }
    else if (an && !lb.keep && !lb.card) {
      left = an[0] > W / 2 ? 888 - w : 120; if (!lb.own && an[0] > left - 30 && an[0] < left + w + 30) left = left === 120 ? 888 - w : 120;   // never on top of its own anchor (own: stay on the part's own side, so leaders never cross)
      top = Math.min(Math.max(an[1] - h / 2, 336), 1040 - h);
      const hit = y => placed.some(r => !(r[2] + 8 <= left || left + w + 8 <= r[0] || r[3] + 8 <= y || y + h + 8 <= r[1]));   // two labels on one row stack
      const covers = y => lb.own && an[0] > left - 30 && an[0] < left + w + 30 && an[1] > y - 40 && an[1] < y + h + 40;   // own side, but never covering its own anchor: the box moves above or below it
      top = [0, 1, -1, 2, -2].map(k => top + k * (h + 12)).find(y => y >= 336 && y + h <= 1040 && !hit(y) && !covers(y)) ?? top;
    }
    else { left = lb.right ? lb.bx - w : lb.bx; top = lb.by; }
    placed.push([left, top, left + w, top + h]);
    d.style.left = left + 'px'; d.style.top = top + 'px';
    const s = pop(t, lb.t0); if (s !== 1) d.style.transform = `scale(${s})`;
    if (!an) continue;
    const pts = [an, ...(lb.via || [])], [lx, ly] = pts[pts.length - 1];
    const ex = Math.min(Math.max(lx, left), left + w), ey = ly < top ? top : ly > top + h ? top + h : top + h / 2;
    pts.push([ex, ey]);
    const ln = document.createElementNS(NS, 'polyline'); ln.setAttribute('points', pts.map(p => p.join(',')).join(' '));
    ln.setAttribute('fill', 'none'); ln.dataset.name = lb.name; ln.setAttribute('stroke', sec ? '#5B4E85' : C.energy); ln.setAttribute('stroke-width', 3); svg.appendChild(ln);
    el('dot', '', { left: an[0] + 'px', top: an[1] + 'px', background: HEX[lb.sys] || C.energy });
  }
  // shot 1: the power leaves the engine along the wheel axle (a dashed gold line out of the flywheel)
  if (sh.axle && t >= sh.axle[0] && t < sh.axle[1]) {
    const a = scr([X_FW - 1, 0, 0]), b = scr([X_FW - 46, 0, 0]), u = clamp((t - sh.axle[0]) / .4), e = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    const ln = document.createElementNS(NS, 'polyline'); ln.setAttribute('points', `${a.join(',')} ${e.join(',')}`);
    ln.setAttribute('fill', 'none'); ln.setAttribute('stroke', C.energy); ln.setAttribute('stroke-width', 4); ln.setAttribute('stroke-dasharray', '16 10'); ln.dataset.name = 'axle'; svg.appendChild(ln);
  }
  if (sh.fig) el('px fig', sh.fig, { left: '120px', top: '300px' });
  for (const b of BIGS) {
    const sp = spanAt(b); if (!sp) continue;
    const d = el('big', b.html, { top: b.y + 'px', fontSize: (b.size || 96) + 'px', color: b.color || C.ink });
    d.style.left = (b.right ? b.x - d.offsetWidth : b.x) + 'px';
    const s = pop(t, sp[0]); if (s !== 1) d.style.transform = `scale(${s})`;
  }
  const ts = t >= DUR ? t - DUR : t, cue = SUBS.find(c => ts >= c.t0 && ts < c.t1);
  if (cue) el('sub', cue.text.split('\n').map(l => `<span>${l}</span>`).join('<br>'), { top: '1118px' });
}

// ───────── camera: one continuous take (shots.js camAt: per-shot holds with a slow drift, smootherstep glides between them) ─────────
// No impacts, whips or kicks move the camera (SCRIPT.md v4 Production Setup, "Camera"); the punch of a landing is in the part's
// grow-in and in the sound.
const TARGET_ROW = 850;                                           // v5: the subject is framed round row 850 (SCRIPT.md Camera): see setCam
const landings = [];                                               // [{t, id, cyl, size, snd}] from the build, benches and kits
function collectLandings() {
  const out = [];
  for (const p of pieces) { const L = p.gone ? null : landOf(p); if (L && L.ta >= 7.5) { const G = growWin(p), S = p.cyl === 0 && SLIDES[p.id];
    out.push({ t: L.ta, id: p.id, cyl: p.cyl, size: p.size, snd: p.snd, grow: [+(G[0] - G[1]).toFixed(4), +G[0].toFixed(4)], ...(S ? { move: S.move } : {}) }); } }
  // bench moves end in a landing of the whole sub-assembly
  const bench = (k, id, size, snd) => ({ t: BENCH[k].move[1], id, cyl: 0, size, snd, move: BENCH[k].move, ...(BENCH[k].over ? { over: BENCH[k].over } : {}) });
  out.push(bench('piston', 'piston (into the bore)', 'M', 'K-L'), bench('head', 'head (onto the gasket)', 'L', 'K-XL'), bench('crank', 'crankshaft (seats in the saddles)', 'L', 'K-XL'),
    bench('flywheel', 'flywheel (onto the flange)', 'L', 'K-XL'), bench('cam', 'camshaft (into the towers)', 'L', 'K-L'),
    { t: CHAIN_WRAP[1], id: 'chain (closes)', cyl: 0, size: 'M', snd: 'CHN', move: CHAIN_WRAP });
  return out.sort((a, b) => a.t - b.t || (a.size < b.size ? -1 : 1));
}
landings.push(...collectLandings());
// large landings that carry a sub-bass hit in the sound (one per 4 frames, the larger wins): the sound only, never the camera
const subHits = (() => {
  const rank = { L: 2, M: 1, S: 0 }, kept = [];
  for (const l of landings.filter(l => l.size !== 'S').sort((a, b) => a.t - b.t)) {
    const near = kept.find(k => Math.abs(l.t - k.t) <= 4 * FR + 1e-6);
    if (!near) { kept.push({ ...l }); continue; }
    if (rank[l.size] > rank[near.size]) Object.assign(near, l);
  }
  return kept;
})();
function setCam(c, d) {
  const el2 = rad(c.el), az = rad(c.az), tg = new THREE.Vector3(...c.tgt);
  camera.fov = c.fov; camera.position.set(tg.x + d * Math.cos(el2) * Math.cos(az), tg.y + d * Math.sin(el2), tg.z + d * Math.cos(el2) * Math.sin(az));
  camera.lookAt(tg); camera.setViewOffset(W, H, 0, 0, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  // lens shift (v5): the key's target sits on screen row TARGET_ROW (850), so the subject being built is framed round it; parts may
  // run off the frame edges and cross the subtitle band (y 1090-1240)
  camera.setViewOffset(W, H, 0, H / 2 - TARGET_ROW, W, H); camera.updateProjectionMatrix();
  lightView.value.copy(LIGHT).transformDirection(camera.matrixWorldInverse);
}
const TEST = () => window.TEST || {};                                  // checks only (render/cover_check.mjs): { az, el } added to the camera, th: crank angle, cover: 1 = whole. Empty in the film.
function camFor(t) { const c = camAt(t), T = TEST(); if (T.sway) { const p = pathAt(t), s = sway(t); c.az = p.az + s.amp * T.sway; c.el = p.el; } if (T.az) c.az += T.az; if (T.el) c.el += T.el; setCam(c, c.d); }
// look C: heavier lines (depth offset 3.6, normal offset 2.6 render px at PR 2, about 1.8 px at 1080)
const post = LK.paint ? makeOutline(renderer, scene, camera, W * PR, H * PR, C.ground, parts, 3.6, 2.6, LK.ao, 1.8, 1)
  : makeOutline(renderer, scene, camera, W * PR, H * PR, C.ground, parts, undefined, undefined, LK.ao, 1.8);

// ───────── shadow maps ─────────
// A fixed orthographic light camera along the key light, fit once to a world box that holds the whole four-cylinder engine on
// its plinth and the bench points: it never follows the film camera, so the shadows cannot swim or shimmer between frames.
const SM = 4096, shCam = new THREE.OrthographicCamera();
const shRT = [0, 1].map(() => new THREE.WebGLRenderTarget(SM, SM, { depthTexture: new THREE.DepthTexture(SM, SM, THREE.FloatType) }));
if (LK.sh) {
  const box = new THREE.Box3(new THREE.Vector3(-32, -13.2, -16), new THREE.Vector3(XI(3) + XSP + 4, 46, 20)), ctr = box.getCenter(new THREE.Vector3());
  shCam.position.copy(ctr).addScaledVector(LIGHT, 150); shCam.up.set(0, 1, 0); shCam.lookAt(ctr); shCam.updateMatrixWorld();
  const inv = shCam.matrixWorldInverse, lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = lo.clone().multiplyScalar(-1);
  for (let k = 0; k < 8; k++) { const v = new THREE.Vector3(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z).applyMatrix4(inv); lo.min(v); hi.max(v); }
  Object.assign(shCam, { left: lo.x - 1, right: hi.x + 1, bottom: lo.y - 1, top: hi.y + 1, near: 1, far: 400 });
  shCam.updateProjectionMatrix(); shCam.layers.set(0);
  LU.shMat.value.multiplyMatrices(shCam.projectionMatrix, shCam.matrixWorldInverse);
  LU.shTex.value = 1 / SM; LU.shMap1.value = shRT[0].depthTexture; LU.shMap2.value = shRT[1].depthTexture;
}
function renderShadows() {
  if (!LK.sh) return;
  const bg = renderer.getClearColor(new THREE.Color()), a = renderer.getClearAlpha();
  const vis = parts.map(m => m.visible);
  for (const m of parts) if (m.visible) { m.userData.cm = m.material; m.material = m.userData.dm; }
  for (const k of [0, 1]) {                                  // 0: every caster; 1: without the housing (read by the parts it holds)
    if (k) for (const m of parts) if (m.userData.housing) m.visible = false;
    renderer.setRenderTarget(shRT[k]); renderer.clear(); renderer.render(scene, shCam);
  }
  parts.forEach((m, i) => { m.visible = vis[i]; if (m.userData.cm) { m.material = m.userData.cm; m.userData.cm = null; } });
  renderer.setRenderTarget(null); renderer.setClearColor(bg, a);
}
const shotAt = t => SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
let lastP = null;
// render(t): film time; every pose, the camera and the texts run on it
window.render = t => {
  const sh = shotAt(t);
  camFor(t);                                                       // the camera first: the distance-merge rule reads it
  const P = apply(t, sh); lastP = P;
  const hid = window.COVERSOLO ? parts.filter(m => m.visible && !cover.ms.includes(m) && !fwG.getObjectById(m.id) && !plinth.getObjectById(m.id)) : [];   // check only
  for (const m of hid) m.visible = false;
  drawText(sh, t, P); renderShadows(); post.render();
  for (const m of hid) m.visible = true;
};
window.DUR = DUR;
// v17, the strip-down for the sound: per layer its span and every piece that leaves: when, how long, its material family, its screen x, and
// the runs of links and teeth
function stripEvents() {
  const r = v => +v.toFixed(4), w = new THREE.Vector3(), at = (t, v) => { camFor(t); return +((scr(v)[0] - 540) / 900).toFixed(2); };
  return { ...STRIP_T, layers: STRIP.map((l, k) => { const ps = pieces.filter(p => !p.gone && p.sw[2] === k), runs = [...Object.entries(l.teeth || {}), ...(l.links ? [['links', l.links]] : [])].map(([id, q]) => ({ id, t: STRIP_RUN(l, q), n: id === 'links' ? 80 : NB.teeth[id].length }));
    const out = ps.map(p => { window.render(p.sw[0] - .01); p.obj.localToWorld(w.copy(p.ctr)); return { id: p.id, cyl: p.cyl + 1, size: p.size, snd: p.snd, t0: r(p.sw[0]), t1: r(p.sw[1]), pan: at(p.sw[0], w.toArray()) }; }).sort((a, b) => a.t0 - b.t0 || a.cyl - b.cyl);
    return { name: l.name, t0: r(Math.min(...out.map(p => p.t0), ...runs.map(q => q.t[0]))), t1: r(Math.max(...out.map(p => p.t1), ...runs.map(q => q.t[1]))), pieces: out, runs }; }) };
}

// ───────── events for the sound (audio/events_v3.json): every grow-in and landing, cut, sub hit and kick, with a screen x for the pan ─────────
window.EVENTS = () => {
  // every time out is film time
  const pan = x => +((x - 540) / 900).toFixed(2);
  const xAt = (tn, w) => { camFor(tn); return Math.round(scr(w)[0]); };
  const worldOf = (l, T) => {                                      // where the piece sits when it lands (T: old clock)
    const p = (byId[l.id] || [])[l.cyl];
    if (!p) return [XI(l.cyl), /piston/.test(l.id) ? 18 : /head/.test(l.id) ? 26 : /crank/.test(l.id) ? 0 : /flywheel/.test(l.id) ? 0 : /cam/.test(l.id) ? YCAM : 17, 0];
    window.render(T + .26); return p.obj.getWorldPosition(new THREE.Vector3()).toArray();   // T: film time
  };
  const posAt = (tn, obj) => { window.render(tn); return obj.getWorldPosition(new THREE.Vector3()).toArray(); };
  const out = { fps: FPS, dur: DUR, loop: true, source: 'engine.js window.EVENTS() from shots.js BUILD / KITS / BENCH / CAM10 / NB / VO (SCRIPT.md v15)', shots: SHOTS.map(s => [s.id, s.t0, s.t1]), landings: [], cuts: [], whips: [], impacts: [], kicks: [], chain: {}, plug: {}, springs: [],
    xEnd: XEND, strip: stripEvents(), ballT: BALL_T, pace: PACE };
  for (const l of landings) { const w = worldOf(l, l.t), x = xAt(l.t, w), r = v => +v.toFixed(4);
    out.landings.push({ t: r(l.t), part: l.id, cyl: l.cyl + 1, size: l.size, snd: l.snd, ...(l.grow ? { grow: l.grow.map(r) } : {}), ...(l.move ? { move: l.move.map(r) } : {}), x, pan: pan(x) }); }
  out.landings.sort((a, b) => a.t - b.t);
  out.impacts = subHits.map(m => ({ t: +m.t.toFixed(4), size: m.size, part: m.id, sub: m.size === 'L', camera: false }));
  out.kicks = KICKS.map(([t]) => ({ t, sub: true, camera: false }));
  out.chain = { wrap: CHAIN_WRAP, run: CHAIN_RUN, links: 80, build: 'link by link', ticksPerSecond: +(80 / (CHAIN_WRAP[1] - CHAIN_WRAP[0])).toFixed(1) };
  out.plug = { screw: PLUG_SCREW, turns: +(BOLT_W * (PLUG_SCREW[1] - PLUG_SCREW[0]) / 360).toFixed(2) };
  out.springs = Object.entries(SPRING_LOCK).map(([k, [p0, , , r1]]) => ({ valve: k === 'I' ? 'intake' : 'exhaust', press: p0, lock: r1 }));
  // v14, voxel builds: start, end, and the blocks that pop in per frame [film time, count] (for the tick bed under the build)
  out.voxel = pieces.filter(p => p.vox && !p.gone && growWin(p)).map(p => { const [te, g] = growWin(p), h = {}; for (const c of p.vox.cells) { const f = Math.round((te - g + p.vox.tOf(c) * g) * FPS); h[f] = (h[f] || 0) + 1; }
    const x = xAt(te, posAt(te, p.obj)); return { id: p.id, cyl: p.cyl + 1, cls: p.vox.spec.cls, t0: +(te - g).toFixed(4), t1: +te.toFixed(4), pan: pan(x), blocks: p.vox.cells.length, pops: Object.entries(h).map(([f, n]) => [+(f / FPS).toFixed(4), n]).sort((a, b) => a[0] - b[0]) }; }).sort((a, b) => a.t0 - b.t0);
  out.vo = VO; out.voEnd = VO_END; out.subs = SUBS; out.windows = [];   // v12: no line is tied to a window
  out.sparkT = SPARK_T;
  // v9: the step-by-step builds. bolts: the run-down clicks (one every 30 degrees of turn) and the seat (torque) time; rings: spread open,
  // slide, snap shut; keepers: slide in; teeth: one landing per tooth
  const g3 = PACE.seed;
  out.bolts = Object.entries(NB.bolt).map(([id, [t0, ta]]) => {
    const p = byId[id][0], tot = BOLT_W * (ta - t0 - g3), tq = BOLT_W * PACE.torque, clicks = [];
    for (let a = tq + 30; a < tot - 1; a += 30) clicks.push(+(ta - a / BOLT_W).toFixed(4));
    const x = xAt(ta, posAt(ta, p.obj));
    return { id, t0, run: +(t0 + g3).toFixed(4), ta, turns: +(tot / 360).toFixed(2), clicks: clicks.sort((a, b) => a - b), pan: pan(x) };
  }).sort((a, b) => a.t0 - b.t0);
  out.rings = Object.entries(NB.ring).map(([id, [t0, ta]]) => { const x = xAt(ta, posAt(ta, byId[id][0].obj)); return { id, t0, open: +(t0 + g3).toFixed(4), slide: [+(t0 + g3).toFixed(4), +(ta - PACE.snap).toFixed(4)], ta, pan: pan(x) }; });
  out.keepers = Object.entries(NB.keeper).map(([id, [t0, ta]]) => { const x = xAt(ta, posAt(ta, byId[id][0].obj)); return { id, t0, ta, pan: pan(x) }; });
  out.toothBuild = [];
  for (const [gear, list] of [['ringGear', rgTeeth], ['sprCrank', sprTeeth.sprCrank], ['sprCam', sprTeeth.sprCam]]) {
    const T = NB.teeth[gear], tm = (Math.min(...T) + Math.max(...T)) / 2; window.render(tm);
    list.forEach((m, k) => { const [cx, rc] = m.userData.tc, a = m.rotation.x, w = m.parent.localToWorld(new THREE.Vector3(cx, rc * Math.cos(a), rc * Math.sin(a))).toArray();
      out.toothBuild.push({ t: T[k], gear, k, pan: pan(xAt(tm, w)) }); });
  }
  out.toothBuild.sort((a, b) => a.t - b.t);
  // the running engine, from the same clock and rules as apply() (old clock, out in film time): firings, valve openings, chain teeth
  const DT = 1 / 480;
  // v8: every link of the chain lands on its own (LINK_T): its time, inner / outer link, and the pan of its centre on screen
  out.chainLinks = LINK_T.map((t, k) => ({ t, k })).sort((a, b) => a.t - b.t).map(({ t, k }) => {
    const th = thetaAt(t), sk = CH.mod(k * CH.pitch + CH.sOff - CH.travel(th), CH.L), st = CH.at(sk + CH.pitch / 2);
    return { t: +t.toFixed(4), link: k, outer: k % 2 === 1, pan: pan(xAt(t, [xEndAt(t) + XSP, st.p[0], st.p[1]])) };
  });
  const inPic = (i, t, sh) => t < STRIP_T.rest || (sh.cyls.includes(i) && (i === 0 || t >= KITS[i] + KIT_STEP.head * FR));
  const camInAt = (i, t) => t < STRIP_T.end || (i === 0 ? t >= CAM_RUN : t >= KITS[i] + KIT_STEP.cam * FR);
  const tops = (a, b) => { const o = []; for (let t = a; t < b; t += DT) if (Math.floor(thetaRun(t) / 360 + 1e-6) > Math.floor(thetaRun(t - DT) / 360 + 1e-6)) o.push(+t.toFixed(4)); return o; };   // the piston passes the top
  out.pumpTops = tops(SPARK_T, BENCH.crank.move[0]);
  out.softBangs = tops(BENCH.crank.move[1], SHOTS[5].t0);                                              // shot 5: the crank passes top centre (the bang that stalls, the turns the flywheel carries)
  out.bangs = []; out.valves = []; out.teeth = []; out.crank = [];
  let prevSpark = -1, prevOpen = {}, prevTooth = Math.floor(thetaAt(0) / 22.5);
  for (let k = 0; k < DUR / DT - 1e-6; k++) {                       // t = DUR is frame 0 again
    const t = k * DT, sh = shotAt(t), th = thetaAt(t), tn = +t.toFixed(4);
    const sp = t >= STRIP_T.rest && t < STRIP_T.end ? -1 : sh.spark === 'auto' ? sparkAt(th) : sh.spark ? sh.spark(th, t) : -1;
    if (sp >= 0 && sp !== prevSpark && inPic(sp, t, sh)) out.bangs.push({ t: tn, cyl: sp + 1, shot: sh.id });
    prevSpark = sp;
    for (let i = 0; i < 4; i++) for (const [kk, off] of [['in', -45], ['ex', 45]]) {
      const ang = rad(th / 2 - OFF[i] / 2 + off), lift = camInAt(i, t) ? Math.max(0, (YCAM - R0) - (YCAM + lobeLow(ang))) : 0, open = lift > .02, key = i + kk;
      if (prevOpen[key] != null && open !== prevOpen[key] && inPic(i, t, sh) && !(t >= STRIP_T.rest && t < CAM_RUN)) out.valves.push({ t: tn, cyl: i + 1, kind: kk, open, shot: sh.id });
      prevOpen[key] = open;
    }
    const tooth = Math.floor(th / 22.5);
    const chainOn = t < STRIP_T.rest || t >= CHAIN_WRAP[1];
    if (tooth !== prevTooth && chainOn) out.teeth.push(tn);
    prevTooth = tooth;
  }
  for (let tn = 0; tn <= DUR + 1e-6; tn += .05) out.crank.push([+tn.toFixed(3), +((thetaRun(tn + .01) - thetaRun(tn - .01)) / .02).toFixed(1)]);
  for (const b of out.bangs) b.pan = pan(xAt(b.t, [XI(b.cyl - 1), 26, 0]));
  for (const v of out.valves) v.pan = pan(xAt(v.t, [XI(v.cyl - 1) + (v.kind === 'in' ? -VX : VX), 32, 0]));
  out.chainPan = [];                                               // the chain's screen side, every 0.5 s of film time (for the tooth ticks)
  for (let tn = 0; tn < DUR; tn += .5) out.chainPan.push([tn, pan(xAt(tn, [xEndAt(tn) + XSP, 18, 0]))]);
  // shot 3: ball b starts falling at BALL_T + 0.015 b from under the head and rests at crown + .5 + r3 * .32 (apply(): mode 'drop')
  out.balls = [];
  { const crown = RC + LR + 3.22, r = BORE - .7;
    for (let b = 0; b < 56; b++) { const r1 = seeded(0, b, 1), r2 = seeded(0, b, 2), r3 = seeded(0, b, 3), rest = crown + .5 + r3 * .2 * 1.6, ts = BALL_T + b * .015;
      const tl = ts + Math.sqrt((BALL_Y(ts) - rest) / 60), p = [Math.sqrt(r1) * r * Math.cos(r2 * TAU), rest, Math.sqrt(r1) * r * Math.sin(r2 * TAU)];
      out.balls.push({ t: +tl.toFixed(4), kind: b % 2 ? 'fuel' : 'air', pan: pan(xAt(tl, p)) }); } }
  return out;
};

// ───────── layout check: how much of each text box and each leader lies over a part ─────────
const maskBlack = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide });
const MW = W / 4, MH = H / 4, maskRT = new THREE.WebGLRenderTarget(MW, MH), maskBuf = new Uint8Array(MW * MH * 4);
// part mask of the frame just rendered (parts white, plinth and floor black) into maskBuf, at a quarter of the size
function renderMask(settled) {                                      // settled: leave out the pieces still in flight (> 0.6 cm off)
  const plinthMeshes = new Set([plinth.userData.top, plinth.userData.low]), fly = [];
  if (settled) for (const p of pieces) if (p.obj.visible && p.off && Math.hypot(...p.off) > .6) { p.obj.visible = false; fly.push(p.obj); }
  camera.layers.set(0);
  for (const m of parts) if (m.visible) { m.userData.cm = m.material; m.material = plinthMeshes.has(m) ? maskBlack : m.userData.nm; }
  const fm = floor.material; floor.material = maskBlack; floor.layers.set(0);
  const bg = renderer.getClearColor(new THREE.Color()), a = renderer.getClearAlpha();
  renderer.setClearColor(0x000000, 1); renderer.setRenderTarget(maskRT); renderer.clear(); renderer.render(scene, camera);
  renderer.readRenderTargetPixels(maskRT, 0, 0, MW, MH, maskBuf);
  for (const m of parts) if (m.userData.cm) { m.material = m.userData.cm; m.userData.cm = null; }
  renderer.setRenderTarget(null); renderer.setClearColor(bg, a); camera.layers.enableAll(); floor.material = fm; floor.layers.set(1);
  for (const o of fly) o.visible = true;
}
window.CHECK = t => {
  window.render(t); renderMask();
  const occ = (x, y) => { const mx = Math.floor(x / 4), my = MH - 1 - Math.floor(y / 4); if (mx < 0 || my < 0 || mx >= MW || my >= MH) return 0; const k = (my * MW + mx) * 4; return maskBuf[k] + maskBuf[k + 1] + maskBuf[k + 2] > 24 ? 1 : 0; };
  const out = [];
  for (const n of ov.querySelectorAll('.tag,.big,.sub,.fig')) {
    const r = n.getBoundingClientRect(); let c = 0, all = 0;
    for (let y = r.top; y < r.bottom; y += 4) for (let x = r.left; x < r.right; x += 4) { all++; c += occ(x, y); }
    out.push({ kind: n.className.replace('px ', ''), text: n.textContent.slice(0, 28), box: [r.left, r.top, r.right, r.bottom].map(Math.round), over: +(c / Math.max(1, all)).toFixed(3) });
  }
  for (const pl of svg.querySelectorAll('polyline')) {
    const p = pl.getAttribute('points').split(' ').map(s => s.split(',').map(Number)); let c = 0, len = 0;
    for (let k = 0; k + 1 < p.length; k++) {
      const [x0, y0] = p[k], [x1, y1] = p[k + 1], L = Math.hypot(x1 - x0, y1 - y0);
      for (let s = 0; s < L; s += 3) { len += 3; if (len < 26) continue; c += occ(x0 + (x1 - x0) * s / L, y0 + (y1 - y0) * s / L) * 3; }
    }
    out.push({ kind: 'leader', name: pl.dataset.name, from: p[0].map(Math.round), over_px: c, len: Math.round(len) });
  }
  const tb = [...ov.querySelectorAll('.tag,.big,.sub,.fig')].map(n => { const r = n.getBoundingClientRect();
    return { text: n.textContent.slice(0, 28), name: n.dataset.name, r: [r.left, r.top, r.right, r.bottom] }; });
  for (let i = 0; i < tb.length; i++) for (let j = i + 1; j < tb.length; j++) {
    const [a2, b] = [tb[i].r, tb[j].r], ix = Math.min(a2[2], b[2]) - Math.max(a2[0], b[0]), iy = Math.min(a2[3], b[3]) - Math.max(a2[1], b[1]);
    const gap = Math.round(Math.max(-ix, -iy));
    if (gap < 8) out.push({ kind: 'text-text', a: tb[i].text, b: tb[j].text, gap });
  }
  // the parts' screen box and what lies in the subtitle band (y 1090-1240) and outside the safe zone
  let bx0 = W, bx1 = 0, by0 = H, by1 = 0, band = 0;
  for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) if (occ(x, y)) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); if (y >= 1090 && y < 1240 && x >= 120 && x < 888) band++; }
  out.push({ kind: 'parts', box: [bx0, by0, bx1, by1], subBandCells: band });
  return out;
};

// ───────── framing tools (render/frame.mjs; never called by render(t)) ─────────
// SUBJPTS(t, spec): world points (flat [x, y, z, ...]) of the subject pieces as posed at t, landed ones only (a piece still falling
// more than 0.6 cm off its place is left out), the camera-side half of a cut housing left out. spec: piece ids ('id' = cylinder 1,
// 'id@2' = cylinder 3) or 'ALL' (every piece in the picture).
const deepVis = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
function pieceMatch(spec) {
  if (spec.includes('ALL')) return pieces.slice();
  if (/^CYL:/.test(spec[0])) return pieces.filter(p => p.cyl === +spec[0].slice(4) && p.kit !== 'none');   // the cylinder, without the ends
  return spec.map(s => { const [id, c] = s.split('@'); return (byId[id] || [])[+(c || 0)]; }).filter(Boolean);
}
window.SUBJPTS = (tn, spec) => {                                    // v9: film time
  const sh = shotAt(tn); camFor(tn); apply(tn, sh); root.updateMatrixWorld(true);
  const out = [], v = new THREE.Vector3();
  for (const p of pieceMatch(spec)) {
    if (!deepVis(p.obj) || (p.off && Math.hypot(...p.off) > .6)) continue;
    const xc = p.cut && p.cut.on.value ? p.cut.xc.value : Infinity;
    const walk = o => {
      if (o !== p.obj && o.userData.piece && o.userData.piece !== p) return;   // a sub-piece of its own: listed separately
      if (!o.visible) return;
      if (o.isMesh) {
        const a = o.geometry.attributes.position, st = Math.max(1, Math.floor(a.count / 160));
        for (let k = 0; k < a.count; k += st) { v.fromBufferAttribute(a, k).applyMatrix4(o.matrixWorld); if (v.x <= xc + 1e-3) out.push(+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)); }
      }
      for (const ch of o.children) walk(ch);
    };
    walk(p.obj);
  }
  return out;
};
// POSE(tn): the pose alone, without drawing (render/pace_audit.mjs): per piece its scale, its own travel (cm, world: slide + bench move),
// its turn, and where its centre sits on screen; the crank angle; the links' and teeth's scales. Never called by render(t).
window.POSE = tn => {
  const sh = shotAt(tn); camFor(tn); apply(tn, sh); root.updateMatrixWorld(true);
  const bo = Object.fromEntries(Object.keys(BENCH).map(k => [k, benchOff(k, tn)]));
  const seen = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const at = w => { const a = scr(w); return [Math.round(a[0] * 10) / 10, Math.round(a[1] * 10) / 10]; };
  const out = { th: thetaRun(tn), P: {}, B: {}, links: links.map(m => m.visible ? m.scale.x : 0), teeth: { ringGear: rgTeeth, sprCrank: sprTeeth.sprCrank, sprCam: sprTeeth.sprCam } };
  for (const k in out.teeth) out.teeth[k] = out.teeth[k].map(m => seen(m) ? m.scale.x : 0);
  for (const p of pieces) { if (!seen(p.obj) || !p.off) continue; const c = p.obj.localToWorld(p.ctr.clone()).toArray();
    const G = p.vox && tn >= p.sw[1] ? growWin(p) : null, u = G ? (tn - G[0] + G[1]) / G[1] : 2;   // vx: a voxel build's progress while it runs
    out.P[p.id + (p.cyl ? '@' + (p.cyl + 1) : '')] = { gs: p.gs, vx: u < 1 ? u : null, off: p.off, rot: p.spin ? p.obj.rotation[p.spinAx || 'y'] : 0, c, s: at(c), open: p.halves ? p.halves[0].rotation.y : 0 }; }
  for (const [k, id] of [['piston', 'piston'], ['head', 'head'], ['crank', 'webF'], ['flywheel', 'fwDisc'], ['cam', 'camTube']]) { const q = byId[id][0]; if (!seen(q.obj)) continue;
    const c = q.obj.localToWorld(q.ctr.clone()).toArray(); out.B[k] = { off: bo[k], c, s: at(c), s0: at(c.map((v, j) => v - bo[k][j])) }; }
  out.plug = cyl[0].plug.rotation.y; out.tens = tensG.rotation.x; out.ret = cyl[0].vt.E.rt.position.y; out.retI = cyl[0].vt.I.rt.position.y; out.xEnd = frontG.position.x;
  out.ppc = H / (2 * camera.position.distanceTo(new THREE.Vector3(...camAt(tn).tgt)) * Math.tan(rad(11)));
  return out;
};

// BALLS(t): every gas ball, without drawing (render/loop_check.mjs). Never called by render(t).
window.BALLS = t => { camFor(t); apply(t, shotAt(t)); return cyl.flatMap(c => c.balls.map((m, b) => ({ k: c.i + '.' + b, v: m.visible, kind: Object.keys(ballMat).find(q => ballMat[q] === m.material) }))); };

// CUTSTATE(tn): the section, without drawing (render/cut_audit.mjs): per piece whether it is in the picture, whether the cut is on, how much
// of its surface the cut removes (0..1), its x range from its own cut plane, its growth and its travel. Never called by render(t).
const cutShare = p => {                                             // share of the piece's triangle area on the removed side (the plane moves with the part)
  if (p.share) return p.share;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), xc = p.cutX(); let all = 0, off = 0, lo = 1e9, hi = -1e9;
  p.obj.traverse(o => { if (!o.isMesh) return; const g = o.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count;
    for (let k = 0; k < n; k += 3) { [a, b, c].forEach((v, j) => v.fromBufferAttribute(P, I ? I.getX(k + j) : k + j).applyMatrix4(o.matrixWorld));
      const ar = b.clone().sub(a).cross(c.clone().sub(a)).length() / 2; all += ar; if ((a.x + b.x + c.x) / 3 > xc) off += ar; lo = Math.min(lo, a.x, b.x, c.x); hi = Math.max(hi, a.x, b.x, c.x); } });
  return p.share = { off: off / all, x: [+(lo - xc).toFixed(2), +(hi - xc).toFixed(2)] };
};
window.CUTSTATE = tn => {
  const sh = shotAt(tn); camFor(tn); apply(tn, sh); root.updateMatrixWorld(true); const out = {};
  for (const p of pieces) { const vis = p.obj.visible && !!p.off, s = p.cut && vis && p.gs === 1 && !p.sq ? cutShare(p) : p.share;
    if (vis) out[p.id + (p.cyl ? '@' + (p.cyl + 1) : '')] = { cut: p.cut ? p.cut.on.value : null, share: s ? s.off : null, x: s ? s.x : null, gs: p.gs, off: Math.hypot(...p.off) }; }
  return out;
};

// VISTEST(t, spec, key?): how much of the key pieces is seen (0..1): their pixel count with every other part drawn in front of
// them, over their pixel count alone. key: a camera key {tgt, d, az, el, fov} to test instead of the film's camera at t.
const flatMat = (m, white) => {                                      // flat white / black that keeps the mesh's cut plane
  const k = 'flat' + white, cp = m.userData.nm && m.userData.nm.clippingPlanes;
  return m.userData[k] ||= new THREE.MeshBasicMaterial({ color: white ? 0xffffff : 0, side: THREE.DoubleSide, clippingPlanes: cp || null });
};
window.VISTEST = (tn, spec, key, drop) => {                            // drop: specs of occluders left out (to find which one hides); v9: film time
  const sh = shotAt(tn); camFor(tn); apply(tn, sh); if (key) setCam({ fov: 22, ...key }, key.d); root.updateMatrixWorld(true);
  const keyM = new Set();
  for (const p of pieceMatch(spec)) p.obj.traverse(o => { if (o.isMesh && (o === p.obj || o.userData.piece == null || o.userData.piece === p)) keyM.add(o); });
  const dropM = new Set();
  if (drop) for (const q of drop) if (q === 'links') links.forEach(m => dropM.add(m)); else for (const p of pieceMatch([q])) p.obj.traverse(o => { if (o.isMesh && !keyM.has(o)) dropM.add(o); });
  const count = others => {
    const hid = [];
    for (const m of dropM) if (m.visible) { m.visible = false; hid.push(m); }
    for (const m of parts) { if (!m.visible) continue; m.userData.cm = m.material;
      if (keyM.has(m)) m.material = flatMat(m, 1); else if (others) m.material = flatMat(m, 0); else { m.visible = false; hid.push(m); } }
    const fm = floor.material; floor.material = maskBlack;
    const bg = renderer.getClearColor(new THREE.Color()), a = renderer.getClearAlpha();
    camera.layers.set(0); renderer.setClearColor(0x000000, 1); renderer.setRenderTarget(maskRT); renderer.clear(); renderer.render(scene, camera);
    renderer.readRenderTargetPixels(maskRT, 0, 0, MW, MH, maskBuf);
    for (const m of parts) if (m.userData.cm) { m.material = m.userData.cm; m.userData.cm = null; }
    for (const m of hid) m.visible = true;
    renderer.setRenderTarget(null); renderer.setClearColor(bg, a); camera.layers.enableAll(); floor.material = fm;
    let n = 0; for (let k = 0; k < maskBuf.length; k += 4) if (maskBuf[k] > 128) n++; return n;
  };
  const seen = count(true), alone = count(false);
  return { seen, alone, vis: alone ? +(seen / alone).toFixed(3) : 0 };
};

// ───────── look check: the share of visible part area in each cel band ─────────
const bandRT = new THREE.WebGLRenderTarget(W / 2, H / 2), bandBuf = new Uint8Array(W / 2 * H / 2 * 4);
window.BANDS = t => {
  window.render(t);
  const pl = [plinth.userData.top, plinth.userData.low].filter(Boolean), pv = pl.map(m => m.visible);
  pl.forEach(m => { m.visible = false; });
  LU.dbg.value = 1; camera.layers.set(0);
  const bg = renderer.getClearColor(new THREE.Color()), a = renderer.getClearAlpha();
  renderer.setClearColor(0x000000, 1); renderer.setRenderTarget(bandRT); renderer.clear(); renderer.render(scene, camera);
  renderer.readRenderTargetPixels(bandRT, 0, 0, W / 2, H / 2, bandBuf);
  renderer.setRenderTarget(null); renderer.setClearColor(bg, a); camera.layers.enableAll(); LU.dbg.value = 0; pl.forEach((m, i) => { m.visible = pv[i]; });
  const n = { lit: 0, mid: 0, core: 0, cast: 0, cut: 0 };
  for (let k = 0; k < bandBuf.length; k += 4) {
    const r = bandBuf[k] > 200, g = bandBuf[k + 1] > 200, b = bandBuf[k + 2] > 200, z = bandBuf[k] + bandBuf[k + 1] + bandBuf[k + 2];
    if (z === 0) continue;
    if (r && g && bandBuf[k + 2] < 30) n.cast++; else if (r && bandBuf[k + 1] < 30 && bandBuf[k + 2] < 30) n.lit++;
    else if (g && bandBuf[k] < 30 && bandBuf[k + 2] < 30) n.mid++; else if (b && bandBuf[k] < 30 && bandBuf[k + 1] < 30) n.core++; else n.cut++;
  }
  return n;
};

document.fonts.load('32px Silkscreen').then(() => document.fonts.load('700 32px Silkscreen')).then(() => document.fonts.load('800 50px Inter')).then(() => document.fonts.ready).then(() => {
  window.READY = true;
});
// ───────── cover tools (never called by render(t)) ─────────
// COVERBOX(cam): the closed engine's box on screen from a camera. COVERPOPS: its blocks in the order the front passes them, for the sound: [film second, screen x, 1 = aluminium (head and cam cover, over the deck at y 22) or 0 = cast iron (block)].
window.COVERBOX = cm => { setCam(cm, cm.d); const b = [1e9, 1e9, -1e9, -1e9], v = new THREE.Vector3(); root.updateMatrixWorld(true);
  for (const m of [...cover.ms, fwDisc, ...rgTeeth]) { const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const [x, y] = scr(m.localToWorld(v.fromBufferAttribute(a, i)).toArray()); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } } return b.map(Math.round); };
window.COVERPOPS = (span, open) => { const V = cover.vox, g = span[1] - span[0], w = new THREE.Vector3(), o = []; for (const c of V.cells) { const k = V.tOf(c) * g, t = open ? span[1] - k : span[0] + k;
  w.set(c[0] + .5, c[1] + .5, c[2] + .5).applyMatrix4(V.l2o); camFor(t); cover.obj.localToWorld(w); o.push([+t.toFixed(4), Math.round(scr(w.toArray())[0]), w.y > 22 ? 1 : 0]); } return o.sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
// window.COVERSOLO = 1: render() leaves out every section piece but the flywheel; a frame that comes out the same as without it has nothing poking through.
