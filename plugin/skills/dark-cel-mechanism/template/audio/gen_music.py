"""Score: audio/music_raw.wav (stereo, 48 kHz) + audio/cues_music.json. Run from the library root with .venv/bin/python.
G minor, 120 bpm (a beat is 0.5 s, a bar 2.0 s), tuned +35 cents so the 100 Hz engine drone is the tonic (G2).
Marimba ostinato + pizzicato bass + glockenspiel accents + a vibraphone pad in the four-stroke shot.

v15: one clock and one loop. Times are film time: a cue on a word reads audio/voice/draft3/timing.json, a cue on the picture reads
events_v3.json, both taken to the nearest eighth (0.25 s). The film is 43 bars and repeats: ten 4-bar cycles (Gm Eb Cm D) and a last
3-bar phrase, Gm | Eb | Cm D, the same cycle with its last two chords in one bar, so bar 43 steps into bar 1 as every other cycle
does. No silences, no closing phrase, no last chord, no fade. Notes and reverb that ring past the end are laid over the start."""
import sys, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.abspath(os.path.join(HERE, '../../..')); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR

EV = json.load(open(HERE + '/events_v3.json')); TM = json.load(open(HERE + '/voice/draft3/timing.json'))
DUR = EV['dur']; BAR = 2.0; NB = int(round(DUR / BAR)); TUNE = .35; assert abs(NB * BAR - DUR) < 1e-9
WORDS = {l['id']: l['words'] for l in TM['lines']}; SHOT = {s[0]: s[1] for s in EV['shots']}
def q(t): return round(t * 4) / 4
def W(line, word): return q(next(w['t0'] for w in WORDS[line] if w['w'].lower().strip('.,?') == word))
def land(part): return q(next(l['t'] for l in EV['landings'] if l['part'] == part and l['cyl'] == 1))
N = {'G': 7, 'A': 9, 'Bb': 10, 'B': 11, 'C': 0, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5}
def m(name, octv):                       # 'Bb', 4 -> midi + the 35-cent tuning (C4 = 60)
    return 12 * (octv + 1) + N[name] + TUNE
CH = {'Gm': [('G', 0), ('Bb', 0), ('D', 1)], 'Eb': [('Eb', 0), ('G', 0), ('Bb', 0)], 'Cm': [('C', 0), ('Eb', 0), ('G', 0)], 'D': [('D', 0), ('F', 0), ('A', 0)]}
PROG = [('Gm', 'Gm'), ('Eb', 'Eb'), ('Cm', 'Cm'), ('D', 'D')] * 10 + [('Gm', 'Gm'), ('Eb', 'Eb'), ('Cm', 'D')]      # (beats 1-2, beats 3-4) of every bar
assert len(PROG) == NB
def chord_at(t): b = int(t // BAR) % NB; return PROG[b][int((t % BAR) >= 1.0)]
ev = []; cues = []

def chord_note(ch, k, octv):             # k: 0 root, 1 third, 2 fifth, 3 octave
    names = CH[ch]; k0 = k % 3; up = k // 3
    nm, o = names[k0]; return m(nm, octv + o + up)
def snap(t, name, octv):                 # the chord tone nearest to the wanted note, so a cue that moved to another bar still fits its chord
    p = m(name, octv); return min((m(nm, o) for nm, _ in CH[chord_at(t)] for o in range(1, 8)), key=lambda x: (abs(x - p), -x))

def on(t, inst, pitch, dur, vel, pan=0, gain=1.0, why=''):
    assert 0 <= t < DUR
    ev.append((round(t, 3), inst, pitch, dur, vel, pan, gain)); cues.append(dict(t=round(t, 3), inst=inst, midi=round(pitch, 2), vel=vel, why=why))

VIN = land('valveI'); T12 = next(b['t'] for b in EV['bangs'] if b['shot'] == 12 and b['cyl'] == 1); FULL12 = q(T12)     # cylinder 1's bang in shot 12: the groove enters
# which layers play when: (from, marimba level, bass, glock accents); under .8 the marimba plays only the quarter notes. The last row is the
# first row's setting, so the two sides of the seam are the same music
SECT = [(0, 1.0, 1, 1), (q(SHOT[2]), .7, 1, 0), (q(SHOT[3]), 1.0, 1, 0), (q(SHOT[5]), .6, 1, 0), (W('L5b', 'flywheel'), .75, 1, 0), (q(SHOT[6]), .6, 1, 0), (q(SHOT[7]), .7, 1, 0),
        (VIN, 1.0, 1, 0), (q(SHOT[11]), .45, 1, 0), (q(SHOT[12]), .75, 1, 0), (FULL12, 1.0, 1, 1)]
def sect_at(t): return [s for s in SECT if s[0] <= t][-1]
PAT = [0, 2, 1, 2, 0, 2, 1, 3]          # ostinato: eighth notes (0.25 s) over chord tones
VEL = [.82, .5, .6, .5, .74, .5, .6, .55]
for bar in range(NB):
    t0 = bar * BAR
    for i in range(8):
        t = t0 + i * .25; s = sect_at(t)
        if s[1] < .8 and i % 2 == 1: continue
        on(t, 'marimba', chord_note(chord_at(t), PAT[i], 4), .35, VEL[i] * s[1], -.2 + .4 * (i % 2), .9, 'ostinato')
    for dt, k, o, d, v, g, why in [(0, 0, 2, 1.2, .85, 1.0, 'bass on the one'), (1.0, 2, 2, .8, .6, .8, 'bass on beat 3'), (1.75, 0, 3, .4, .45, .6, 'bass pickup')]:
        t = t0 + dt; ch = chord_at(t)
        if not sect_at(t)[2]: continue
        if PROG[bar][0] != PROG[bar][1] and dt: k, o = (0, 2) if dt == 1.0 else (1, 2)    # last bar: D on beat 3, then F, a step under the G of bar 1
        on(t, 'contrabass_pizz', chord_note(ch, k, o), d, v, 0, g, why)
    if sect_at(t0)[3] and (bar if bar < NB // 2 else NB - bar) % 2 == 0: on(t0, 'glockenspiel', chord_note(chord_at(t0), 2, 6), 1.5, .5, .3, .8, 'glock accent')   # every second bar, counted through the seam

# --- moments ---
t = W('L1a', 'hundred'); on(t, 'glockenspiel', snap(t, 'G', 6), 2.0, .8, .2, 1.0, 'shot 1: the 100 (L1a "hundred")'); on(t, 'marimba', snap(t, 'G', 3), 1.2, .6, 0, .8, 'under the hit')
b0, sp = q(EV['ballT']), q(EV['sparkT'])  # shot 3: a small melody from the first falling ball; it rests before the spark; glockenspiel on the spark
for t, n, o, d in [(b0, 'D', 5, 1.0), (b0 + .5, 'F', 5, .5), (b0 + 1.0, 'G', 5, .6), (sp + .5, 'Bb', 5, .5), (sp + 1.0, 'G', 5, .5), (sp + 1.5, 'Eb', 5, .5)]:
    on(t, 'marimba', snap(t, n, o), d, .62, .35, .9, 'melody (shot 3)')
on(sp, 'glockenspiel', snap(sp, 'D', 6), 1.8, .7, 0, 1.0, 'shot 3: the spark')
for t in (q(SHOT[5]), q(SHOT[6]), 38.0):  # shot 5's stall and shot 6's stuck gas: thin, over a low pad
    for k in range(3): on(t + .08 * k, 'vibraphone', chord_note(chord_at(t), k, 3), 1.75, .42, -.3 + .3 * k, 1.3, 'low pad (the engine stalls / the gas is stuck)')
on(VIN, 'glockenspiel', snap(VIN, 'G', 6), 1.5, .7, -.3, 1.0, 'shot 7: the intake valve is in ("in")'); on(VIN, 'marimba', snap(VIN, 'G', 4), 1.0, .8, -.2, 1.0, '')
t = land('valveE'); on(t, 'glockenspiel', snap(t, 'D', 6), 1.0, .5, .3, .8, 'shot 7: the exhaust valve is in ("out")')
t = q(EV['chain']['run']); on(t, 'glockenspiel', snap(t, 'D', 6), 1.5, .75, .3, 1.0, 'shot 9: the chain runs, 2 : 1')
t = W('L10b', 'otto'); on(t, 'glockenspiel', snap(t, 'Bb', 5), 1.5, .6, 0, .9, 'shot 10: Otto')
for (l, w), n, o, why in [(('L11a1', 'down'), 'F', 4, 'intake'), (('L11a2', 'up'), 'Bb', 4, 'compression'), (('L11b1', 'bang'), 'Eb', 5, 'power'), (('L11b2', 'up'), 'G', 5, 'exhaust')]:
    t = W(l, w); on(t, 'marimba', snap(t, n, o), 1.5, .8, -.2, 1.0, 'shot 11 stroke note: ' + why)
    if why == 'power': on(t, 'glockenspiel', snap(t, 'D', 6), 2.5, .85, 0, 1.0, 'shot 11: glock on the power stroke')
for t in np.arange(np.ceil(SHOT[11] / BAR) * BAR, SHOT[12] - 1, BAR):
    for k in range(3): on(t + .08 * k, 'vibraphone', chord_note(chord_at(t), k, 3), 1.75, .32, -.3 + .3 * k, .9, 'vibraphone pad (shot 11)')
t = W('L11c', 'one'); on(t, 'glockenspiel', snap(t, 'G', 6), 1.5, .55, .2, .8, 'shot 11: 2 turns = 1 bang')
for (cy, n), b in zip([(1, 'G'), (3, 'Bb'), (4, 'D'), (2, 'F')], [b for b in EV['bangs'] if b['t'] >= T12]):      # firing figure: one note per bang, in firing order
    assert b['cyl'] == cy; t = q(b['t']); on(t, 'marimba', snap(t, n, 5), .5, .85, {1: -.5, 3: .1, 4: .5, 2: -.1}[cy], 1.0, 'shot 12 firing figure, cylinder %d' % cy)
on(FULL12, 'glockenspiel', snap(FULL12, 'G', 6), 1.5, .6, -.4, .9, 'shot 12: the groove enters')
t = W('L13b', 'hundred'); on(t, 'glockenspiel', snap(t, 'G', 6), 3.0, .95, 0, 1.0, 'shot 13: = 100 / SECOND'); on(t, 'marimba', snap(t, 'G', 3), 1.6, .9, 0, 1.0, '')
for k in range(3): on(t + .05 * k, 'vibraphone', chord_note(chord_at(t), k, 3), 1.6, .3, -.3 + .3 * k, .9, 'under the 100')
# shot 14: nothing of its own: the ostinato, bass and accents of shot 1 run through the seam

n = int(round(DUR * SR)); mix = S.render(ev, dur=DUR + 12.0, master=False).astype(np.float64)
tail = mix[n:]; print('ring past the end: %.1f dB re peak, last 1 s of the 12 s tail %.1f dB' % tuple(20 * np.log10(max(np.abs(x).max(), 1e-9) / np.abs(mix).max()) for x in (tail, tail[-SR:])))
mix = mix[:n]; mix[:len(tail)] += tail                                                   # notes ringing past the end ring into the start
mix = S.room(np.concatenate([mix] * 2), size=.3, mix=.10)[n:].astype(np.float64)         # second pass: the room already rings with the end of the first
pk = np.abs(mix).max(); mix *= .7 / pk
from scipy.io import wavfile
wavfile.write(HERE + '/music_raw.wav', SR, mix.astype(np.float32))
json.dump(sorted(cues, key=lambda c: c['t']), open(HERE + '/cues_music.json', 'w'), indent=0)
r = [20 * np.log10(np.sqrt(np.mean(mix[i * SR // 2:(i + 4) * SR // 2] ** 2))) for i in range(0, int(DUR * 2) - 3)]
print('music notes', len(ev), 'peak scale', round(.7 / pk, 3), '| 2 s RMS min %.1f dB at %.1f s, max %.1f dB | last 2 s %.1f, first 2 s %.1f' % (min(r), np.argmin(r) / 2, max(r), r[-1], r[0]))
