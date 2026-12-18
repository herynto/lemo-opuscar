"""v15: one clock and one loop. Every time is film time, read from events_v3.json (the picture) or from audio/voice/draft3/timing.json (a word); the
old v8 clock, its `inserts` and F() are gone (the notes below that name them are history). The stem is a ring of 86.0 s: place() lays every
sound round it, so what rings past the last sample rings on over the first, and the hum makes whole turns. The engine of shot 14 is the
engine of shot 1 at the same level: no drone, no closing swishes, no louder first bang, no real silences.

v14: a part that builds up out of small blocks (events_v3.json voxel, shots.js VOX) gets an assembly texture: tiny ticks cut from the recordings
of its own material, as many as the front is dense in that frame, rising a little into the landing hit, which is unchanged. It replaces the
synthetic grow-in pop of those parts. Light pieces sound as in v13.

v13: the engine is built in its section (shots.js SECTION): the pieces the section removes are not in the events any more, so they have no
sound without a list here, and there are no cut beats to voice (only the closing reveal of shot 14). The intake port lands as its own piece.

v12: every time comes from the new schedule (events_v3.json: film time, built by shots.js PACE): the come-apart, the piston drop, the
falling air and fuel, the pump strokes, the soft bangs and the kits read their own events instead of typed times.

v11: the film is 80 s again (no inserted windows: events_v3.json `inserts` is empty, so F() is the identity) and the builds run fast
inside their beats, so their hits crowd: each crowded hit drops a little (crowd(): -1.5 dB per neighbour within 60 ms of a landing, at most
-4.5 dB; gear-tooth taps by their local rate, -3 dB at 60 a second), every bolt drops 1.5 dB per bolt turning at the same time (at most
-4.5 dB), and the ratchet clicks of all bolts are thinned to one every 45 ms (the clicks of a quick cross order otherwise fuse into a wall).

Foley stem for v9 (from gen_sfx_v7.py, v8 chain build kept): the piece-by-piece builds get one recorded sound per piece: every gear tooth a
small steel tap (workshop metal tapping), every bolt a run of recorded ratchet clicks (one per 30 degrees of its turn) and a torque click,
every piston ring and oil-ring part a light spread tick and a steel-clip snap, every valve keeper a tiny clip click; the crank's pieces
land in their own material. The film is 89.0 s: events_v3.json is in film time and its `inserts` map every v8 time below through F().
audio/sfx_raw.wav (stereo, 48 kHz) and audio/cues_sfx.json, built from REAL recorded material sounds.
Same inputs and outputs as gen_sfx_v3.py (events from audio/events_v3.json, the v4 SCRIPT.md production setup), but every impact is a recording of the part's
own material: cast iron, aluminium, steel, rubber, ceramic, a real ratchet wrench, a real chain, real air hiss / puff and a real combustion thump. The recordings are
CC0 packs kept in ~/.claude/lemo/lemo-sfx/ (see ~/.claude/lemo/lemo-sfx/README.md for sources, licences and the chosen files).
Per event: pick the material bank by part, take the next sample round-robin, nudge the pitch by part size (a few semitones at most, never enough to lose the
material), RMS-level it, align its transient (not the start of the file) to the landing frame. The synthetic grow-in pop and the sub thump stay, much lower, under the recording.
Deterministic: seeded generators and a fixed event order, so the same input gives a bit-identical file. Run from the library root with .venv/bin/python."""
import sys, json, os, zlib
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.abspath(os.path.join(HERE, '../../..')); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf, soxr
from scipy.signal import butter, sosfilt
from core.audio import sfx as X
from core.audio.sfx import SR, t_, bp, lp, hp, env_exp, norm

X._rng = np.random.default_rng(11)
rng = np.random.default_rng(5)
E = json.load(open(HERE + '/events_v3.json'))
DUR = E['dur']; FR = 1 / 24
TM = json.load(open(HERE + '/voice/draft3/timing.json')); WORDS = {l['id']: l['words'] for l in TM['lines']}
SHOT = {k: a for k, a, _ in E['shots']}
def W(line, word): return next(w['t0'] for w in WORDS[line] if w['w'].lower().strip('.,?') == word)   # film time of a word's start
NBUF = int(round(DUR * SR)); buf = np.zeros((NBUF, 2)); cues = []
LIBSFX = os.path.expanduser('~/.claude/lemo/lemo-sfx')
TUNE = 2 ** (0.35 / 12)                    # the score sits +35 cents: the synthetic pop and the hum follow it

# ---------------- the recordings ----------------
def load(pack, name):
    x, sr = sf.read('%s/%s/files/%s' % (LIBSFX, pack, name), dtype='float64')
    x = x.mean(1) if x.ndim > 1 else x
    if sr != SR: x = soxr.resample(x, sr, SR)
    return x - x.mean()

def smooth(x, n=48): return np.convolve(np.abs(x), np.ones(n) / n, 'same')

def onsets(x, thr=.2, gap=.012, hpf=1500):
    """times (samples) where the high-passed energy starts to rise: the click starts of a ratchet or a chain"""
    y = hp(x, hpf); e = smooth(y); d = np.maximum(0, np.diff(e)); d = np.convolve(d, np.ones(24) / 24, 'same'); out = []; last = -10 ** 9
    for i in np.where(d > thr * d.max())[0]:
        if i - last > gap * SR: out.append(int(i))
        last = i
    return out

def rise_start(x):
    """index where the hit begins to rise (walk back from the first sample above 25 % of the peak) and the index of that 25 % point (the contact)"""
    e = smooth(x, 24); m = e.max(); i = int(np.argmax(e > .25 * m)); j = i
    while j > 0 and e[j - 1] <= e[j] and e[j] > .05 * m: j -= 1
    return j, i

class Bank:
    """a set of takes of one material, played round-robin; each take is cut at its attack, filtered, faded and RMS-levelled once"""
    def __init__(self, items, maxdur, lpf=None, hpf=None, tail=.35, gain=1.0, name='', body=False):
        self.name = name; self.gain = gain; self.n = 0; self.takes = []; self.files = []
        for pack, fn in items:
            x = load(pack, fn); j, i = rise_start(x)
            if body:                                               # v16: some bangs crackle first and boom 50 ms later. The boom is the hit: it goes on the event, the crackle leads in
                y = smooth(hp(x, 400), 192); d = y[192:] - y[:-192]; i0 = max(0, i - 480); b = int(np.argmax(d[i0:i + int(.1 * SR)])) + i0 + 96
                if b - i > .02 * SR: i = b
            pre = min(j, int(.002 * SR)); s = j - pre; seg = x[s:s + int((maxdur + .002) * SR)].copy()
            if lpf: seg = sosfilt(butter(2, lpf, 'low', fs=SR, output='sos'), seg)
            if hpf: seg = sosfilt(butter(2, hpf, 'high', fs=SR, output='sos'), seg)
            seg = self._fade(seg, tail, pre); k = i - s
            r = np.sqrt(np.mean(seg[k:k + int(.06 * SR)] ** 2)); seg = seg * (.22 / max(r, 1e-6))
            self.takes.append((seg, k)); self.files.append(pack + '/' + fn)
    @staticmethod
    def _fade(seg, tail, pre):
        n = len(seg); f0 = max(8, int(.0004 * SR)); seg[:f0] *= np.linspace(0, 1, f0)
        nf = max(int(tail * (n - pre)), int(.02 * SR)); nf = min(nf, n // 2); seg[-nf:] *= np.cos(np.linspace(0, np.pi / 2, nf)) ** 2
        return seg
    def take(self, semi=0.0, dur=None):
        seg, k = self.takes[self.n % len(self.takes)]; self.n += 1
        if dur is not None and dur * SR < len(seg) - k:
            e = k + int(dur * SR); seg = seg[:e].copy(); nf = max(int(.2 * (e - k)), 24); nf = min(nf, e // 2); seg[-nf:] *= np.cos(np.linspace(0, np.pi / 2, nf)) ** 2
        semi = float(np.clip(semi, -4.0, 4.0))
        if abs(semi) > .01:
            r = 2 ** (semi / 12); seg = soxr.resample(seg, SR * r, SR); k = int(k / r)
        return seg * self.gain, k

def place(x, k, t, g, pan, name, src, bank=None, **kw):
    """lay x so that its contact sample k falls on time t"""
    s = int(round(t * SR)) - k; pan = float(np.clip(pan, -.9, .9)); g = float(g)
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    for a in range(0, len(x), NBUF):                             # v15: round the ring, so a tail over the last sample goes on over the first
        seg = x[a:a + NBUF]; i = (s + a + np.arange(len(seg))) % NBUF
        buf[i, 0] += seg * g * l * 1.414; buf[i, 1] += seg * g * r * 1.414
    c = dict(t=round(t, 3), name=name, gain=round(g, 3), pan=round(pan, 2), src=src, **kw)
    if bank is not None: c['material'] = bank.name
    cues.append(c)

CHECK = os.environ.get('SFX_CHECK_OUT')     # timing check only: render without the synthetic pops/subs/hum to a scratch file, so the recordings' onsets can be measured alone
def put_s(x, at, g, pan, name, src, **kw):    # a synthetic element (contact at sample 0)
    if CHECK and name.startswith(('GROW', 'SUB')): return
    place(x, 0, at, g, pan, name, src, **kw)

# ---------------- the banks (OGA CC0 packs in ~/.claude/lemo/lemo-sfx, see its README.md) ----------------
S100 = 'oga-100-cc0-sfx'; MW = 'oga-100-cc0-metal-wood'; BFH = 'oga-75-cc0-breaking-falling-hit'; V2 = 'oga-wood-metal-vol2'; MI = 'oga-metal-impact-sounds'
WS = 'oga-workshop'; BANGP = 'oga-25-cc0-bang'; SW = 'oga-swishes'; STEAM = 'oga-steam-hisses'
B = {}
B['CAST_L'] = Bank([(S100, 'metal_06.ogg'), (S100, 'metal_03.ogg'), (S100, 'metal_10.ogg'), (S100, 'metal_01.ogg'), (MW, 'metal_slam_01.ogg'),
                    (BFH, 'bfh1_metal_hit_05.ogg'), (BFH, 'bfh1_metal_hit_04.ogg'), (S100, 'metal_07.ogg')], .30, lpf=5000, gain=1.0, name='cast iron')
B['CAST_XL'] = Bank([(S100, 'metal_08.ogg'), (S100, 'metal_12.ogg'), (MW, 'metal_slam_01.ogg'), (S100, 'metal_06.ogg'), (S100, 'metal_10.ogg')], .45, lpf=4500, gain=1.0, name='cast iron (heavy)')
B['STEEL_L'] = Bank([('oga-blacksmith-hammer', 'blacksmithhammer.wav'), (MI, 'bong1.wav'), (S100, 'metal_05.ogg'), (S100, 'metal_04.ogg'), ('oga-hammer-on-anvil', 'forger_0.ogg')], .55, tail=.5, gain=.9, name='steel (heavy)')
B['STEEL_M'] = Bank([(S100, 'metal_04.ogg'), (S100, 'metal_05.ogg'), (S100, 'metal_09.ogg'), (BFH, 'bfh1_metal_hit_02.ogg'), (BFH, 'bfh1_metal_hit_06.ogg'),
                     (V2, 'metal3.aif'), ('oga-blacksmith-hammer', 'blacksmithhammer.wav')], .26, gain=.9, name='steel')
B['STEEL_S'] = Bank([(MI, 'clink1_0.wav'), (MI, 'clink2.wav'), (MI, 'clink3.wav'), (V2, 'metal5.aif'), (V2, 'metal6.aif'), (V2, 'metal8.aif'),
                     (MW, 'metal_hit_01.ogg'), (MW, 'metal_hit_04.ogg'), (MW, 'metal_hit_05.ogg')], .13, gain=.85, name='steel (small)')
B['CLIP'] = Bank([(MI, 'clink3.wav'), (MI, 'clink2.wav'), (V2, 'metal8.aif'), (MW, 'metal_hit_05.ogg'), (MW, 'metal_hit_01.ogg'), (V2, 'metal6.aif')], .06, hpf=1500, gain=.8, name='steel clip')
B['ALU'] = Bank([(S100, 'metal_11.ogg'), (S100, 'metal_02.ogg'), (BFH, 'bfh1_metal_hit_01.ogg'), (BFH, 'bfh1_metal_hit_03.ogg'), (V2, 'metal2.aif'),
                 (V2, 'metal1.aif'), (V2, 'metal7.aif'), (MW, 'hammer_03.ogg')], .15, hpf=400, gain=.85, name='aluminium')
B['ALU_L'] = Bank([(BFH, 'bfh1_metal_hit_03.ogg'), (V2, 'metal3.aif'), (MW, 'metal_hit_03.ogg'), (V2, 'metal4.aif'), (MI, 'bing1.wav'), (V2, 'metal9.aif')], .22, hpf=250, gain=.9, name='aluminium (large)')
B['RUBBER'] = Bank([(S100, 'hit_03.ogg'), (S100, 'hit_04.ogg'), (S100, 'plop_02.ogg'), (S100, 'plop_01.ogg'), ('oga-thwack', 'thwack-02.wav'), ('oga-thwack', 'thwack-03.wav'),
                    (BFH, 'bfh1_hit_08.ogg'), (BFH, 'bfh1_hit_06.ogg')], .14, lpf=1800, tail=.5, gain=1.1, name='rubber')
B['CERAMIC'] = Bank([(S100, 'dishes_02.ogg'), (S100, 'dishes_04.ogg'), (S100, 'dishes_01.ogg'), (S100, 'glass_01.ogg'), (S100, 'glass_03.ogg'), (S100, 'glass_02.ogg')], .16, hpf=700, gain=.8, name='ceramic')
B['WOOD'] = Bank([(MW, 'wood_hit_08.ogg'), (MW, 'wood_hit_09.ogg'), (MW, 'wood_hit_05.ogg'), (MW, 'wood_hit_07.ogg')], .2, gain=1.0, name='wood')
B['BANG'] = Bank([(BANGP, 'bang_05.ogg'), (BANGP, 'bang_08.ogg'), (BANGP, 'bang_10.ogg'), (BANGP, 'bang_02.ogg'), (BANGP, 'bang_07.ogg'), (BANGP, 'bang_01.ogg'), (BANGP, 'bang_04.ogg')], .55, lpf=4000, tail=.6, gain=1.0, name='combustion', body=True)
B['BOOM'] = Bank([(BANGP, 'bang_03.ogg'), (BANGP, 'bang_09.ogg'), ('oga-muffled-distant-explosion', 'NenadSimic_-_Muffled_Distant_Explosion.wav')], .9, lpf=1500, tail=.6, gain=1.0, name='combustion (low)')
B['PUFF'] = Bank([(SW, 'swish-3.wav'), (SW, 'swish-5.wav'), (SW, 'swish-7.wav'), (SW, 'swish-4.wav'), (SW, 'swish-8.wav')], .19, lpf=900, tail=.6, gain=1.0, name='air puff')
B['SWISH'] = Bank([(SW, 'swish-9.wav'), (SW, 'swish-7.wav'), (SW, 'swish-8.wav'), (SW, 'swish-10.wav'), (SW, 'swish-11.wav'), (SW, 'swish-12.wav')], .2, tail=.5, gain=1.0, name='air swish')
B['AIRTICK'] = Bank([(SW, 'swish-10.wav'), (SW, 'swish-11.wav'), (SW, 'swish-12.wav'), (SW, 'swish-13.wav')], .08, tail=.6, gain=1.0, name='air')
B['FUELTICK'] = Bank([(SW, 'swish-1.wav'), (SW, 'swish-2.wav'), (SW, 'swish-6.wav'), (SW, 'swish-4.wav')], .08, tail=.6, gain=1.0, name='air (low)')
B['SPRING'] = Bank([(S100, 'spring_06.ogg'), (S100, 'spring_07.ogg'), (S100, 'spring_04.ogg'), (S100, 'spring_09.ogg'), (MW, 'metal_spring_01.ogg'), (MW, 'metal_spring_02.ogg')], .45, tail=.5, gain=.85, name='steel spring')
B['CREAK'] = Bank([(S100, 'spring_01.ogg'), (S100, 'spring_02.ogg')], .13, tail=.4, gain=.8, name='steel spring (compress)')

def rms_norm(x, r=.22): return x * (r / max(np.sqrt(np.mean(x ** 2)), 1e-9))

# v9: small steel taps (workshop "metal tapping": a hammer tapping steel, cut at each tap) for the gear teeth, and light clunks for the torque
TAP = []
for fn in ('workshop/workshop - metal tapping.wav',):
    x = load(WS, fn)
    for i in onsets(x, thr=.12, gap=.05, hpf=1500):
        seg = x[max(0, i - 24): i + int(.07 * SR)].copy()
        if len(seg) < int(.06 * SR): continue
        nf = int(.03 * SR); seg[-nf:] *= np.cos(np.linspace(0, np.pi / 2, nf)) ** 2; seg[:24] *= np.linspace(0, 1, 24); TAP.append((rms_norm(seg, .2), min(i, 24)))
assert len(TAP) >= 6, len(TAP)
_tap = [0]
def tap_take(semi=0.0):
    seg, k = TAP[_tap[0] % len(TAP)]; _tap[0] += 1
    if abs(semi) > .01: r = 2 ** (semi / 12); seg = soxr.resample(seg, SR * r, SR); k = int(k / r)
    return seg, k
B['CLUNK'] = Bank([('oga-mechanical-sounds', 'lightclunk1.wav'), ('oga-mechanical-sounds', 'lightclunk2.wav')], .12, hpf=300, tail=.5, gain=.8, name='steel (torque clunk)')

# real ratchet wrench (workshop ratchet1/2): windows that hold a run of clicks; and single clicks
RATW = []; CLK = []
for fn in ('workshop/workshop - ratchet1.wav', 'workshop/workshop - ratchet2.wav'):
    x = load(WS, fn); o = onsets(x, thr=.12, gap=.015); last = -10 ** 9
    for i in o:
        n = sum(1 for j in o if i - int(.01 * SR) <= j <= i + int(.40 * SR))
        if n >= 3 and i - last > int(.45 * SR):
            seg = x[max(0, i - int(.004 * SR)): i + int(.42 * SR)].copy(); k = i - max(0, i - int(.004 * SR)); f0 = 24; seg[:f0] *= np.linspace(0, 1, f0); nf = int(.08 * SR); seg[-nf:] *= np.cos(np.linspace(0, np.pi / 2, nf)) ** 2
            RATW.append((rms_norm(seg), k)); last = i
    for i in o[::2]:
        seg = x[max(0, i - 48): i + int(.03 * SR)].copy(); nf = int(.01 * SR); seg[-nf:] *= np.cos(np.linspace(0, np.pi / 2, nf)) ** 2; CLK.append((rms_norm(seg, .2), min(i, 48)))
assert len(RATW) >= 3 and len(CLK) >= 8, (len(RATW), len(CLK))
_rat = [0]; _clk = [0]
def ratchet_take():
    r = RATW[_rat[0] % len(RATW)]; _rat[0] += 1; return r
def click_take():
    r = CLK[_clk[0] % len(CLK)]; _clk[0] += 1; return r

# real chain (rpg chain 1-3, winch chain): single link ticks cut at the click starts; and a chain drop
CHT = []
for pack, fn in [('oga-80-cc0-rpg', 'chain_01.ogg'), ('oga-80-cc0-rpg', 'chain_03.ogg'), ('oga-chain-winch', 'winch - Marker #5.wav'), ('oga-chain-winch', 'winch - Marker #6.wav'), ('oga-chain-winch', 'winch - Marker #7.wav')]:
    x = load(pack, fn)
    for i in onsets(x, thr=.1, gap=.02, hpf=2500):
        seg = x[max(0, i - 24): i + int(.05 * SR)].copy()
        if len(seg) < int(.04 * SR): continue
        nf = int(.02 * SR); seg[-nf:] *= np.cos(np.linspace(0, np.pi / 2, nf)) ** 2; seg[:24] *= np.linspace(0, 1, 24); CHT.append((rms_norm(seg, .2), min(i, 24)))
assert len(CHT) >= 8, len(CHT)
_cht = [0]
def chain_take(semi=0.0):
    seg, k = CHT[_cht[0] % len(CHT)]; _cht[0] += 1
    if abs(semi) > .01: r = 2 ** (semi / 12); seg = soxr.resample(seg, SR * r, SR); k = int(k / r)
    return seg, k
_cd = load('oga-80-cc0-rpg', 'chain_03.ogg'); j_, i_ = rise_start(_cd); _cdp = max(0, j_ - 48)
CHAIN_DROP = (rms_norm(_cd[_cdp:_cdp + int(.5 * SR)] * np.cos(np.linspace(0, np.pi / 2, len(_cd[_cdp:_cdp + int(.5 * SR)]))) ** .5, .2), i_ - _cdp)

# real air: steam hisses, used as the air / gas rush; real scrapes for slides and creaks; the drill for the thread
HISS = [load(STEAM, 'steam hisses - Marker #%d.wav' % n)[int(.03 * SR):] for n in range(1, 6)]
SCR = [load(WS, 'workshop/workshop - scrape%d.wav' % n) for n in (2, 3, 4, 5, 1)]
DRILL = load(WS, 'workshop/workshop - drill2.wav')
_h = [0]
def hiss(d, down=1.0):
    """d seconds of real air hiss: windows of the recordings joined with short crossfades; down < 1 plays it slower (lower) when a low air bed is wanted"""
    need = int(d * down * SR) + 1; out = None; xf = int(.04 * SR)
    while out is None or len(out) < need:
        h = HISS[_h[0] % len(HISS)]; _h[0] += 1; a = int(rng.integers(0, len(h) // 5)); seg = h[a:].copy()
        if out is None: out = seg
        else: w = np.linspace(0, 1, xf); out[-xf:] = out[-xf:] * (1 - w) + seg[:xf] * w; out = np.concatenate([out, seg[xf:]])
    y = out[:need]
    if down != 1.0: y = soxr.resample(y, SR * down, SR)
    return y[:int(round(d * SR))] if len(y) >= int(round(d * SR)) else np.pad(y, (0, int(round(d * SR)) - len(y)))

def air(d, lo=1800, hi=6000, rise=True):
    tt = t_(d); e = (tt / d) ** 2 if rise else (1 - tt / d) ** 1.5
    y = hiss(d, .3 if hi <= 2000 else 1.0)
    return norm(bp(y, lo, hi) * e * np.minimum(1, tt / .02))

def scrape(d):
    """a real metal scrape of d seconds (the slide of a part)"""
    x = SCR[int(rng.integers(0, len(SCR)))]; n = int(d * SR); e = smooth(x, 2400); a = int(rng.integers(0, max(1, len(x) - n - 1)))
    seg = x[a:a + n].copy(); tt = np.arange(len(seg)) / max(1, len(seg)); seg *= np.sin(np.pi * np.minimum(tt * 1.0, 1)) ** .6 * (.3 + .7 * tt)
    return rms_norm(seg, .2)

# ---------------- the synthetic bits that stay (much lower) ----------------
def modal(fs, amps, taus, d):
    tt = t_(d); ph = rng.random(len(fs)) * 6.28
    return sum(a * np.sin(2 * np.pi * f * tt + p) * np.exp(-tt / tau) for f, a, tau, p in zip(fs, amps, taus, ph))

def pop(f, d):
    """GROW: the part swelling out of a dot, a short rising tick into its landing (kept, but quiet: the recording leads)"""
    tt = t_(d); u = tt / d
    ph = 2 * np.pi * np.cumsum(f * (.45 + .55 * u ** 1.3)) / SR
    env = u ** 1.6 * (1 - np.exp(-np.maximum(d - tt, 0) / .006))
    return norm(np.sin(ph) * env + .3 * bp(X.noise(d), max(200, f * .8), min(16000, f * 3)) * env)

def sub(f=45, d=.42):
    """SUB: 40-48 Hz sine, 0.3-0.5 s decay"""
    tt = t_(d); return norm(np.sin(2 * np.pi * f * tt * (1 - .06 * tt)) * np.exp(-tt / (d * .4)) * (1 - np.exp(-tt / .006)))

# ---------------- pitch by size, material by part ----------------
SIZE_SEMI = {'XL': -3.0, 'L': -1.5, 'M': 0.0, 'S': 1.0}
def jit(pid): return ((zlib.crc32(pid.encode()) % 2001) / 1000.0 - 1.0)       # -1..+1, fixed per part
def semis(pid, size, extra=0.0): return SIZE_SEMI[size] + .9 * jit(pid) + extra

CAST = {'plateF', 'liner', 'towerF', 'portI'}
ALUMINIUM = {'piston', 'head'}
STEEL_HEAVY = {'fwDisc', 'camTube', 'sprCam'}

def bank_of(pid, fam):
    if pid in CAST: return 'CAST_L'
    if pid in ALUMINIUM: return 'ALU_L'
    if pid == 'gasket' or fam == 'K-Sd': return 'RUBBER'
    if pid == 'plugIns': return 'CERAMIC'
    if pid in STEEL_HEAVY: return 'STEEL_L'
    if fam in ('SNAP', 'SNAPm'): return 'CLIP'
    if fam == 'RING': return 'STEEL_S'
    if fam in ('K-L', 'K-M', 'K-Mr', 'K-M+clicks'): return 'STEEL_M'
    if fam == 'SPRd': return 'SPRING'
    return 'STEEL_S'

def hit(bank, t, g, pan, name, src, semi=0.0, **kw):
    x, k = B[bank].take(semi); place(x, k, t, g, pan, name, src, B[bank], **kw)

def ratchet_run(t, g, pan, name, src, **kw):
    x, k = ratchet_take(); place(x, k, t, g, pan, name, src, None, material='steel ratchet wrench (recorded)', **kw)

def slide_hit(d, t_end, g, pan, name, src, bank='STEEL_S', semi=0.0):
    """a real scrape ending in a click on t_end (the part seating): the scrape lasts d seconds"""
    d = float(np.clip(d, .08, 1.2)); sc = scrape(d); place(sc, len(sc), t_end, g * .55, pan, name + ' (scrape)', src, None, material='steel scrape (recorded)')
    hit(bank, t_end, g, pan, name + ' (seat)', src, semi)

# ---------------- 1. every landing (events_v3.json landings) ----------------
# (family, Hz, gain) by part, as in v3: the family picks the size/material class, the gain keeps the relative loudness
P = {
  'plateF': ('K-L', 230, .55), 'liner': ('K-L', 260, .6),
  'ring1': ('K-L', 196, .5), 'ring2': ('K-L', 233, .5), 'ring3': ('K-L', 294, .5), 'ring4': ('K-L', 392, .5),
  'piston': ('K-L', 225, .55), 'ringOil': ('RING', 1600, .32), 'ringMid': ('RING', 1800, .32), 'ringTop': ('RING', 2000, .32),
  'railLo': ('RING', 1700, .28), 'railUp': ('RING', 1750, .28), 'cwF': ('K-M', 310, .45), 'cwR': ('K-M', 300, .45),
  'shellLF': ('K-S', 1000, .26), 'shellLN': ('K-S', 1100, .26), 'rshellU': ('K-S', 1050, .28),
  'head': ('K-L', 200, .55), 'plugBody': ('K-S', 900, .3), 'plugIns': ('K-S', 1000, .28), 'plugStrap': ('K-S', 1200, .26),
  'gasket': ('K-Sd', 700, .3), 'hbolt1': ('K-S', 950, .22), 'hbolt2': ('K-S', 1000, .22),
  'bush': ('K-S', 1100, .3), 'rod': ('K-M', 330, .5), 'pin': ('SLIDE', 1300, .4), 'clipN': ('SNAP', 0, .4), 'clipF': ('SNAPm', 0, .28),
  'shellUF': ('K-S', 950, .26), 'shellUN': ('K-S', 1050, .26), 'journalF': ('SLIDE', 1200, .38), 'journalR': ('SLIDE', 1100, .38),
  'webF': ('K-M', 330, .45), 'crankPin': ('K-M', 370, .45), 'webR': ('K-M', 330, .45),
  'capF': ('K-M', 360, .42), 'capN': ('K-M', 380, .42), 'cbolt1': ('K-S', 900, .2), 'cbolt2': ('K-S', 950, .2), 'cbolt3': ('K-S', 1000, .2), 'cbolt4': ('K-S', 1050, .2),
  'rshellL': ('K-S', 1000, .28), 'rodCap': ('K-M', 400, .48), 'rbolt1': ('K-S', 950, .22), 'rbolt2': ('K-S', 1000, .22),
  'fwDisc': ('K-L', 180, .6), 'ringGear': ('K-Mr', 300, .5),
  'fbolt1': ('K-S', 850, .2), 'fbolt2': ('K-S', 900, .2), 'fbolt3': ('K-S', 950, .2), 'fbolt4': ('K-S', 1000, .2), 'fbolt5': ('K-S', 1050, .2), 'fbolt6': ('K-S', 1100, .2),
  'guideI': ('K-S', 1000, .28), 'guideE': ('K-S', 1000, .28), 'valveI': ('K-S', 650, .4), 'valveE': ('K-S', 600, .4),
  'springI': ('SPRd', 440, .3), 'springE': ('SPRd', 400, .3), 'retI': ('K-S', 1300, .2), 'retE': ('K-S', 1300, .2),
  'keepI1': ('SNAP', 0, .34), 'keepI2': ('SNAP', 0, .34), 'keepE1': ('SNAP', 0, .34), 'keepE2': ('SNAP', 0, .34),
  'bucketI': ('K-M', 420, .42), 'bucketE': ('K-M', 420, .42), 'runnerI': ('SLIDE+K-M', 340, .45), 'runnerE': ('SLIDE+K-M', 320, .45),
  'rnbI1': ('K-S', 950, .2), 'rnbE1': ('K-S', 950, .2), 'portI': ('K-S', 800, .3),
  'towerF': ('K-M', 380, .45), 'camTube': ('K-L', 250, .5), 'lobeI': ('SLIDE', 1500, .38), 'lobeE': ('SLIDE', 1400, .38),
  'camCapF': ('K-M', 360, .4), 'kbolt1': ('K-S', 900, .2), 'kbolt2': ('K-S', 950, .2),
  'sprCrank': ('SLIDE+K-M', 350, .5), 'sprCam': ('SLIDE+K-L', 260, .52), 'sprBolt': ('K-S', 1000, .22), 'guideRail': ('K-M', 450, .42),
  'tensioner': ('K-M+clicks', 390, .45), 'tensBolt': ('K-S', 1000, .2),
}
SIZE_OF_FAM = lambda fam: 'L' if fam in ('K-L', 'K-XL') else 'M' if fam.startswith('K-M') else 'S'
BENCH = {  # the bench moves end in a landing of the whole sub-assembly (engine.js collectLandings)
  'piston (into the bore)': ('ALU_L', 'L', .7, 'sub'), 'head (onto the gasket)': ('ALU_L', 'XL', .8, 'sub'), 'crankshaft (seats in the saddles)': ('STEEL_L', 'XL', .8, 'sub42'),
  'flywheel (onto the flange)': ('STEEL_L', 'XL', .9, 'sub40'), 'camshaft (into the towers)': ('STEEL_L', 'L', .65, None), 'chain (closes)': ('CHAIN', 'M', .3, None)}
RAT_OF = lambda pid: pid.startswith(('hbolt', 'cbolt', 'rbolt', 'fbolt', 'rnb', 'kbolt')) or pid in ('sprBolt', 'tensBolt')

c1 = [l for l in E['landings'] if l['cyl'] == 1]
# v11: a crowded hit drops a little (see the docstring): the landing times of cylinder 1 that are voiced, for the neighbour count
def crowd(t, times, win=.06, per_db=1.5, max_db=4.5):
    n = sum(1 for u in times if abs(u - t) <= win) - 1
    return 10 ** (-min(max(n, 0) * per_db, max_db) / 20)
LAND_T = [l['t'] for l in c1]
VOXEL = {(v['id'], v['cyl']): v for v in E['voxel']}
POPG = {'L': .3 * .45, 'M': .24 * .45, 'S': .18 * .45}        # v7: the grow-in pop sits well under the material recording
def pop_pitch(fam, f): return float(np.clip(1800 if f == 0 else f * (2 if fam.startswith('K-') and f < 300 else 1), 300, 2400)) * TUNE
SUBG = .55 * .55; SUBL = .32 * .55

for l in c1:
    pid, t, pan = l['part'], l['t'], l['pan']; src = 'events_v3.json landings (%s, size %s, %s)' % (pid, l['size'], l['snd'])
    cw = crowd(t, LAND_T)                                          # v11: crowded landings drop a little
    if l.get('grow') and pid in P and (pid, 1) in VOXEL and l.get('move'):   # v14: a voxel build (section 1b) that then slides in
        m0, m1 = l['move']; slide_hit(m1 - m0, m1, P[pid][2] * .45, pan, 'SLIDE ' + pid + ' into place', src + ' move %.2f-%.2f' % (m0, m1))
    if l.get('grow') and pid in P and (pid, 1) not in VOXEL:   # the grow-in: a quiet rising pop that ends on the frame the part reaches full size
        g0, g1 = l['grow']; fam, f, g = P[pid]
        put_s(pop(pop_pitch(fam.split('+')[-1], f), g1 - g0), g0, POPG[l['size']] * (.6 + .8 * g) * cw, pan, 'GROW pop ' + pid, src + ' grow %.3f-%.3f' % (g0, g1), f0=round(pop_pitch(fam, f), 1))
        if l.get('move'):            # it grew beside its place: the slide in (a real scrape)
            m0, m1 = l['move']; slide_hit(m1 - m0, m1, g * .45, pan, 'SLIDE ' + pid + ' into place', src + ' move %.2f-%.2f' % (m0, m1))
    if pid in BENCH:
        bank, size, g, s = BENCH[pid]
        m0, m1 = l.get('move', [t - .25, t])
        if pid.startswith('flywheel'):
            sc = scrape(m1 - m0); place(sc, len(sc), t, .3, pan, 'SLIDE long: flywheel onto the flange (scrape)', 'SCRIPT.md shot 5 (%.2f-%.2f)' % (m0, m1), None, material='steel scrape (recorded)')
        if bank == 'CHAIN':     # the chain closes: a real chain dropping onto itself
            x, k = CHAIN_DROP; place(x, k, t, g, pan, 'CHN chain closes (recorded chain)', src, None, material='steel chain (recorded)')
        else:
            sm = semis(pid, size)
            hit(bank, t, g, pan, '%s %s' % (bank, pid), src, sm)
            if pid.startswith('head'): hit('RUBBER', t, g * .5, pan, 'RUBBER head gasket under the head', src, 0)       # aluminium onto the composite gasket
            if pid.startswith(('crank', 'flywheel')): hit('CAST_XL', t, g * .45, pan, 'CAST block / flange under ' + pid, src, 0)
            if pid.startswith('piston'): hit('CAST_L', t + .004, g * .3, pan, 'CAST bore under the piston', src, 0)
        if s: put_s(sub({'sub': 45, 'sub42': 42, 'sub40': 40}[s] * 1.0), t, SUBG, 0, 'SUB under ' + pid, src)
        continue
    fam, f, g = P[pid]; g *= cw
    if fam.startswith('SLIDE+'): fam = fam[6:]   # v4: it grows in place (the pop above), no travel slide
    bank = bank_of(pid, fam); size = SIZE_OF_FAM(fam); sm = semis(pid, size, 2.0 if fam == 'RING' else 0.0)
    if fam == 'K-M+clicks':
        hit('STEEL_M', t, g, pan, 'STEEL_M ' + pid, src, sm)
        for k in range(3): x, kk = click_take(); place(x, kk, t + .06 + k * .05, .28, pan, 'tensioner plunger click (recorded ratchet)', 'SCRIPT.md shot 9 (three small ratchet clicks on the tensioner landing)', None, material='steel ratchet wrench (recorded)')
        continue
    if fam == 'SLIDE':
        slide_hit(.16, t, g, pan, 'SLIDE ' + pid, src, 'STEEL_S', sm)
    else:
        hit(bank, t, g, pan, '%s %s' % (bank, pid), src, sm)
    if RAT_OF(pid): ratchet_run(t + .05, g * 1.3, pan, 'RAT run-down ' + pid, src + ' + run-down')
# the impacts that carry a SUB (large landings): the block plates, liner, rings (engine.js impacts, size L)
done = {round(c['t'], 3) for c in cues if c['name'].startswith('SUB')}
for m in E['impacts']:
    if m['sub'] and round(m['t'], 3) not in done and m['t'] < SHOT[12]:
        put_s(sub(46, .35), m['t'], SUBL, 0, 'SUB (large landing: %s)' % m['part'], 'events_v3.json impacts (size L)'); done.add(round(m['t'], 3))

# ---------------- 1b. v14: the assembly texture under every voxel build ----------------
# TICKS: grains of 22-34 ms cut at the contact of every take of the part's bank (its own counter, so the landing hits keep their takes).
tr = np.random.default_rng(1414); _gn = {}
def grain(bank, semi):
    bk = B[bank]; i = _gn.get(bank, 0); _gn[bank] = i + 1; seg, k = bk.takes[i % len(bk.takes)]
    n = int((.022 + .012 * tr.random()) * SR); x = seg[max(0, k - 24): k + n].copy(); k = min(k, 24)
    nf = int(.014 * SR); x[-nf:] *= np.cos(np.linspace(0, np.pi / 2, nf)) ** 2; x = hp(x, 900)
    return pitched(x * (.2 / max(np.sqrt(np.mean(x ** 2)), 1e-6)), k, semi)
def pitched(x, k, semi):
    if abs(semi) > .01: r = 2 ** (semi / 12); x = soxr.resample(x, SR * r, SR); k = int(k / r)
    return x, k
TICKG = .2                                                           # one tick of the largest parts, scaled by each part's own landing gain (.26-.6), so the bed stays under its hit
ntick = 0
for (pid, cy), v in VOXEL.items():
    if cy > 1: continue
    fam = P[pid][0]; fam = fam.split('+')[-1]; bank = bank_of(pid, fam); sm = semis(pid, SIZE_OF_FAM(fam)) + 3.0
    tg = TICKG * P[pid][2] / .55; top = max(n for _, n in v['pops']); dur = v['t1'] - v['t0']; n0 = ntick
    for tf, n in v['pops']:
        dens = n / top; m = 1 + int(round(2.4 * dens ** .7)); u = (tf - v['t0']) / dur
        for j in range(m):
            x, k = grain(bank, sm + 1.8 * (tr.random() - .5) + 1.2 * u); place(x, k, tf + FR * (j + .8 * tr.random()) / m, tg * (.65 + .5 * u) * (.5 if v['t1'] - tf < 3.5 * FR else 1) * (.6 + .6 * tr.random()), v['pan'] + .16 * (tr.random() - .5), 'voxel tick', '', None); ntick += 1
    cues.append(dict(t=v['t0'], name='BUILD %s: %d ticks of its own material, density after the front (%d blocks), %.2f-%.2f' % (pid, ntick - n0, v['blocks'], v['t0'], v['t1']), gain=TICKG, pan=v['pan'], src='events_v3.json voxel (shots.js VOX)', material=B[bank].name + ' (recorded)'))
# the kits: at most one tick every half frame per cylinder, quieter (three cylinders build at once)
for cy in (2, 3, 4):
    fr = {}
    for (pid, c), v in VOXEL.items():
        if c == cy:
            for tf, n in v['pops']: fr.setdefault(tf, []).append((n, pid, v['pan']))
    for tf in sorted(fr):
        for j in range(2):
            n, pid, pn = fr[tf][j % len(fr[tf])]; x, k = grain(bank_of(pid, P[pid][0].split('+')[-1]) if pid in P else 'STEEL_M', 3.0 + 2 * (tr.random() - .5)); place(x, k, tf + FR * (j + .8 * tr.random()) / 2, TICKG * .7 * (.6 + .6 * tr.random()), pn, 'voxel tick', '', None); ntick += 1
    if fr: cues.append(dict(t=min(fr), name='BUILD kit, cylinder %d: ticks of its parts\' materials' % cy, gain=TICKG * .7, pan='kit x', src='events_v3.json voxel', material='recorded'))
cues[:] = [c for c in cues if c['name'] != 'voxel tick']

# ---------------- 2. shot 12 kits: per cylinder, per kit step, one sound (SCRIPT.md shot 12), a step lower each kit ----------------
KIT = {'throw': ('STEEL_M', 'M', .5, 0), 'block': ('CAST_XL', 'XL', .75, 4), 'piston': ('ALU_L', 'L', .55, 8), 'head': ('ALU_L', 'L', .55, 12), 'cam': ('STEEL_M', 'M', .45, 17)}   # frames: shots.js KIT_STEP
kitT = {cy: min(l['t'] for l in E['landings'] if l['cyl'] == cy) for cy in (2, 3, 4)}
kpan = {2: .05, 3: .2, 4: .35}
KPOP = {'throw': 330, 'block': 150, 'piston': 220, 'head': 200, 'cam': 300}
for cy, T in kitT.items():
    step = -(cy - 2) * 2.0 * .5       # a step lower each kit, but only half a tone per step: the material stays itself
    for kit, (bank, size, g, fr) in KIT.items():
        put_s(pop(float(np.clip(KPOP[kit] * 2 * 2 ** (step * 2 / 12), 300, 2400)) * TUNE, 7 * FR), T + fr * FR - 7 * FR, .22 * .45, kpan[cy], 'GROW pop kit %s, cylinder %d' % (kit, cy), 'events_v3.json landings cyl %d (voxel parts 10 frames, the rest 7)' % cy)
        hit(bank, T + fr * FR, g, kpan[cy], '%s kit %s, cylinder %d' % (bank, kit, cy), 'SCRIPT.md shot 12 (T + %d frames); events_v3.json landings cyl %d' % (fr, cy), semis('kit' + kit, size, step))
        if kit == 'block':
            put_s(sub(44), T + fr * FR, SUBG, 0, 'SUB under the block kit, cylinder %d' % cy, 'SCRIPT.md shot 12')
        if kit == 'head': hit('RUBBER', T + fr * FR, g * .4, kpan[cy], 'RUBBER gasket under the head kit, cylinder %d' % cy, 'SCRIPT.md shot 12', 0)
    ratchet_run(T + 19 * FR, .32, kpan[cy], 'RAT flurry, cylinder %d bolts' % cy, 'SCRIPT.md shot 12 (T + 19 frames)')
XE = E['xEnd']
for (a, x0), (b, x1) in zip(XE, XE[1:]):
    if x1 != x0:
        sc = scrape(b - a); place(sc, 0, a, .22, .2, 'SLIDE: the chain moves to the new front end (%.2f-%.2f) (scrape)' % (a, b), 'shots.js XEND', None, material='steel scrape (recorded)')
kit_cover = sum(1 for l in E['landings'] if l['cyl'] > 1)

# ---------------- 3. the housing closing (shot 14): real air swishes ----------------
for c in E['cuts']:
    i = int(c['what'][-1]); x, k = B['SWISH'].take(0); x = x[::-1].copy(); place(x, len(x) - 1, c['t'], .5, [-.3, -.1, .1, .3][i - 1], 'CUT reversed (air swish): ' + c['what'], 'events_v3.json cuts (shots.js CLOSE)', B['SWISH'])

# ---------------- 4. air under the moves of objects ----------------
assert not E['whips'], 'v4 has no camera whips'
HB = next(l['move'] for l in E['landings'] if l['part'].startswith('head ('))
REST = E['strip']['rest']; hiss(.4)                                # v17: no air under a fly-out any more (its draw is still taken)
SOFT = [(HB[0], HB[1], .1, -.15, 3)]
for a, b, g, pan, sh in SOFT:
    d = max(.12, b - a); y = hiss(d); y = norm(lp(y, 7000) * np.sin(np.pi * t_(d) / d) ** 2)
    put_s(y, a, g, pan, 'WH soft move %.2f-%.2f (air)' % (a, b), 'SCRIPT.md shot %d' % sh, material='air (recorded hiss)')

# ---------------- 5. the running engine: firings, valves, chain teeth, crank hum ----------------
assert E['loop'] and not E['windows']
PWR = min(E['bangs'], key=lambda b: abs(b['t'] - W('L11b1', 'bang')))['t']
HERO = {min(E['bangs'], key=lambda b: abs(b['t'] - E['sparkT']))['t']: 1.0, PWR: 1.15}     # the one spark of shot 3 and the power stroke. The first bang of the film is like any other: a louder one would mark the seam
CYS = {1: 0.0, 3: .6, 4: -.7, 2: 1.2}      # a different combustion take per cylinder, a hair apart in pitch
def bang_at(t, cy, g, pan, name, src, hero=False, semi_extra=0.0):
    d = .55 if hero else .45
    x, k = B['BANG'].take(CYS[cy] + semi_extra, dur=d); place(x, k, t, g, pan, name, src, B['BANG'])
    sp, ks = B['CERAMIC'].take(2.0, dur=.03); place(sp, ks, t, g * .12, pan, 'spark tick (plug ceramic)', src, B['CERAMIC'])
nb = 0
# v17: the engine stops earlier than in v16; the takes of the shot-1 sounds that fell away are skipped, so every sound of shots 2-14 keeps its own
GONE = dict(bangs=2, valves=6, teeth=25)
for b in E['bangs']:
    t = b['t']
    if t > 8 and GONE['bangs']: B['BANG'].n += GONE['bangs']; B['CERAMIC'].n += GONE['bangs']; GONE['bangs'] = 0
    hero = next((g for th, g in HERO.items() if abs(t - th) < .02), None)
    quick = b['shot'] in (1, 12, 13, 14)
    g = hero if hero else (.28 if quick else .5)
    bang_at(t - .004, b['cyl'], g * .9, b['pan'], 'BANG cyl %d' % b['cyl'], 'events_v3.json bangs (spark onset, shot %d)' % b['shot'], bool(hero)); nb += 1
    if hero: put_s(sub(42), t, .7 * .55, 0, 'SUB under the bang', 'SCRIPT.md shot %s' % ('3' if t < 20 else '11'))
for t in E['softBangs']:   # shot 5: the soft bangs that stall and then carry the crank (the piston passes the top)
    bang_at(t, 1, .27, 0, 'soft BANG', 'SCRIPT.md shot 5 (%.2f s)' % t, False, -1.0)
put_s(sub(45), W('L1a', 'hundred'), .5 * .55, 0, 'SUB 45 Hz under the 100', 'SCRIPT.md shot 1 (L1a "hundred")')
T100 = W('L13b', 'hundred')
x, k = B['BOOM'].take(-2.5, dur=.9); place(x, k, T100, 1.0, 0, 'deep boom on = 100 / SECOND (recorded combustion, low)', 'SCRIPT.md shot 13 (L13b "hundred")', B['BOOM'])
put_s(sub(40, .5), T100, .7 * .55, 0, 'SUB 40 Hz on the kick', 'SCRIPT.md shot 13 (L13b "hundred")')

nv = 0
for v in E['valves']:
    t = v['t']
    if t > 8 and GONE['valves']: B['STEEL_S'].n += GONE['valves']; GONE['valves'] = 0
    base = .12 if v['shot'] in (1, 12, 13, 14) else .26
    hit('STEEL_S', t, base * (1 if v['open'] else .45) * 1.1, v['pan'], 'valve tick %s %s cyl %d (steel valve on seat)' % (v['kind'], 'open' if v['open'] else 'close', v['cyl']), 'events_v3.json valves (lobe lift)', 1.5 if v['kind'] == 'in' else .5); nv += 1
    if v['open'] and v['cyl'] == 1 and SHOT[8] <= t < SHOT[12]: hit('STEEL_M', t, .12, v['pan'], 'bucket tap (steel)', 'SCRIPT.md shot 8 (lobe presses a bucket)', 1.0)

cp = E['chainPan']; pan_at = lambda t: cp[min(len(cp) - 1, int(t / .5))][1]
nt = 0
for t in E['teeth']:
    if t > 8:
        for _ in range(GONE['teeth']): chain_take(); rng.random(2)
        GONE['teeth'] = 0
    x, k = chain_take(1.2 * (rng.random() - .5)); place(x, k, t, .075 * (.6 + .8 * rng.random()), float(np.clip(pan_at(t), -.9, .9)), 'chain tooth tick', 'events_v3.json teeth', None); nt += 1
cues[:] = [c for c in cues if c['name'] != 'chain tooth tick']
cues.append(dict(t=E['teeth'][0] if E['teeth'] else 0, name='CHN chain teeth: %d recorded link ticks (every 22.5 deg of crank, 16 teeth) when the chain is on' % nt, gain=.075, pan='chain x', src='events_v3.json teeth', material='steel chain (recorded)'))

# v8: the chain is built link by link (events_v3.json chainLinks, engine.js LINK_T): every link landing is one recorded chain-link click,
# round-robin over the cut takes, with a small pitch and level jitter (seeded); inner links sit 0.6 semitone over outer ones, and an outer
# link's pins add a second, quieter click 14-22 ms after it (pin through the plates), so the build ratchets
CL = E['chainLinks']; clr = np.random.default_rng(808)
for L in CL:
    semi = (.6 if not L['outer'] else 0.0) + 1.6 * (clr.random() - .5)
    x, kk = chain_take(semi); place(x, kk, L['t'], .2 * (.75 + .5 * clr.random()), L['pan'], 'link click', '', None)
    if L['outer']:
        x, kk = chain_take(semi + 1.5 + .8 * (clr.random() - .5)); place(x, kk, L['t'] + .014 + .008 * clr.random(), .09 * (.75 + .5 * clr.random()), L['pan'], 'link click', '', None)
cues[:] = [c for c in cues if c['name'] != 'link click']
a, b = CL[0]['t'], CL[-1]['t']
cues.append(dict(t=a, name='CHN chain build: %d links, one recorded link click each (+ a quieter pin click on the %d outer links), %.2f-%.2f (%.0f links/s)' % (len(CL), sum(1 for L in CL if L['outer']), a, b, (len(CL) - 1) / (b - a)),
                 gain=.2, pan='per link', src='events_v3.json chainLinks', material='steel chain (recorded)'))

# ---------------- v9: the piece-by-piece builds (events_v3.json bolts / rings / keepers / toothBuild), one recorded sound per piece ----------------
vr = np.random.default_rng(909)
# bolts: a quiet grow pop, one recorded ratchet click per 30 degrees of the run-down (round-robin, level and pitch jitter, a hair higher
# as it tightens), then the seat: a recorded light clunk (the torque) and a small steel tick (head on the washer)
BOLTG = {'hbolt': .2, 'cbolt': .19, 'rbolt': .19, 'fbolt': .18, 'kbolt': .19, 'sprBolt': .2}
# v11: bolts of one cross / star order turn together: each drops 1.5 dB per other bolt turning at the same time (at most 4.5 dB), and
# the ratchet clicks of all bolts are thinned so no two are closer than 45 ms (the earlier click is kept)
BOV = {b['id']: 10 ** (-min(1.5 * sum(1 for o in E['bolts'] if o is not b and o['t0'] < b['ta'] and b['t0'] < o['ta']), 4.5) / 20) for b in E['bolts']}
CLICK_GAP = .045; _kept = []
for tc in sorted(tc for b in E['bolts'] for tc in b['clicks']):
    if not _kept or tc - _kept[-1] >= CLICK_GAP: _kept.append(tc)
KEEP_CLICK = set(_kept); nthin = sum(len(b['clicks']) for b in E['bolts']) - len(_kept)
for b in E['bolts']:
    grp = b['id'].rstrip('0123456789'); g = BOLTG.get(grp, .18) * BOV[b['id']]; pan = b['pan']
    put_s(pop(1500 * TUNE, b['run'] - b['t0']), b['t0'], .16 * .45 * BOV[b['id']], pan, 'GROW pop ' + b['id'], 'events_v3.json bolts')
    for k, tc in enumerate(b['clicks']):
        r1, r2 = vr.random(), vr.random()                         # drawn for every click, kept or not, so the seeded sequence stays put
        if tc not in KEEP_CLICK: continue
        x, kk = pitched(*click_take(), .8 * (r1 - .5) + .15 * k); place(x, kk, tc, g * (.8 + .4 * r2), pan, 'bolt ratchet click', '', None)
    x, kk = B['CLUNK'].take(.6 * (vr.random() - .5)); place(x, kk, b['ta'], g * 1.2, pan, 'bolt torque', '', B['CLUNK'])
    hit('STEEL_S', b['ta'] + .004, g * .5, pan, 'bolt seat', '', 2.0 + .8 * (vr.random() - .5))
nbc = len(_kept)
cues[:] = [c for c in cues if c['name'] not in ('bolt ratchet click', 'bolt torque', 'bolt seat')]
for b in E['bolts']:
    cues.append(dict(t=b['t0'], name='BOLT %s: %d recorded ratchet clicks over %.2f turn (%.2f-%.2f), torque clunk + steel seat tick on %.2f' % (b['id'], sum(1 for c in b['clicks'] if c in KEEP_CLICK), b['turns'], b['run'], b['ta'], b['ta']),
                     gain=round(BOLTG.get(b['id'].rstrip('0123456789'), .18) * BOV[b['id']], 3), pan=b['pan'], src='events_v3.json bolts (shots.js NB.bolt)', material='steel ratchet wrench + steel (recorded)'))
# piston rings: a light steel tick as the ring is spread, a faint scrape down the crown, a steel-clip snap in the groove
RINGG = {'ringOil': .22, 'railLo': .2, 'railUp': .2, 'ringMid': .28, 'ringTop': .3}
for r in E['rings']:
    g = RINGG[r['id']]; pan = r['pan']
    hit('CLIP', r['open'], g * .35, pan, 'ring spread tick ' + r['id'], 'events_v3.json rings (spread open over the crown)', 3.0 + vr.random())
    a_, b_ = r['slide']; sc = scrape(max(.08, b_ - a_)); place(sc, len(sc), b_, g * .2, pan, 'ring slide ' + r['id'] + ' (scrape)', 'events_v3.json rings', None, material='steel scrape (recorded)')
    hit('CLIP', r['ta'], g, pan, 'ring snap ' + r['id'] + ' (steel clip)', 'events_v3.json rings (snaps shut in its groove)', 1.0 + .8 * (vr.random() - .5))
# valve keepers: a tiny clip click as each half seats in the stem groove
for kp in E['keepers']:
    hit('CLIP', kp['ta'], .16, kp['pan'], 'keeper click ' + kp['id'], 'events_v3.json keepers (slides into the stem groove)', 3.5 + .6 * (vr.random() - .5))
# gear teeth: one recorded steel tap per tooth (round-robin over the cut taps, pitch and level jitter); the small crank sprocket higher
TG = {'ringGear': (.1, 1.0), 'sprCrank': (.1, 2.0), 'sprCam': (.09, .5)}
TB_T = [tb['t'] for tb in E['toothBuild']]
def tooth_rate(t): return (sum(1 for u in TB_T if abs(u - t) <= .1) - 1) / .2     # taps a second round t
for tb in E['toothBuild']:                                       # v11: dense sweeps drop by their rate (-3 dB at 60 a second, never louder than v10)
    g, sm = TG[tb['gear']]; g *= min(1.0, (30.0 / max(tooth_rate(tb['t']), 1.0)) ** .5)
    x, kk = tap_take(sm + 1.4 * (vr.random() - .5)); place(x, kk, tb['t'], g * (.75 + .5 * vr.random()), tb['pan'], 'tooth tap', '', None)
cues[:] = [c for c in cues if c['name'] != 'tooth tap']
for gear in TG:
    L = [tb for tb in E['toothBuild'] if tb['gear'] == gear]
    cues.append(dict(t=L[0]['t'], name='TEETH %s: %d teeth, one recorded steel tap each, %.2f-%.2f' % (gear, len(L), L[0]['t'], L[-1]['t']), gain=TG[gear][0], pan='per tooth', src='events_v3.json toothBuild (shots.js NB.teeth)', material='steel (recorded workshop metal tapping)'))

# the plug: its turn down the thread (a real drill/screw), then the seat tock; the springs: compress creak, release (shot 7)
p0, p1 = E['plug']['screw']
dd = p1 - p0; a_ = int(.8 * SR); seg = DRILL[a_:a_ + int(dd * SR)].copy(); seg *= np.sin(np.pi * np.arange(len(seg)) / len(seg)) ** .5; seg = rms_norm(seg, .2)
put_s(seg, p0, .3, -.25, 'THR thread spin (recorded drill/screw)', 'events_v3.json plug.screw', material='steel thread (recorded)')
hit('STEEL_S', p1, .3, -.25, 'plug seat tock (steel)', 'SCRIPT.md shot 3 (plug seats)', -1.0)
for s_ in E['springs']:
    pn = -.2 if s_['valve'] == 'intake' else .2
    x, k = B['CREAK'].take(0); place(x, k, s_['press'], .3, pn, 'SPR compress creak (%s)' % s_['valve'], 'events_v3.json springs.press', B['CREAK'])
    x, k = B['SPRING'].take(.5 if s_['valve'] == 'intake' else 0); place(x, k, s_['lock'], .3, pn, 'SPR release sproing (%s)' % s_['valve'], 'events_v3.json springs.lock', B['SPRING'])
    hit('STEEL_S', s_['lock'], .34, pn, 'valve snaps shut on its seat (steel, %s)' % s_['valve'], 'events_v3.json springs.lock', -1.0 if s_['valve'] == 'exhaust' else .5)

# the crank and flywheel hum, following the crank speed (synthetic, low under the recordings). v15: the crank is there in shot 1 until it stands still
# and from its seating in shot 4 on; filters run over two turns of the ring and the phases are scaled to whole turns, so it has no seam
N = NBUF; tt = np.arange(N) / SR
def ring(x, f, o): return lp(np.concatenate([x, x]), f, o)[N:]
CR_T = next(l['t'] for l in E['landings'] if l['part'].startswith('crankshaft (')); FW_T = next(l['t'] for l in E['landings'] if l['part'].startswith('flywheel ('))
cr = np.array(E['crank']); om = np.interp(tt, cr[:, 0], np.minimum(np.abs(cr[:, 1]), 1080)); om[(tt > REST) & (tt < CR_T)] = 0; rev = ring(om, 8, 1) / 360.0
pres = ring(((tt < REST) | (tt >= CR_T)).astype(float), 12, 1)
fly = np.where(tt < CR_T, 1.0, np.clip((tt - FW_T) / .6, 0, 1))
f = (46 + 36 * np.minimum(rev, 3)) * TUNE
def whole(c): return c * (round(c[-1]) / c[-1])                    # cycles so far, stretched by less than half a cycle over the film, to end on a whole one
phz = 2 * np.pi * whole(np.cumsum(f) / SR); th = 2 * np.pi * whole(np.cumsum(rev) / SR)
amp = np.sqrt(np.minimum(rev, 3)) * pres * (.55 + .45 * fly) * (1 + .25 * np.cos(th))
hum = (np.sin(phz) + .45 * np.sin(2 * phz) + .2 * np.sin(3 * phz)) * amp * .14
if not CHECK: buf[:, 0] += hum; buf[:, 1] += hum
cues.append(dict(t=0.0, name='crank/flywheel hum: f = (46 + 36 rev/s) * tune Hz, amplitude sqrt(rev/s), weight from the flywheel landing; runs across the seam; off while there is no crank (%.2f-%.2f) (synthetic, lowered)' % (REST, CR_T) + '', gain=.14, pan=0, src='events_v3.json crank'))

# ---------------- 6. shot one-offs from SCRIPT.md ----------------
# v17: the come-apart's clicks, clips and air lift are gone (section 8 voices the strip-down); their draws are still taken, so every later sound keeps its take
for k in range(40): click_take(); rng.random(2)
B['CLIP'].n += 6; air(.9)
PM = next(l['move'] for l in E['landings'] if l['part'].startswith('piston ('))
put_s(air(PM[1] - PM[0], 1200, 5000, rise=False), PM[0], .14, 0, 'short falling air under the piston drop (recorded air)', 'SCRIPT.md shot 2 (v8 0:10.75-0:11.0)', material='air (recorded hiss)')
put_s(air(.9, 2500, 7500, rise=False), E['ballT'] - .05, .25, -.2, 'air hiss as the balls fall in (recorded air)', 'SCRIPT.md shot 3 (v8 0:13.45)', material='air (recorded hiss)')
for bb in E['balls']:    # air / fuel particles: tiny real puffs of air, higher for air, lower for fuel
    bk = 'AIRTICK' if bb['kind'] == 'air' else 'FUELTICK'
    x, k = B[bk].take(.8 * (rng.random() - .5) * 2); place(x, k, bb['t'], (.14 if bb['kind'] == 'air' else .12) * (.7 + .6 * rng.random()), bb['pan'], 'ball patter ' + bb['kind'] + ' (air puff)', 'events_v3.json balls', B[bk])
put_s(air(.4, 800, 4000), HB[1] - .4, .14, -.2, 'short air swing as the head crosses over (recorded air)', 'SCRIPT.md shot 3 (0:14.25-0:14.5)', material='air (recorded hiss)')
for t in E['pumpTops']:
    x, k = B['PUFF'].take(0); place(x, k, t, .45, 0, 'muffled chuff at the top of the pump (recorded air puff)', 'SCRIPT.md shot 4', B['PUFF'])
for t in (W('L6', 'stuck') + .05, W('L6', 'stuck') + 1.1):   # shots.js THETA: pushed back, and the second try
    x, k = B['BOOM'].take(1.0, dur=.5); x = lp(x, 400); place(x, k, t, .3, 0, 'muffled thump: the piston presses the burnt gas (recorded combustion, low-passed)', 'SCRIPT.md shot %d (%.2f s)' % (6, t), B['BOOM'])
put_s(air(.5, 300, 1500, rise=False), next(l['t'] for l in E['landings'] if l['part'] == 'valveE'), .1, .2, 'gas let out through the exhaust valve (recorded air, slowed)', 'SCRIPT.md shot 7 (L7a "out")', material='air (recorded hiss)')
put_s(air(.6, 1500, 5000, rise=False), W('L11a1', 'down'), .2, -.2, 'air hiss in through the intake runner (recorded air)', 'SCRIPT.md shot 11 (L11a1 "down")', material='air (recorded hiss)')
sc = scrape(min(1.6, PWR - W('L11a2', 'up') - .05)); put_s(sc, W('L11a2', 'up'), .12, 0, 'rising squeeze and faint ring scrape (recorded scrape)', 'SCRIPT.md shot 11 (L11a2 "up")', material='steel scrape (recorded)')
put_s(air(.8, 400, 3000, rise=False), W('L11b2', 'up'), .26, .25, 'gas rush out of the exhaust runner (recorded air)', 'SCRIPT.md shot 11 (L11b2 "up")', material='air (recorded hiss)')
for t in (W('L11c', 'two'), W('L11c', 'of')): hit('STEEL_S', t, .18, 0, 'soft tick, one per counted crank turn', 'SCRIPT.md shot 11 (L11c)', -2.0)
for t in (W('L12', 'bumpy'), W('L12', 'bumpy') + .25): hit('WOOD', t, .3, 0, 'plinth wood knock under the bump (recorded wood)', 'SCRIPT.md shot 12 (L12 "bumpy")', -1.0)
# ---------------- 7. v16: the opening and the closing cut (after the DSLR film v3) ----------------
# One tick per group of blocks as the front passes: cast iron for the block, aluminium for the head and the cam cover, panned to the block; up to 3 a
# frame, crowding rule as for the landings. Placed last, with its own random row, so every sound above keeps its takes. The closing ends on a soft seat.
COVER_G = .42; cr_ = np.random.default_rng(1616)
for c in E['cover']:
    Q = c['pops']; d = c['t1'] - c['t0']; up = c['kind'] == 'close'; fr = {}; tk = []
    for q in Q: fr.setdefault(int(q[0] / FR), []).append(q)
    top = max(map(len, fr.values()))
    for f in sorted(fr):
        q = fr[f]; m = 1 + int(round(2 * (len(q) / top) ** .7))
        for j in range(m): a = q[int(cr_.integers(len(q)))]; tk.append((f * FR + FR * (j + .6 * cr_.random()) / m, np.clip((a[1] - 540) / 900, -.7, .7), a[2]))
    tt_ = np.array([a[0] for a in tk])
    for t, pan, al in tk:
        u = (t - c['t0']) / d; cw = 10 ** (-min(1.5 * (np.sum(np.abs(tt_ - t) <= .06) - 1), 4.5) / 20)
        x, k = grain('ALU' if al else 'CAST_L', (1 if al else -2) + (2.5 * u if up else 2.5 * (1 - u)) + 1.4 * (cr_.random() - .5)); place(x, k, t, COVER_G * cw * (.7 + .6 * cr_.random()), pan, 'voxel tick', '', None)
    cues[:] = [q for q in cues if q['name'] != 'voxel tick']
    cues.append(dict(t=c['t0'], end=c['t1'], name='COVER %s: %d ticks along the cutting front, %d of them aluminium' % (c['kind'], len(tk), sum(a[2] for a in tk)), gain=COVER_G, pan='block x', src='events_v3.json cover', material=B['CAST_L'].name + ', ' + B['ALU'].name + ' (recorded)'))
    if 'seat' in c:
        hit('CAST_L', c['seat'], .2, 0, 'COVER closed: a soft seat', 'events_v3.json cover', -4, key=1); hit('ALU_L', c['seat'], .16, 0, 'COVER closed: a soft seat (aluminium)', 'events_v3.json cover', -5); hit('RUBBER', c['seat'], .2, 0, 'COVER closed: a soft seat (gasket)', 'events_v3.json cover', -2)
# ---------------- 8. v17: the strip-down, layer by layer (events_v3.json strip) ----------------
# Per layer and cylinder one soft hit in the material of the part that goes (grouped by the sweep, not by piece), bolts as one ratchet click a
# cylinder, and a thin bed of ticks, at most one a frame, while blocks are leaving. Chain and teeth as a run. Own random row, placed last.
ST = E['strip']; sr_ = np.random.default_rng(1717); ns = 0; SG = .30
MAIN = {'runners': [('runnerI', 'STEEL_M', .7, 0)], 'camshaft': [('camTube', 'STEEL_L', .6, 2)], 'head and valves': [('head', 'ALU_L', .9, -1)], 'cylinder block': [('liner', 'CAST_L', 1.0, -1)],
        'pistons and rods': [('piston', 'ALU_L', .8, 2), ('rod', 'STEEL_M', .5, 1)], 'crankshaft and flywheel': [('webR', 'STEEL_M', .9, -2), ('fwDisc', 'STEEL_L', .9, -2)],
        'timing chain': [('sprCam', 'STEEL_L', .7, 1), ('sprCrank', 'STEEL_M', .6, 1), ('guideRail', 'STEEL_S', .5, -1)]}
EXTRA = {'head and valves': [('springI', 'SPRING', .35, 1), ('plugIns', 'CERAMIC', .4, 0)], 'pistons and rods': [('ringTop', 'STEEL_S', .4, 1)]}   # on cylinders 4 and 2 only
BED = {'runners': 'STEEL_S', 'timing chain': 'STEEL_S', 'camshaft': 'STEEL_S', 'head and valves': 'ALU', 'cylinder block': 'CAST_L', 'pistons and rods': 'ALU', 'crankshaft and flywheel': 'STEEL_M'}
for li, l in enumerate(ST['layers']):
    nm = 'STRIP ' + l['name']; src = 'events_v3.json strip (shots.js STRIP)'; ps = l['pieces']; n0 = ns
    for pid, bank, g, sm in MAIN[l['name']] + EXTRA.get(l['name'], []):
        for p in ps:
            if p['id'] != pid or ((pid, bank, g, sm) in EXTRA.get(l['name'], []) and p['cyl'] % 2): continue
            hit(bank, p['t0'] + FR, SG * g, p['pan'], '%s: %s, cylinder %d' % (nm, pid, p['cyl']), src, sm + .5 * jit(pid + str(p['cyl'])), **({'key': 1} if (pid, bank, g, sm) == MAIN[l['name']][0] and p['cyl'] == 4 else {})); ns += 1   # key: key_hits.py watches one hit a layer
    for cy in (4, 3, 2, 1):                                      # bolts turning out: one click a cylinder
        b = [p for p in ps if p['cyl'] == cy and p['snd'] == 'RAT']
        if b: x, k = click_take(); place(x, k, b[0]['t0'] + .5 * FR, SG * .5, b[0]['pan'], nm + ': bolts, cylinder %d' % cy, src, None, material='steel ratchet wrench (recorded)'); ns += 1
    for r_ in l['runs']:                                         # links and teeth: one click every 1.5 frames along the run
        m = max(3, int((r_['t'][1] - r_['t'][0]) / FR / 1.5))
        for q in range(m):
            x, k = chain_take(.8 * (sr_.random() - .5)) if r_['id'] == 'links' else tap_take(1.0 - 2 * q / m); pn = next((p['pan'] for p in ps if p['id'] == r_['id']), .5)
            place(x, k, r_['t'][0] + (q + .5) * (r_['t'][1] - r_['t'][0]) / m, SG * (.5 if r_['id'] == 'links' else .3) * (.8 + .4 * sr_.random()), pn, nm + ': ' + r_['id'], src, None, material='steel chain (recorded)' if r_['id'] == 'links' else 'steel taps (recorded)'); ns += 1
    for f in range(int(l['t0'] / FR) + 1, int(l['t1'] / FR)):     # the bed
        a = [p for p in ps if p['t0'] <= f * FR < p['t1'] and p['size'] != 'S']
        if not a: continue
        p = a[int(sr_.integers(len(a)))]; x, k = grain(BED[l['name']], 2.5 * (f * FR - l['t0']) / (l['t0'] - l['t1']) + 1.4 * (sr_.random() - .5)); place(x, k, f * FR + .8 * FR * sr_.random(), SG * .8 * (.6 + .6 * sr_.random()), p['pan'], nm + ': blocks', src, B[BED[l['name']]]); ns += 1
pk = np.abs(buf).max(); buf *= .7 / pk
from scipy.io import wavfile
wavfile.write(CHECK or (HERE + '/sfx_raw.wav'), SR, buf.astype(np.float32))      # no timestamped PEAK chunk, so the file is bit-identical run to run
if not CHECK: json.dump(sorted(cues, key=lambda c: c['t']), open(HERE + '/cues_sfx.json', 'w'), indent=0)
vis = [l for l in E['landings'] if l['cyl'] == 1]
print('sfx cues', len(cues), '| strip-down sounds', ns, '| cylinder-1 landings voiced', len(vis), 'of', len(vis), '| kit landings covered by grouped kit sounds', kit_cover,
      '| bangs', nb, '| valve ticks', nv, '| chain teeth', nt, '| v9 bolts', len(E['bolts']), 'clicks', nbc, '(thinned', nthin, ')', 'rings', len(E['rings']), 'keepers', len(E['keepers']), 'teeth', len(E['toothBuild']), 'taps', len(TAP), '| ratchet windows', len(RATW), 'clicks', len(CLK), 'chain ticks', len(CHT), '| peak scale', round(.7 / pk, 3))
if os.environ.get('SFX_STATS'):    # per material: spectral centroid of the first 80 ms and the time to fall 20 dB, averaged over its takes
    for nm, bk in B.items():
        cs = []; ds = []
        for seg, k in bk.takes:
            s = seg[k:k + int(.08 * SR)]; F = np.abs(np.fft.rfft(s * np.hanning(len(s)))) ** 2; fr = np.fft.rfftfreq(len(s), 1 / SR); cs.append((F * fr).sum() / F.sum())
            e = smooth(seg[k:], 240); ds.append((np.where(e > e.max() * .1)[0][-1]) / SR)
        print('%-8s %-24s takes %d  centroid %5.0f Hz  decay(-20dB) %.3f s' % (nm, bk.name, len(bk.takes), np.mean(cs), np.mean(ds)))
