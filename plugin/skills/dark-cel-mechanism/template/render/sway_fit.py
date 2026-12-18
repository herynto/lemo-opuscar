"""Fits the sway's amplitude so that camera path + sway stay under a limit. Needs numpy and scipy.
.venv/bin/python sway_fit.py base.json [--swings 8] [--amp 10] [--limit .246] [--phase .54167 | --phase search] [--min-az FROM TO DEG] [--max-az FROM TO DEG]
base.json: the path's azimuth at every frame WITHOUT sway, a JSON list. --min-az / --max-az (repeatable): between two frames stay above / below DEG, so a part is not hidden."""
import argparse, json, numpy as np
from scipy.optimize import minimize
p = argparse.ArgumentParser(); p.add_argument('base'); p.add_argument('--swings', type=int); p.add_argument('--fps', type=float, default=24); p.add_argument('--amp', type=float, default=10); p.add_argument('--limit', type=float, default=.246)
p.add_argument('--phase', default='.54167'); p.add_argument('--min-az', nargs=3, type=float, action='append', default=[]); p.add_argument('--max-az', nargs=3, type=float, action='append', default=[]); a = p.parse_args()
b = np.array(json.load(open(a.base))); N = len(b); n = 32; swings = a.swings or max(1, round(N / a.fps / 10.75)); M = np.zeros((N, n))
for f in range(N):
    x = f / N * n; i = int(x); u = x - i
    for k, w in zip((-1, 0, 1, 2), ((1-u)**3, 3*u**3-6*u*u+4, -3*u**3+3*u*u+3*u+1, u**3)): M[f, (i+k) % n] += w / 6
d = np.roll(b, -1) - b; keep = [(slice(int(f), int(t)), v, 1) for f, t, v in a.min_az] + [(slice(int(f), int(t)), v, -1) for f, t, v in a.max_az]; best = None
for ph in (np.arange(0, 1, 1/24) if a.phase == 'search' else [float(a.phase)]):
    S = M * np.sin(2*np.pi*(np.arange(N)/N*swings + ph))[:, None]; D = np.roll(S, -1, 0) - S
    def cost(x):
        v = d + D @ x; e = np.maximum(np.abs(v) - a.limit, 0); s = np.roll(x, -1) - x
        c = np.sum((x-a.amp)**2) + .5*np.sum(s*s) + 4e5*np.sum(e*e); g = 2*(x-a.amp) + (np.roll(s, 1) - s) + 8e5*(D.T @ (e*np.sign(v)))
        for sl, lim, sg in keep: h = np.maximum(sg * (lim - (b + S @ x)[sl]), 0); c += 1e3*np.sum(h*h); g -= 2e3 * sg * (S[sl].T @ h)
        return c, g
    r = minimize(cost, np.full(n, a.amp), jac=True, bounds=[(min(1.5, a.amp), a.amp)]*n, method='L-BFGS-B', options=dict(maxiter=3000))
    if best is None or r.fun < best[0]: best = (r.fun, ph, r.x, np.abs(d + D @ r.x).max())
print(f'swings {swings} phase {best[1]:.5f} max {best[3]:.3f} deg/frame, amplitude {best[2].min():.2f} to {best[2].max():.2f}'); print('amp', [round(float(x), 2) for x in best[2]])
