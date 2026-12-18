"""The floor under the important sounds (run from the library root, after gen_mix.py): .venv/bin/python films/<name>/audio/key_hits.py
gen_mix.py's hit guard says how loud an effect may be; this says how faint an important one may be. Important = cues in cues_sfx.json with
key=1, set in gen_sfx: the signature, each strip-down layer, the seat of the closing cut, the hits the voice talks about. Not every tick.
FAIL: its loudest 60 ms (200 Hz-6 kHz) lies more than FAINT dB under the voice around it and it rises less than CLEAR dB over what sounds before it. WARN: it rises less than RISE dB over the effects and
music just before it, so it may blend in; in a quick run of hits that can be fine. Thin what sounds around it, or close it in look/gate/REVIEW.md with
a reason. Lower the neighbours first; raise the hit itself only while the hit guard allows it."""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, sosfiltfilt
RISE, FAINT, CLEAR = 1.0, 14.0, 3.0   # the elevator v2's landing door fails (14.9 under, 1.0 over); the approved engine v17's runners pass (15.4 under, but 4.4 over)
H = os.path.dirname(os.path.abspath(__file__))
def level(x, w):                                                  # dB, the film is a ring
    n = len(x); y = np.concatenate([x[-SR:], x, x[:SR]]); y = sosfiltfilt(butter(2, [200, 6000], 'band', fs=SR, output='sos'), y) ** 2
    return 10 * np.log10(np.maximum(uniform_filter1d(y, int(w * SR)), 1e-12))[SR:SR + n]
(X, SR), (M, _), (V, _) = (sf.read(H + '/%s.wav' % s) for s in ('sfx', 'music', 'vo')); N = len(X)
x, bed, v = level(X.mean(1), .06), level(X.mean(1) + M.mean(1), .06), level(V.mean(1), 1.0)
at = lambda t, a, b: np.arange(int((t + a) * SR), int((t + b) * SR)) % N
key = [c for c in json.load(open(H + '/cues_sfx.json')) if c.get('key') or c.get('signature')]
if not key: sys.exit('key_hits: no cue carries key=1; mark the important hits in gen_sfx')
bad = warn = 0
for c in key:
    t = c['t']; top = x[at(t, -.02, .15)].max(); rise = top - np.median(bed[at(t, -.30, -.06)]); under = v[int(t * SR) % N] - top
    f = under > FAINT and rise < CLEAR; w = not f and rise < RISE; bad += f; warn += w
    print('%s %6.2f s  %5.1f dB over what sounds before it, %5.1f dB under the voice  %s' % ('FAIL' if f else 'WARN' if w else 'ok  ', t, rise, under, c['name'][:60]))
print('key hits: %d of %d too faint (more than %g dB under the voice and not %g dB clear of their surroundings), %d may blend in' % (bad, len(key), FAINT, CLEAR, warn)); sys.exit(1 if bad else 0)
