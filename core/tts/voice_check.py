"""Voice drift check: python core/tts/voice_check.py lines.json voices_dir --ref ref.wav [--text-field say|text] [--timbre-z 2.5] [--pitch 4.0]
       [--timbre-z-max 6.0] [--pitch-max 9.0] [--sag-rate 0.30] [--sag-pitch 3.0]
Catches takes that no longer sound like the cloned speaker, which the speech-to-text check passes: a cloning model (Higgs, F5…) sometimes slides
into another voice for one line, every word still right. Run it next to asr_check.py, on the same takes.
lines.json is a list of lines [{id, text…}] or an object {"lines": [...]}; each take is voices_dir/<id>.wav, --ref the recording the voice was
cloned from. Per take:
  timbre  how far the take's mean MFCC (c1–c12 of a 40-band mel spectrum, voiced frames only) sits from the other takes' (robust spreads from the
          run's median; needs 5 takes or more). A speaker proxy: an emotional read moves it a little, another voice a lot. Also printed: the
          distance from the reference (ref dist, in the reference's own frame spreads), for information.
  pitch   median f0 (YIN, 60–400 Hz, voiced frames only, octave jumps folded back to the take's own median) in semitones from the reference's.
  rate    words per second of speech (the take trimmed of leading and trailing silence; CJK text counts each character as a word). Reported only.
A take is flagged when its timbre stands out (> --timbre-z) and its pitch is off (beyond ±--pitch semitones) together, which is what another voice
does, or when either is extreme on its own (> --timbre-z-max, beyond ±--pitch-max). An expressive line moves one of them, rarely both: an
excited question can sit 6–7 semitones above the reference with the same timbre. A take whose timbre stands out with its pitch in range is a NOTE
(listen to it), not a flag.
Across the film: the median rate and pitch of the unflagged takes, and a sag check, the last third's median rate and pitch against the first
third's (flagged takes left out; 6 takes or more). A rate drop beyond --sag-rate (a fraction) or a pitch drop beyond --sag-pitch semitones is a
sag: the read runs out of energy towards the end.
These are measurements, not an ear: a take that passes can still sound wrong (a slurred word, an odd stress), so listen when you can. The defaults
were set on Higgs v3 Indonesian takes against 10–16 s references; with another engine, language or reference, check them on a run you know is good.
Writes voices_dir/voice_check.json (per take and for the run).
Exit codes: 0 all takes pass and no sag; 1 some takes flagged or the read sags; 2 the check could not run (missing or unreadable WAV, no lines).
"""
import sys, json, os, re, argparse
import numpy as np

SR = 16000
FRAME, HOP = 640, 160            # 40 ms frames (two periods of 60 Hz for YIN), 10 ms hop
FMIN, FMAX = 60.0, 400.0
MIN_RUN = 5                      # takes needed before one can stand out from the run
CJK = re.compile('[㐀-鿿豈-﫿぀-ヿ가-힯]')


def load(path):
    import soundfile as sf, soxr
    y, sr = sf.read(path, dtype='float64', always_2d=True)
    y = y.mean(1)
    if sr != SR: y = soxr.resample(y, sr, SR, quality='HQ')
    if not len(y) or not np.any(y): raise ValueError('silent or empty')
    return y / np.max(np.abs(y))


def frames(y):
    if len(y) < FRAME: y = np.pad(y, (0, FRAME - len(y)))
    n = 1 + (len(y) - FRAME) // HOP
    idx = np.arange(FRAME)[None, :] + HOP * np.arange(n)[:, None]
    return y[idx]


def active(fr):
    """Frames with speech energy: within 35 dB of the take's loud frames (95th percentile), so breaths and room noise drop out."""
    db = 10 * np.log10(np.mean(fr ** 2, axis=1) + 1e-12)
    return db > np.percentile(db, 95) - 35


def yin(fr):
    """f0 per frame (Hz, 0 when unvoiced) by YIN: cumulative-mean-normalised difference, first dip under 0.15 (or the global minimum if
    under 0.35), parabolic interpolation."""
    W = FRAME // 2
    tmin, tmax = int(SR / FMAX), int(SR / FMIN)
    x = fr - fr.mean(1, keepdims=True)
    # difference function d(tau) = sum_j (x_j - x_{j+tau})^2 over a window of W samples, by FFT autocorrelation
    nfft = 1 << (2 * FRAME - 1).bit_length()
    X = np.fft.rfft(x, nfft); Xw = np.fft.rfft(x[:, :W], nfft)
    corr = np.fft.irfft(X * np.conj(Xw), nfft)[:, :tmax + 2]          # sum_j x_j x_{j+tau}, j < W
    sq = np.cumsum(np.pad(x ** 2, ((0, 0), (1, 0))), axis=1)
    e0 = sq[:, W:W + 1]
    taus = np.arange(tmax + 2)
    etau = sq[:, taus + W] - sq[:, taus]
    d = e0 + etau - 2 * corr
    d[:, 0] = 0
    cm = np.cumsum(d[:, 1:], axis=1) / np.arange(1, tmax + 2)
    dn = np.ones_like(d); dn[:, 1:] = d[:, 1:] / np.maximum(cm, 1e-12)
    f0 = np.zeros(len(fr))
    for i, row in enumerate(dn):
        seg = row[tmin:tmax + 1]
        below = np.nonzero(seg < 0.15)[0]
        if len(below):
            k = below[0]
            while k + 1 < len(seg) and seg[k + 1] < seg[k]: k += 1
        else:
            k = int(np.argmin(seg))
            if seg[k] >= 0.35: continue
        t = k + tmin
        if 0 < t < len(row) - 1:
            a, b, c = row[t - 1], row[t], row[t + 1]
            den = a - 2 * b + c
            t = t + (0.5 * (a - c) / den if abs(den) > 1e-12 else 0)
        f0[i] = SR / t
    return f0


def fold_octaves(f):
    """Fold frames an octave off the take's own median back towards it (a YIN double or half), so one jump doesn't move the median.
    Folding is against the take itself, never the reference, so a real change of register still shows."""
    if not len(f): return f
    m = np.median(f); f = f.copy()
    for _ in range(2):
        f = np.where(f > m * 1.6, f / 2, f); f = np.where(f < m / 1.6, f * 2, f)
    return f


_MEL = None


def mel_fb(nfft=1024, n=40, fmin=60, fmax=7600):
    global _MEL
    if _MEL is None:
        hz2mel = lambda h: 2595 * np.log10(1 + h / 700); mel2hz = lambda m: 700 * (10 ** (m / 2595) - 1)
        pts = mel2hz(np.linspace(hz2mel(fmin), hz2mel(fmax), n + 2))
        bins = np.fft.rfftfreq(nfft, 1 / SR)
        fb = np.zeros((n, len(bins)))
        for i in range(n):
            lo, c, hi = pts[i:i + 3]
            fb[i] = np.clip(np.minimum((bins - lo) / (c - lo), (hi - bins) / (hi - c)), 0, None)
        _MEL = fb
    return _MEL


def mfcc(fr):
    from scipy.fft import dct
    x = fr[:, :400] * np.hamming(400)                     # 25 ms analysis window at the start of each 40 ms frame
    x = np.concatenate([x[:, :1], x[:, 1:] - 0.97 * x[:, :-1]], axis=1)   # pre-emphasis
    p = np.abs(np.fft.rfft(x, 1024)) ** 2
    lm = np.log(p @ mel_fb().T + 1e-10)
    return dct(lm, type=2, norm='ortho', axis=1)[:, 1:13]  # c0 (loudness) dropped


def measure(y):
    fr = frames(y)
    act = active(fr)
    f0 = yin(fr)
    voiced = act & (f0 > 0)
    if voiced.sum() < 10: raise ValueError('too little voiced speech to measure')
    on = np.nonzero(act)[0]
    speech = (on[-1] - on[0] + 1) * HOP / SR + (FRAME - HOP) / SR
    c = mfcc(fr[voiced])
    return dict(f0=float(np.median(fold_octaves(f0[voiced]))), mfcc=c.mean(0), mfcc_sd=c.std(0), speech=speech)


def count_words(text):
    return len(CJK.findall(text)) + len(re.findall(r"[^\W_]+(?:['’-][^\W_]+)*", CJK.sub(' ', text)))


def semis(a, b): return 12 * np.log2(a / b)


def timbre_z(M):
    """How far each take's mean MFCC sits from the run's centre (per-coefficient median), in robust spreads (1.4826 × MAD across takes,
    floored at half the typical spread so one very steady coefficient can't blow up): RMS over the 12 coefficients. Relative to the run,
    not the reference, because every take of an emotional read sits a little away from a calm reference; the drifted one sits away from its siblings."""
    centre = np.median(M, 0)
    spread = 1.4826 * np.median(np.abs(M - centre), 0)
    spread = np.maximum(spread, 0.5 * np.median(spread) + 1e-9)
    return np.sqrt(np.mean(((M - centre) / spread) ** 2, axis=1))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('lines'); ap.add_argument('voices_dir')
    ap.add_argument('--ref', required=True, help='the reference recording the voice was cloned from')
    ap.add_argument('--text-field', help="field with the spoken text (default: 'say' when a line has it, else 'text')")
    ap.add_argument('--timbre-z', type=float, default=2.5, help='timbre outlier, in robust spreads from the run (default 2.5)')
    ap.add_argument('--pitch', type=float, default=4.0, help='pitch off the reference, in semitones (default 4.0)')
    ap.add_argument('--timbre-z-max', type=float, default=6.0, help='timbre outlier flagged on its own (default 6.0)')
    ap.add_argument('--pitch-max', type=float, default=9.0, help='pitch off the reference flagged on its own, semitones (default 9.0)')
    ap.add_argument('--sag-rate', type=float, default=0.30, help='rate drop, last third vs first, reported as a sag (default 0.30)')
    ap.add_argument('--sag-pitch', type=float, default=3.0, help='pitch drop in semitones, last third vs first, reported as a sag (default 3.0)')
    a = ap.parse_args()

    def fail(msg): print(f'voice_check.py: {msg}', file=sys.stderr); sys.exit(2)
    try: data = json.load(open(a.lines, encoding='utf-8'))
    except (OSError, ValueError) as e: fail(f'cannot read {a.lines}: {e}')
    lines = data.get('lines') if isinstance(data, dict) else data
    if not isinstance(lines, list) or not lines or not all(isinstance(L, dict) and 'id' in L for L in lines):
        fail(f'{a.lines} has no lines with an id (a list of {{id, text}}, or {{"lines": [...]}})')
    try: ref = measure(load(a.ref))
    except Exception as e: fail(f'cannot measure the reference {a.ref}: {e}')

    meas = []
    for L in lines:
        path = os.path.join(a.voices_dir, f"{L['id']}.wav")
        try: meas.append(measure(load(path)))
        except Exception as e: fail(f'cannot measure {path}: {e}')
    M = np.array([m['mfcc'] for m in meas])
    use_z = len(lines) >= MIN_RUN
    zs = timbre_z(M) if use_z else [None] * len(lines)

    rows = []
    for L, m, z in zip(lines, meas, zs):
        field = a.text_field or ('say' if 'say' in L else 'text')
        n = count_words(str(L.get(field, '')))
        st = semis(m['f0'], ref['f0'])
        dist = float(np.sqrt(np.mean(((m['mfcc'] - ref['mfcc']) / (ref['mfcc_sd'] + 1e-9)) ** 2)))
        t_out, p_off = z is not None and z > a.timbre_z, abs(st) > a.pitch
        why = []
        if z is not None and z > a.timbre_z_max: why.append(f'timbre {z:.1f} spreads from the run, beyond {a.timbre_z_max}')
        if abs(st) > a.pitch_max: why.append(f'pitch {st:+.1f} st from the reference, beyond ±{a.pitch_max}')
        if not why and t_out and p_off: why.append(f'timbre {z:.1f} > {a.timbre_z} and pitch {st:+.1f} st beyond ±{a.pitch}: another voice')
        note = 'timbre stands out from the run, pitch in range: listen to it' if t_out and not why else ''
        rows.append(dict(id=L['id'], timbre_z=None if z is None else round(float(z), 2), ref_dist=round(dist, 2), f0=round(m['f0'], 1),
                         pitch_st=round(float(st), 2), words=n, speech_s=round(m['speech'], 2),
                         rate=round(n / m['speech'], 2) if n else None, flags=why, note=note))
        r = rows[-1]
        print('FLAG' if why else 'NOTE' if note else 'OK  ', f"{r['id']:<6} timbre {'-' if z is None else f'{z:4.1f}':>4} (ref dist {dist:.2f})  "
              f"pitch {m['f0']:4.0f} Hz {st:+5.1f} st  rate {'-' if r['rate'] is None else r['rate']:>4} w/s",
              f"  ({'; '.join(why) or note})" if why or note else '')

    # the run, and the sag: thirds by position; flagged takes left out of the medians (a drifted take isn't the read's energy)
    med = lambda v: float(np.median(v)) if len(v) else None
    good = [r for r in rows if not r['flags']]
    k = max(1, len(rows) // 3)
    first = [r for r in rows[:k] if not r['flags']]; last = [r for r in rows[-k:] if not r['flags']]
    r1, r2 = med([r['rate'] for r in first if r['rate']]), med([r['rate'] for r in last if r['rate']])
    p1, p2 = med([r['f0'] for r in first]), med([r['f0'] for r in last])
    sag = []
    if len(rows) >= 6:
        if r1 and r2 and (r1 - r2) / r1 > a.sag_rate: sag.append(f'rate {r1:.2f} → {r2:.2f} w/s ({(r2 - r1) / r1:+.0%})')
        if p1 and p2 and semis(p2, p1) < -a.sag_pitch: sag.append(f'pitch {p1:.0f} → {p2:.0f} Hz ({semis(p2, p1):+.1f} st)')
    rnd = lambda x, d=2: None if x is None else round(x, d)
    run = dict(ref=a.ref, ref_f0=round(ref['f0'], 1), median_rate=rnd(med([r['rate'] for r in good if r['rate']])),
               median_f0=rnd(med([r['f0'] for r in good]), 1),
               first_third=dict(ids=[r['id'] for r in first], rate=rnd(r1), f0=rnd(p1, 1)),
               last_third=dict(ids=[r['id'] for r in last], rate=rnd(r2), f0=rnd(p2, 1)), sag=sag,
               timbre_z_checked=use_z,
               thresholds=dict(timbre_z=a.timbre_z, pitch=a.pitch, timbre_z_max=a.timbre_z_max, pitch_max=a.pitch_max,
                               sag_rate=a.sag_rate, sag_pitch=a.sag_pitch))
    try: json.dump(dict(run=run, takes=rows), open(os.path.join(a.voices_dir, 'voice_check.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    except OSError as e: fail(f'cannot write voice_check.json: {e}')
    bad = [r['id'] for r in rows if r['flags']]
    f = lambda x, d=0: '-' if x is None else f'{x:.{d}f}'
    print(f"reference {ref['f0']:.0f} Hz · run (unflagged takes) {f(run['median_rate'], 2)} w/s, {f(run['median_f0'])} Hz · "
          f"first third {f(r1, 2)} w/s {f(p1)} Hz → last third {f(r2, 2)} w/s {f(p2)} Hz")
    if not use_z: print(f'timbre outliers not checked: needs {MIN_RUN} takes or more, the run has {len(rows)}')
    if sag: print('SAG:', '; '.join(sag))
    print('flagged:', len(bad), f"({', '.join(bad)})" if bad else '', '· sag:', 'yes' if sag else 'no')
    sys.exit(1 if bad or sag else 0)


if __name__ == '__main__':
    main()
