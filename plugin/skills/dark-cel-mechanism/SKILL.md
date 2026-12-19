---
name: dark-cel-mechanism
description: Use when making, planning, scripting, revising or checking a video in the Dark Cel Mechanism style (slug dark-cel-mechanism, 暗场卡通机械图解) - a vertical 3D explainer that builds a machine or living thing part by part on a dark purple grid stage - or when the user says "dark cel", "gaya dark cel mechanism", "video kayak mesin 4 tak itu", or asks for an assembly or teardown film like engine-four-stroke.
---

# Dark Cel Mechanism

Production rules for one film style, learned from fifteen versions of one film, two later films and the user's review of them. **The voice leads, the picture follows its words, and the film never seems to end.**

- [references/values.md](references/values.md): colours, look, timing table, camera limits, mix levels, code to reuse, checks. Read before building.
- [template/README.md](template/README.md): the working code of the approved engine film v17, with the whole object, the sway and the layered strip-down wired in; what to keep and what to replace for a new subject, and stills that set the quality to reach. Start every build from it.
- [template/whole-object/README.md](template/whole-object/README.md): how the opening and closing cut and the slow sway are set for a new object. Every film uses them.
- [references/changelog.md](references/changelog.md): every change since the first draft and the user's reason. Read before changing or questioning a rule.

This skill adds to lemo-opuscar's own workflow (`AGENTS.md`, `DIRECTOR.md`, `TECHNIQUE.md` in the library root) and to the `lemo-script` skill. Where they differ, this skill wins on everything it states: timing, silences, speech rate, subtitles, sound and look. Their approval stops all stay. It also wins over the film's older `style/STYLE.md`. A new wish from the user wins over everything here.

## Order of work

1. **Brief and treatment** as in `AGENTS.md`. Offer the saved narrator.
2. **Bill of materials:** list the object's parts down to the smallest unit (rings, pins, clips, bolts, links, teeth), with material, colour role, and whether each survives the cut.
3. **Script** (`lemo-script` skill), planned at 3.2 words a second over the film. Its timecodes are a plan; the recorded word times replace them. Stop: the user approves the words.
4. **Storyboard** (`DIRECTOR.md` §4c), never skipped: every shot as boxes at the parts' real size, from the bill of materials, through the planned camera, with `fov` 22, `targetRow` 850 and `subtitleArea` `[60, 1090, 960, 150]`. Stop: the user approves the places. Carry the approved views into `shots.js` as the first camera holds: target, distance and elevation as they are, azimuth as 90 minus the storyboard's `az` (the template counts it from +x).
5. **Voice:** record every line and the loop line. Send the full narration and a loop test together, and stop: the user approves the voice by ear. Measurements did not predict what the user liked.
6. **Look:** copy `template/` into the film's folder, model the new parts, and make stills of the whole closed object, and of one large, one medium and one small part. Compare them with `template/target/`; go on only when they match its detail and finish.
7. **Animation,** scheduled from the recorded word times.
8. **Sound effects and music** from the picture's event list, then mix.
9. **The gate** (below). No full render before it is closed.
10. **Render,** then the checks in `references/values.md` on the finished file, then deliver. Say what has only been measured and not watched or heard.

Heavy work runs in subagents. Each round writes a new `-vN.mp4` and keeps the old files.

## The gate before the full render

A fault that shows in a still or a measurement is fixed here, not offered to the user after the render.

1. **Run** the audits in `references/values.md`, `audio/key_hits.py` and `render/gate.mjs`.
2. **Look at every still in `look/gate/` at full size** (1080 px wide, two halves a frame). Shrunk contact sheets hide broken outlines. Ask of each: is the subtitle easy to read, are thin outlines unbroken, is anything left on the empty stage (a shadow, a cube, a label), is the subject in frame, does each leader point at its part?
3. **Collect every finding** in `look/gate/REVIEW.md`, also those in a subagent's report. A flaw named in a report is a finding, not a footnote.
4. **Fix each one,** then run the gate again. Write `- [x] fixed: ...`; `- [x] left: ... because ...` only when the fix would break another rule or a choice the user made. With nothing found: `- [x] none: ...`. "Small" is not a reason. A `FAIL` from a script cannot be left.
5. **Then render.** `build.sh` refuses while a line is open or the picture's source is newer than the review.

After the render, only what needs motion or sound to judge may still be new. If a check on the finished file finds a fault that was visible before, fix it, render again and add the missing check here. Deliver with what only the user can judge (the feel of the motion, the sound by ear) and the `left` lines, not with a list of repairs to choose from.

## Rules

**Story and voice**
- Name the object and what it is for in the first seconds, with a number or a stake.
- Each part arrives as a problem, then its answer: "But a piston only goes up and down. So a rod…"
- The narration names a part while it is being built, and is long enough to cover every build.
- No gap over 0.30 s between lines, the loop seam included.
- The length follows the voice: write for about 80–90 s (about 260–290 words).
- When builds need more time, write and record more words first. Time is never inserted under finished takes.

**Loop**
- The film opens on the **whole object, closed and uncut**, so anyone recognises it at once. Hold it for about 1.5 s.
- **Opening cut:** a front of small blocks then cuts the covering half away, starting over the part the voice names first, and leaves the finished section running. Never a fade or one slab sliding off. After that the object comes apart layer by layer, from outside to inside, so each layer that goes reveals what was behind it; pieces dissolve in place in small blocks, never all at once and never flung off screen, and the camera keeps the whole object in view until the inner layers go. This leaves the stage empty for the build, while the voice leads into the first part.
- **Closing cut:** in the last shot the same small blocks close the object again. It is whole and at rest before the last frame, and that state is frame 0.
- Model the covering half as its own pieces (`COVER`), complete from every angle the camera shows. The section pieces stay as they are.
- The last line stops in mid-sentence and the film's first line completes it. Record both as one take, then split it.
- Camera position and speed, the object's motion, light, labels, engine sound and music all run into frame 0.
- The film has no title card, sign-off, last chord or fade. The closing cut is part of the loop, not an ending.

**Assembly**
- Model and build down to the smallest unit. Repeated pieces (links, teeth, bolts) go in one by one, each with its own sound.
- Large and medium parts use the voxel build: a seed block, a front of blocks running through the part, the finished surface behind it. The part being built carries a pale-yellow line, with small cubes flying in and a small burst at the end.
- Tiny parts grow from a dot in place, with the line and 2–4 cubes.
- The same class of motion always takes the same time (`PACE`). Every move finishes and rests before the camera leaves. Gain time by overlapping builds or starting them earlier.
- During the build, a part shown cut open enters already cut. Pieces in the removed half are not built, labelled or heard; only the opening and closing cuts show them.
- For a housing that turns, keep the cut plane fixed in space so the section stays open to the viewer. The engine film had no such part, so test this in a still first.

**Camera**
- **Slow sway:** the angle swings gently left and right through the whole film, builds and glides included. It is laid over the camera path and never changes the timing of the voice, builds or glides. Within a longer shot the viewer should see it go one way and come back.
- One continuous take: one steady hold per subject, smooth glides between. The energy comes from the assembly, never from the camera.
- The subject of the shot fills about 70–90 % of the frame width, or up to 90 % of the height when it is tall. Neighbours may run off the frame.
- The subject is the sub-assembly being explained. Small pieces are built inside that shot, without a zoom of their own.

**Labels**
- Labels and subtitles may cover parts; the camera never pulls back for them.
- The bright label is the part being built, and its leader points at that part. The label before it may stay dim for a moment, then goes.
- A subtitle stays up until the next line starts.

**Look**
- Look C: painted flat patches with ragged edges, banded metal reflections, saturated colour by system, dark navy outlines. Large faces carry ribs, seams or bolts.
- Hatching belongs to cut faces only. Near-black appears only inside real cast shadows.

**Sound**
- Recorded sounds chosen by the part's real material: steel, cast iron, aluminium, rubber, ceramic, gas.
- Music stays low: 16.5 dB under the voice.
- No effect covers the narration: every single hit stays at least 6 dB under the voice around it, the signature sound included. The average level does not show this; check hit by hit.

## When the user reviews a version

Name the cause with file and line before changing anything, fix it there, and check that the fix keeps the rules above. Most bad versions here came from a fix that broke another rule:

| Fix | What it broke |
|---|---|
| more play in the camera (v3) | calm; shots felt broken |
| more builds, time inserted into spoken lines (v9) | voice and picture out of step |
| a close-up for every build (v10) | 141 s, long silences |
| builds squeezed into 80 s (v11) | uneven pace, moves cut off |
| longer builds under old takes (v14) | a third of the film without voice |

After the round, add the user's words, the cause and the new rule to `references/changelog.md`, and update the rule here.
