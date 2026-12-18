# Dark Cel Mechanism — Style Prompt

Based on Color-Coded Mechanism (precise-mechanism) from Lemo-Opuscar.
Default size: 1080×1920.

> An object built in 3D and coloured like an anatomy plate, made for the vertical feed (Reels, Shorts, TikTok): a dark violet stage with a perspective grid floor, a wooden plinth, one stepped-cel colour per subsystem (three flat bands, real cast shadows) with a faint painterly grain, the part being explained in a single accent. The object is built part by part: each part drops in or rises up, lands with a small bounce and a clack, and gets its pixel-type label. It runs truthfully (true ratios, true rates, true scale, true physics), and the camera cuts it open, explodes it by system and follows the force through it. It can be a machine (an engine, a lock, a pump) or something alive (a body cell and its molecular machines), anything that can be broken down in 3D.
> References (grammar only): anatomical atlas plates (one colour per system, colour as the legend); technical drawings and section views (hatched cut faces, title blocks, leader lines); exploded-view assembly diagrams; 8-bit game UI boxes. Copy none of their layouts, typefaces or plates; never name them in the film.

## 1. Essence, and what it is not

- **Colour is the structure.** Every part takes the colour of the system it belongs to (energy source, transmission, control), everything else is one light neutral. A viewer reads the object's organisation from the colours before reading a word.
- **Stepped cel with real shadows, own-colour outlines, a little grain.** Three flat bands (lit, mid, core) with a sharp terminator and cast shadows from one key light, never a gradient or a reflection; every part is ringed in a darker shade of its own colour, never in black; a faint painterly grain sits in the colour, not in the lines. *[Replaced by Look C (2026-12-17), §2.]*
- **The object is true.** Wheels turn by their tooth ratios, the piston moves by its crank, a cell organelle has its real scale and count, numbers on screen are computed from the model. Slow motion is stated on screen.
- **Built, then cut and followed.** The film assembles the object one part at a time; the camera opens it: section cuts with hatched faces, exploded layers by system, a tracking path along the force.
- **One thing to read at a time.** A single primary label, everything already explained steps back to a dim box.
- **Vertical, full bleed, on a stage.** The picture fills the 1080×1920 frame top to bottom in every shot; the object stands on its wooden plinth over the grid floor; text floats over the picture.

Not Exploded Teardown (no product photography, no real-brand object), not Blueprint (dark stage, filled solids, not line-only), not Isometric Infographic (a perspective camera that moves through the object, not a fixed diorama), not Glass Product Render (opaque, matte, no refraction), not Brick Toy or Crayon World (no toy or crayon material: the grain is a whisper, not a surface).

## 2. Materials & rendering

- **Geometry is engineered or organic, and true.** Engineered: involute gears with real module and tooth counts, extruded profiles (wheels, bridges, levers, rods), cylinders for arbors. Organic: cells, organelles, membranes, vesicles, built from smooth lofted or metaball-like forms, with soft rounded profiles. Either way the ratios, the scale and the physics are real (a stroke length, a gear ratio, a membrane thickness against a cell's size). No bevels on engineered parts (a bevel doubles the outline). Choose module and camera so one tooth pitch is ≥ 12 px at 1080 px frame width; organic features that matter are ≥ 12 px.
- **Stepped cel shading** (`cel3()` in `engine.js`): lit faces are the flat colour, mid faces × 0.80 and slightly cool, core faces × 0.60 and cooler, split by a sharp anti-aliased terminator; a thin cool rim on the side turned from the light. **Cast shadows** from the key light: one fixed shadow map fit to the whole object and its plinth (it never follows the camera, so shadows never swim), 4096², soft-ish PCF, normal-offset bias; the shadow is the part's own colour darkened and cooled (× 0.62, bluer), never black. Cutaway convention: the cut housing shadows itself, its neighbours, the plinth and the floor, but not the parts it holds. A light contact occlusion darkens creases and contacts (screen-space, fixed taps, no noise). No environment map, no specular. *[Replaced by Look C (2026-12-17), §2.]*
- **Painterly grain**: smooth value noise at two scales (about 0.5 and 0.15 of a cell the size of a gear tooth) plus a faint stroke-like streak, multiplied into the colour at ±5 % at most. It is computed in the part's own space, so it moves with the part and never swims against the screen; it never enters the normal and depth passes, so it never touches an outline. Wood gets its own ring pattern from the same noise. *[Replaced by Look C (2026-12-17), §2.]*
- **Outlines** (`$LIB/styles/precise-mechanism/demo/film-outline.js`): a second pass of view normals and depth; an edge on the near side of a depth step or on a crease is drawn in the part's own colour × 0.52 mixed with 28 % of the deep ground colour (never black, never light ink). 2× supersampling; lines 1–1.3 px at 1080 px width. *[Replaced by Look C (2026-12-17), §2.]*
- **Section cuts**: clipping planes through an axis; the back faces seen through the cut are shaded as the cut face, with 45° hatching computed where the view ray meets the cut plane, in world units (it never swims when the camera moves). Cut only the housing, never the part it reveals.
- **Dye**: colour arrives as a spherical front spreading from the point where energy enters a part, with a thin pale wet edge. Never a global crossfade.
- **The stage**: a wooden plinth (two stacked slabs, flat cel colour plus wood rings and grain) under the object; one studio key light from the upper left, always the same; the object casts its real shadow onto the plinth and past it onto the floor grid (a deeper, cooler violet), plus one soft contact shadow under it (a blurred silhouette, about 50 % dark, colour pass only). Beyond the plinth the ground is the deep violet with a perspective grid of thin lines that fades into it with distance. The grid and the contact shadow are drawn in the colour pass only, so they have no outline.
- **Text and leaders** live in an HTML/SVG layer on top, anchored to projected 3D points every frame.

### Look C (2026-12-17)

Chosen by the user for this film after v6a ("texture still far from enough, colours too"); it overrides the lines marked above. `?look=p` in `engine.js` (the default); `?look=b` and `engine.v6a.js` / `outline.v6a.js` keep the old look.

- **Painted posterize, not stepped cel.** Light is computed continuously (half-lambert key knocked down by the cast shadow, a sky fill, a faint fall-off with height), then bent by smooth noise in the part's own space (three octaves, each faded out under about 3 px so wide shots never crawl, plus a streak along the part's axis on metal) and quantized into **6 flat value patches** per part with ragged edges, like a paint filter over a render. v6c: the warp is two low octaves stretched about 3x along the part's long axis (brush strokes, no fine speck octave), and it moves a pixel at most one stop from its unwarped stop; the darkest stop is reached only inside a real cast shadow, the highlight only where the light is already bright (the old free warp dropped shaded faces into the near-black core: dark grime blotches). Cast shadows and the stepped contact occlusion stay.
- **Metal reflects, faked.** Steel (full), cast housing (0.40) and painted parts (0.35) mirror two tall strip lights and a top softbox in view-reflection space (procedural, no env map), so round parts show vertical light/dark streaks as flat patches. The reflection fades out on parts whose curvature is high on screen (small round parts in wide shots), so they never sparkle.
- **Colour ramp per part.** Each part maps the 6 levels through its own ramp: a deep core that stays in the part's own hue (only 15 % toward navy, never near black), two cool shadow steps, the base colour, a warmer light step and a near-white warm highlight. Saturation is pushed past the base. Same colour per system as before, pushed: steel `#B4BED3`, energy gold `#F2A72E`, transmission blue `#3F78E8`, control teal `#1FB8A4` (cam tube), wood `#BD8248`, grid `#552F74`; the accent stays the one red-orange for flashes (spark, burn, `?`, final 100). v6c: the valve train splits by side, intake cyan-blue `#36B3F5` (air in; air balls stay cool `#9DB9EA`) and exhaust red-orange `#DF5A38` (gas out; spent-gas balls warm grey `#A08683`), so the two valves read apart from each other, from the drive blue and from the gold piston. The cast housing (plates, liner, block rings, head, towers, runners) is a cooler, darker cast iron `#8C97B2` with its two shadow stops pushed lower (`castM`), against the brighter machined steel of fasteners and bearings.
- **Dark navy outlines.** Lines are navy `#10102E` mixed 22 % with the part's own hue (no longer own-colour), about 1.8 px at 1080 width, with more inner crease lines (normal threshold lowered).
- **Segmentation.** Stacked block rings draw a dark gap line where they meet, on the side walls only; modelled ribs, bolts and bands from v6a stay.
- **Gone:** the v6a shadow hatching on exterior surfaces and the colour grain (the noise now only bends the light value). Cut faces keep their world-space hatching, so a cut still reads differently from a surface; v6c makes it finer and lighter (0.42 cm pitch, thin lines, part colour x 0.62 at 70 %, fading out under about 6 px pitch).
- **Checks kept:** noise lives in part space (no swimming); render(t) stays pure; frame-to-frame flip-back flicker on a spinning chain shot equals the old look's.

## 3. Colour logic

- A deep violet ground, flat, with the purple grid floor as its only structure; no vignette, no glow.
- One light neutral (cool steel) for the housing, plates, bridges and every part not being discussed.
- Three system hues, mid-value and clean, always in the same roles: **energy gold = energy source**, **transmission blue = transmission**, **control teal = control or measurement**. In a different object the roles carry over (battery / gearbox / governor; fuel / crank / valves; sugar / ATP synthase / membrane channels).
- **Working fluid** (air, fuel, water, cytoplasm particles) uses tints of the system hues (air a pale tint of the transmission blue, fuel a cream tint of the gold); spent or neutral matter is a grey-violet. They are particles, not a fourth system.
- **One accent** (a saturated red-orange), only for the protagonist part or event at its moment (a spark, a flash, the enzyme at work), and for the control that drives it. Never two accents at once.
- **Focus mode**: only cause and effect keep colour, everything else falls to the neutral.
- **The plinth** is warm wood, the one natural colour; it is the stage, not a system.
- **Ink is light.** Text, leaders and markers are a light lavender white `#EDE8F7`; secondary text is a dim violet grey `#8F86B3`; the label boxes are a near-black violet `#0F0B1E` with a gold border.

Example (our demo): ground `#17122B`, grid lines `#3A2F5C`, neutral steel `#C9CCD3`, energy gold `#E2B04A`, transmission blue `#5E8FD6`, control teal `#4FB3A9`, accent `#E8472A`, plinth wood `#B9875A`; air `#9DB9EA`, fuel `#F3E6C0`, spent gas `#8B8798`.

## 4. Type & subtitles

All sizes are for the 1080×1920 frame.

- **Roles**: **Silkscreen** (OFL, pixel face, Regular and Bold) for part labels, tags, figure lines and display numbers; **Inter** (800 for subtitles) for subtitles; a CJK sans for Chinese (Noto Sans SC). All OFL, self-hosted. Silkscreen is drawn on an 8 px grid: use sizes that are multiples of 8 (16, 24, 32, 40, 64, 96, 128, 200), never fractional scaling.
- **Three levels only.**
  - *Primary*: the label of the part being explained, or one display line. A part label is a dark box with a 3 px gold border: the name in Silkscreen Bold 32 px light, one line in Silkscreen 24 px gold under it (a use, a figure, a tag such as `1876` over `NIKOLAUS OTTO`). A display number or word is Silkscreen Bold 64–200 px, light with a hard dark drop shadow, one accent word at most.
  - *Secondary*: what was already explained: the same box with a dim violet border and dim text, name 24 px, line 16 px; it lingers, then goes.
  - *Tertiary*: the figure line (`FIG. n · …`, Silkscreen 24 px, dim violet) and small data tags.
- **Labels grow out of the part**: a gold leader 3 px draws from a square dot (in the system hue) on the part, the box pops after the part has landed (§5, §8). Re-project every frame; when a label would cover a part, pin it to empty space and keep the leader; when the part leaves the frame, the label goes with it. Label boxes use English part names; the line under the name and the display words follow the film's language.
- **Comparisons** (ratios, before/after): the number is the primary (≥ 96 px), the two ends that produce it are secondary with leaders, all held in frame ≥ 2.5 s.
- **Subtitles**: bold white Inter 800, 50 px, centred in the safe zone (block x 120–888, between y 1090 and y 1240, the lower third), line height 1.16, a thin dark shadow (0 3 px 0 and a 10 px soft one) and no plate. One phrase or one whole short sentence, cut at the speech's natural breaks, up to two lines (about 30 characters a line; a longer phrase is split at the speech's breaks); a second language goes on a line of its own at 36 px. Compose the important action above that band. Hold ≥ max(1.2 s, speech + 0.4 s).
- **Entries**: a label or number pops in three hard steps (scale 0.7 → 1.08 → 1.0 in 6–9 frames, no easing blur); exits are faster (3–5 frames). No clip-path wipes, no typewriter, no fade-in of a whole line.
- **The credit** belongs in the style as the closing title card: a dark box with a gold border, the title in Silkscreen Bold, one line under it.

## 5. Motion quality

- 24 fps on ones, smooth camera; no stepping.
- **Motion is driven by one master clock**: a smooth speed curve (real time, a fraction of it, deep slow motion, stopped) whose integral moves everything. Speed changes never jump.
- Ratios are exact: every wheel's angle comes from the driver through tooth counts; meshing stays meshed (a free-run must end on a whole number of teeth); a cycle that spans two turns spans exactly two turns.
- Stepped motion (an escapement, a ratchet, an indexing table): the stepped part advances inside a short impulse window; the oscillator is a sine through its centre at each beat.
- **Parts arrive one at a time**, dropping from above or rising from below, along the axis they would be assembled on. A drop eases in, lands, overshoots by about 4 % of its travel and settles in 6–9 frames (`easeOutBack`), with the contact shadow on the plinth pulsing once under it. Two parts never land on the same beat. Parts never fade in as a whole object; dye, cut, lift, draw-on and landing are the ways a thing appears.
- What never moves: the ground and its grid, the plinth, the palette roles, the light direction, the subtitle band.
- **Frame rate and grain**: mux grain 2 (a fine film grain over the whole picture, added in ffmpeg, never drawn in the page). The painterly grain of §2 is separate and lives in the colour pass.

## 6. Camera grammar

| Move | What it expresses | Can serve |
|---|---|---|
| fast pull-back from a detail to the whole object | scale, a question | an opening hook; a reveal of context |
| slow orbit around the object | volume, that it is real | a cut opening; a row of cylinders or cells coming into view |
| crane down through a cut | entering the inside | the change from outside to mechanism |
| low tracking shot skimming over the parts | following the force or signal | a power path; a data path; a sequence |
| vertical pan or tilt along a tall part | its length, its order from top to bottom | a stack of parts; a column; a membrane and its channels |
| locked overhead | reading and comparing | a ratio; a parameter; a verdict frame |
| side view of an exploded stack | the systems as layers | a breakdown; what happens without one layer |
| push-in to a contact point at slow speed | the one interaction that matters | a ratchet pawl; a valve opening; an enzyme binding |
| big pull-out to the whole object, cut still open | the answer seen in context | an ending; a summary |

Framing: **full bleed, always.** The picture fills the frame top to bottom: the stage, the grid and the plinth run to the edges, and the object stands on it. Never trim a close-up into a band with empty space or a text block above or below. A tall object is shot standing up and fills the height of the safe zone (y 288–1248); a wide one is shot from a steep angle along its length or from above; a part too tall for the frame is followed by a pull back or a vertical pan. Every key action and every text stays inside the safe zone x 120–888, y 288–1248; nothing important sits in the subtitle band (§4) or under the platforms' UI (top 288 px, bottom 672 px, right 192 px). Transitions are made inside the object: a cut opening, a lid lifting, layers exploding or landing, a match cut on a mechanical event. No dissolves, page turns or slides.

## 7. Sound palette

- **Foley from the object**: metal ticks built from three micro-clicks (unlock, impulse, drop) panned to the part; a thin metallic swish for a section cut; **one clack for each part that lands**, on the music grid, pitched to the part's size (a small clack for a valve, a deep one for a flywheel), panned to where it lands; a tooth-rate gear buzz that follows the speed curve; air for lifts. A living object swaps metal for wet, soft sounds (a membrane pop, a soft tick for a molecule docking).
- **Instruments**: plucked and struck pitched percussion over a light bass (harp, marimba, glockenspiel, vibraphone, cello pizzicato); tremolo strings only for tension. A part taking its colour may sound one note, panned to it.
- **Grid**: the object's real beat sits on the music grid (a landing on a beat, a press at 120 strokes a minute = quarter notes at 120 bpm); slowed time keeps the tick on the grid.
- **Silence** before the key event; the first sound after it is that event.
- **Voice**: an even, measured narrator. Music ducks under it and gives way in 300 Hz–4 kHz; voice ~10 dB over music by RMS; −14 LUFS, true peak ≤ −1 dB.

## 8. Native moves

- **Build it part by part.** The base is empty; a part drops in from above or rises from below, lands with a small overshoot and one clack, and its pixel label pops. The next part starts only after the last one has settled. *Fits content like:* an engine from one cylinder to four; a lock; a cell, membrane first, then each organelle.
- **Dye by system.** A grey object takes its colours in the order energy flows. *Fits content like:* the power path in a drone; the signal chain in a radio; the sugar-to-ATP path in a cell.
- **Section with hatching.** A plane cuts the housing; the cut faces hatch in world space. *Fits content like:* a valve body; a lens barrel; a lock cylinder; a cell wall.
- **Explode by system, remove one layer.** Layers lift apart; pulling one out shows what it was doing. *Fits content like:* a brake without its caliper; a router without its clock; a cell without its mitochondria.
- **Follow the force.** A low tracking shot (or a vertical pan) from source to sink while the dye travels with it. *Fits content like:* a bicycle drivetrain; a heat path in a laptop; a signal along a nerve.
- **True slow motion of one contact.** Speed curve down to deep slow motion into a single interaction, silence, then its sound. *Fits content like:* a relay closing; a spark; a motor protein taking one step.
- **Parameter drag.** A control in the accent changes one input; readouts and a small curve recompute from the model. *Fits content like:* rpm vs bangs per second; gear ratio vs speed; temperature vs enzyme rate.
- **Whole object, still cut open.** The housing returns with the cut kept, the coloured systems running inside. *Fits content like:* an engine in its car; a heart in its chest; an organelle in its cell.

A film opens and ends its own way: the finished object already running and then taking itself apart; a single part in the accent with the camera pulling out; the plinth empty and the first part landing; an ending on the whole object running, or on a parameter left at its best value.

## 9. Pitfalls of the medium

- **Outline flicker on fine teeth or fine organic detail** → keep tooth pitch ≥ 12 px, render at 2×, no bevels, do not spin fine teeth fast (≤ 45° per frame for a part with 4-fold symmetry; slow the time instead).
- **Grain that shimmers or fights the outline** → grain lives in the part's own space, smooth noise only (no per-pixel hash), ≤ ±5 %, never in the normal or depth pass; a grain that crawls over a moving part means it was computed in screen space.
- **Grain turning into marble or a texture surface** → keep the amplitudes in §2 and the streak faint; if a flat area reads as stone, halve the grain. *[Replaced by Look C (2026-12-17), §2.]*
- **Wood that outshouts the object** → the plinth stays a plain stage: two slabs, low-contrast rings, no knots, no bevel highlights; the object's colours stay the brightest things in the frame.
- **Grid moiré** at grazing angles → anti-alias the lines with screen-space derivatives and fade them out with distance; never draw them thinner than 1.5 px.
- **Wagon-wheel aliasing** of fast oscillators → show them slowed and say so (a 3000 rpm crank is 2 turns a frame at 24 fps).
- **Rainbow parts** → colour by system, never by part.
- **Plastic or metal look** → no reflections, no transparency, no specular. *[Replaced by Look C (2026-12-17), §2.]*
- **Shadow acne or peter-panning** → normal offset grows at grazing light, a small depth bias; the shadow camera is fixed to the object's bounds, never to the film camera.
- **Cast shadows hidden behind the parts** → the key light sits upper left and behind the object for the cameras (azimuth ~129°, elevation ~51.5°); on a view from behind the light (camera azimuth under ~35°) most cast shadows fall on faces turned away, and the plinth and floor shadow carry the depth.
- **A flat, shadowless object** → the three bands, the cast shadows and the contact occlusion are the style; never switch them off to make a part read cleaner, and never let a band turn into a gradient. *[Replaced by Look C (2026-12-17), §2.]*
- **Labels everywhere at equal weight** → one primary; the rest secondary or gone.
- **Labels on parts or under subtitles** → pin to clear space with a leader; keep the subtitle band empty of key action.
- **A label that appears before its part has landed** → the box pops after the settle, not during the drop.
- **Parts that land together** → one landing, one clack, one beat; a second part waits.
- **A housing that moves through the parts** → move each piece the way it would come apart.
- **Meshing that drifts after a free run** → make the extra rotation a whole number of teeth.
- **Hatching in screen space** swims with the camera → compute it on the cut plane in world units.
- **Dark outline on a dark ground disappearing** → the own-colour outline is for separating parts from each other; the silhouette against the ground is carried by the value jump between the colour and the violet, so keep part colours light and mid. *[Replaced by Look C (2026-12-17), §2.]*
- **Pixel type at odd sizes** blurs and breaks glyphs (a `4` turns into a diamond) → multiples of 8 px only.

## 10. Engine

- `$LIB/styles/precise-mechanism/demo/gears.js` (copy it into the project): `involute(z, m)`, `clubWheel()`, `windows()` spoke cut-outs, `hull()` rounded bridges, `slab()` extrusion, `spiralStrip()` springs.
- The cel + dye + hatching shader and the own-colour outline pass of `$LIB/styles/precise-mechanism/demo/film.js` and `film-outline.js`, with this style's changes (a part-space grain term in the shader, a ground-colour mix in the outline, a per-cylinder cut plane `x = xi`). A working copy is in `demo/` once the style's demo exists; until then the draft's `engine.js` and `outline.js` in the project's folder show it (`?base=1` renders the same scene with the base style's settings).
- `$LIB/styles/precise-mechanism/demo/film-overlay.js`: labels, pins, title block, subtitles: replaced here by Silkscreen boxes and Inter 800 subtitles (the draft's `index.html` and `engine.js` `drawText()`).
- Rigid-body particles (balls, vesicles, pellets): `core/physics/` (Rapier bake in Node, played back in `render(t)`).
- Minimal example: an inline-four engine. `involute()` sprockets 16:32 for the chain, extruded plates (YZ plane) for rods, webs and flywheel, a lobe profile whose lowest point drives the valve every frame, one `cut` plane per cylinder.

## 11. Variation space

The film decides the object (machine or living), the systems' names, the story, the opening and ending, the camera path, the pacing and how much is cut open.

- **Three structures**: a build-up (the object assembled from one part, each part solving the problem the last one caused); a fault hunt (the object misbehaves; remove systems one by one until the culprit shows); a comparison of two objects side by side, stacked top and bottom in the vertical frame, with the same colour roles.
- **Three openings**: the finished object running with one number on it, then taking itself apart; the empty plinth and the first part landing; a single part in the accent, the camera pulling out to find where it lives.
- **Three endings**: the whole object running, one number held; the cut kept and the object pulled back to its place in the world; a parameter left at its best value with the verdict held.

---

The style's own demo film (once it exists): [DEMO.md](DEMO.md), with its source in `demo/`. Read it after your treatment exists.
