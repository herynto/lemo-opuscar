# Dark Cel Mechanism: values and code (as of v15)

Read when building the look, the motion or the sound. File names refer to this skill's `template/`, a working copy of the v15 film. `$LIB` is the lemo-opuscar root.

## Frame and type

- 1080×1920, 24 fps, film grain 2 at the mux.
- **Labels:** Silkscreen, sizes in multiples of 8 only; name 32 px bold, second line 24 px gold; box `#0F0B1E`, gold border 3 px, 3 px leader to the part. One primary label at a time, the rest dim.
- **Subtitles:** Inter 800, 50 px, white, centred, y 1090–1240, up to two lines, one whole spoken phrase.
- **Label entry:** three hard steps, 6–9 frames. A label keeps one side and one row while it is up.

## Colour

| Role | Hex |
|---|---|
| ground / grid | `#17122B` / `#552F74` |
| steel (fasteners, bearings) | `#B4BED3` |
| cast housing | `#8C97B2` |
| energy source | `#F2A72E` |
| transmission | `#3F78E8` |
| control | `#1FB8A4` |
| inflow side / outflow side | `#36B3F5` / `#DF5A38` |
| accent (one at a time) | `#E8472A` |
| plinth wood | `#BD8248` |
| outline | `#10102E` mixed with 22 % of the part's hue, about 1.8 px |
| text / dim text | `#EDE8F7` / `#8F86B3` |

Colour goes by system, never by part. Split a system by flow direction when two like parts must read apart (intake and exhaust). The outflow red is close to the accent: where both would be on screen, give the part another hue.

## Look C

- Six flat value patches per part with ragged, brush-like edges; the noise lives in the part's own space and is stretched along its long axis.
- The darkest step only inside a real cast shadow; the highlight only where the light is already strong.
- Metal: procedural vertical light and dark streaks as flat patches; off on small round parts in wide shots.
- One fixed key light (azimuth about 129°, elevation about 51.5°) with cast shadows.
- Hatching on cut faces only, in world space, fine and light.
- Large faces carry ribs, seams, bolts or bands; none stays empty.

## Motion (`PACE` in `shots.js`, frames at 24 fps)

| Motion | Time |
|---|---|
| grow-in S / M / L | 6 / 7 / 8, then a 4-frame bounce |
| voxel build L / M / S | 28 / 20 / 13 |
| voxel build, repeated kit | 10 |
| next voxel build starts | 6 before the last one completes |
| highlight fade after landing | 6 |
| piece to piece, small / large | 3 / 5 |
| bolt | 4 grow + 8 turning + 2 torque, 22° a frame |
| long runs (teeth, links) | 40 pieces a second |
| travel | 0.25 s + 0.8 s per 1000 px, smoothstep |
| rest before a move or the camera leaving | 3 |
| change of running speed | spread over 0.5 s |

## Camera (measured limits)

- Zoom at most 2 % of the distance a frame; azimuth at most 0.25° a frame (v15 maxima: 1.76 % and 0.25°).
- Drift in a hold: 3–12° of azimuth over the whole hold, one direction.
- Glides between subjects: at least 1 s, smootherstep, finished before the next part grows in.

## Sound

- **Voice:** `~/.claude/lemo/lemo-voices/voices/en-young-cheerful/` (English), one call per sentence, settings in its `ref.json`. Natural rate 3.3–3.6 words a second.
- **Effects:** `~/.claude/lemo/lemo-sfx/`, material table in its `README.md`. Weak spots there: no true rubber or ceramic recordings, no brass bank, metals chosen by spectrum. When a material is missing, look for a CC0 recording first; otherwise use the nearest bank and tell the user.
- **Crowding:** −1.5 dB per neighbour within 60 ms (at most −4.5); ratchet clicks at least 45 ms apart.
- **Mix:** in the speech parts, music 16.5 dB and effects 10.6 dB under the voice; −14 LUFS; peak at most −1 dBFS.
- **Hit guard:** after that balance, each effect's 60 ms level (200 Hz–6 kHz) is held at least 6 dB under the voice around it (`HIT_UNDER_DB` in `audio/gen_mix.py`). The average then falls to about 13–14 dB under the voice; do not raise the effects again to win it back. Check `hit_guard.closest_after_db` in `measure.json`: about 6 or more.

## Code to start from

Start every film from `template/`; its [README](../template/README.md) says what to keep, what to replace and in which order to build.

`style/STYLE.md` holds the full style text. It was last edited at v6, so the rules in `SKILL.md` win over it (parts dropping in, a whole object at the end, labels kept off parts, music about 10 dB under the voice).

## Checks

Run from `$LIB`. The scripts carry this film's names and paths, so adapt the copies.

| Check | Passes when |
|---|---|
| `render/pace_audit.mjs` | same class, same time; nothing still moving when the camera leaves |
| `render/cut_audit.mjs` | no piece is cut after it entered or built in the removed half |
| `render/sync_audit.mjs` | each named part within 0.40 s of its word; no still stretch over 1.0 s |
| `render/loop_check.mjs` | no voice gap over 0.30 s; last frame to frame 0 is an ordinary step |
| `render/label_flips.mjs` | no label jumps |
| `render/frame.mjs --check` | camera limits above; landings inside the frame |
| `render/determinism.mjs` | same frame, same bytes, in any order |
| `audio/check_sync.py` | voice, subtitles and hits within one frame |
