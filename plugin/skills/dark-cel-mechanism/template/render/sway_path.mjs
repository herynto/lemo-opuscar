// The camera path's azimuth at every frame, without the sway, for the fit (run from the library root):
//   node films/engine-four-stroke/render/sway_path.mjs /tmp/base.json && .venv/bin/python films/engine-four-stroke/render/sway_fit.py /tmp/base.json
import fs from 'fs'; import { pathAt, camAt, DUR } from '../shots.js';
const N = Math.round(DUR * 24), b = [...Array(N)].map((_, f) => pathAt(f / 24)), c = [...Array(N)].map((_, f) => camAt(f / 24));
const mx = a => a.reduce((m, v, i) => { const d = Math.abs(a[(i + 1) % N] - v); return d > m[0] ? [d, i / 24] : m; }, [0, 0]);
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(b.map(q => q.az)));
console.log('largest azimuth step a frame, ring: path', mx(b.map(q => q.az)), 'with sway', mx(c.map(q => q.az)), '| zoom', mx(c.map(q => Math.log(q.d) * 100)), '% a frame');
