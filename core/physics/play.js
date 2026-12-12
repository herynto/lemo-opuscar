// Plays a baked run (core/physics/bake.mjs) inside a film page. No physics runs here: render(t) only reads the record,
// so any frame can be rendered alone, in any order, by any worker (TECHNIQUE.md §2).
//   const T = await loadBake('trajectory.json');
//   render(t) { applyPose(T, t, rigs, { hold: 2 }); … }       // rigs[i] drives body i: a Group/Object3D whose origin is the body's centre
import * as THREE from 'three';

const QN = new THREE.Quaternion();

export async function loadBake(url = 'trajectory.json') {
  const r = await fetch(url); if (!r.ok) throw new Error(`loadBake: ${url} ${r.status} (run core/physics/bake.mjs first)`);
  return r.json();
}
export const frameAt = (T, t) => Math.min(Math.max(Math.round(t * T.fps), 0), T.frames.length - 1);   // nearest recorded frame

// hold 1: a new pose every film frame, smoothed between samples (slerp) · hold 2: stop-motion on twos (12 fps in a 24 fps film) · hold n: on n's
export function applyPose(T, t, rigs, { hold = 1 } = {}) {
  if (hold > 1) {
    const f = Math.min(Math.floor(frameAt(T, t) / hold) * hold, T.frames.length - 1), fr = T.frames[f];
    rigs.forEach((g, k) => { const p = fr[k]; g.position.set(p[0], p[1], p[2]); g.quaternion.set(p[3], p[4], p[5], p[6]); });
    return;
  }
  const x = Math.min(Math.max(t, 0), T.dur) * T.fps, i = Math.min(Math.floor(x), T.frames.length - 2), a = x - i;
  rigs.forEach((g, k) => {
    const p = T.frames[i][k], n = T.frames[i + 1][k];
    g.position.set(p[0] + (n[0] - p[0]) * a, p[1] + (n[1] - p[1]) * a, p[2] + (n[2] - p[2]) * a);
    g.quaternion.set(p[3], p[4], p[5], p[6]).slerp(QN.set(n[3], n[4], n[5], n[6]), a);
  });
}

// the film time at which a baked event shows on screen when poses are held on n's (use it for sound and for camera shake)
export const snap = (T, t, hold = 1) => hold > 1 ? Math.round(t * T.fps / hold) * hold / T.fps : t;
