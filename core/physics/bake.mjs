// Bake a Rapier rigid-body run into trajectory.json: per-body poses at the film's fps, plus collision events for the sound.
// The film's page never runs physics. It plays the record back (play.js), so every frame is a pure function of t.
//
//   node core/physics/bake.mjs <spec.mjs> [out.json]      spec.mjs: `export default { … }` (or an async function returning it)
//   import { bake } from '/…/core/physics/bake.mjs'       or call it from your own script
//
// Units are the film's own (a stud, a metre, whatever the scene uses). Rapier is tuned for metre-scale worlds with g ≈ 10, and a
// tall stack goes unstable at the huge g that a small scale implies (g = 620 studs/s² toppled a 9-course wall by itself).
// So the run uses a calm `simGravity` and plays K = sqrt(gravity / simGravity) times faster on the film clock. It is the same
// motion with a gentler solver. Every velocity you give (`actions`) is in film units and is converted here.
//
// spec = {
//   fps: 24, dur: 8,                     // sample rate and length, film seconds
//   gravity: 620, simGravity: 100,       // film-unit gravity (true value for the scene's scale) and the g the solver runs at
//   stepsPerSec: 480,                    // solver steps per film second (a multiple of fps)
//   settle: 0.5,                         // film seconds to let the set come to rest before frame 0 (not recorded)
//   statics: [{ half: [x,y,z], pos: [x,y,z], friction: .8, restitution: .2 }],              // fixed boxes: floor, baseplate
//   bodies: [{ kind: 'box'|'round'|'ball', dims, pos, rot: [x,y,z,w], density: 1, friction: .35, restitution: .3,
//              linearDamping: .05, angularDamping: .1, hold: false, ccd: true, meta: {…} }], // dims: box [w,h,d] · round [radius,height] (axis = local y) · ball [radius]
//   actions: [{ t, body, linvel: [x,y,z], angvel: [x,y,z], event: { type, v } }],             // a held body is released at t; film units
//   events: { minSpeed: 8, gap: .07, maxV: 220, watch: <body index> },                       // sound events; `watch` sets `impact`
// }
// → { fps, dur, impact, meta, frames[f][body] = [x,y,z,qx,qy,qz,qw], events: [{t, type: 'clack'|'thump'|…, v: 0..1}], sim }
import RAPIER from '@dimforge/rapier3d-compat';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export async function bake(spec) {
  await RAPIER.init();
  const { fps = 24, dur, gravity = 620, simGravity = 100, stepsPerSec = 480, settle = 0.5 } = spec;
  const ev = { minSpeed: 8, gap: 0.07, maxV: 220, watch: null, ...spec.events };
  if (!(dur > 0)) throw new Error('bake: spec.dur (film seconds) is required');
  if (stepsPerSec % fps) throw new Error('bake: stepsPerSec must be a multiple of fps');
  const K = Math.sqrt(gravity / simGravity), SUB = stepsPerSec / fps;

  const world = new RAPIER.World({ x: 0, y: -simGravity, z: 0 });
  world.timestep = K / stepsPerSec;                       // one step = 1/stepsPerSec film seconds
  const AE = RAPIER.ActiveEvents.COLLISION_EVENTS;
  for (const s of spec.statics ?? [])
    world.createCollider(RAPIER.ColliderDesc.cuboid(...s.half).setTranslation(...s.pos).setFriction(s.friction ?? 0.8).setRestitution(s.restitution ?? 0.2).setActiveEvents(AE));

  const bodies = [], meta = [], byCollider = new Map();
  for (const b of spec.bodies ?? []) {
    const [x, y, z, w] = b.rot ?? [0, 0, 0, 1];
    const rb = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(...b.pos).setRotation({ x, y, z, w })
      .setCcdEnabled(b.ccd ?? true).setLinearDamping(b.linearDamping ?? 0.05).setAngularDamping(b.angularDamping ?? 0.1));
    const d = b.dims, cd = b.kind === 'ball' ? RAPIER.ColliderDesc.ball(d[0])
      : b.kind === 'round' ? RAPIER.ColliderDesc.cylinder(d[1] / 2, d[0])
      : RAPIER.ColliderDesc.cuboid(d[0] / 2, d[1] / 2, d[2] / 2);
    const col = world.createCollider(cd.setDensity(b.density ?? 1).setFriction(b.friction ?? 0.35).setRestitution(b.restitution ?? 0.3).setActiveEvents(AE), rb);
    byCollider.set(col.handle, bodies.length); bodies.push(rb); meta.push({ kind: b.kind, dims: b.dims, ...b.meta });
    if (b.hold) rb.setBodyType(RAPIER.RigidBodyType.Fixed, true);   // held still until its action releases it
  }
  for (let k = 0; k < Math.round(settle * stepsPerSec); k++) world.step();   // let the set come to rest

  const actions = (spec.actions ?? []).map(a => ({ ...a, frame: Math.round(a.t * fps) }));
  const N = Math.round(dur * fps) + 1, frames = [], events = [], lastHit = new Map();
  let impact = null;
  const ZERO = { x: 0, y: 0, z: 0 }, vec = (v, s = 1) => ({ x: v[0] / s, y: v[1] / s, z: v[2] / s });
  for (let f = 0; f < N; f++) {
    frames.push(bodies.map(b => { const p = b.translation(), r = b.rotation(); return [p.x, p.y, p.z, r.x, r.y, r.z, r.w].map(v => +v.toFixed(3)); }));
    for (let k = 0; k < SUB; k++) {
      const t = (f * SUB + k) / stepsPerSec;
      if (k === 0) for (const a of actions.filter(a => a.frame === f)) {
        const b = bodies[a.body];
        if (b.bodyType() !== RAPIER.RigidBodyType.Dynamic) b.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
        if (a.linvel) b.setLinvel(vec(a.linvel, K), true);
        if (a.angvel) b.setAngvel(vec(a.angvel, K), true);
        if (a.event) events.push({ t: a.t, ...a.event });
      }
      const pre = bodies.map(b => b.linvel()), eq = new RAPIER.EventQueue(true);
      world.step(eq);
      eq.drainCollisionEvents((h1, h2, started) => {
        if (!started) return;
        const a = byCollider.get(h1), b = byCollider.get(h2);
        if (a === undefined && b === undefined) return;                       // static vs static
        const va = a !== undefined ? pre[a] : ZERO, vb = b !== undefined ? pre[b] : ZERO;
        const speed = K * Math.hypot(va.x - vb.x, va.y - vb.y, va.z - vb.z);     // back to film units
        const body = a ?? b, ground = a === undefined || b === undefined;
        if (speed < ev.minSpeed || t - (lastHit.get(body) ?? -1) < ev.gap) return;
        lastHit.set(body, t);
        if (ev.watch !== null && (a === ev.watch || b === ev.watch) && !ground && impact === null) impact = t;
        events.push({ t: +t.toFixed(3), type: ground ? 'thump' : 'clack', v: +Math.min(1, speed / ev.maxV).toFixed(2) });
      });
      eq.free();
    }
  }
  events.sort((a, b) => a.t - b.t);
  return { fps, dur, impact, meta, frames, events, sim: { K, simGravity, gravity, stepsPerSec, rapier: RAPIER.version() } };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [specPath, out = 'trajectory.json'] = process.argv.slice(2);
  if (!specPath) { console.error('usage: node core/physics/bake.mjs <spec.mjs> [out.json]'); process.exit(1); }
  const m = await import(pathToFileURL(resolve(specPath)).href);
  const spec = typeof m.default === 'function' ? await m.default() : m.default;
  const T = await bake(spec);
  writeFileSync(out, JSON.stringify(T));
  console.log(`${out}: ${T.meta.length} bodies, ${T.frames.length} frames, ${T.events.length} events, impact ${T.impact ?? 'none'}`);
}
