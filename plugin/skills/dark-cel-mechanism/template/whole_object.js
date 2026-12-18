// The opening and closing cut, and the slow sway: the timing code of the DSLR film v3, approved 2026-12-18. Pure functions of film time t (s).
// Every value marked "film" belongs to one film; the rest is the style. README.md says how to wire it in.

// ───────── the cover: the half of the object that the section removes ─────────
// open: the voxel build run backwards, so the cut starts at the block at COVER.seed; shut: the same build forwards, so that place closes last.
export const COVER = { cls: 'L', cell: .46, seed: [.45, .42, .42], dir: [0, 0, 0], k: 2, n: 110, burst: 0, kit: 1.7, dark: .10 };
//                                 ^ film: about 1/30 of the object's width, in its unit
//                                            ^ film: where the cut starts, as a share of the cover's box: over the part the voice names first
// Answers like pieceAt: null = not there, 1 = whole, { e, g } = e seconds into a build of length g.
export const makeCover = ({ open, shut }) => t => {
  if (t >= open[1] && t < shut[0]) return null;
  const a = t < open[1], g = a ? open[1] - open[0] : shut[1] - shut[0], e = a ? open[1] - t : t - shut[0];
  return e < g + .3 ? { e, g } : 1;
};

// ───────── the sway: laid over the finished camera path, whose holds and glides keep their times ─────────
// swings: whole swings a film, the number nearest to DUR / 10.75. amp: degrees at even places round the film (a smooth closed curve), from render/sway_fit.py.
export function makeSway({ DUR, swings = Math.max(1, Math.round(DUR / 10.75)), phase = .54167, amp = [10], el = 1 }) {
  const n = amp.length, turn = t => 2 * Math.PI * (t / DUR * swings + phase);
  const size = t => { const x = ((t / DUR) % 1 + 1) % 1 * n, i = Math.floor(x), u = x - i, g = k => amp[(i + k + n) % n];
    return (g(-1) * (1 - u) ** 3 + g(0) * (3 * u ** 3 - 6 * u * u + 4) + g(1) * (-3 * u ** 3 + 3 * u * u + 3 * u + 1) + g(2) * u ** 3) / 6; };
  return t => ({ amp: size(t), az: size(t) * Math.sin(turn(t)), el: el * Math.sin(turn(t) + Math.PI / 2) });
}
