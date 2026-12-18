# Template: the v15 engine film, ready to turn into another film

A working copy of the v15 source ("How a 4-stroke car engine works"). It carries the style's look, motion and sound; the engine itself is only the example subject. Use it for technique. Story, structure, shots and timings come from the new film's own treatment and script.

## Start

1. After the script is approved, copy this folder to `$LIB/films/<name>/` (three levels under the library root, because the scripts find `core/` by relative path). Never edit the copy in the skill.
2. Delete what belongs to the engine film: `SCRIPT.md`, `target/`, `audio/events_v3.json`, and the `.json` files in `audio/voice/draft3/`.
3. Draw one frame before changing code: `core/render/page.mjs` opens the page and `window.render(t)` draws the film at second `t`.

## What to keep and what to replace

| File | Keep | Replace |
|---|---|---|
| `voxel.js`, `outline.js`, `gears.js`, `index.html`, `fonts/` | all | only the page title |
| `engine.js` | renderer, material (Look C), geometry helpers, part registry, stage, voxel builds, overlay, camera, shadow maps, `EVENTS` / `POSE` / `CUTSTATE` frames | dimensions, shared geometry, the build of every sub-part, "time → pose" |
| `shots.js` | word clock `W()`, `PACE`, `ease`, `moveDur`, the loop logic, `camAt` | `HOUSING`, the build schedule, the `VOX` table, labels, subtitles, crank angle, camera holds |
| `audio/gen_sfx_v9.py` | recordings, material banks, crowding rules, voxel texture | part-to-material table, shot-12 kits, running engine, one-offs |
| `audio/gen_music.py` | instruments, the wrap-round at the seam | notes, chords, cues, number of bars |
| `audio/gen_mix.py`, `render/mux_loop.py` | all | the narration's file name |
| `audio/voice/draft3/` | the method | the lines in `mk.py`; the seeds, loop text and cut point in `gen.sh` and `takes.py`; the gap weights in `asm.py` |
| `render/*.mjs`, `audio/check_sync.py` | the tests and their limits | part, shot and word names |

## Build order

Run from `$LIB`, Python with `.venv/bin/python`; the voice scripts run from their own folder.

1. **Voice:** `mk.py` (lines) → `gen.sh` (takes, into a `cand/` folder you create) → `takes.py` → `core/tts/asr_check.py` with word times (`words.json`) → `asm.py` (writes `timing.json`, the narration and the loop test) → `measure.py`. The total is a whole number of 2 s bars.
2. **Picture:** schedule from `timing.json`, then the audits and stills.
3. **Events:** `render/events.mjs` writes `audio/events_v3.json`.
4. **Sound:** `gen_music.py` and `gen_sfx_v9.py`, then `gen_mix.py`, then `check_sync.py`.
5. **Film:** `core/render/video.mjs` with its own `--out`, then `render/mux_loop.py <video> <out.mp4>`.

## Quality target

`target/` holds v15 stills: `final_a.jpg` and `final_b.jpg` (whole film), `shot5.jpg` and `shot9.jpg` (builds), `seam.jpg` (the loop). Put the new film's stills beside them and compare part detail, painted shading, outlines, highlight, cubes and how much of the frame the subject fills. A new film that looks plainer than these is not done.

## Not included

- The engine film's voice recordings and rendered video. The mix and `check_sync.py` need a new narration first.
- The voice engines (`~/.claude/lemo/lemo-voices/`) and recorded sounds (`~/.claude/lemo/lemo-sfx/`). Without them the voice and effects cannot be made; tell the user.

Copied on 2026-12-18 at library commit `581d526`. On that day the copy gave the same picture (9 of 9 frames), music and effects as the original, byte for byte. Licences are in `CREDITS`; take that file along.
