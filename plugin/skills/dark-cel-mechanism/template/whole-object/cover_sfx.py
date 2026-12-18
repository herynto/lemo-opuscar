# Excerpt from films/dslr-camera/audio/gen_sfx.py (v3): the sound of the opening and closing cut. Paste at the END of the film's gen_sfx, so the seeded draws of the other sounds stay the same.
# Names it uses (E, B, FR, rng, place, hit, note) are that file's own. ALU and GLASS are the DSLR's materials: take the new object's real housing material.
COVER_G = .5
# One tick per group of blocks as the front passes, in the housing's own material (glass where the front glass is cut), panned to the block.
# Placed last, so the seeded draws of every sound above stay as they were. Up to 3 ticks a frame; crowding rule as for the landings.
for c in E['cover']:
    P = c['pops']; fr = {}; d = c['t1'] - c['t0']; tk = []
    for q in P: fr.setdefault(int(q[0] / FR), []).append(q)
    top = max(map(len, fr.values()))
    for f in sorted(fr):
        q = fr[f]; m = 1 + int(round(2 * (len(q) / top) ** .7)); gl = [a for a in q if a[2]]
        for j in range(m): a = q[int(rng.integers(len(q)))]; tk.append((f * FR + FR * (j + .6 * rng.random()) / m, np.clip((a[1] - 540) / 900, -.7, .7), 0))
        if gl: a = gl[int(rng.integers(len(gl)))]; tk.append((f * FR + FR * rng.random(), np.clip((a[1] - 540) / 900, -.7, .7), 1))
    if c['kind'] == 'cut open':                                                                     # the first cracks: blocks come loose `life` before they go
        ls = {}; [ls.setdefault(int((q[0] - c['life']) / FR), q) for q in P if q[0] - c['life'] < P[0][0] - .02]; tk = [(f * FR + FR * rng.random(), np.clip((q[1] - 540) / 900, -.7, .7), 0) for f, q in sorted(ls.items())] + tk
    tt = np.array([a[0] for a in tk]); up = c['kind'] == 'close'
    for t, pan, gl in tk:
        u = (t - c['t0']) / d; cr = 10 ** (-min(1.5 * (np.sum(np.abs(tt - t) <= .06) - 1), 4.5) / 20); k = B['GLASS' if gl else 'ALU'].grain((1.5 if gl else -1) + (2.5 * u if up else 2.5 * (1 - u)) + 1.4 * (rng.random() - .5))
        place(*k, t, COVER_G * cr * (1.3 if gl else 1) * (.7 + .6 * rng.random()), pan)
    note(c['t0'], 'COVER %s: %d ticks along the cutting front, %d of them glass' % (c['kind'], len(tk), sum(a[2] for a in tk)), COVER_G, 0, 'events.json cover', B['ALU'].name + ', ' + B['GLASS'].name, end=c['t1'])
    if 'seat' in c: hit('ALU_L', c['seat'], .24, 0, 'COVER closed: a soft seat', -5, 'events.json cover'); hit('CLUNK', c['seat'], .16, 0, None, -4); hit('RUBBER', c['seat'], .2, 0, None, -2)
