# Sound from a baked run: the collision events in trajectory.json become clacks, thumps and whooshes on the soundtrack.
#   import sys; sys.path.insert(0, '<lib>/core/physics'); from foley import load, add_events, snap
#   T = load('trajectory.json'); add_events(buf, T, hold=2)        # buf: the (N, 2) SFX buffer of your mix.py
import os, sys, json, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../audio'))
from sfx import *

def load(path='trajectory.json'): return json.load(open(path))

def snap(T, t, hold=1):
    """Film time at which an event shows when poses are held on `hold`'s (matches play.js snap)."""
    return round(t * T['fps'] / hold) * hold / T['fps'] if hold > 1 else t

DEFAULT = {   # event type → (sound, gain). Override or extend with `sounds={…}`; a sound is a function of the event's strength v
    'clack': (lambda v, r: clack(r.uniform(.8, 1.4), v), .45),
    'thump': (lambda v, r: thump(v, 90), .5),
    'whoosh': (lambda v, r: whoosh(.35, v), .22),
}

def add_events(buf, T, hold=1, sounds=None, seed=5, spread=.4, skip=()):
    """Place every baked event into `buf`, snapped to the picture, panned at random within ±spread."""
    S, rng = {**DEFAULT, **(sounds or {})}, np.random.default_rng(seed)
    for e in T['events']:
        if e['type'] in skip or e['type'] not in S: continue
        fn, gain = S[e['type']]
        add(buf, fn(e['v'], rng), snap(T, e['t'], hold), gain, float(rng.uniform(-spread, spread)))
