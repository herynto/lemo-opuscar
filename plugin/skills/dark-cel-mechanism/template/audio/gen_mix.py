"""Voice stem, ducking, balance and master: audio/vo.wav, music.wav, sfx.wav, mix.wav (stereo 48 kHz), measure.json and the final cues.json.
Needs music_raw.wav and sfx_raw.wav (gen_music.py, gen_sfx_v9.py). Run from the library root with .venv/bin/python.

v15: the film is a ring of 86.0 s. The voice is the approved narration (narration_draft_v15.wav, cut from the takes by voice/draft3/asm.py) times
one constant gain: no trim, fade, filter, gain or compressor per take, because the seam runs through the middle of one take. Everything with a
memory (ducking envelope, band split, limiter) runs over three turns of the film and the middle one is kept, so the last sample leads
into the first."""
import sys, json, os, subprocess, re, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.abspath(os.path.join(HERE, '../../..')); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfiltfilt, sosfilt, resample_poly
from core.audio.sfx import SR

EV = json.load(open(HERE + '/events_v3.json')); DUR = EV['dur']; N = int(round(DUR * SR)); assert EV['loop']
LN = json.load(open(HERE + '/voice/draft3/timing.json'))['lines']
def ring(fn, x):                          # fn over three turns of the film, the middle one kept
    return fn(np.concatenate([x] * 3))[N:2 * N]
def bandsplit(x, a, b):                   # zero-phase 3-band split along axis 0
    lo = sosfiltfilt(butter(4, a, 'low', fs=SR, output='sos'), x, axis=0)
    hi = sosfiltfilt(butter(4, b, 'high', fs=SR, output='sos'), x, axis=0)
    return lo, x - lo - hi, hi
def smooth_level(x, att, rel):
    a, r = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); e = np.zeros(len(x)); c = 0.0
    for i, v in enumerate(x): c = a * c + (1 - a) * v if v > c else r * c + (1 - r) * v; e[i] = c
    return e
db = lambda x: 20 * np.log10(x)
rms = lambda x: np.sqrt(np.mean(x ** 2))

vo, sr = sf.read(HERE + '/narration_draft_v15.wav'); assert sr == SR and vo.ndim == 1 and len(vo) == N
vo = vo * (.5 / np.abs(vo).max()); vo_st = np.stack([vo, vo], 1)
M = sf.read(HERE + '/music_raw.wav')[0]; X = sf.read(HERE + '/sfx_raw.wav')[0]; assert len(M) == len(X) == N, (len(M), len(X), N)

# ---- sidechain: speech level -> music ducks and gives way in 300 Hz-4 kHz; sfx dips a little ----
act = ring(lambda v: smooth_level(v, .03, .35), np.abs(vo)); act = np.clip(act / np.percentile(act[act > 1e-4], 70), 0, 1)
act = ring(lambda v: sosfilt(butter(1, 6, 'low', fs=SR, output='sos'), v), act).clip(0, 1)
Ml, Mm, Mh = (b[N:2 * N] for b in bandsplit(np.concatenate([M] * 3), 300, 4000))
duck = lambda depth_db: 10 ** (-depth_db * act / 20)[:, None]
Mduck = Ml * duck(3) + Mm * duck(9) + Mh * duck(4); Xduck = X * duck(4.5)

# ---- balance in the speech regions (RMS): sfx 10.6 dB under the voice, music MUSIC_UNDER_DB under it (v14: 16.0; the user wants the music low) ----
MUSIC_UNDER_DB, SFX_UNDER_DB = 16.5, 10.6
speech = act > .5; rv = rms(vo[speech])
def under(s): return float(db(rv / rms(s.mean(1)[speech])))
gm = 10 ** ((under(Mduck) - MUSIC_UNDER_DB) / 20); gx = 10 ** ((under(Xduck) - SFX_UNDER_DB) / 20)
Mduck *= gm; Xduck *= gx

# ---- hit guard: an average lets single hits through, so every effect is also held under the voice one by one ----
# The effect's 60 ms level (200 Hz-6 kHz, where words live) stays HIT_UNDER_DB under the voice around it; a quiet word counts as at most
# 6 dB below the usual voice level. The gain moves before the hit and lets go slowly, so a hit gets quieter as a whole and keeps its shape.
# Runs after the balance: never raise the effects again to win back the average.
HIT_UNDER_DB = 6.0
_sp = butter(2, [200, 6000], 'band', fs=SR, output='sos')
def blevel(x, w): return 10 * np.log10(np.maximum(uniform_filter1d(sosfiltfilt(_sp, np.concatenate([x] * 3)) ** 2, int(w * SR)), 1e-12))[N:2 * N]
vl = blevel(vo, .3); vmed = float(np.median(vl[speech])); vref = np.clip(vl, vmed - 6, vmed)
def margin(s): return vref - blevel(s.mean(1), .06)
def guard(s):
    for _ in range(4):
        need = np.maximum(0, HIT_UNDER_DB - margin(s))
        if need.max() < .3: break
        w = int(.06 * SR); need = np.concatenate([need] * 3); need = uniform_filter1d(maximum_filter1d(need, 2 * w + 1), w)   # early and wide enough to cover the whole hit
        s = s * (10 ** (-need[N:2 * N] / 20))[:, None]
    return s
before = margin(Xduck); Xduck = guard(Xduck); after = margin(Xduck)
hit_guard = dict(limit_db=HIT_UNDER_DB, closest_before_db=float(before.min()), closest_after_db=float(after.min()), share_held=float((before < HIT_UNDER_DB).mean()))
assert after.min() > HIT_UNDER_DB - .6, hit_guard
bus = vo_st + Mduck + Xduck

# ---- master: one gain to -14 LUFS and a look-ahead limiter that sees the peaks between samples (4x) and moves both channels together ----
CEIL_DB = -1.8                                                    # leaves room for what AAC adds
def ff_measure(x):
    with tempfile.TemporaryDirectory() as d:
        wavfile.write(d + '/m.wav', SR, x.astype(np.float32))
        r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', d + '/m.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1])
def limit(x, ceil, look=.004, rel=.06):
    pk = np.abs(resample_poly(x, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)
    n = int(look * SR); g = np.minimum(1, ceil / np.maximum(maximum_filter1d(pk, 2 * n + 1), 1e-9))
    r = 1 - np.exp(-1 / (rel * SR)); c = 1.0; h = np.empty(len(g))
    for i, v in enumerate(g): c = v if v < c else c + (v - c) * r; h[i] = c      # at once down, slowly back up
    return x * uniform_filter1d(h, n)[:, None]
gtot = 10 ** ((-14 - ff_measure(bus)[0]) / 20)
for it in range(8):
    x = ring(lambda v: limit(v, 10 ** (CEIL_DB / 20)), bus * gtot); I, TP = ff_measure(x)
    if abs(I + 14) < .06: break
    gtot *= 10 ** ((-14 - I) / 20)
wavfile.write(HERE + '/mix.wav', SR, x.astype(np.float32))
# stems at the mix's balance and level (they sum to mix.wav up to the limiter)
for nm, st in [('vo', vo_st), ('music', Mduck), ('sfx', Xduck)]: wavfile.write(HERE + '/%s.wav' % nm, SR, (st * gtot).astype(np.float32))

# ---- checks ----
big = np.abs(bus * gtot).max(1); on = big > .05; gr = db(np.abs(x).max(1)[on] / big[on])                 # what the limiter took
v2 = wavfile.read(HERE + '/vo.wav')[1][:, 0].astype(float); ref = sf.read(HERE + '/narration_draft_v15.wav')[0]; g = (v2 @ ref) / (ref @ ref)
def around(y): return round(float(db(rms(y[-SR:]))), 1), round(float(db(rms(y[:SR]))), 1)
h = SR // 20; step = np.abs(np.diff(np.concatenate([x[-h:], x[:h]]), axis=0)).max(1); rest = np.delete(step, h - 1)
out = dict(lufs=I, true_peak_dbfs=TP, voice_minus_music_db=under(Mduck), voice_minus_sfx_db=under(Xduck), hit_guard=hit_guard, speech_share=float(speech.mean()),
           voice_vs_narration=dict(gain_db=float(db(g)), residual_db=float(db(rms(v2 - g * ref) / rms(v2)))),
           limiter=dict(max_db=float(-gr.min()), share_over_1db=float((gr < -1).mean()), share_over_3db=float((gr < -3).mean())),
           seam_1s_before_after_db=dict(mix=around(x), music=around(Mduck * gtot), sfx=around(Xduck * gtot), voice=around(vo_st * gtot)),
           seam_sample_step=dict(seam=float(step[h - 1]), median_50ms=float(np.median(rest)), max_50ms=float(rest.max())))
json.dump(out, open(HERE + '/measure.json', 'w'), indent=1); print(json.dumps(out))

# ---- cues.json: every sound with time, source, gain (before the mix balance), pan ----
cs = json.load(open(HERE + '/cues_sfx.json')); cm = json.load(open(HERE + '/cues_music.json'))
json.dump(dict(
    note='sfx gain = level inside the sfx stem before the mix balance; the music/sfx/vo stems in this folder are the ducked, balanced, master-gained versions that sum to mix.wav. The film is a ring: tails past %.1f s sound from 0 s' % DUR,
    mix=dict(lufs=round(I, 2), true_peak_dbfs=round(TP, 2), voice_minus_music_db=round(under(Mduck), 1), voice_minus_sfx_db=round(under(Xduck), 1), master_gain_db=round(float(db(gtot)), 2),
             music_gain_before_master=round(float(gm), 3), sfx_gain_before_master=round(float(gx), 3), duck_db='music low 3 / 300 Hz-4 kHz 9 / high 4; sfx 4.5'),
    voice=[dict(t=l['start'], name='voice ' + l['id'], src='narration_draft_v15.wav (voice/draft3/%s.wav at start - file_offset %.3f)' % (l['id'], l['file_offset']), dur=l['dur']) for l in LN],
    silences=[], sfx=cs, music=[dict(c, name=c['inst'], src='gen_music.py: ' + c.get('why', '')) for c in cm]), open(HERE + '/cues.json', 'w'), indent=1)
print('cues.json written:', len(cs), 'sfx,', len(cm), 'music notes,', len(LN), 'voice lines')
