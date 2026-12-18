"""v15 sync check (run from the library root with .venv/bin/python; a film or a wav as argument checks its sound instead of the stems).
 1. voice: where each take of voice/draft3 really sits in the sound (cross-correlation) against its place in timing.json (start - file_offset)
 2. subtitles: the 29 cues (events_v3.json `subs`) are up from just before their first word until after their last one, with no hole between them
 3. sounds: where the hits of landings, bangs and springs rise in the sfx stem against their picture event
 4. the voice round the seam: no silence over 0.30 s in three turns of the film
Limit for 1 and 3: one frame (41.7 ms)."""
import json, os, re, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, sosfiltfilt
HERE = os.path.dirname(os.path.abspath(__file__)); FR = 1 / 24; SR = 48000; bad = 0
E = json.load(open(HERE + '/events_v3.json')); T = json.load(open(HERE + '/voice/draft3/timing.json')); DUR = E['dur']; N = int(round(DUR * SR))
def read(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-map', '0:a:0', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).mean(1).astype(float)
src = sys.argv[1] if len(sys.argv) > 1 else HERE + '/vo.wav'; y = read(src); print('sound:', src, '%.4f s' % (len(y) / SR))
def say(ok, s):
    global bad; bad += not ok; print(('ok    ' if ok else 'FAIL  ') + s)
# 1
R = int(.25 * SR); Y = np.concatenate([y[-R:], y, y[:R]]); off = {}
for l in T['lines']:
    x = sf.read('%s/voice/draft3/%s.wav' % (HERE, l['id']))[0]; a = int(round((l['start'] - l['file_offset']) * SR)); i0 = max(0, -a); x = x[i0:]; a += i0; x = x[:N - a]
    seg = Y[a:a + len(x) + 2 * R]; c = fftconvolve(seg, x[::-1], 'valid'); off[l['id']] = (int(np.argmax(c)) - R) / SR
w = max(off, key=lambda k: abs(off[k])); say(abs(off[w]) < FR, 'voice: %d takes, largest offset from timing.json %.2f ms (%s)' % (len(off), 1e3 * off[w], w))
# 2
S = sorted(E['subs'], key=lambda s: s['t0']); lead = [s['vo'][0] - s['t0'] for s in S]; tail = [s['t1'] - s['vo'][1] for s in S]
late = [s['id'] for s, a, b in zip(S, lead, tail) if a < 0 or a > .1 or b < -.06]
say(not late and all(abs(a['t1'] - b['t0']) < 1e-6 for a, b in zip(S, S[1:])) and S[0]['t0'] == 0 and abs(S[-1]['t1'] - DUR) < 1e-6,
    'subtitles: %d cues, no hole; up %.3f-%.3f s before the first word; they change %.3f s before to %.2f s after the end of their last word%s' % (len(S), min(lead), max(lead), -min(tail), max(tail), ', CHECK ' + ','.join(late) if late else ''))
# 3
if len(sys.argv) < 2:
    z = read(HERE + '/sfx.wav'); z = np.abs(sosfiltfilt(butter(2, 400, 'high', fs=SR, output='sos'), z)); k = int(.004 * SR); env = np.sqrt(np.convolve(z ** 2, np.ones(k) / k, 'same'))
    ev = sorted({(round(l['t'], 3), l['part']) for l in E['landings'] if l['cyl'] == 1 and l['size'] != 'S'} | {(round(b['t'], 3), 'bang %d' % b['cyl']) for b in E['bangs'] if b['shot'] in (3, 10, 11)} | {(round(E['springs'][0]['lock'], 3), 'valves shut')})
    h = int(1.5 * FR * SR); o = []
    for t, n in ev:
        i = int(t * SR); s = env[i - h:i + h]; d = np.maximum(s[k:] - s[:-k], 0); o.append((1e3 * (np.argmax(d) + k / 2 - h) / SR, n))
    in1 = [abs(a) < 1e3 * FR for a, _ in o]; m = np.median([a for a, _ in o])
    say(np.mean(in1) > .9, 'sounds: steepest rise within 1 frame of the picture for %d of %d large hits, median %+.1f ms; outside: %s' % (sum(in1), len(o), m, ', '.join('%s %+.0f ms' % (n, a) for (a, n), q in zip(o, in1) if not q) or 'none'))
# 4
    with tempfile.TemporaryDirectory() as d:
        sf.write(d + '/r.wav', np.concatenate([y] * 3), SR)
        for th in (-40, -45, -50):
            pk = 20 * np.log10(np.abs(y).max()) + 3                # thresholds as in voice/draft3/measure.py: for a voice peaking at -3 dBFS
            q = subprocess.run(['ffmpeg', '-hide_banner', '-i', d + '/r.wav', '-af', 'silencedetect=n=%.2fdB:d=0.05' % (th + pk), '-f', 'null', '-'], capture_output=True, text=True).stderr
            g = [(float(b), float(a) - float(b)) for a, b in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', q) if DUR - .5 <= float(a) - float(b) < 2 * DUR + .5]
            b, a = max(g); seam = [x for x, s in g if min(abs(s - DUR), abs(s + x - DUR), abs(s - 2 * DUR), abs(s + x - 2 * DUR)) < .02]
            say(b <= .30, 'voice gaps under %d dB: longest %.3f s at %.2f s; at the seam: %s' % (th, b, a - DUR, seam or 'none'))
print('%d failed' % bad); sys.exit(1 if bad else 0)
