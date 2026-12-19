# Dark Cel Mechanism: what changed from the first draft to v15

Source film: `films/dark-cel-mechanism-test` in the lemo-opuscar clone ("How a 4-stroke car engine works"), 2026-12-17 and 2026-12-18. One entry per round: what the user said, the cause, the change, and the rule it left. Where two entries disagree, the later one wins; **Superseded** marks the earlier one.

"Script v1/v2" had no numbered video: the first film, `engine-four-stroke.mp4`, was made from script v2.

## Overview

| Version | Length | Trigger | Main change | Status of the change |
|---|---|---|---|---|
| Style draft | – | a viral Threads short | new style from `precise-mechanism`, 1080×1920 | kept, look replaced in v6 |
| Script v1 | 74 s planned | – | storyboard, 148 words | replaced by v2 |
| First film (script v2) | 80 s | script comparison, "too flat" | problem → answer narration, locked narrator, cast shadows | narration shape kept |
| v3 | 80 s | "more detail, let sound and camera play" | parts to the smallest unit, aggressive camera | detail kept, camera rejected |
| v4 | 80 s | "camera too fast and aggressive" | calm camera, parts grow in place | kept |
| v5 | 80 s | "the view is too far" | close framing on the part being explained | kept |
| v6 | 80 s | "flat, no texture, boring" | Look C: painted posterize | kept |
| v7 | 80 s | "parts sound generic" | recorded sounds per material | kept |
| v8 | 80 s | "smallest parts lack detail", "lower the music" | chain link by link, music −6 dB | kept |
| v9 | 89 s | "as many as possible" | six more piece-by-piece builds | builds kept, timing broken |
| v10 | 141.5 s | own check of v9 | a close-up window per build, sync fixed | windows rejected |
| v11 | 80 s | "too long, don't zoom on each part" | big-picture shots, fast overlapping builds | shots kept, typed timings rejected |
| v12 | 89.5 s | "the pace is inconsistent" | one pace table (`PACE`) | kept |
| v13 | 88 s | "built whole, then cut: odd" | parts enter already cut | kept |
| v14 | 93.5 s | "make the assembly more dramatic" | voxel build, highlight, particles | kept |
| v15 | 86 s | "narration waits for the animation", "perfect loop" | voice is the master clock, seamless loop | narration and seam approved by ear; the finished film has no recorded review |

## Style draft and first film

- **Use:** any subject that can be taken apart in 3D, machines or living things (a body cell). A style of its own, not a variant of `cutaway-mechanism-vertical`.
- **Stage:** dark violet ground, purple grid floor, wooden plinth, colour by system, pixel labels (Silkscreen) in a dark box with a gold border, Inter 800 subtitles.
- **Language:** the user chose English voice and subtitles for this film.
- **Voice:** a heavy adult voice, a neutral young one and a cheerful young one were compared; cheerful won.
  - A voice designed anew per line drifted ("sounds odd"). A neutral reference was "too stable, no intonation". An expressive reference cloned **one sentence per call** won by ear. Pitch measurements did not predict the choice.
  - Saved as `~/.claude/lemo/lemo-voices/voices/en-young-cheerful/`.
- **Narration:** every part arrives as a spoken problem, then its answer; numbers said in everyday words; whole spoken phrases as subtitles, never 2–4-word chops. The dry sign-off ("Now about that oil change") was **superseded** by the loop in v15.
- **Storyboard review:** plinth too big, mechanism too small, chain between cylinders, text over parts. Plinth made small, chain moved to the engine's end.
- **"Too flat, no shadow":** cause: two flat tones and no cast shadows. The user chose look B (three bands, cast shadows) over D (light moved to the front). Shading **superseded** by Look C in v6; the cast shadows and light direction stay.
- **Sound:** synthesized foley, one clack per landing. **Superseded** in v7.

## v3: down to the smallest unit

- **User:** components and assembly need more detail, down to the smallest unit as in the reference; sound and camera should play too.
- **Change:** a bill of materials (50 sub-part types, 170 pieces in one cylinder, 395 in four): rings, wrist pin, circlips, bearing caps, bolts, springs, keepers, 80 chain links. A sound per landing. Camera with push-ins, whips, orbits, pull-backs and kicks.
- **Left:** the detail and the bill of materials. The camera was rejected in v4.

## v4: calm camera, parts grow in

- **User:** camera too fast and aggressive; some shot changes look cut off and broken; no aggressive zoom in and out; show each assembled component steadily, drifting only slowly left or right. Parts should appear from small to full size. The assembly itself may stay punchy.
- **Change:** one continuous take, one hold per subject, slow drift, smootherstep glides between holds; no whips, kicks, landing shake or hard cuts; camera whooshes removed. Parts grow from a dot in place, overshoot, one small bounce. A short rising pop before the clack.
- **Measured:** zoom change per frame 64 % → 2 %.

## v5: close framing

- **User:** the object is too far away; parts cut by the frame edge are fine, and labels over parts are not a problem.
- **Cause:** the camera solver fitted the whole sub-assembly into a safe box clear of text.
- **Change:** frame the part being explained at about 70–90 % of the frame width (a tall part: up to 90 % of the height), centred near row 850. No safe box, no label-avoidance logic. Wide views only for the opening, the finished object and the close.

## v6: Look C

- **User:** 3D surfaces flat, no texture, boring; then, about v6a, "better, but texture and colour still far from the reference"; then, about v6b, "why is this area blackish?"
- **v6a:** ribs, bolts, seams, shadow hatching. The hatching clashed with the section hatching: **dropped**. The modelled detail stayed.
- **v6b:** painted posterize: six flat value patches with ragged edges, fake banded metal reflections, saturated colour per part, dark navy outlines, segmented blocks.
- **v6c:** dark blotches gone. Cause: noise pushed shaded faces into the near-black step. The darkest step now appears only inside a real cast shadow; strokes larger and longer. Intake valve blue, exhaust valve red-orange (approved), cast iron darker, section hatching finer.
- **Also:** label leaders must point at the right one of two similar parts.

## v7: real sounds

- **User:** assembled parts sound generic; rubber, iron, aluminium and gas must sound like themselves. Real recordings approved.
- **Cause:** one `clack()` recipe, only re-pitched by size.
- **Change:** CC0 recordings per material, several takes each, small seeded pitch and level changes, hits aligned to the landing. Library: `~/.claude/lemo/lemo-sfx/` with a material table and licences.

## v8: the chain, link by link

- **User:** smallest parts still lack detail; the reference's chain is very detailed, is assembled link by link and sounds busy. **Lower the music from now on.**
- **Change:** 80 real links (figure-8 plates, pins, rollers), built one by one with a click each, meshing with the sprocket teeth. Bolts with washer and thread, split rings, closed-end springs, ribbed spark-plug ceramic. Music 6 dB lower.

## v9: as many piece-by-piece builds as possible

- **User:** which other parts can be built one by one? As many as possible.
- **Change:** 48 ring-gear teeth, bolts turning down their thread with ratchet clicks in cross or star order, rings spread and snapped into their grooves, spring pressed and keepers locked, crankshaft in 7 pieces, sprocket teeth, bearing shells in halves.
- **Broke:** time was inserted in the middle of spoken lines, so voice and subtitles drifted up to 2.4 s; labels named the wrong part; builds were too small on screen.

## v10: sync fixed, far too long

- **Change:** inserted time only between takes, labels on film time, a close-up window for each build.
- **Result:** 141.5 s with 9–11 s stretches of silence.

## v11: big picture

- **User:** v10 is too long. The detail is right, but don't zoom on each small part; take the big picture, speed the assembly up, about 80 s.
- **Change:** one steady framing per sub-assembly, many pieces landing fast while the voice talks about them. Crowded hits lowered, ratchet clicks thinned.
- **Left:** the close-framing rule (v5) is about the **subject of the shot**, not every small part.

## v12: one pace

- **User:** the animation pace is inconsistent, perhaps chasing the duration; some animations are cut off or rushed.
- **Cause:** build times typed by hand to fit the slot left over; 19 moves still running when the camera left.
- **Change:** one `PACE` table; the same class of motion always takes the same time, finishes, and rests before the camera leaves.

## v13: enter already cut

- **User:** a part is built whole and then cut open straight away, which looks odd; animate only what stays visible.
- **Change:** every housing part has its section shape from its first frame. Pieces wholly in the removed half are not built, labelled or heard. No cut beats.

## v14: dramatic assembly

- **User:** make the assembly more dramatic: highlight the part being assembled, start from the smallest units and expand to the full form, with small particles.
- **Change:** voxel build (`voxel.js`): a seed block, its neighbours, then a thin front of blocks running through the part, the finished surface behind it. Pale-yellow line on the part being built, gone 6 frames after landing. Small cubes drawn in, a small burst on completion. Hard edges, no glow. Tiny parts get only the line and 2–4 cubes. Soft ticks of the part's own material during the build.
- **Broke:** 13.5 s of build time added round the old voice takes: 33 of 93.5 s had no voice.

## v15: voice first, perfect loop

- **User:** narration feels held up waiting for the components; perhaps it needs a longer script; narration must always be there, with no empty gaps. The ending must be a perfect loop in picture **and** narration, so the viewer never feels the video finish (example: https://www.youtube.com/shorts/BLKhZBNCnYc).
- **Voice:** script rewritten longer (191 → 277 words), naming each part while it is built; recorded and approved by ear **before** any animation. Longest gap 2.46 s → 0.29 s.
- **Picture:** builds scheduled from the recorded word times; room comes from overlaps and earlier starts, never from faster motion. `settle` 5 → 3 frames.
- **Loop:** the last line stops in mid-sentence ("…just remember that") and the first line completes it ("at 3,000 RPM…"), recorded as one take and then split. Camera position and speed, crank, gas, light and labels arrive at the frame-0 state. No title card, sign-off, closing reveal, last chord or fade.
- **Sound:** mixed as a ring; music 16.5 dB under the voice; own mux, because `core/render/mux.sh` starts its loudness filter from rest at the seam.
- **Known flaws when delivered:** "grips" (shot 4) comes about 3 s before its picture; "= 100 / SECOND" covers the engine (shot 13); four hits measure about 0.05 s off; shot-12 kits build many parts at once.

## DSLR camera film, v2: no effect over the voice

Source film: `films/dslr-camera`, 2026-12-18.

- **User:** some assembly sounds are exaggerated or too loud and partly cover the narration; apply this to other films too.
- **Cause:** `audio/gen_mix.py` balanced the effects only by their average over the speech (10.6 dB under the voice). Single landings still came out up to 11.5 dB **over** it: mirror box, magnet, circuit board, front plate, the mirror clack.
- **Change:** a hit guard after the balance holds each effect at least 6 dB under the voice around it. It acts on 9 % of the film; quiet ticks keep their balance. Also in `template/audio/gen_mix.py`.
- **Status:** user: "good enough" (2026-12-18); kept.

## Whole object and slow sway: DSLR test

Test: `films/dslr-camera-reveal-test`, 2026-12-18. From the user's review of the engine, DSLR and elevator films. It applies to every film.

- **User:** camera movement works, but the angle should play slowly left and right, also while parts are being assembled, without touching the pace of voice or animation, which is perfect. The start and the end should show the object complete, not cut in half; then a reveal like many small cuts opens it for the details.
- **Cause:** the rules asked for a drift in one direction (3–4° a hold in the DSLR film) and an opening on the section, and forbade a closing reveal.
- **Change:** whole object at both ends, with an opening and a closing cut in small blocks; a sway over the whole camera path.
- **Sway rounds:** ±6° over 10.75 s read as one-way in a 9.5 s clip. Of ±10° in 10.75 s (A), ±6° in 7.2 s (B) and ±10° in 7.2 s (C), the user chose **A**.
- **Film:** `films/dslr-camera/dslr-camera-v3.mp4`, full length with sound for both cuts. The sway is smaller at 40–52 s (4–6°), where the finder would hide the release button.
- **Status:** approved by the user (2026-12-18), to be used for every film. Code and settings in `template/whole-object/`; the v15 template itself is unchanged except `voxel.js`, which can now run a cut from its seed.

## Engine film, v17: the object comes apart in layers

Source film: `films/engine-four-stroke`, 2026-12-18. v16 rebuilt the v15 film with the whole object and the slow sway, on the same narration.

- **User (on v16):** the dismantling at the start should be tidier; everything suddenly disappears at once. It looks better when the parts go away like a reveal of the engine's insides.
- **Cause:** `APART` in `shots.js` started all parts within 0.25 s and threw them out of frame in 0.4 s (`offsetOf` in `engine.js`), while the camera was already close. The v15 template had the same code.
- **Change:** seven overlapping layers from outside to inside over 4.96-8.08 s, each a reverse voxel build sweeping along the engine; the camera stays wide until 5.70 s.
- **Cost:** the glide to the first bench now ends at 9.50 s, so the first cylinder is built while the camera still moves.
- **Status:** approved by the user (2026-12-18), to be reused for the next films. `template/` is now the v17 source, with the cover, the sway and the strip-down wired in.

## Elevator film, v2: a gate before the full render

Source film: `films/elevator`, 2026-12-19. v2 added the whole object, the slow sway and the layered strip-down to the v1 film, on the same narration.

- **User:** "good already", but why are there always fixes on offer after each render? Is there no step that finds them before it?
- **Cause:** the checks covered timing, camera and loop. White subtitles over near-white doors were visible in the stills and named in a report before the render, yet nothing made them a stop. Broken outlines were missed because only shrunk stills were looked at. Nothing checked that the empty stage was empty, and the sound had an upper limit (the hit guard) but no lower one.
- **Change:** the gate in `SKILL.md`, with `render/gate.mjs` (full-size stills, subtitle contrast, the closed review) and `audio/key_hits.py` (a floor for important sounds). `build.sh` stops before the full render until the review is closed.
- **Limits:** set from two films. The approved engine film v17 passes the subtitle limit (worst line 38 %); the elevator's hook fails it (42 %).
- **Status:** asked for by the user (2026-12-19); not yet used on a new film.

## Storyboard before the voice

Rule for every film, 2026-12-19.

- **User:** every video must go through a cheap storyboard with minimal rendering, which can't be skipped, so that positions can be pictured before production.
- **Cause:** positions were first seen in the look stills, after the voice was recorded and parts were modelled.
- **Change:** step 4 in `SKILL.md`, drawn with `core/storyboard/`; `build.sh` and `core/render/video.mjs` stop without the user's approval.
- **Status:** the format was approved on a sample of the air conditioner film (`core/storyboard/example.json`); not yet used on a new film.
