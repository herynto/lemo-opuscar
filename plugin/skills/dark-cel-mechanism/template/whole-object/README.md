# Whole object at both ends, and the slow sway

The template already has both wired in for the engine (`cover.js`, `whole_object.js`, `coverAt` in `engine.js`, `sway` in `shots.js`). This page says how to set them for a new object. Both were approved in the DSLR film v3 (2026-12-18). `target/cut.jpg` shows the result: whole, cutting, open, closing, whole.

| File | What it is |
|---|---|
| `whole_object.js` | `COVER`, `makeCover`, `makeSway`: copy into the film and use as is |
| `sway_fit.py` | finds the sway's amplitudes for this film's camera path |
| `cover_sfx.py` | the sound of both cuts, an excerpt for the film's `gen_sfx` |
| `example_dslr.js` | the DSLR's cover model and wiring, excerpts to learn from |

## The cover

1. **Model** the removed half as one closed group, `K.cover`, next to the section pieces and without changing them: every outer face the camera sees, with the same material, ribs, seams and screws. Meshes must be closed, or the voxel build fails.
2. **Register** it as one piece that is left out of the part count, the come-apart and the build schedule.
3. **Time it:** `coverAt = makeCover({ open: [1.5, 3.25], shut: [DUR - 1.9, DUR - .6] })`. Shift `open` to the words; it ends before the come-apart starts. `shut` starts after the last event the viewer must see inside.
4. **Set** `COVER.seed` over the part the first line names, and `COVER.cell` to about 1/30 of the object's width. `k: 2` with `dir: [0, 0, 0]` makes the cut start at the seed; it needs this template's `voxel.js`.
5. **Drive it:** the template's `engine.js` runs voxel builds from `growWin(p)`, which has one window per piece. The cover has two, one backwards, so drive it from `coverAt(t)`: `null` hides it, `1` shows it whole, `{ e, g }` goes to `p.vox.set(e / g, line, pxCm)`. The end of `example_dslr.js` shows this.
6. **Hold back** labels, light rays and effects for parts still behind the cover.
7. **Camera:** frame 0 shows the whole object; glide to the first part while the cut opens over it.
8. **Sound:** ticks follow the blocks in the housing's real material, ending in a soft seat when it closes. Run the mix's hit guard afterwards.

## The sway

1. Finish the camera path first. Write its azimuth at every frame to `base.json`.
2. `.venv/bin/python sway_fit.py base.json` prints the amplitudes. Where a part would be hidden on one side, add `--min-az FROM TO DEG` or `--max-az FROM TO DEG` (frames).
3. `const sway = makeSway({ DUR, amp: [...] })`, then in `camAt` add `sway(t).az` and `sway(t).el` to the path's angles.
4. Look at a still of every shot at both ends of its swing: subject in frame, section readable, label leaders on their parts.
5. `render/cut_audit.mjs` must skip the cover, and the first hold in `render/frame.mjs` is now the whole object.

Checked on 2026-12-18: `whole_object.js` gives the DSLR film's cover and sway at all 2064 frames, `sway_fit.py` its amplitudes, and the changed `voxel.js` draws the v15 template unchanged (6 of 6 frames).
