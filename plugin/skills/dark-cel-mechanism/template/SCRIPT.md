# How a 4-stroke car engine works, built part by part: production script (v17)

Approved: by the user, 2026-12-18 (v15 narration and loop seam, heard in the draft; v16 and v17 keep that narration; the user reviewed v16 and asked for a tidier strip-down, and approved v17)   Formula: cutaway-mechanism (adapted: no hands, a build-up instead of one opened device; see Known flaws)   Language: English (spoken register, short sentences; subtitles English; labels English)
Speech rate: measured from the v15 takes (`audio/voice/draft3/timing.json`): 3.49 words/s of speech, 3.22 words/s over the film.

<!-- Labels stay in English. Everything written into the fields is in the film's language where it is film text. -->

## v17 (2026-12-18): what changes

The user on v16: from about 7 s everything disappears at once; the parts should go away like a reveal of the engine's insides. Only 00:02.80-00:09.50 changes (the camera from 2.80, the engine from 4.96); narration, subtitles, length and everything from shot 3 on are v16's.

- **Strip-down instead of come-apart.** Nothing flies off. Seven layers leave from the outside in, each in its place: the voxel build run backwards, small pieces shrink to a dot, bolts turn out first (`shots.js` STRIP, `engine.js` leftOf). Inside a layer the pieces go from cylinder 4 to cylinder 1. Layers, first piece starts to last piece gone: runners 4.96-5.52, timing chain 5.50-6.04, camshaft 5.92-6.52, head and valves 6.29-6.90, cylinder block with its side plates 6.71-7.27, pistons and rods 7.04-7.60, crankshaft and flywheel 7.38-8.08. The side plates go with the block, not last: they stand in front of the crank and hide it.
- **The engine stops earlier:** the crank runs down over 4.97-5.47 s and stands 60 degrees short of the next bang; the gas dies out ball by ball.
- **Camera:** it stays on the whole engine until 5.70 s, then glides to the bench until 9.50 s (v16: 2.80-7.43 s). The block of shot 2 is built during the end of that glide.
- **Labels:** CAR ENGINE, 100 and BANGS PER SECOND leave as the engine stops (5.50); 395 PARTS stands top right from "so" (5.66) until the flywheel goes (7.92).
- **Sound:** one soft hit a cylinder in the material of the part that goes, ratchet clicks, link and tooth ticks, and a thin bed of ticks, per layer. The rising air and the fly-out air are gone.

## v16 (2026-12-18): what changes

The narration, its word times, the subtitles and the length (86.0 s) are v15's, untouched. The older sections below are history where they differ from this one; the shot blocks are corrected to v16.

- **Whole engine at both ends.** Frame 0 is the closed engine. Small blocks cut the camera-side half away over 00:01.50-00:03.25 and close it again over 01:24.10-01:25.40; it is whole and at rest before the last frame. This replaces v15 rule 3's "no closing reveal": the cut is part of the loop.
- **Slow sway.** 8 whole swings over the film (10.75 s each), up to 10 degrees of azimuth to each side and 1 degree of elevation, laid over the camera path. The amplitude is eased (7.2-9.6 degrees, `shots.js` SWAY_AMP, fitted by `render/sway_fit.py`) so that path and sway together stay at 0.246 degrees a frame.
- **Closer, centred builds.** Shot 3 builds the head over its own cylinder instead of in the far left corner, at d 79-74 (v15: 134-131). Shot 5 builds the flywheel 8 cm from its flange at d 86-84 (v15: 12.6 cm, d 100), so it ends in the middle of the frame. Shot 4 is one hold instead of two with a glide between them.
- **"Grips" on its word.** Crank pin, lower shell and rod cap come first, then journals, webs, main caps and bolts (v15: the cap closed 2.9 s after the word).
- **Shot 12 can be followed.** One kit after another, 0.9 s apart, each a wave from the crank to the camshaft; the chain slides out one cylinder at a time. Every build keeps its PACE time.
- **Shot 13's numbers stand clear of the engine:** 48 px rows over it while the camera lets it sink.
- **Labels.** One bright label at a time (FUEL and AIR no longer share the light), on the part being built; CAM TOWER is new; CAR ENGINE waits until the cut has laid its part bare.
- **Sound.** Cast-iron and aluminium ticks follow the blocks of both cuts, with a soft seat at the close. Every effect stays at least 6 dB under the voice, hit by hit. Bang recordings that crackle first now boom on the event, not 50 ms after it.

## v15 rules (for the build that follows)

The picture is built to these (2026-12-18); Movement, Visual, label and Sound times in the shot blocks are v15 film time, taken from `shots.js` and `audio/events_v3.json`. Any time still quoted in a Composition field is a v5 remark on framing only.

1. **The voice is the master clock.** Builds are scheduled from the measured word times in `audio/voice/draft3/timing.json`: each named part lands around its own word (table below). Film length follows the voice: 86.0 s. The motion classes in `shots.js` `PACE` stay as they are for now.
2. **No gap between takes over 0.30 s anywhere, the loop seam included.** The old 0.8 s silence before "But now the burnt gas" is gone; so are the silences the score kept at 0:28.0 and 1:12.8 (v8 clock).
3. **Perfect loop.** In shot 14 the housing stays in section, with no closing reveal, no title card and nothing else that signals an ending. Camera position *and* drift speed, crank angle *and* speed, gas and spark state, light and labels arrive at exactly the frame-0 state, so the last frame is one ordinary frame step before frame 0. Labels and subtitles of the end are gone or match frame 0. Music and engine sound run across the seam with no final cadence, fade or tail.
4. **The voice is never cut or treated separately at the seam.** L14b and L1a are one take.

**What the v14 files did that broke this** (the `shots.js` and `engine.js` points are fixed in the v15 picture; the audio points in the v15 sound):

- `shots.js` `VO_V8.L1a` starts at 0.2 s: it must be 0.0, or the seam gets a hole.
- `shots.js` HOLDS: the close sits at az 58-66, d 320 and drifts the other way (az rising); frame 0 is az 44, d 269, az falling. `holdAt` also stops the drift of d before a hold starts, so `camAt(t - DUR)` alone gives a jump in zoom speed.
- `shots.js` THETA runs at 90 degrees a second in shot 14; shot 1 runs at 360 and is at 40 degrees on frame 0 (cylinder 3 fires 0.39 s later). Shot 14 has no gas and no spark (`charge: () => []`, `spark: () => -1`).
- `shots.js` CLOSE and `engine.js` `sectionOpen`: the closing reveal has to go.
- Shot 1 shows `FIG. 1 · 3000 RPM · SLOW MOTION 1/50` from frame 0. Shot 14 therefore shows the same line instead of FIG. 14.
- `gen_mix.py` trims every take, gives it its own gain, 8 ms fades and its own 70 Hz high-pass, and starts the compressor from zero. On the two loop halves each of these makes the seam audible: place L14b and L1a as one piece, wrap the film round when filtering and compressing.
- `gen_music.py` has a closing phrase, a last chord and a 0.35 s fade. 86 s is 43 bars, not a multiple of the 4-bar chord cycle, so the last phrase has to be written to lead into bar 1.
- The encoded file: AAC adds a little silence at the start of a file, which some players play at each loop. Check the delivered mp4 looped, not only the mix.

**Word cues** (film time of the word's start, whisper, about ±0.1 s):

| Time | Word | Picture |
|---|---|---|
| 00:02.65 | L1a "hundred" | 100 (shot 1) |
| 00:06.48 | L1b "apart" | the engine starts to come apart |
| 00:08.56 | L2b "cylinder" | plates, liner, block |
| 00:09.94 | L2b "hole" | cylinder bore, seen open |
| 00:10.97 | L2c "piston" | piston |
| 00:11.87 | L2c "rings" | piston rings |
| 00:14.45 | L3b "head" | cylinder head |
| 00:15.82 | L3b "spark" | spark plug |
| 00:16.80 | L3c "fuel" | fuel and air balls |
| 00:18.48 | L3c "spark" | the spark |
| 00:18.80 | L3c "shoves" | piston driven down |
| 00:20.93 | L4a "up" | piston pumps alone |
| 00:22.16 | L4b "rod" | rod |
| 00:23.16 | L4b "pin" | wrist pin |
| 00:24.77 | L4c "grips" | rod grips the crank pin (big-end cap) |
| 00:25.25 | L4c "crankshaft" | crankshaft |
| 00:26.51 | L4c "arms" | webs, the offset arms |
| 00:28.29 | L4c "spin" | the crank spins |
| 00:29.73 | L5a "only" | the crank stalls |
| 00:31.27 | L5b "flywheel" | flywheel |
| 00:33.78 | L5b "teeth" | ring gear |
| 00:37.37 | L6 "stuck" | gas trapped, everything stops |
| 00:41.09 | L7a "in" | intake valve, air in |
| 00:42.31 | L7a "out" | exhaust valve, gas out |
| 00:42.98 | L7b "springs" | valve springs |
| 00:46.52 | L8b "camshaft" | camshaft |
| 00:47.62 | L8b "lobes" | lobes |
| 00:49.34 | L8c "pushes" | lobe opens a valve |
| 00:52.66 | L9b "sprocket" | cam sprocket |
| 00:54.00 | L9b "crank's" | crank sprocket |
| 00:54.94 | L9b "eighty-link" | chain, 80 links |
| 00:56.76 | L9b "half" | half speed, 2 : 1 |
| 00:58.36 | L10a "runs" | single cylinder runs |
| 01:00.21 | L10b "otto" | Otto tag |
| 01:02.66 | L11a1 "down" | intake stroke |
| 01:04.46 | L11a2 "up" | compression |
| 01:06.07 | L11b1 "bang" | power |
| 01:07.75 | L11b2 "up" | exhaust |
| 01:11.05 | L11c "one" | 2 turns = 1 bang |
| 01:13.46 | L12 "four" | three more cylinders |
| 01:17.59 | L13a "twenty-five" | 25 / SECOND |
| 01:19.61 | L13b "four" | x 4 |
| 01:20.21 | L13b "hundred" | = 100 |
| 01:21.44 | L14a "explosions" | four chambers firing |

## Changes from v4

- **Framing: close on the part being explained, not the whole sub-assembly in a safe box.** The v4 solver fitted everything a shot builds, plus what it attaches to, inside x 60-1020, y 200-1060 and kept regions clear for text, so every shot was framed far away (the part in about 25-45 % of the frame). v5 drops the safe box and every text and label-overlap constraint. The subject is the part (or small group) the narration and the assembly are on at that moment, framed so it spans about 70-90 % of the frame width where its shape allows (a tall part is bound by the height instead, up to 90 % of it), centred round screen row 850. Neighbouring parts may run off the frame edges, parts may cross the subtitle band, labels and subtitles may sit over parts. See Production Setup, Camera (v5).
- **Subjects change inside a shot.** 13 subjects over the 14 shots (piston, rod and clips, then crank and caps, then the flywheel, and so on) instead of 14 shot-wide holds. The camera moves between subjects with a slow eased glide (1.2-4.8 s, smootherstep, no reversal of zoom direction), which ends before the next part grows in (0.32 s before its landing); between glides it holds with the same slow left or right drift (az 3-12 degrees a hold, 0.4 for the one 0.35 s hold).
- **Camera speed stays calm.** Per frame: at most 1.78 % of d (v4: 2.04 %), no frame above 2 % (v4: 8), 0.144 degrees of azimuth (v4: 1.92), 1.2 % of d of target travel (v4: 0.54, but in a frame about half the distance: the target moves a few cm in a 1.2-2.4 s glide). Inside holds at most 0.19 % of d and 0.098 degrees a frame. Measured in `render/review_v5/camera_speed.txt`.
- **Labels: no overlap logic.** The label placer (render and layout pass that scored boxes against the part mask) is gone. A label with an anchor stands on the side of the frame its part is on, at the part's row, with a leader to it; two labels on one row stack; an anchor outside the frame is clamped to its edge. Labels without an anchor keep the box the shot gives them.
- **Sound:** landing times are unchanged, so the foley list is the same; the pan of every landing, firing, valve tick and chain tick is recomputed from the new screen x (152 of 315 landings moved by more than 0.05). Mix, music, voice, -14 LUFS unchanged.
- Narration, on-screen text content, part design, grow-in, colours, music: unchanged.

## Changes from v3

- **Camera: one continuous take, steady on every assembly.** No whips, no camera kicks, no landing impacts, no hard cuts. Each shot holds one framing (target and distance chosen so everything the shot builds, and what it attaches to, stays inside the safe box for the whole shot) and drifts slowly left or right round it by 6-10 degrees, with at most a gentle push or a slow pull-back (0.4-5.6 % of d a second, never reversing). Between shots the camera glides over 1.0-3.9 s (smootherstep) instead of cutting or whipping. Measured over the film: at most 2.04 % of d, 1.9 degrees of azimuth and 0.54 % of d of target travel per frame (v3: 64 %, 27 degrees and 16 %, plus five hard cuts). See Production Setup, Camera.
- **Assembly: every part grows in.** Instead of dropping, rising or sliding in from off its place, each part appears where it belongs as a dot of its own colour and grows, with an overshoot to about 112 %, to full size exactly on its landing time (7 frames for a beat landing, 6 for a sub-part or a kit piece), then gives one small bounce; large parts squash a little on the settle. Landing times, the 0.25 s grid and the 2-frame kit stagger are unchanged. The moves after a part appears stay but are slower and eased: the rod rises 3 cm onto the pin bosses, each valve slides 5 cm down through its guide, the piston, head, crank, flywheel and camshaft move from their benches over 0.16-0.75 s, the chain wraps with an eased start and finish, the chain and sprockets slide 0.4 s to each new front end in shot 12. See Production Setup, Assembly.
- **Sound follows the picture.** Each grow-in has a short rising pop pitched to the part, ending in its landing clack; the camera whooshes are gone (only the fly-out of the 395 parts and the head swing keep their air); the sub-bass hits on big landings, the bang and the 100 stay in the sound. Music plan, drop-outs, narration and -14 LUFS unchanged.
- **Labels adapt to the camera, never the reverse:** the placer picks the clear side and row, and drops a label's second line only where that alone clears it; the `2 : 1` display moves to the right of shot 9, where the front end is framed left.
- Narration, on-screen text content, part detail and colours: unchanged.

## Changes from v2

- **Narration: word for word unchanged.** All 29 recorded lines (L1a-L14b), their start times, their Delivery notes and all 21 subtitle cues are exactly as in v2 (191 words). The 14 shots and their timecodes are unchanged (no shot moved by even a frame).
- **Parts down to the smallest unit.** A new **Parts and sub-assemblies** section (Production Setup) lists 50 sub-part types: 170 pieces in the single cylinder, 395 in the finished inline four. Every assembly in shots 2-9 is now built on screen from those pieces, in a true (or flagged) assembly order, each piece landing on the 0.25 s grid; where time is short a **kit snap** (pieces fly in together, 2 frames apart) is used and named.
- **Camera that plays.** Every shot has camera keyframes (target point, distance, field of view, azimuth, elevation). Single-cylinder shots now sit at 45-165 cm instead of 196-315 cm, so the part being built fills 50-85 % of the frame width in close-ups; the camera pushes in to each landing, tracks falling parts, orbits finished sub-assemblies, pulls back when a sub-assembly joins the engine, and whips between work points.
- **Sound that plays.** Each landing has its own clack, pitched to size and material and tuned to the score; bolts run down with ratchets, circlips and keepers snap, rings click, springs compress and release, the chain rattles as its 80 links wrap, camera whips get whooshes, big landings get a sub-bass hit. The music plan, both music drop-outs and -14 LUFS are unchanged.
- **On-screen text.** 3 new labels (`395 PARTS`, `CYLINDER HEAD`, `VALVE SPRING / 2 KEEPERS`, the last replacing `SPRING`), 6 existing labels gain a second line (`PISTON / 3 RINGS`, `CONNECTING ROD / WRIST PIN`, `CRANKSHAFT / WEBS · COUNTERWEIGHTS`, `FLYWHEEL / RING GEAR`, `CAMSHAFT / ON 2 TOWERS`, `TIMING CHAIN / 80 LINKS`), and some label times move to the new landings (a few tenths of a second). Because on-screen text changed, the script needs the user's approval again (SKILL step 9).
- **Geometry changes the build needs** (all in the project's `engine.js`, nothing in `core/` or `styles/`): the head casting grows from 3.8 to 8.7 cm tall with spring pockets; the side plates get an open-bottom bearing saddle and bolted caps; the camshaft sits on bearing towers; the runners get their own cut plane; fine parts use a distance rule (**Detail rule** below).

## Production Setup

- **Target duration (v15):** 86.0 s (2064 frames, 43 bars at 120 bpm). The length follows the voice.
- **Format and aspect:** 9:16, 1080×1920 px, 24 fps, mux grain 2, -14 LUFS.
- **Tone:** curious, quick, a little amazed, and it never sounds finished (v15: the dry sign-off is gone).
- **Visual method:** Dark Cel Mechanism (draft style in `style/STYLE.md`): a soft-cel 3D engine with a faint painterly grain, own-colour outlines, standing on a wooden plinth over a purple grid floor on a deep violet ground. It is built from an empty plinth to an inline four, one sub-part at a time: each piece drops in, rises up or slides along the axis it is really fitted on, lands with a small overshoot and its own sound, and the assembly's pixel label pops after it has settled. Housings land whole and are then cut open down the cylinder axis on a **cut beat** (a section swish; the camera-side half goes, the cut faces hatch in world space). Particles (air, fuel, spent gas) are balls baked with Rapier (`core/physics`) and played back in `render(t)`. The crank angle comes from one master clock, so every part is true: bore 8.0 cm, stroke 8.6 cm, rod 14 cm, valve lift 1.1 cm from the real lobe profile, sprockets 16 : 32, chain 80 links. The timing chain and its two sprockets sit at the end of the engine away from the flywheel, never between cylinders.
- **Colour language:**

  | Element | Colour |
  |---|---|
  | ground | deep violet `#17122B` |
  | grid floor lines | purple `#3A2F5C` |
  | housing castings: plates, liner, block rings, head, towers, runners | cast iron `#8C97B2` (look C; cooler and darker than the machined steel) |
| every fastener and bearing (bolts, circlips, keepers, shells, bush, piston rings, wrist pin, guides, tensioner) | steel `#B4BED3` (look C) |
  | energy source: piston, spark plug hex body, fuel | energy gold `#E2B04A` |
  | transmission: rod, big-end cap, crankshaft pieces, flywheel disc and ring gear, sprockets, chain links | transmission blue `#5E8FD6` |
  | intake valve train: intake valve, its spring, retainer, bucket tappet, intake cam lobe | intake cyan-blue `#36B3F5` (look C) |
| exhaust valve train: exhaust valve, its spring, retainer, bucket tappet, exhaust cam lobe | exhaust red-orange `#DF5A38` (look C) |
| control: cam tube (and its nose) | control teal `#1FB8A4` (look C) |
  | the bang, the spark, the `?`, the final 100 | accent red-orange `#E8472A` (one at a time) |
  | plinth | wood `#B9875A` |
  | air balls / fuel balls / spent gas | tints `#9DB9EA` (cool, like the intake) / `#F3E6C0` / `#A08683` (warm grey, like the exhaust; look C) |
  | text, leaders | light lavender `#EDE8F7`, dim `#8F86B3`, label box `#0F0B1E` with gold border |

  Rule for v3: **fasteners and bearings are neutral steel**, whatever assembly they belong to (colour by system, never by part; STYLE.md §3, §9 Rainbow parts). Steel rings on the gold piston and steel bolts on blue caps are what make the sub-parts read against each other.
- **Text placement rule (all shots):** no tag, number or label sits on top of a part. Every label is pinned with a leader into clear space beside the part (left or right of the object, or in the clear top third); big display numbers live in the clear top third or the clear side; the subtitle band (y 1090-1240) stays free of key action. In a close-up, where the part fills the frame width, the label goes into the clear top third (rows 336-640) with its leader running down to the part; the camera keys below keep the part being built between rows 560 and 1060 for that reason. Each shot's Composition says where.
- **Lighting:** one studio key light from the upper left (azimuth about 129 degrees, elevation about 51.5 degrees), always the same; cast shadows on a fixed shadow map; a soft contact shadow of the engine on the plinth; the grid floor fades into the ground with distance. The only thing that changes between sections is which cylinder is firing (the accent).
- **Audio:**
  - VO voice: the recorded narrator (v15 takes: `audio/voice/draft3/`), a friendly adult, casual and quick, close to the mic, bright. Unchanged from the delivered film.
  - BGM: marimba ostinato with pizzicato bass and glockenspiel accents, 120 bpm (a bar is 2.0 s, a beat 0.5 s, an eighth 0.25 s; since v15 the shots follow the voice, and music cues on words or events sit on the nearest eighth); a vibraphone pad in the four-stroke shot; it ducks under the voice and never drops out. v15: 43 bars that repeat: ten 4-bar cycles (Gm Eb Cm Dm) and a last 3-bar phrase, Gm, Eb, Cm-Dm, so the last bar steps into bar 1 as every other cycle does. The stall (shot 5) and the stuck gas (shot 6) are thin, over a low vibraphone pad. No closing phrase, last chord or fade.
  - SFX palette (v3): mechanical foley built per event (table below), placed on the music grid and tuned to the score (the score sits +35 cents; pitched clacks follow it), panned to where the part is on screen (pan = (screen x - 540) / 900). SFX stays about 10.5 dB under the voice by RMS (`audio/measure.json` today: 10.6 dB) and ducks 4.5 dB under speech; a ratchet or rattle that falls under a stressed word drops a further 3 dB for that word.

    | Code | Sound | How it is made | Used for |
    |---|---|---|---|
    | `K-XL` | deep landing clack | 110-150 Hz metal body, 0.3 s decay, plus a wood knock from the plinth | crankshaft seating, flywheel on its flange, head sub-assembly, each new cylinder kit (shot 12) |
    | `K-L` | low clack | 196-260 Hz body, 0.2 s | side plates, liner, block rings, piston, head casting on the bench, cam tube, cam sprocket |
    | `K-M` | mid clack | 300-440 Hz, 0.12 s | rod, caps, towers, buckets, runners, crank sprocket, guide rail, ring gear (with a 1.2 kHz ring-out) |
    | `K-S` | small tick | 700-1200 Hz, 60 ms | valves, guides, shells, gasket (papery, damped), bolt seat |
    | `SNAP` | snap | 2.5-4 kHz double click, 30 ms | circlips, keepers |
    | `RING` | ring click | 1.6-2.0 kHz ping, 120 ms decay | piston rings |
    | `RAT` | bolt run-down | 6-8 clicks at about 32 per second over 0.2-0.25 s, ending in a torque `K-S` at 900 Hz | every bolt |
    | `THR` | thread spin | fine metallic zip, 0.25 s | spark plug screwing in |
    | `SPR` | spring compress and release | a rising squeeze creak (0.1-0.15 s) then a short sproing, pitched to the coil | valve springs |
    | `SLIDE` | slide-in | metallic shhk 0.12-0.25 s ending in a click | wrist pin, lobes onto the cam tube, journals, sprockets, flywheel onto its flange |
    | `CHN` | chain rattle | one tick per link passing a sprocket; during the wrap, 107 ticks a second (80 links in 0.75 s) | timing chain |
    | `CUT` | section swish | thin metallic swish 0.2 s (closing: the same, reversed) with a small pop for a port slug | cut beats, port slugs, housing closing |
    | `GROW` | grow pop (v4) | a short rising sine tick with a little band noise, 6-7 frames, sweeping up to the part's pitch and cut off on its landing clack | every part growing in |
    | `WH` | whoosh | band-passed noise sweep, 0.25-0.4 s, panned along the move | objects only: the fly-out of the 395 parts, the head swinging onto the block (v4: no camera whooshes) |
    | `SUB` | sub-bass hit | 40-48 Hz sine, 0.3-0.5 s decay | big landings, the power stroke, the 100 |
    | `BANG` | the bang | spark tick (3 kHz) + low boom (60 Hz) + a short noise burst | combustion |

- **Detail rule (what is modelled, what is merged):** a sub-part is modelled as its own mesh when its smallest feature projects to at least 12 px in the closest shot it appears in (STYLE.md §2, §9). In any frame where it projects under 12 px it is **merged at distance**: it keeps its colour in the colour pass but is left out of the normal and depth passes, so it draws as a colour band with no outline of its own (no outline flicker); chain links and ring-gear teeth additionally swap to a plain band proxy under 12 px pitch, because they spin. The switch is computed from the camera distance at time t, so it stays deterministic in `render(t)`; it is only allowed while the camera moves or during a landing, never on a held frame. Parts marked **merge** in the table are never modelled separately.
- **Bench point:** a sub-assembly that cannot be built in place (the piston with its rings, the head with its plug, the flywheel with its ring gear, the cam tube with its lobes) is built at a bench point beside or above its place, on its own assembly axis: its first piece parks there with the same overshoot settle as a landing, the next pieces land on it, then the finished sub-assembly moves to its place and lands. A cut plane follows a sub-assembly's own centre while it is away from its place.
- **Landing timing (v4):** every landing keeps its time on the 0.25 s grid (as v3). A part grows in over the 7 frames before a beat landing, or the 6 frames before a sub-part or kit landing, so it reaches full size exactly on its landing time; the next sub-part starts growing as the last one settles. A **kit snap** is a group whose first piece lands on a grid point and the rest follow 2 frames (0.083 s) apart, each growing in; it is used only where the shot has no room for one piece per eighth, and it is named in the shot.
- **Assembly (v4): grow-in.** Every part appears at its place (or at its sub-assembly's bench point) as a dot of its own colour at 5 % scale and grows with an overshoot ease (back-out) to about 112 %, then to 100 % exactly on its landing time, then one small bounce under 100 % over 4 frames; large parts (plates, liner and block rings, head casting, crank seating, flywheel disc, cam tube, towers) also squash about 6 % on that settle. It scales about the centre of its own meshes, so it swells in place instead of travelling. Bolts turn their last two turns while they grow. The punch of a landing is in this growth, its pop and clack, the flash, the plinth bump and the text, never in the camera. Parts the script moves after they appear keep the move, slower and eased: the rod grows 3 cm under its place and rises onto the pin bosses (0:19.4-0:19.75); each valve grows 5 cm above its guide and slides down through it (0:32.65-0:33.0, 0:34.15-0:34.5); bench moves: piston 0:10.5-0:11.0, head swing 0:13.75-0:14.5, crank seating 0:21.34-0:21.5, flywheel 0:25.05-0:25.5, camshaft 0:38.05-0:38.5; the chain wraps 0:43.5-0:44.25 with an eased start and finish; in shot 12 the chain and sprockets slide 0.4 s (eased) to each new front end before each kit. The generated list of grow-ins, landings and moves is `audio/events_v3.json` (regenerated for v4 by `render/events.mjs`).
- **Camera (v5), one rule for the whole film:**
  - **No whips, no camera kicks, no landing impacts on the camera, no hard cuts.** The film is one continuous take.
  - **The subject is the part the narration and the assembly are on at that moment** (13 subjects, listed with their parts in `render/frame.mjs` SEGS; the shot-wide sub-assembly of v4 is gone). Its points are pooled over the time it is built and explained (every 1/6 s, landed parts only), and one target and one distance d are solved so the pooled subject spans 0.84 of the frame width (less for a few tall subjects, 0.62-0.9) and at most 0.9 of its height, centred on screen (540, 850). The lens shift puts the target on row 850 (`engine.js` TARGET_ROW), near the middle of the frame, not high. **There is no safe box:** neighbouring parts may run off the frame edges, parts may cross the subtitle band, labels and subtitles may sit over parts. A tall subject (the block with the piston above it, the whole cylinder, the sprocket pair) fills the frame height and 40-90 % of its width.
  - **A part must be in frame when it lands.** A subject's pool covers the parts that land under it, so each grows in inside the frame even where its neighbours are cut. Every glide arrives 0.32 s before the first part of the next subject begins to grow, and starts only after the last part of the previous subject has landed (a glide may start up to 0.5 s earlier where the time is short; a part landing then is still near the middle of the frame). `render/frame.mjs --check` lists every landing under 90 % inside the frame.
  - **Wide views only where the story needs the whole:** the hook (shot 1, the engine fills 89-94 % of the width), the inline four (shots 12-14, 79-84 %) and the single cylinder standing whole for "now it runs" and the four strokes (shots 10-11, 67-88 % of the width, 92 % of the height). Everything else is a close subject.
  - **Between subjects: a glide**, 1.2-4.8 s, a smootherstep blend of target, d, azimuth and elevation, with d going straight from the last d of one hold to the first d of the next (no reversal), timed to start just before the narration reaches the new part and to arrive before that part grows in. Average d change in a glide at most 23 % a second (peak 1.875 times that; most are 0-12 %), target travel at most 1.2 % of d a frame. A big change of distance is carried by the slow drift of the two holds beside the glide (at most 4.5 % of d a second): the hook pushes in over 4.6 s, shot 10-11 pulls back over 4.8 s into the inline four.
  - **Within a hold:** a slow constant drift of azimuth (3-12 degrees a hold, at most 2 degrees a second) and a gentle drift of d (at most 4.5 % a second), both left or right; the target does not move.
  - **Check:** per-frame camera speed, subject widths and landings in frame are in `render/review_v5/camera_speed.txt` (`node render/frame.mjs --check`): at most 1.78 % of d, 1.2 % of d of target travel, 0.144 degrees of azimuth and 0.061 degrees of elevation per frame over the whole film; inside holds at most 0.19 % of d and 0.098 degrees a frame; no frame above 2 % of d (v4: 8; above 1 %: v4 78, v5 26).
  - **Labels (v5): no overlap logic.** A label with an anchor stands on the side of the frame its part is on (left column x 120, right column ending at x 888), at the part's row (clamped to y 336-1040), with a leader to the anchor; it moves to the other side if it would cover its own anchor; two labels on one row stack. An anchor outside the frame is clamped to the frame edge. Nothing is dropped or moved for lying over a part, the subtitle or another text.

### Parts and sub-assemblies

Model units are cm at about 1 : 1 with a 1.6-litre-class engine (bore 8.0, stroke 8.6). Axes: x along the crankshaft (cylinder 1 at x = 0, cylinder i at x = 13·i, flywheel at x = -9.4, chain plane at about 9 cm past the last cylinder), y up (crank axis y = 0, plinth top y = -9.8, deck y = 22.3, cam axis y = 35.0), z toward the front. The section cut is the plane x = cylinder centre; the camera-side half (x > centre) of every housing part is removed after its cut beat. "1 / 4" is the count in the single cylinder / in the finished inline four. Smallest feature in px is at the closest framing the part has (shot in brackets).

| # | Assembly | Sub-part | 1 / 4 | Colour | Model size (cm) | In the cut | Lands in | Detail |
|---|---|---|---|---|---|---|---|---|
| 1 | Block | side plate (crankcase half): A-frame with two feet, open-bottom main-bearing saddle at y 0, two cap-bolt holes | 2 / 8 | steel | 0.9 thick (x), 12 wide (z), y -9.8 to 6.0; saddle r 1.6 | far plate whole; near plate lands whole, cut away at the cut beat | S2 | model |
| 2 | Block | main bearing cap (bolted from below) | 2 / 8 | steel | 3.6 × 2.0 × 0.9 | far cap seen; near cap inside the cut-away half | S4 | model |
| 3 | Block | main cap bolt | 4 / 16 | steel | hex 0.9 across, 3.0 long | far 2 seen | S4 | model (head 70 px at S4 close) |
| 4 | Block | cylinder liner (wet sleeve) | 1 / 4 | steel | OD 8.7, ID 8.0, y 5.0-22.3 | half, hatched | S2 | model |
| 5 | Block | block ring (water jacket, stacked) | 4 / 16 | steel | OD 10.8, ID 8.7, 4.08 tall each | halves, hatched; the joints read as 4 bands | S2 | model; **stylised**: a real block is one casting |
| 6 | Block | head gasket | 1 / 4 | steel | OD 10.8, bore 8.2, 0.3 thick (×2 for read) | half | S3 | model, merged at distance beyond the S3 landing |
| 7 | Piston | piston: crown, three ring grooves, skirt, pin bosses | 1 / 4 | gold | Ø 7.88, 5.6 tall, pin 3.2 under the crown; grooves at 2.6-2.8, 2.1-2.3, 1.4-1.75 above the pin | whole (not housing) | S2 | model; bosses **merge** into the piston |
| 8 | Piston | top compression ring | 1 / 4 | steel | Ø 8.0, 0.2 tall (×1.6 for read) | whole | S2 | model (19 px at S2 close) |
| 9 | Piston | second compression ring | 1 / 4 | steel | Ø 8.0, 0.2 tall | whole | S2 | model |
| 10 | Piston | oil control ring (rails and expander as one band) | 1 / 4 | steel | Ø 8.0, 0.35 tall | whole | S2 | model; rails and expander **merge** |
| 11 | Piston | wrist pin | 1 / 4 | steel | Ø 1.8, 6.8 long | whole | S4 | model |
| 12 | Piston | circlip | 2 / 8 | steel | ring Ø 1.6, wire 0.15 | the near clip seen in close-up | S4 | model (14 px at S4 close), merged at distance |
| 13 | Rod | rod beam (I-section, small eye, upper big eye) | 1 / 4 | blue | 14 between centres, 1.5 thick; I-section as a raised rim | whole | S4 | model; the I-section web **merge** into one recessed face |
| 14 | Rod | small-end bush | 1 / 4 | steel | OD 2.3, ID 1.8, 1.5 long | whole | S4 | model |
| 15 | Rod | big-end cap | 1 / 4 | blue | lower half of the big eye, Ø 5.6 outside | whole | S4 | model |
| 16 | Rod | big-end cap bolt | 2 / 8 | steel | hex 1.0 across, 3.6 long | whole | S4 | model |
| 17 | Rod | big-end bearing shell | 2 / 8 | steel | ID 3.2, 0.15 thick | a steel line inside the big eye | S4 | model; tangs **merge** |
| 18 | Crankshaft | main journal end piece (front: with the sprocket nose; rear: with the flywheel flange) | 2 / 5 | blue | journal Ø 2.9, 3.0 long; nose Ø 2.0; flange Ø 5.6 | whole | S4 (S12: 3 more) | model; key **merge** |
| 19 | Crankshaft | web with counterweight (one piece) | 2 / 8 | blue | 0.8 thick; web r 2.7 at the journal; counterweight a 140-degree fan r 4.2 opposite the pin | whole | S4 (S12: 6 more) | model; **stylised**: a built-up crank, true for single-cylinder engines, not for a forged inline-four crank |
| 20 | Crankshaft | crank pin | 1 / 4 | blue | Ø 3.2, 2.8 long, at r 4.3 (stroke 8.6) | whole | S4 | model |
| 21 | Crankshaft | main bearing shell (upper in the saddle, lower in the cap) | 4 / 16 | steel | ID 2.9, 0.12 thick | a steel line round each journal | S4 | model, merged at distance |
| 22 | Flywheel | flywheel disc with 6 windows | 1 / 1 | blue | Ø 16.0, 1.5 thick, windows r 3.2-6.9 | whole | S5 | model |
| 23 | Flywheel | ring gear | 1 / 1 | blue | 48 teeth, tip Ø 17.2, 1.2 wide; tooth pitch 1.13 | whole | S5 | model; band proxy under 12 px pitch; **stylised**: a real ring gear has about 110-150 teeth |
| 24 | Flywheel | flywheel bolt | 6 / 6 | steel | hex 1.0 across on a Ø 4.4 circle | outer face | S5 | model; dowels **merge** |
| 25 | Head | head casting: combustion dome, plug well, two spring pockets, two tappet bores, flange step at y 26.1 for the head bolts | 1 / 4 | steel | Ø 10.8 lower, y 22.3-31.0 | half, hatched | S3 | model; casting cores **merge** |
| 26 | Head | port (cut into the casting on screen) | 2 / 8 | steel | Ø 2.8, curving out to ±z | half | S7 (cut beat) | the valve seat is the machined lip of the port: **merge** |
| 27 | Head | valve guide | 2 / 8 | steel | OD 1.2, ID 0.7, 4.0 long, 1.2 above the spring seat | whole (not housing) | S7 | model |
| 28 | Head | head bolt (long, clamps the ring stack to the plates) | 4 / 16 | steel | hex 1.4 across, Ø 0.8, at r 4.9 on the 45-degree diagonals | far 2 seen | S3 | model |
| 29 | Head | intake runner with flange | 1 / 4 | steel | tube Ø 3.8, out to +z 8; flange 6 × 4.5 × 0.6 | own cut through its centre line (half-pipe) | S7 | model; runner gasket **merge** |
| 30 | Head | exhaust runner with flange | 1 / 4 | steel | tube Ø 3.8, out to -z 8 | own cut (half-pipe) | S7 | model |
| 31 | Head | runner bolt | 4 / 16 | steel | hex 0.9 across | far 1 per runner seen | S7 | model, merged at distance |
| 32 | Valve train | intake valve | 1 / 4 | intake cyan-blue | head Ø 3.0, stem Ø 0.68, 10.3 long | whole | S7 | model |
| 33 | Valve train | exhaust valve | 1 / 4 | exhaust red-orange | head Ø 2.6 (smaller, as in a real head), stem Ø 0.68 | whole | S7 | model |
| 34 | Valve train | valve spring | 2 / 8 | by side: intake cyan-blue / exhaust red-orange | OD 1.9, wire 0.26, 7 coils, 6.6 free, 4.6 fitted | whole | S7 | model; spring seat washer **merge** |
| 35 | Valve train | spring retainer (conical cap) | 2 / 8 | by side: intake cyan-blue / exhaust red-orange | Ø 2.0, 0.4 thick | whole | S7 | model |
| 36 | Valve train | valve keeper (split collet) | 4 / 16 | steel | half-cone 0.8 tall, Ø 0.9 top | whole | S7 | model (88 px at S7 close), merged at distance; stem seal **merge** |
| 37 | Valve train | bucket tappet | 2 / 8 | by side: intake cyan-blue / exhaust red-orange | Ø 3.0, 1.0 tall, rides in the head's tappet bore | whole | S7 | model; shim **merge** |
| 38 | Spark plug | plug body: threaded shell + hex | 1 / 4 | hex gold, shell steel | thread Ø 1.4, 1.9 long; hex 2.1 across, 1.6 tall | whole | S3 (on the bench) | model; thread pitch and sealing washer **merge** |
| 39 | Spark plug | insulator (terminal and centre electrode merged in) | 1 / 4 | steel | Ø 1.0 top, 3.6 long; centre tip Ø 0.25 | whole | S3 | model; terminal nut **merge** |
| 40 | Spark plug | ground electrode strap | 1 / 4 | steel | 0.25 × 0.15 L-strap, gap 0.1 | whole | S3 | model (16 px at the S3 spark close-up), merged at distance |
| 41 | Camshaft | cam tube | 1 / 4 (one segment per cylinder) | teal | Ø 2.0 | whole | S8 (S12: 3 segments) | model |
| 42 | Camshaft | cam lobe (egg profile, base r 2.0, nose r 3.1, lift 1.1) | 2 / 8 | by side: intake cyan-blue / exhaust red-orange | 1.5 wide | whole | S8 | model; **stylised but real**: an assembled camshaft (lobes fitted on a tube) |
| 43 | Camshaft | bearing tower, lower half | 2 / 8 | steel | 1.2 (x) × 4.0 (z), y 31.0-35.0, at x ±4.5 | far tower whole; near tower lands whole, cut at its cut beat | S8 | model |
| 44 | Camshaft | bearing cap | 2 / 8 | steel | y 35.0-37.2, semicircle bore | far cap seen | S8 | model; thrust collar **merge** |
| 45 | Camshaft | cap bolt | 4 / 16 | steel | hex 0.9 across | far 2 seen | S8 | model |
| 46 | Timing | crank sprocket, 16 teeth | 1 / 1 | blue | pitch r 3.2 (module 0.4), 0.8 wide | whole | S9 | model; key **merge** |
| 47 | Timing | cam sprocket, 32 teeth, 4 spokes | 1 / 1 | blue | pitch r 6.4, 0.8 wide, 4 windows (`windows()` in `gears.js`) | whole | S9 | model |
| 48 | Timing | cam sprocket bolt (with washer) | 1 / 1 | steel | hex 1.3 across | whole | S9 | model; washer **merge** |
| 49 | Timing | chain link (roller with a pair of side plates; inner and outer links alternate in plate thickness) | 80 / 80 | blue | pitch 1.257 (centre distance 35.0: 80 links, even), roller Ø 0.76, plates 0.9 tall | whole | S9 | model per link (39 px pitch at S9's widest key, 13-19 px in shots 12-14), band proxy only where the pitch falls under 12 px; pins and bushes **merge** |
| 50 | Timing | fixed guide rail (tight side) | 1 / 1 | steel | 22 long, 0.8 wide | whole | S9 | model; its 2 bolts **merge** |
| 51 | Timing | tensioner arm with shoe (slack side) | 1 / 1 | steel | 14 long, pivots at the bottom | whole | S9 | model; plunger **merge** |
| 52 | Timing | tensioner pivot bolt | 1 / 1 | steel | hex 1.0 across | whole | S9 | model |

Counts: 52 rows, of which the port (row 26) is a cut, not a piece; so **51 rows are pieces** and, counting the intake and exhaust valve as one sub-part type, **50 sub-part types**. Pieces: **170 in the single cylinder** (block 14, piston 7, rod 7, crankshaft 9, flywheel 8, head 13 with runners and runner bolts, valve train 12, spark plug 3, camshaft 11, timing 86) and **395 in the inline four** (block 56, piston 28, rod 28, crankshaft 33, flywheel 8, head 52, valve train 48, spark plugs 12, camshaft 44, timing 86). This is the number shown as `395 PARTS` in shot 1; it is the model's count, not a real engine's (a real one has far more).

Arithmetic, per assembly for the four: block 2+2+4+1+4+1 = 14 × 4 = 56; piston 1+3+1+2 = 7 × 4 = 28; rod 1+1+1+2+2 = 7 × 4 = 28; crankshaft 5 journals + 8 webs + 4 pins + 16 shells = 33; flywheel 1+1+6 = 8; head (casting 1, guides 2, head bolts 4, runners 2, runner bolts 4) = 13 × 4 = 52; valve train 12 × 4 = 48; plugs 3 × 4 = 12; camshaft (tube 1, lobes 2, towers 2, caps 2, bolts 4) = 11 × 4 = 44; timing 1+1+1+80+1+1+1 = 86. Total 56+28+28+33+8+52+48+12+44+86 = 395. Single cylinder: 14+7+7+9+8+13+12+3+11+86 = 170.

**Too fine to model at 1080×1920 (merge, never separate meshes):** piston pin bosses, oil-ring rails and expander, the rod's I-beam web, shell tangs, crank and sprocket keys, flywheel dowels, valve seats, valve stem seals, spring seat washers, tappet shims, plug sealing washer, terminal nut, centre electrode, thread geometry, cam thrust collar, chain pins and bushes, runner gaskets, guide-rail bolts, tensioner plunger.

**Cut order of housing parts:** a housing part (plates, liner, rings, gasket, head, head bolts, towers, caps, bolts in them) always lands whole, so the viewer sees it is a whole piece; its camera-side half goes on the next cut beat with a `CUT` swish. Runners carry their own cut plane through their centre line so each shows a half-pipe. Parts that are not housing (piston, rings, pin, rod, crank, valves, springs, plug, cam, chain) are never cut.

## Shots

Camera (v5): the film is 13 holds (`shots.js` HOLDS, one per subject) joined by 12 glides (GLIDES, absolute start and end times). A hold has a target (x, y, z) in cm, d = distance from the target in cm at its first and last moment, fov = vertical field of view in degrees (22), az = azimuth in degrees round from +x toward +z (az rising = the camera drifts to its left), el = elevation in degrees. The camera sits at target + d·(cos el·cos az, sin el, cos el·sin az) and looks at the target; the lens shift puts the target on screen row 850. Inside a hold az and log d change at a constant rate; a glide blends one hold into the next with a smootherstep. No cuts, no whips. At fov 22 the frame shows 0.389·d cm of height and 0.219·d cm of width at the target. Each shot's Movement lists the holds and glides that fall inside it.

### Shot 01 · Hook: the whole engine in slow motion, then 395 parts

- **Timecode:** 00:00.00-00:07.08
- **Duration:** 7.08 s
- **Shot type:** wide on the whole running engine, held; then stripped layer by layer
- **Angle:** three-quarter, from about 18 degrees high (close) to 26 degrees high (wide), along the row of cylinders
- **Lens:** long, 22 degrees vertical field of view
- **Movement (v17):** the closed engine holds with a slow drift while the cut opens it; the camera stays on the whole engine for the first layers of the strip-down, then pushes in on the first cylinder. No whips, kicks, cuts or impacts. Camera (`shots.js` HOLDS / GLIDES10, fov 22; the sway of the v16 section lies on top):
  - 00:00.00-00:02.80 hold 1 (the closed engine, then its section): target (21, 15, 1), d 345 → 318.4, az 44 → 41.5, el 24 → 22.3
  - 00:02.80-00:03.90 glide 1 → 1b (smootherstep, 1.10 s)
  - 00:03.90-00:05.70 hold 1b (the section): target (20, 15, 1) → (19.4, 14.6, 1), d 309 → 302, az 40.4 → 39.6, el 21.8 → 21
  - 00:05.70-00:09.50 glide 1b → 2 (smootherstep, 3.80 s)
- **Composition (v16):** Frame 0: the closed engine fills 85 % of the frame width, centred round row 850; the tag, the 100 and the subtitle sit over the engine where they fall. On the push the front end runs off the right edge only as its own pieces leave.
- **Lighting:** key light from the upper left, plinth and grid floor lit by it; the combustion in each cylinder is the only accent
- **Visual (v16):** Frame 0 is the whole engine, closed; its pulleys turn. From 00:01.50 a front of small blocks cuts the camera-side half away, first over the block wall, and by 00:03.25 the section runs in slow motion behind it, one bang every half second. CAR ENGINE MOVES YOUR CAR waits until its flywheel is laid bare (00:02.75), the gold 100 pops on "hundred" (00:02.66), BANGS PER SECOND on "bangs". On "moves your car" a dashed line shows the power leaving along the axle. The crank runs down over 00:04.97-00:05.47. From 00:04.96 the engine is stripped in seven layers from the outside in (times in the v17 section), each in its place by the voxel build run backwards, from cylinder 4 to cylinder 1, so each layer lays bare the next: pistons in their open bores, then pistons and rods on the bare crank, then the crank alone, last the flywheel. 395 PARTS pops on "so" (00:05.66).
- **Loop (v15):** frame 0 is also the frame after the last one. Voice starts on sample 0 (v14: 0.2 s), the FIG. 1 line and the first subtitle are up on frame 0 with no pop.
- **Transition:** the camera pushes in over 00:05.70-00:09.50; the first blocks of the side plate stand at 00:07.60 while the flywheel, clear of them, is the last to go (00:08.08)
- **Narration (VO):** "At three thousand RPM, a car engine sets off a hundred bangs a second." / "That's what moves your car, so let's take one apart." (24 words · draft3: L1a 00:00.00-00:04.02, L1b 00:04.12-00:06.92)
- **Delivery (VO):** L1a: bright, leaning in, a little amazed; stress "hundred"; contour rising to "hundred", falling on "second"; pace normal; no pause. Second half of the loop take: it starts at once, with no breath before "At" | L1b: matter-of-fact, then inviting; stress "moves" and "apart"; contour level on "car", falling on "apart"; pace normal
- **On-screen text:** `FIG. 1 · 3000 RPM · SLOW MOTION 1/50` (fig); `CAR ENGINE MOVES YOUR CAR` (tag); `100` (display); `BANGS PER SECOND` (display); `395 PARTS` (display, 64 px, top-right); `At 3,000 RPM, a car engine / sets off 100 bangs a second.` (subtitle; in at 00:00.00, out at 00:04.11); `That's what moves your car, / so let's take one apart.` (subtitle; in at 00:04.11, out at 00:07.13) Label times (film s): CAR ENGINE 2.75-5.50; 100 2.65-5.50; BANGS PER SECOND 3.04-5.50; 395 PARTS 5.66-7.92.
- **Sound/SFX (v16, built from `audio/events_v3.json` by `audio/gen_sfx_v9.py`):** the families and their character are those of Production Setup; every sound sits on its picture event, film seconds:
  - `BANG`: 10 of them, 00:00.36-00:04.86
  - cover cut open: cast-iron and aluminium ticks with the blocks, 00:01.50-00:03.25
  - strip-down, 00:04.96-00:08.08, per layer: steel (runners), chain links and gear teeth, steel and ratchet (camshaft), aluminium, spring and ceramic (head), cast iron (block), aluminium and steel (pistons, rods), steel (crank, flywheel)

### Shot 02 · The question, the block and the piston, piece by piece

- **Timecode:** 00:07.08-00:13.29
- **Duration:** 6.21 s
- **Shot type:** medium on the block and the piston bench, held, with a slow push
- **Angle:** three-quarter, 12-16 degrees high
- **Lens:** long, 22 degrees vertical field of view
- **Movement (v16):** the block with the piston at its bench above it; a slow drift and push. No whips, kicks, cuts or impacts. Camera (`shots.js` HOLDS / GLIDES10, fov 22; the sway of the v16 section lies on top):
  - 00:05.70-00:09.50 glide 1b → 2 (smootherstep, 3.80 s)
  - 00:09.50-00:12.79 hold 2 (block, piston and rings at the bench; v16's path from here on): target (0.1, 11.5, 0) → (0.1, 15.4, 0), d 115 → 105, az 35.6 → 33.1, el 16.2 → 13.6
  - 00:12.79-00:13.99 glide 2 → 3 (smootherstep, 1.20 s)
- **Composition (v5):** The block is built in the lower half of the frame and the piston hangs above it at its bench, both inside the frame; the plinth runs off the bottom; the CYLINDER and PISTON labels stand on the side of their part at its row, over parts if that is where the row is; the subtitle crosses the liner. Close enough that each 0.2 cm ring reads as its own band on the gold.
- **Lighting:** same key light; the cut face of the liner and rings is hatched at 45 degrees in world space after the cut beat
- **Visual (v16):** The flywheel is the last part of shot 1 to go (00:08.08), as the side plate's first blocks stand. The side plate and the liner come up together, then the four block rings ("a smooth round hole" looks into the finished bore); the piston builds over the bore, its five ring parts slide on, it seats on "seal it tight". Build, start to landing:
  - 00:07.60-00:08.43 plateF
  - 00:07.85-00:09.85 liner ring1 ring2 ring3 ring4
  - 00:10.25-00:11.08 piston
  - 00:10.96-00:12.04 ringOil railLo railUp ringMid ringTop
  - 00:12.17-00:12.75 move piston
- **Transition:** the piston stays in the bore; the camera glides up to the head bench (00:12.67-00:13.87)
- **Narration (VO):** "How does it work?" / "We start with a cylinder, a smooth round hole." / "Then a piston, with rings to seal it tight." (22 words · draft3: L2a 00:07.18-00:07.88, L2b 00:08.08-00:10.48, L2c 00:10.71-00:13.11)
- **Delivery (VO):** L2a: curious, a real question; stress "work"; contour rising; pace normal | L2b: warm, showing; stress "cylinder"; contour level on the comma, falling on "hole"; pace normal | L2c: even, next step; stress "piston"; contour level on the comma, falling on "tight"; pace normal
- **On-screen text:** `FIG. 2 · ONE CYLINDER` (fig); `CYLINDER` (tag); `PISTON / 3 RINGS` (tag, name over line); `How does it work? We start with / a cylinder, a smooth round hole.` (subtitle; in at 00:07.13, out at 00:10.66); `Then a piston, with rings / to seal it tight.` (subtitle; in at 00:10.66, out at 00:13.32) Label times (film s): CYLINDER 7.95-12.79; PISTON RINGS 10.96-12.17; PISTON 10.35-13.64.
- **Sound/SFX (v16, built from `audio/events_v3.json` by `audio/gen_sfx_v9.py`):** the families and their character are those of Production Setup; every sound sits on its picture event, film seconds:
  - `K-L` plateF 8.43, liner 8.68, ring1 8.97, ring2 9.27, ring3 9.56, ring4 9.85, piston 11.08, piston (into the bore) 12.75
  - `RING` rings shut: ringOil 11.54, railLo 11.67, railUp 11.79, ringMid 11.92, ringTop 12.04

### Shot 03 · What makes it push: head, plug, air, fuel, spark

- **Timecode:** 00:13.29-00:19.88
- **Duration:** 6.58 s
- **Shot type:** medium two-shot of the head bench and the bore, held through the spark
- **Angle:** three-quarter, 12-14 degrees high
- **Lens:** long, 22 degrees vertical field of view
- **Movement (v16):** close on the head over its own cylinder (v15 built it in the far left corner); the head comes down inside the hold. No whips, kicks, cuts or impacts. Camera (`shots.js` HOLDS / GLIDES10, fov 22; the sway of the v16 section lies on top):
  - 00:12.79-00:13.99 glide 2 → 3 (smootherstep, 1.20 s)
  - 00:13.99-00:18.98 hold 3 (head, plug, gasket, bolts): target (0, 33.5, 0) → (0, 29.5, 0), d 79 → 74, az 32.3 → 35.5, el 13.3 → 12.6
  - 00:18.98-00:20.58 glide 3 → 4 (smootherstep, 1.60 s)
- **Composition (v5):** The head is framed with the plug at its bench near the top of the frame, then on its gasket; the bore, the piston crown and the falling balls fill the middle of the frame. Labels stand beside their parts, over the head where it fills the width. The spark is shown with the plug tip and the crown in the same frame.
- **Lighting:** same key light; the balls are flat cel spheres with own-colour outlines; the flash is the one accent
- **Visual (v16):** The head builds 13 cm over the deck, on the cylinder's own axis, and comes down to 7 cm over it on "goes on top"; the plug builds in it and turns home. Fuel and air fall from under it into the open bore, the head comes down on them, its bolts run in, the spark fires on "spark" and the piston is shoved down from 00:18.7. Build, start to landing:
  - 00:13.54-00:14.71 head
  - 00:14.83-00:15.38 move head over
  - 00:15.17-00:16.13 plugBody plugIns plugStrap
  - 00:15.88-00:16.13 gasket
  - 00:17.15-00:17.77 move head down
  - 00:17.77-00:18.48 hbolt1 hbolt2
- **Transition:** the piston bottoms out; the camera glides down to the bottom end where the rod will come up
- **Narration (VO):** "What makes it push?" / "The head goes on top, with a spark plug." / "Fuel and air drop in, and one spark shoves it down." (24 words · draft3: L3a 00:13.37-00:14.18, L3b 00:14.38-00:16.64, L3c 00:16.80-00:19.69)
- **Delivery (VO):** L3a: curious, a real question; stress "push"; contour rising; pace normal | L3b: clear, placing a part; stress "top"; contour level, falling on "plug"; pace normal | L3c: building, then a push; stress "one spark" and "shoves"; contour rising on "in", falling on "down"; pace normal
- **On-screen text:** `FIG. 3 · AIR, FUEL, SPARK` (fig); `CYLINDER HEAD` (tag); `AIR` (tag); `FUEL` (tag); `SPARK PLUG` (tag); `What makes it push? The head / goes on top, with a spark plug.` (subtitle; in at 00:13.32, out at 00:16.75); labels `FUEL` and `AIR` stand left, lit together while their balls fall (00:17.10, 00:17.22), and are gone at 00:18.38, 0.1 s before the spark; then `SPARK PLUG` is the lit one; `Fuel and air drop in, and / one spark shoves it down.` (subtitle; in at 00:16.75, out at 00:19.90) Label times (film s): CYLINDER HEAD 13.64-15.08; SPARK PLUG 15.46-19.88; FUEL 16.85-17.82; AIR 17.22-18.38.
- **Sound/SFX (v16, built from `audio/events_v3.json` by `audio/gen_sfx_v9.py`):** the families and their character are those of Production Setup; every sound sits on its picture event, film seconds:
  - `K-L` head 14.71
  - `K-S` plugBody 15.71, plugIns 16.00, gasket 16.13, plugStrap 16.13
  - `K-XL` head (onto the gasket) 17.77
  - `RAT` bolts seated: hbolt1 18.36, hbolt2 18.48
  - `BANG`: cyl 1 18.48

### Shot 04 · Up and down is not a spin: rod, pin, crank, caps

- **Timecode:** 00:19.88-00:28.92
- **Duration:** 9.04 s
- **Shot type:** medium on the bottom end, held, with a slow push
- **Angle:** three-quarter; 13 degrees high, dropping to 6-8 degrees (low) under the piston and in the crankcase
- **Lens:** long, 22 degrees vertical field of view
- **Movement (v16):** down to the bottom end; one hold for the rod and the crank, with a slow drift down (v15 glided between them). No whips, kicks, cuts or impacts. Camera (`shots.js` HOLDS / GLIDES10, fov 22; the sway of the v16 section lies on top):
  - 00:18.98-00:20.58 glide 3 → 4 (smootherstep, 1.60 s)
  - 00:20.58-00:28.54 hold 4 (piston, rod, pin, crank, caps): target (0, 6.5, 0) → (1.1, 0.5, 0.5), d 86 → 92, az 38.1 → 46, el 12 → 12
  - 00:28.54-00:29.74 glide 4 → 5 (smootherstep, 1.20 s)
- **Composition (v16):** Piston, rod and big end stand in one frame from the pump to the last bolt; the crank fills up to 84 % of the width. The labels stand on the left, one bright at a time.
- **Lighting:** transmission blue parts catch the key light on their upper-left faces; the low angle puts the saddles against the dark ground
- **Visual (v16):** The piston goes up and down twice alone (00:19.75-00:21.6) and stops at the bottom. Rod, bush, shell; they slide up, the wrist pin locks them. The big end follows the sentence: crank pin, lower shell and rod cap ("grips", the cap closes 0.07 s after the word), the two journals in their saddles ("crankshaft"), the two webs with their counterweights ("offset arms"), then shells, main caps and all six bolts as one train. From about 00:28.0 the crank turns ("into a spin"). Build, start to landing:
  - 00:21.54-00:22.38 rod
  - 00:22.38-00:22.75 bush rshellU
  - 00:22.75-00:23.13 move rod
  - 00:22.88-00:23.67 pin clipN clipF
  - 00:23.88-00:24.83 crankPin rshellL rodCap
  - 00:24.58-00:25.42 journalR journalF
  - 00:24.83-00:25.21 shellUF shellUN
  - 00:25.83-00:26.67 webR cwR webF cwF
  - 00:26.67-00:27.33 shellLF shellLN capF capN
  - 00:27.33-00:28.54 rbolt1 rbolt2 cbolt1 cbolt4 cbolt2 cbolt3
- **Transition:** the crank turns on into shot 5
- **Narration (VO):** "But a piston only goes up and down." / "So a rod hangs from a pin inside it." / "The other end grips the crankshaft, and its offset arms turn every push into a spin." (33 words · draft3: L4a 00:19.95-00:21.70, L4b 00:21.90-00:24.12, L4c 00:24.35-00:28.75)
- **Delivery (VO):** L4a: thoughtful, a small problem; stress "only"; contour level, falling on "down"; pace normal | L4b: brightening, the answer starts; stress "rod"; contour level, falling on "it"; pace normal | L4c: explaining, arriving; stress "grips" and "spin"; contour level on the comma, falling on "spin"; pace normal
- **On-screen text:** `FIG. 4 · UP AND DOWN BECOMES SPIN` (fig); `CONNECTING ROD / WRIST PIN` (tag, name over line); `CRANKSHAFT / WEBS · COUNTERWEIGHTS` (tag, name over line); `But a piston only / goes up and down.` (subtitle; in at 00:19.90, out at 00:21.85); `So a rod hangs from / a pin inside it.` (subtitle; in at 00:21.85, out at 00:24.30); `The other end grips the / crankshaft, and its offset arms` (subtitle; in at 00:24.30, out at 00:26.96); `turn every push into a spin.` (subtitle; in at 00:26.96, out at 00:28.96) Label times (film s): CONNECTING ROD 21.64-23.98; CRANKSHAFT 24.88-27.27; MAIN BEARINGS 26.67-29.04; ROD CAP 23.98-25.83.
- **Sound/SFX (v16, built from `audio/events_v3.json` by `audio/gen_sfx_v9.py`):** the families and their character are those of Production Setup; every sound sits on its picture event, film seconds:
  - `K-S` bush 22.63, rshellU 22.75, rshellL 24.54, shellUF 25.08, shellUN 25.21, shellLF 26.92, shellLN 27.04
  - `K-M` rod 23.13, crankPin 24.42, rodCap 24.83, webR 26.38, cwR 26.38, webF 26.67, cwF 26.67, capF 27.33, capN 27.33
  - `SLIDE` pin 23.42, journalR 25.13, journalF 25.42
  - `SNAP` clipN 23.54, clipF 23.67
  - `K-XL` crankshaft (seats in the saddles) 26.67
  - `RAT` bolts seated: rbolt1 27.92, rbolt2 28.04, cbolt1 28.17, cbolt4 28.29, cbolt2 28.42, cbolt3 28.54
  - soft bang (top centre): 28.76

### Shot 05 · A bang only now and then: the flywheel and its ring gear

- **Timecode:** 00:28.92-00:36.25
- **Duration:** 7.33 s
- **Shot type:** medium on the crank and the flywheel bench from the flywheel side, held
- **Angle:** three-quarter low side (13 degrees high), then from the front-left (azimuth 120) for the flywheel's outer face, orbiting back to the cut side
- **Lens:** long, 22 degrees vertical field of view
- **Movement (v16):** to the flywheel at its bench; it holds while the wheel slides on, turns and gets its teeth. No whips, kicks, cuts or impacts. Camera (`shots.js` HOLDS / GLIDES10, fov 22; the sway of the v16 section lies on top):
  - 00:28.54-00:29.74 glide 4 → 5 (smootherstep, 1.20 s)
  - 00:29.74-00:35.06 hold 5 (flywheel): target (-13.2, 0.1, 0.3) → (-11.2, 0.1, 0.3), d 86 → 84, az 48.9 → 52.3, el 12 → 12
  - 00:35.06-00:37.06 glide 5 → 6 (smootherstep, 2.00 s)
- **Composition (v5):** The rod cap and its bolts are done in shot 4; the flywheel builds 8 cm from its flange (v15: 12.6 cm), so that bench and place share one frame: the wheel fills 54-74 % of the width and ends in the middle of the frame, behind the side plate.
- **Lighting:** key light unchanged; from azimuth 120 the camera is close to the light's side, so the wheel's outer face is fully lit; the cel edge slides across its spokes as it turns
- **Visual (v16):** The one bang of the turn is at 00:28.8; the crank runs out of push and stalls at about 00:30.1. The flywheel disc and rim build, slide on, six bolts in star order; the crank and wheel turn from about 00:32.4 to 00:35.3 (two turns). The 48 teeth run round the turning rim on "its teeth". Build, start to landing:
  - 00:29.62-00:30.99 fwDisc ringGear
  - 00:31.12-00:31.66 move flywheel
  - 00:31.49-00:32.70 fbolt1 fbolt4 fbolt2 fbolt5 fbolt3 fbolt6
  - 00:33.21-00:34.55 48 teeth ringGear
- **Transition:** the wheel turns on as the camera goes up to the chamber (00:35.06-00:37.06)
- **Narration (VO):** "But bangs come only now and then." / "A heavy flywheel keeps it turning between them, and its teeth are where the starter motor grabs." (24 words · draft3: L5a 00:29.01-00:30.81, L5b 00:31.02-00:36.05)
- **Delivery (VO):** L5a: slightly worried, a problem; stress "only"; contour falling; pace normal | L5b: warm, steady; stress "flywheel" and "teeth"; contour level on the comma, falling on "grabs"; pace normal
- **On-screen text:** `FIG. 5 · FLYWHEEL` (fig); `FLYWHEEL / HEAVY RIM` (tag, name over line); `But bangs come only / now and then.` (subtitle; in at 00:28.96, out at 00:30.97); `A heavy flywheel keeps it / turning between them,` (subtitle; in at 00:30.97, out at 00:33.12); `and its teeth are where the / starter motor grabs.` (subtitle; in at 00:33.12, out at 00:36.26) Label times (film s): FLYWHEEL 29.82-31.49; FLYWHEEL BOLTS 31.62-33.21; RING GEAR 33.21-35.77.
- **Sound/SFX (v16, built from `audio/events_v3.json` by `audio/gen_sfx_v9.py`):** the families and their character are those of Production Setup; every sound sits on its picture event, film seconds:
  - `K-L` fwDisc 30.78
  - `K-M` ringGear 30.99
  - `K-XL` flywheel (onto the flange) 31.66
  - `RAT` bolts seated: fbolt1 32.08, fbolt4 32.20, fbolt2 32.33, fbolt5 32.45, fbolt3 32.58, fbolt6 32.70
  - teeth ringGear: 48 of them, 00:33.38-00:34.55
  - soft bang (top centre): 33.17, 34.62

### Shot 06 · The turn: the gas is stuck

- **Timecode:** 00:36.25-00:38.92
- **Duration:** 2.67 s
- **Shot type:** medium close
- **Angle:** eye level to slightly high (10 degrees)
- **Lens:** long, 22 degrees vertical field of view
- **Movement (v16):** up to the chamber; it leaves for the valves on "no way out". No whips, kicks, cuts or impacts. Camera (`shots.js` HOLDS / GLIDES10, fov 22; the sway of the v16 section lies on top):
  - 00:35.06-00:37.06 glide 5 → 6 (smootherstep, 2.00 s)
  - 00:37.06-00:38.09 hold 6 (chamber, stuck gas): target (-0.9, 19.8, 0.1), d 81.6 → 80.3, az 53.4 → 52, el 12 → 12
  - 00:38.09-00:39.29 glide 6 → 7 (smootherstep, 1.20 s)
- **Composition (v5):** The chamber fills the middle of the frame, tall (82 % of the height), with the trapped gas, the crown and the plug in it; the ? sits in the open space above-right; BURNT GAS / TRAPPED stands beside the crown, over the head if it must.
- **Lighting:** the chamber is dimmer (grey-violet gas); no accent except the question mark
- **Visual (v16):** No new part. The crank creeps up on the spent gas and stops on "stuck" (00:37.4, 60 degrees short of the top), is pushed back a little, tries again and stands. BURNT GAS TRAPPED and the question mark.
- **Transition:** the question mark stays on screen while the camera cranes up to the head in the next shot
- **Narration (VO):** "But now the burnt gas is stuck, with no way out." (11 words · draft3: L6 00:36.31-00:38.89)
- **Delivery (VO):** L6: the turn: concerned, at or just under the baseline; stress "stuck"; contour falling on "stuck" and again on "out"; pace normal. No silence before it any more: the turn is carried by "But" and the stopped motion
- **On-screen text:** `FIG. 6 · STUCK GAS` (fig); `BURNT GAS TRAPPED` (tag); `?` (display); `But now the burnt gas is stuck, / with no way out.` (subtitle; in at 00:36.26, out at 00:38.94) Label times (film s): BURNT GAS 36.69-38.92; ? 37.37-39.92.
- **Sound/SFX (v15, built from `audio/events_v3.json` by `audio/gen_sfx_v9.py`):** the families and their character are those of Production Setup; every sound sits on its picture event, film seconds: a muffled thump as the piston meets the gas (00:37.4, again 00:38.5). No music cut: the voice and the score run on.

### Shot 07 · Two valves fix that: ports, guides, valves, springs, keepers, buckets, runners

- **Timecode:** 00:38.92-00:44.71
- **Duration:** 5.79 s
- **Shot type:** medium close on the head top with both valve trains, held
- **Angle:** three-quarter, 12-14 degrees high
- **Lens:** long, 22 degrees vertical field of view
- **Movement (v16):** one hold on the head with both valve trains. No whips, kicks, cuts or impacts. Camera (`shots.js` HOLDS / GLIDES10, fov 22; the sway of the v16 section lies on top):
  - 00:38.09-00:39.29 glide 6 → 7 (smootherstep, 1.20 s)
  - 00:39.29-00:44.88 hold 7 (guides and both valve trains): target (-0.9, 28, 0.9), d 61.5 → 61.5, az 50.6 → 44, el 12.3 → 13.6
- **Composition (v5):** Each valve is built in one steady close frame (the head top fills the width), so the guide, the spring, the retainer and the keepers are separate shapes. The intake and exhaust labels and the spring label stand by their parts and may cover the head; the runners enter from the left and the right and are cut by the frame.
- **Lighting:** intake parts cyan-blue, exhaust parts red-orange; the spring coils catch a thin light edge; the cut faces of the head and the two half-pipe runners are hatched
- **Visual (v16):** Ports and guides. The intake valve slides in on "in", the exhaust valve on "out"; both hang open by 1.1 cm because nothing holds them yet, and the spent gas leaves by the exhaust one. Both springs and retainers land on "springs", are pressed down, the keepers go in, and at 00:44.13-00:44.46 the springs are let go and snap both valves shut. Buckets. The runners go on outside in the meantime. Build, start to landing:
  - 00:39.08-00:39.87 portI guideI guideE
  - 00:39.92-00:40.46 valveI
  - 00:40.46-00:41.08 move valveI
  - 00:41.08-00:41.63 runnerI
  - 00:41.13-00:41.67 valveE
  - 00:41.63-00:42.21 rnbI1
  - 00:41.67-00:42.29 move valveE
  - 00:42.29-00:42.83 runnerE
  - 00:42.58-00:43.21 springI springE retI retE
  - 00:42.83-00:43.42 rnbE1
  - 00:43.21-00:43.67 move press I, E
  - 00:43.50-00:44.13 keepI1 keepI2
  - 00:43.50-00:44.13 keepE1 keepE2
  - 00:44.13-00:44.46 move snap shut I, E
  - 00:44.21-00:44.75 bucketI bucketE
- **Transition:** the camera glides up toward the camshaft position
- **Narration (VO):** "Two valves fix that, one lets air in, one lets gas out." / "Springs snap them shut again." (17 words · draft3: L7a 00:38.99-00:42.78, L7b 00:42.98-00:44.61)
- **Delivery (VO):** L7a: relieved, bright; stress "fix" and "out"; contour level on the commas, falling on "out"; pace normal | L7b: quick, satisfied; stress "snap"; contour falling on "again"; pace normal
- **On-screen text:** `FIG. 7 · VALVES` (fig); `INTAKE VALVE · AIR IN` (tag); `EXHAUST VALVE · GAS OUT` (tag); `VALVE SPRING / 2 KEEPERS` (tag, name over line); `Two valves fix that, one lets / air in, one lets gas out.` (subtitle; in at 00:38.94, out at 00:42.93); `Springs snap them shut again. / But who opens them on time?` (subtitle; in at 00:42.93, out at 00:46.41) Label times (film s): INTAKE VALVE 40.46-43.28; EXHAUST VALVE 41.67-45.58; VALVE SPRING 42.71-45.58.
- **Sound/SFX (v16, built from `audio/events_v3.json` by `audio/gen_sfx_v9.py`):** the families and their character are those of Production Setup; every sound sits on its picture event, film seconds:
  - `K-S` portI 39.62, guideI 39.75, guideE 39.87, valveI 41.08, valveE 42.29
  - `K-M` runnerI 41.63, runnerE 42.83
  - `SPR` springI 42.83, springE 42.96, retI 43.08, retE 43.21
  - `SNAP` keepers: keepI1 44.00, keepI2 44.13, keepE1 44.00, keepE2 44.13
  - `RAT` bolts seated: rnbI1 42.21, rnbE1 43.42
  - springs pressed 43.21, valves shut 44.46

### Shot 08 · Who opens them: towers, cam tube, lobes, caps

- **Timecode:** 00:44.71-00:51.08
- **Duration:** 6.38 s
- **Shot type:** medium close on the head top and the cam bench, held, pulling back slowly
- **Angle:** three-quarter, 8-14 degrees high
- **Lens:** long, 22 degrees vertical field of view
- **Movement (v16):** up to the cam bench; it pulls back to the front end while the lobes work. No whips, kicks, cuts or impacts. Camera (`shots.js` HOLDS / GLIDES10, fov 22; the sway of the v16 section lies on top):
  - 00:39.29-00:44.88 hold 7 (guides and both valve trains): target (-0.9, 28, 0.9), d 61.5 → 61.5, az 50.6 → 44, el 12.3 → 13.6
  - 00:44.88-00:45.98 glide 7 → 8 (smootherstep, 1.10 s)
  - 00:45.98-00:50.22 hold 8 (towers, cam tube, lobes, caps, bolts): target (2.8, 38.8, -0.2), d 65 → 79, az 41.8 → 38.4, el 13.9 → 12.8
  - 00:50.22-00:52.32 glide 8 → 9 (smootherstep, 2.10 s)
- **Composition (v5):** The empty space above the buckets is held for the question, then the cam tube, lobes, towers and caps are shown big so the egg shape of the lobes reads; the labels stand beside them.
- **Lighting:** intake lobe cyan-blue, exhaust lobe red-orange on the teal tube; the lobe nose catches the key light as it swings down
- **Visual (v16):** The tower, the cam tube on "camshaft", the two lobes, into the tower, its cap and bolts. From 00:49.1 the exhaust lobe, from 00:49.6 the intake lobe pushes its valve open ("each one pushes its valve"); the cam runs out by 00:51.8. Build, start to landing:
  - 00:45.46-00:46.29 towerF
  - 00:46.04-00:46.88 camTube
  - 00:46.63-00:47.46 lobeI lobeE
  - 00:47.58-00:48.33 move cam
  - 00:48.08-00:48.63 camCapF
  - 00:48.63-00:49.33 kbolt1 kbolt2
- **Transition:** the camera glides down and round to the front end, where the shaft end shows a bare nose
- **Narration (VO):** "But who opens them on time?" / "A camshaft, with lobes like eggs." / "Each one pushes its valve as it turns." (20 words · draft3: L8a 00:44.77-00:46.26, L8b 00:46.46-00:48.76, L8c 00:48.98-00:50.92)
- **Delivery (VO):** L8a: curious, a real question; stress "who"; contour rising; pace normal | L8b: playful, a small smile; stress "eggs"; contour falling; pace normal | L8c: clear, explaining; stress "pushes"; contour falling on "turns"; pace normal
- **On-screen text:** `FIG. 8 · CAMSHAFT` (fig); `CAMSHAFT / IN ITS TOWER` (tag, name over line); `EGG-SHAPED LOBES` (tag); `A camshaft, with lobes like eggs.` (subtitle; in at 00:46.41, out at 00:48.93); `Each one pushes its valve / as it turns.` (subtitle; in at 00:48.93, out at 00:51.13) Label times (film s): CAM TOWER 45.46-46.14; CAMSHAFT 46.14-50.82; CAM CAP 48.08-49.08; EGG-SHAPED LOBES 49.08-52.12.
- **Sound/SFX (v16, built from `audio/events_v3.json` by `audio/gen_sfx_v9.py`):** the families and their character are those of Production Setup; every sound sits on its picture event, film seconds:
  - `K-M` bucketI 44.75, bucketE 44.75, towerF 46.29, camCapF 48.63
  - `K-L` camTube 46.88, camshaft (into the towers) 48.33
  - `SLIDE` lobeI 47.17, lobeE 47.46
  - `RAT` bolts seated: kbolt1 49.21, kbolt2 49.33

### Shot 09 · What turns the camshaft: sprockets, guide, 80 links, tensioner

- **Timecode:** 00:51.08-00:58.00
- **Duration:** 6.92 s
- **Shot type:** medium on the front end, nearly face-on, held: both noses, then the whole loop as it wraps
- **Angle:** three-quarter from the front end of the engine (the end away from the flywheel), azimuth 58-64, 8-12 degrees high
- **Lens:** long, 22 degrees vertical field of view
- **Movement (v16):** one hold on both sprockets and the chain. No whips, kicks, cuts or impacts. Camera (`shots.js` HOLDS / GLIDES10, fov 22; the sway of the v16 section lies on top):
  - 00:50.22-00:52.32 glide 8 → 9 (smootherstep, 2.10 s)
  - 00:52.32-00:57.23 hold 9 (sprockets, chain, tensioner): target (9.1, 20.3, -1.8), d 127 → 137, az 35.6 → 29, el 11.9 → 11
  - 00:57.23-00:59.48 glide 9 → 10 (smootherstep, 2.25 s)
- **Composition (v5):** The two sprockets and the chain fill the height of the frame: the crank sprocket (16 teeth) at the bottom, the cam sprocket (32 teeth) at the top, the loop between; labels stand beside their sprockets, the 2 : 1 display on the right.
- **Lighting:** transmission blue, the chain is lit along its upper-left edge; the steel guide and tensioner sit darker behind it
- **Visual (v16):** The cam sprocket first (the larger one, 32 teeth), then the crank sprocket (16 teeth) on "crank's"; guide rail; 80 links, link by link; the tensioner swings in as the chain closes. Crank and cam turn from 00:56.6 ("half as fast"): 2 : 1 and HALF SPEED. Build, start to landing:
  - 00:51.88-00:52.71 sprCam
  - 00:52.71-00:53.65 32 teeth sprCam
  - 00:53.46-00:54.00 sprCrank
  - 00:53.57-00:54.15 sprBolt
  - 00:53.75-00:54.29 guideRail
  - 00:54.00-00:54.54 16 teeth sprCrank
  - 00:54.38-00:56.52 80 links
  - 00:55.52-00:56.06 tensioner
  - 00:56.06-00:56.52 move tensioner
  - 00:56.35-00:56.93 tensBolt
- **Transition:** the camera comes back round to the whole single cylinder; the chain keeps running at the front end
- **Narration (VO):** "What turns the camshaft?" / "A sprocket twice the size of the crank's, and an eighty-link chain, so it turns half as fast." (23 words · draft3: L9a 00:51.18-00:52.26, L9b 00:52.36-00:57.82)
- **Delivery (VO):** L9a: curious, a real question; stress "turns"; contour rising; pace normal | L9b: clear, adding up; stress "twice" and "half"; contour level on the commas, falling on "fast"; pace normal
- **On-screen text:** `FIG. 9 · TIMING CHAIN` (fig); `TIMING CHAIN / 80 LINKS` (tag, name over line); `CRANK SPROCKET 16 TEETH` (tag); `CAM SPROCKET 32 TEETH` (tag); `HALF SPEED` (tag); `2 : 1` (display); `What turns the camshaft? / A sprocket twice the size` (subtitle; in at 00:51.13, out at 00:53.73); `of the crank's, and an 80-link / chain, so it turns half as fast.` (subtitle; in at 00:53.73, out at 00:58.03) Label times (film s): CAM SPROCKET 52.17-57.93; CRANK SPROCKET 53.46-57.93; TIMING CHAIN 54.38-57.93; HALF SPEED 56.64-58.83; 2 : 1 56.64-58.83.
- **Sound/SFX (v16, built from `audio/events_v3.json` by `audio/gen_sfx_v9.py`):** the families and their character are those of Production Setup; every sound sits on its picture event, film seconds:
  - `K-L` sprCam 52.71
  - `K-M` sprCrank 54.00, guideRail 54.29, tensioner 56.06
  - `CHN` chain (closes) 56.52
  - `RAT` bolts seated: sprBolt 54.15, tensBolt 56.93
  - teeth sprCam: 32 of them, 00:52.88-00:53.65
  - teeth sprCrank: 16 of them, 00:54.17-00:54.54
  - `CHN` 80 links, 00:54.38-00:56.52

### Shot 10 · It runs: Otto, 1876

- **Timecode:** 00:58.00-01:02.58
- **Duration:** 4.58 s
- **Shot type:** medium wide on the whole single cylinder
- **Angle:** three-quarter, 12 degrees high
- **Lens:** long, 22 degrees vertical field of view
- **Movement (v16):** back to the whole single cylinder while it runs. No whips, kicks, cuts or impacts. Camera (`shots.js` HOLDS / GLIDES10, fov 22; the sway of the v16 section lies on top):
  - 00:57.23-00:59.48 glide 9 → 10 (smootherstep, 2.25 s)
  - 00:59.48-01:08.71 hold 10 (whole cylinder: runs, four strokes): target (-0.2, 16.6, 0.5), d 139.8 → 179.9, az 23.5 → 33.4, el 10.6 → 13.2
- **Composition (v5):** The whole single cylinder fills 92 % of the frame height and 67-88 % of its width, the part framed whole so the viewer sees every piece working; the NIKOLAUS OTTO tag and the stroke boxes sit over the engine where they fall.
- **Lighting:** key light; no accent except the faint burn in the power stroke
- **Visual (v16):** No new part. The first bang is on "runs" (00:58.4), the next at 01:01.2; NIKOLAUS OTTO · 1876 pops on "Nikolaus".
- **Transition:** the cylinder keeps running as the camera settles for the four strokes
- **Narration (VO):** "Now it runs." / "Credit goes to Nikolaus Otto, in eighteen seventy-six." (12 words · draft3: L10a 00:58.08-00:58.87, L10b 00:59.12-01:02.40)
- **Delivery (VO):** L10a: satisfied, brief; stress "runs"; contour falling; pace normal | L10b: respectful, matter-of-fact; stress "Otto"; contour level on the comma, falling on "seventy-six"; pace normal
- **On-screen text:** `FIG. 10 · FOUR-STROKE CYCLE` (fig); `NIKOLAUS OTTO · 1876` (tag); `Now it runs. Credit goes to / Nikolaus Otto, in 1876.` (subtitle; in at 00:58.03, out at 01:02.61) Label times (film s): NIKOLAUS OTTO 59.74-62.58.
- **Sound/SFX (v16, built from `audio/events_v3.json` by `audio/gen_sfx_v9.py`):** the families and their character are those of Production Setup; every sound sits on its picture event, film seconds:
  - `BANG`: cyl 1 58.37, cyl 1 61.18

### Shot 11 · The four strokes, one action each

- **Timecode:** 01:02.58-01:11.79
- **Duration:** 9.21 s
- **Shot type:** medium on the single cylinder, held, pulling back slowly; the stroke boxes name the part that acts
- **Angle:** three-quarter, 12 degrees high
- **Lens:** long, 22 degrees vertical field of view
- **Movement (v16):** the same hold drifts back; the long glide to the row starts in the last stroke. No whips, kicks, cuts or impacts. Camera (`shots.js` HOLDS / GLIDES10, fov 22; the sway of the v16 section lies on top):
  - 00:59.48-01:08.71 hold 10 (whole cylinder: runs, four strokes): target (-0.2, 16.6, 0.5), d 139.8 → 179.9, az 23.5 → 33.4, el 10.6 → 13.2
  - 01:08.71-01:11.96 glide 10 → 11 (smootherstep, 3.25 s)
- **Composition (v5):** The same whole cylinder; the four stroke boxes stack in the left column over the flywheel side of the picture; the slow pull-back makes room for the three cylinders that answer the bumpy ride.
- **Lighting:** key light; the only accent is the spark and the burn in the power stroke
- **Visual (v16):** No new part. One cycle, one stroke per spoken action: intake 01:02.7, compression 01:04.4, power 01:06.0, exhaust 01:07.7 (slow 1/170: 0.04 s shown in 6.9 s). On "two turns of the crank, one bang" the crank goes round once more to the next bang at 01:11.0.
- **Transition:** the engine never pauses; the camera glides back for the row
- **Narration (VO):** "Down, it draws air in." / "Up, it squeezes." / "Bang, it's shoved down." / "Up, it pushes gas out." / "Two turns of the crank, one bang." (24 words · draft3: L11a1 01:02.66-01:04.23, L11a2 01:04.46-01:05.81, L11b1 01:06.07-01:07.52, L11b2 01:07.75-01:09.59, L11c 01:09.69-01:11.60)
- **Delivery (VO):** L11a1: crisp, counting; stress "Down" and "Up"; contour a small drop on each stroke; pace normal | L11a2: crisp, counting; stress "Down" and "Up"; contour a small drop on each stroke; pace normal | L11b1: crisp, then a hit; stress "Bang" and "Up"; contour a small drop on each stroke; pace normal | L11b2: crisp, then a hit; stress "Bang" and "Up"; contour a small drop on each stroke; pace normal | L11c: certain, a little amazed; stress "one"; contour level then falling on "bang"; pace normal
- **On-screen text:** `FIG. 11 · ONE CYCLE · SLOW 1/170` (fig); `1 INTAKE` (tag); `2 COMPRESSION` (tag); `3 POWER` (tag); `4 EXHAUST` (tag); `2 TURNS = 1 BANG` (tag); `Down, it draws air in. / Up, it squeezes.` (subtitle; in at 01:02.61, out at 01:06.02); `Bang, it's shoved down. / Up, it pushes gas out.` (subtitle; in at 01:06.02, out at 01:09.64); `Two turns of the crank, / one bang.` (subtitle; in at 01:09.64, out at 01:11.81) Label times (film s): 1 INTAKE 62.66-71.79; 2 COMPRESSION 64.46-71.79; 3 POWER 66.07-71.79; 4 EXHAUST 67.75-71.79; 2 TURNS 69.99-71.79.
- **Sound/SFX (v16, built from `audio/events_v3.json` by `audio/gen_sfx_v9.py`):** the families and their character are those of Production Setup; every sound sits on its picture event, film seconds:
  - `BANG`: cyl 1 65.93, cyl 1 71.01

### Shot 12 · A bumpy ride: three more cylinders arrive as kits

- **Timecode:** 01:11.79-01:15.04
- **Duration:** 3.25 s
- **Shot type:** wide on the shaking single cylinder with room for the row, pulling back slowly as it grows
- **Angle:** high three-quarter along the row, 12 then 18-20 degrees high, azimuth 48 to 64
- **Lens:** long, 22 degrees vertical field of view
- **Movement (v16):** the glide arrives before the first kit starts. No whips, kicks, cuts or impacts. Camera (`shots.js` HOLDS / GLIDES10, fov 22; the sway of the v16 section lies on top):
  - 01:08.71-01:11.96 glide 10 → 11 (smootherstep, 3.25 s)
  - 01:11.96-01:20.51 hold 11 (inline four, kits): target (20.7, 14, 0.1) → (20.7, 24, 0.1), d 289.5 → 317.1, az 38.4 → 49.8, el 14.2 → 18.8
- **Composition (v5):** The row of four runs across the frame (79-83 % of its width); the new cylinders arrive on the right of cylinder 1 and are all inside the frame when they land; the numbers 1-4 hang over the heads.
- **Lighting:** key light; each cylinder in its own stroke, so the colour changes from cylinder to cylinder
- **Visual (v16):** The lone cylinder hops twice on "bumpy". The chain slides out by one cylinder before each kit. The three kits go up one after another, 0.9 s apart, each as one wave from the crank to the camshaft (v15: 0.5 s apart, all at once). The crank is at shot 1's speed from 01:13.9; the cylinder numbers light on their own bangs.
- **Transition:** the camera settles back into the wide view of the finished engine
- **Narration (VO):** "That's a bumpy ride, so four cylinders take turns." (9 words · draft3: L12 01:11.86-01:14.94)
- **Delivery (VO):** L12: wry, then bright; stress "bumpy" and "turns"; contour falling on "ride", rising slightly on "cylinders", falling on "turns"; pace normal
- **On-screen text:** `FIG. 12 · INLINE FOUR · FIRING 1-3-4-2` (fig); `1` (tag); `3` (tag); `4` (tag); `2` (tag); `That's a bumpy ride, so four / cylinders take turns.` (subtitle; in at 01:11.81, out at 01:15.06) Label times (film s): 1 2 3 4 73.86-75.78.
- **Sound/SFX (v16, built from `audio/events_v3.json` by `audio/gen_sfx_v9.py`):** the families and their character are those of Production Setup; every sound sits on its picture event, film seconds:
  - kits: 213 landings, 01:12.40-01:14.91
  - `BANG`: cyl 2 73.13, cyl 1 73.83, cyl 3 74.36, cyl 4 74.86

### Shot 13 · The number: 25 times 4

- **Timecode:** 01:15.04-01:20.75
- **Duration:** 5.71 s
- **Shot type:** wide on the row, held; the focus mode, not the camera, picks the cylinder counted
- **Angle:** high three-quarter (26 degrees), lowering to 16 degrees for the truck
- **Lens:** long, 22 degrees vertical field of view
- **Movement (v16):** the hold on the row; no truck. No whips, kicks, cuts or impacts. Camera (`shots.js` HOLDS / GLIDES10, fov 22; the sway of the v16 section lies on top):
  - 01:11.96-01:20.51 hold 11 (inline four, kits): target (20.7, 14, 0.1) → (20.7, 24, 0.1), d 289.5 → 317.1, az 38.4 → 49.8, el 14.2 → 18.8
  - 01:20.51-01:24.80 glide 11 → 12 (smootherstep, 4.29 s)
- **Composition (v16):** the target drifts up through the hold, so the engine sinks under the numbers: three rows of 48 px at y 336-496, none of them over the engine.
- **Lighting:** key light; the four cylinders fire round-robin; during the truck the cylinder under the camera keeps its colours and the others fall to the neutral (focus mode, STYLE.md §3)
- **Visual (v16):** No new part. 3000 RPM on "RPM"; 25 / SECOND PER CYLINDER on "twenty-five", with one cylinder after another in colour, each on its own bang; x 4 on "four" with all four back in colour; = 100 / SECOND on "hundred".
- **Transition:** the engine runs on at the same speed; the camera starts its way back to frame 0
- **Narration (VO):** "At three thousand RPM, each cylinder fires twenty-five times a second." / "Times four, a hundred." (16 words · draft3: L13a 01:15.11-01:19.11, L13b 01:19.37-01:20.72)
- **Delivery (VO):** L13a: building, steady; stress "twenty-five"; contour level on the comma, falling on "second"; pace normal | L13b: landing, certain; stress "hundred"; contour rising on "four", falling on "hundred"; pace normal, "hundred" slower
- **On-screen text:** `FIG. 13 · 50 TURNS / SECOND` (fig); `3000 RPM` (display); `25 / SECOND PER CYLINDER` (display); `x 4` (display); `= 100 / SECOND` (display); `At 3,000 RPM, each cylinder / fires 25 times a second.` (subtitle; in at 01:15.06, out at 01:19.32); `Times four, a hundred.` (subtitle; in at 01:19.32, out at 01:20.77) Label times (film s): 3000 RPM 75.83-80.75; 25 / SECOND 77.59-80.75; PER CYLINDER 77.59-80.75; x 4 79.61-80.75; = 100 / SECOND 80.21-81.94.
- **Sound/SFX (v16, built from `audio/events_v3.json` by `audio/gen_sfx_v9.py`):** the families and their character are those of Production Setup; every sound sits on its picture event, film seconds:
  - `BANG`: 11 of them, 01:15.36-01:20.36
  - `SUB`: 80.21

### Shot 14 · The loop: back into frame 0

- **Timecode:** 01:20.75-01:26.00
- **Duration:** 5.25 s
- **Shot type:** wide, becoming exactly the framing of frame 0
- **Angle:** three-quarter, ending at azimuth 44, elevation 24 degrees (frame 0)
- **Lens:** long, 22 degrees vertical field of view
- **Movement (v16):** one slow glide onto hold 1 as it would run before frame 0; from its end on the camera is on the opening shot's own drift. No whips, kicks, cuts or impacts. Camera (`shots.js` HOLDS / GLIDES10, fov 22; the sway of the v16 section lies on top):
  - 01:20.51-01:24.80 glide 11 → 12 (smootherstep, 4.29 s)
- **Composition:** the same whole engine as frame 0, so the viewer is already in the opening picture before the line starts over; no text stands over it but the FIG. 1 line and the subtitle.
- **Lighting:** key light; the combustion is the only accent, as in shot 1
- **Visual (v16):** The engine runs on as in shot 1 with gas and sparks; = 100 / SECOND goes at 01:21.94 and from there only the FIG. 1 line and the subtitle are up. From 01:24.10 to 01:25.40 the same small blocks close the engine again; it is whole and at rest before the last frame. No title card, no sign-off. The drawing at t = 86.00 is the drawing of frame 0, pixel for pixel.
- **Transition:** none: the last frame is followed by frame 0 like any other frame
- **Narration (VO):** "Those tiny explosions are what move your car." / "So next time you hit the highway, just remember that" (18 words · draft3: L14a 01:20.82-01:23.67, L14b 01:23.77-01:26.00)
- **Delivery (VO):** L14a: warm, settled; stress "move"; contour level then falling on "car"; pace normal | L14b: bright, leaning towards the listener; stress "highway" and "remember"; contour rising and held open on "that", never a final fall; pace normal. First half of the loop take: it runs into "at three thousand RPM" on frame 0
- **On-screen text:** `FIG. 1 · 3000 RPM · SLOW MOTION 1/50` (fig; the same line as shot 1, up for the whole shot, so it is already there at frame 0); `Those tiny explosions are / what move your car.` (subtitle; in at 01:20.77, out at 01:23.72); `So next time you hit the / highway, just remember that` (subtitle; in at 01:23.72, out at 01:26.00, where the first one takes over)
- **Sound/SFX:** engine foley at shot 1's level and speed, running across the seam; the closing blocks tick in cast iron and aluminium and end on a soft seat. Music keeps its ostinato to the last sample and goes straight into bar 1: no final phrase, chord, ring-down or fade; reverb and note tails that pass the end are wrapped round onto the start
  - `BANG`: 11 of them, 01:20.86-01:25.86
  - cover close: cast-iron and aluminium ticks with the blocks, 01:24.10-01:25.40, then a soft seat

## Summary

| Timing | Duration | VO | Visual | Shot / Angle / Move | Zoom & Light | On-screen text |
|---|---|---|---|---|---|---|
| 00:00.00-00:07.08 | 7.08 s | "At three thousand RPM, a car engine sets off a hundred bangs a second. That's what moves your car, so let's take one apart." | Frame 0 is the whole closed engine; small blocks cut it open, the finished four runs in slow motion; it comes apart into 395 parts that fly out. | close-up to wide / az 44-36, el 24 / hold, slow drift right 8 degrees, push 3 %; glide in and out (no whips, no cuts) | long lens, d 538.2 to 522 / key light upper left | CAR ENGINE MOVES YOUR CAR, 100, BANGS PER SECOND, 395 PARTS |
| 00:07.08-00:13.29 | 6.21 s | "How does it work? We start with a cylinder, a smooth round hole. Then a piston, with rings to seal it tight." | Side plates, liner, four block rings, cut beat; piston at its bench gets oil ring, second ring, top ring, drops into the bore. | medium to close-up / az 24-30, el 14 / hold, slow drift left 6 degrees, push 20 %; glide in and out (no whips, no cuts) | long lens, d 319 to 255.2 / key light upper left | CYLINDER, PISTON / 3 RINGS |
| 00:13.29-00:19.88 | 6.58 s | "What makes it push? The head goes on top, with a spark plug. Fuel and air drop in, and one spark shoves it down." | Head casting and plug built at the bench; balls fall in; gasket, head, four bolts; spark pushes the piston down. | two-shot, close-up / az 28-34, el 14 / hold, slow drift left 6 degrees, push 3 %; glide in and out (no whips, no cuts) | long lens, d 309.1 to 299.8 / key light upper left | CYLINDER HEAD, AIR, FUEL, SPARK PLUG |
| 00:19.88-00:28.92 | 9.04 s | "But a piston only goes up and down. So a rod hangs from a pin inside it. The other end grips the crankshaft, and its offset arms turn every push into a spin." | Piston pumps alone; rod with bush, wrist pin, two circlips; shells, built-up crank, main caps and bolts; the crank turns. | medium to close-ups / az 34-41, el 10 / hold, slow drift left 7 degrees, push 20 %; glide in and out (no whips, no cuts) | long lens, d 239 to 191.2 / key light upper left | CONNECTING ROD / WRIST PIN, CRANKSHAFT / WEBS · COUNTERWEIGHTS |
| 00:28.92-00:36.25 | 7.33 s | "But bangs come only now and then. A heavy flywheel keeps it turning between them, and its teeth are where the starter motor grabs." | The crank stalls; disc and ring gear at the bench; the flywheel slides on, six bolts; it carries the crank over. | medium, close-up, orbit / az 104-112, el 12 / hold, slow drift left 8 degrees, push 3 %; glide in and out (no whips, no cuts) | long lens, d 190.3 to 184.6 / key light upper left | FLYWHEEL / RING GEAR |
| 00:36.25-00:38.92 | 2.67 s | "But now the burnt gas is stuck, with no way out." | The chamber is full of grey gas pressed against the blank head. | medium close / az 34-28, el 11 / hold, slow drift right 6 degrees, push 6 %; glide in and out (no whips, no cuts) | long lens, d 176.5 to 165.9 / key light upper left | BURNT GAS TRAPPED, ? |
| 00:38.92-00:44.71 | 5.79 s | "Two valves fix that, one lets air in, one lets gas out. Springs snap them shut again." | Ports cut, guides, each valve with spring, retainer, keepers and bucket, then its runner. | close-ups / az 24-30, el 14 / hold, slow drift left 6 degrees, push 3 %; glide in and out (no whips, no cuts) | long lens, d 147.2 to 142.7 / key light upper left | INTAKE VALVE · AIR IN, EXHAUST VALVE · GAS OUT, VALVE SPRING / 2 KEEPERS |
| 00:44.71-00:51.08 | 6.38 s | "But who opens them on time? A camshaft, with lobes like eggs. Each one pushes its valve as it turns." | Towers, cam tube at the bench, two lobes slide on, it drops in, caps and bolts; the lobes open the valves. | close-up to medium / az 28-34, el 12 / hold, slow drift left 6 degrees, pull back 28 %; glide in and out (no whips, no cuts) | long lens, d 143.1 to 183.2 / key light upper left | CAMSHAFT / ON 2 TOWERS, EGG-SHAPED LOBES |
| 00:51.08-00:58.00 | 6.92 s | "What turns the camshaft? A sprocket twice the size of the crank's, and an eighty-link chain, so it turns half as fast." | Crank sprocket, cam sprocket and bolt, guide, 80 links wrap on, tensioner; the cam turns once for two crank turns. | close-ups to wide / az 22-14, el 10 / hold, slow drift right 8 degrees, push 3 %; glide in and out (no whips, no cuts) | long lens, d 282.6 to 274.1 / key light upper left | TIMING CHAIN / 80 LINKS, CRANK SPROCKET 16 TEETH, CAM SPROCKET 32 TEETH, HALF SPEED, 2 : 1 |
| 00:58.00-01:02.58 | 4.58 s | "Now it runs. Credit goes to Nikolaus Otto, in eighteen seventy-six." | The finished single cylinder runs in slow motion; the Otto tag pops. | medium wide / az 48-56, el 12 / hold, slow drift left 8 degrees, push 3 %; glide in and out (no whips, no cuts) | long lens, d 309.5 to 300.2 / key light upper left | NIKOLAUS OTTO · 1876 |
| 01:02.58-01:11.79 | 9.21 s | "Down, it draws air in. Up, it squeezes. Bang, it's shoved down. Up, it pushes gas out. Two turns of the crank, one bang." | One cycle in slow motion, the camera moving to the part that works in each stroke. | medium / az 58-64, el 12 / hold, slow drift left 6 degrees, pull back 25 %; glide in and out (no whips, no cuts) | long lens, d 256.3 to 320.4 / key light upper left | 1 INTAKE, 2 COMPRESSION, 3 POWER, 4 EXHAUST, 2 TURNS = 1 BANG |
| 01:11.79-01:15.04 | 3.25 s | "That's a bumpy ride, so four cylinders take turns." | The single cylinder bumps; three cylinders arrive as kits of their sub-assemblies; firing order 1, 3, 4, 2. | medium to wide / az 64-70, el 18 / hold, slow drift left 6 degrees, pull back 20 %; glide in and out (no whips, no cuts) | long lens, d 433.6 to 520.3 / key light upper left | 1, 3, 4, 2 |
| 01:15.04-01:20.75 | 5.71 s | "At three thousand RPM, each cylinder fires twenty-five times a second. Times four, a hundred." | The engine runs; the numbers build; the camera trucks past each counted cylinder. | wide, truck, wide / az 72-80, el 20 / hold, slow drift left 8 degrees, push 3 %; glide in and out (no whips, no cuts) | long lens, d 553.4 to 536.8 / key light upper left | 3000 RPM, 25 / SECOND PER CYLINDER, x 4, = 100 / SECOND |
| 01:20.75-01:26.00 | 5.25 s | "Those tiny explosions are what move your car. So next time you hit the highway, just remember that" | The engine runs on in section, then small blocks close it; the whole engine of the last frame is frame 0. | wide / to az 44, el 24 / glide, then hold 1's own drift | long lens, to d 269 / key light upper left | FIG. 1 line only |

## Notes for editor

- **v15 first:** the voice is the master clock (see "v15 rules"). Every cut, landing and SFX time in the notes below is on the old v8 clock: read them for order and character, never for timing. There is no silence at the stuck gas any more, no closing reveal, no title card and no final phrase.
- **Pacing and transitions:** a fast hook (0:00-0:07.5) that ends by taking the engine apart into its 395 parts; then a build-up where each part has a question line and an answer line, and each sub-assembly is built in one shot on the 0.25 s grid; the one breath is the 0.8 s silence at 0:28.0-0:28.8 on the stuck gas (no sub-part lands between 0:26.25 and 0:32.0), and the second silence is 1:12.8-1:13.3 before the 100. The densest passages are 0:20.75-0:22.25 (shells, crank, main caps: 13 pieces in 1.5 s, three kit snaps; the rod cap moved to 0:23.0) and 0:32.0-0:35.5 (11 valve-train events on the grid; each spring, retainer and keeper pair is one kit). The slowest passage is the four strokes (0:52.5-1:03.5). Transitions are made inside the object or by a glide of the one continuous camera (v4: no whips and no cuts): the engine comes apart while the camera glides in to the empty plinth (0:06.16-0:08.08), the camera orbits slowly round to the flywheel side (0:21.8-0:24.45) and back to the chamber through the silence (0:26.3-0:30.2), and the three cylinders arrive as kits while the camera pulls back slowly. Every shot starts and ends on a beat; every first piece of a group lands on the 0.25 s grid.
- **SFX moments (by timecode):** 0:00.39 first bang at close-up; 0:03.5 glockenspiel + sub on the 100; 0:06.75 come-apart ratchet cascade; 0:07.75-0:08.75 block arpeggio (plates, liner, four rings G3-B♭3-D4-G4); 0:09.0 cut; 0:10.25/0:10.5/0:10.75 ring clicks; 0:11.0 piston + sub; 0:11.75 head on the bench; 0:12.25-0:12.75 plug pieces and thread spin; 0:14.5 head + sub; 0:14.8-0:15.17 head-bolt ratchets; 0:15.5 spark and boom; 0:19.75 rod; 0:20.0 pin slide; 0:20.25/0:20.33 circlip snaps; 0:21.5 crank + sub; 0:21.95-0:22.25 ratchet; 0:23.0-0:23.35 rod cap and ratchet; 0:25.0 ring-gear clang; 0:25.5 flywheel (deepest) + sub; 0:25.8-0:26.25 ratchet; 0:28.0-0:28.8 silence; 0:32.0/0:32.25 port slugs; 0:33.0 intake valve, music back; 0:33.333 and 0:34.833 spring compress + keeper snaps; 0:34.0 and 0:35.5 runners + ratchets; 0:38.5 camshaft; 0:39.3-0:39.6 ratchet; 0:42.0 and 0:42.5 sprockets; 0:43.5-0:44.25 chain wrap rattle; 0:44.25 tensioner; 0:45.0 glockenspiel on 2 : 1; 0:52.9 / 0:54.8 / 0:56.5 / 0:58.3 one marimba note per stroke; 0:56.5 loudest boom so far + sub; 1:04.0, 1:04.5, 1:05.0 kit cascades + sub; 1:12.8-1:13.3 silence; 1:13.3 glockenspiel, boom and sub on the 100; 1:14.75-1:15.5 four closing swishes; 1:20.0 final phrase lands.
- **Continuity:** the same key light, plinth and grid in every shot; colours by system never change (piston and plug hex gold, rod and crank and flywheel and sprockets and chain blue, valves and springs and retainers and buckets and camshaft teal, steel housing and every fastener and bearing); the accent shows only in the spark, the burn, the `?` and the final 100; the plinth shrinks once (0:07.25-0:07.5) and grows only in shot 12; every housing part lands whole and is cut on its cut beat; the cut stays open until shot 14, when it closes cylinder by cylinder; parts already landed are never removed, only dimmed labels; the timing chain stays at the front end (away from the flywheel) from shot 9 to the end. Numbers: bore 8.0 cm, stroke 8.6 cm (crank throw 4.3), rod 14 cm, valve lift 1.1 cm from the lobe (base circle 2.0, nose 3.1), sprockets 16 : 32, chain 80 links at 1.257 cm pitch on a 35.0 cm centre distance, ring gear 48 teeth, firing order 1-3-4-2, one cycle = 720 degrees = 2 crank turns, 3000 RPM = 50 turns/s, 25 bangs/s per cylinder, 100 bangs/s for four (4 power strokes per 720 degrees, a cycle lasts 0.04 s, so slow 1/180 shows it in about 7.2 s), 170 pieces in one cylinder, 395 in four.
- **Builder notes:** `grow()` in `engine.js` (v4; `arrival()` in v3) gives each part its grow-in (6-7 frames) and settle, and `SLIDES` in `shots.js` the parts that slide in after growing; a `bench` offset per sub-assembly with a move to its place; per-cylinder cut planes that a part joins only after its cut beat; one extra cut plane per runner; the distance-merge rule. Camera keys map directly onto `cam(tgt, d, az, el)` in `shots.js` with an array of keys per shot instead of `cam`/`cam1`. The SFX events above go into `audio/cues_sfx.json` by the same `t`, `name`, `gain`, `pan` fields `gen_sfx.py` already reads. Framing rule (v4): the lens shift puts every camera target on row 630; `render/frame.mjs --solve` writes one hold per shot (target, d at both ends, az at both ends, el) and the glide windows into `shots.js` HOLDS / GLIDES, from the pooled subject of the whole shot, and `--check` measures the camera speed and the framing; nothing is re-solved per moment and the label placer never moves the camera. Every part grows in (`engine.js` `grow()`, `growWin()`), scaled about the centre of its own meshes. Shot 11 orbits at az 58-64: a visibility test showed the timing chain hiding 23-28 % of the piston and valves at az 34 and none from az 58.

## Script → In this style

<!-- v15: the loop in shot 14 uses only directions already in the table (hold with drift, slow glide, section). The closing of the housing and the title card are no longer used. -->

| Direction in the script | Shots | In this style (STYLE.md §) |
|---|---|---|
| Long lens (22 degrees vertical field of view) at every distance | all | one perspective camera that moves through the object, 24 fps on ones (§6, §5) |
| Close-up framing where the part fills 50-85 % of the frame width (d 40-70 cm) | 1, 2, 3, 4, 5, 7, 8, 9 | push-in to a contact point (§6); full bleed is kept because the stage, plinth and grid still run behind the part to the frame edges (§6 Framing); the label moves to the clear top third (§4) |
| Key light from the upper left, cast shadows, contact shadow | all | one studio key light, fixed shadow map, contact shadow on the plinth (§2, §3) |
| Housing lands whole, then a cut beat removes its camera-side half; runners cut through their own centre line | 2, 3, 7, 8 | section with hatching, cut only the housing, hatching in world units (§2, §8 Section with hatching); the cut beat is a section swish (§7 thin metallic swish) |
| Port cut with a slug lifting out | 7 | a cut is one of the ways a thing may change (§5 "dye, cut, lift, draw-on and landing"); the slug leaves by a lift |
| Sub-parts grow in at their place from a dot of their colour, overshoot to about 112 % and settle on the landing (v4) | 2-9, 12 | build it part by part (§5, §8); a part appearing by growing is the "appear" move of §5 used for every part; 6-7 frames, the low end of §5's 6-9; it stays on the 0.25 s grid |
| Kit snap: a group lands 2 frames apart | 2, 3, 4, 5, 7, 8, 12 | **deviation** from §5 "two parts never land on the same beat": the first piece takes the grid point and its clack, the others are ticks inside the stagger; named in each shot and in Known flaws |
| Bench point: a sub-assembly is built beside or above its place, then moves to it | 2, 3, 5, 8 | parts arrive along the axis they are assembled on (§5); the bench park uses the landing overshoot; the move to the place is a lift (§5) |
| Chain wraps on link by link | 9 | draw-on (§5 ways a thing appears); ratios exact, 80 links even (§5) |
| Housing closes cylinder by cylinder | 14 | whole object (§8); the cut returns, reversed section swish (§7) |
| Glide between subjects (v5: one continuous take, smootherstep over 1.2-4.8 s; no whips, no cuts) | all | smooth camera, no stepping (§5); peaks under 1.8 % of d and 0.15 degrees a frame, so 24 fps on ones stays readable |
| Hold one close framing per subject with a slow 3-12 degree drift (v5) | all | slow orbit around the object (§6); the parts move, the camera does not chase them |
| Orbit round a finished sub-assembly | 5, 7, 8, 10, 11, 12, 14 | slow orbit around the object (§6) |
| Slow push or pull-back inside a shot (at most 5.6 % of d a second) | 2, 4, 8, 11, 12 | slow push / pull-back (§6), never the fast pull-back of v3 |
| A tall part framed whole (no pan), close, neighbours and edges cut (v5) | 2, 4, 9, 10, 11 | the hold is solved so the whole tall part fills the frame height (§6 Framing); no safe box |
| Counting along the row by focus mode, not a truck (v4) | 13 | only cause and effect keep colour (§3 Focus mode) |
| Landing punch in the part and the sound, not the camera (v4): grow-in with overshoot and squash, a rising pop into the clack, `SUB` under large landings, the bang and the 100 | 2-9, 11, 12, 13 | §5 overshoot on arrival; §7 one sound per landing; the camera keeps its slow drift |
| Slow motion (1/50, 1/180) | 1, 10-13 | one master clock with a speed curve; slow motion is stated on screen in the figure line (§5, §1) |
| Spark, bang, flash | 1, 3, 11, 12, 13 | the one accent, only for the protagonist event at its moment (§3) |
| Focus mode on the counted cylinder | 13 | only cause and effect keep colour (§3 Focus mode) |
| Colour by system; fasteners and bearings steel | all | colour by system, one neutral for everything not discussed (§3, §9 Rainbow parts) |
| Fine parts merged at distance (no outline under 12 px) | all | tooth pitch and features ≥ 12 px, outline flicker pitfall (§2, §9); merge keeps the colour pass only |
| Pixel part labels with a gold border on leaders, name over a line, `FIG.` line | all | Silkscreen in a dark box with a thin gold border, primary box name 32 px over a 24 px gold line (§4) |
| Big pixel numbers (100, 395 PARTS, 25 / SECOND, 2 : 1, ?) | 1, 6, 9, 13 | display numbers in Silkscreen Bold 64-200 px, one accent word at most (§4) |
| Stroke boxes lighting in turn | 11 | tags at the secondary level, the active one bright (§4, three levels) |
| Subtitles centred low, whole phrases or two short sentences | all | Inter 800 white, 50 px, y 1090-1240, up to two lines of about 30 characters, thin dark shadow (§4) |
| Real silence (not used since v15: no gaps anywhere) | none | v14: music drops out, the first sound after it is the key event (§7 Silence) |
| One clack per landing pitched to size, tuned to the score; ratchets, snaps, ring clicks, spring, chain rattle | 1-9, 12 | §7: one clack for each part that lands, pitched to its size, panned; foley from the object; "a part taking its colour may sound one note" extended to the block arpeggio |
| Sub-bass hit on big landings | 1-5, 11-13 | not named in §7; a 40-48 Hz sine under the clack, kept under the voice's band (it sits below 300 Hz, so it does not mask speech) |
| Particles baked with Rapier | 1, 3, 6, 7, 8, 11-13 | rigid-body balls from `core/physics`, outlined like any part (§10) |
| Chain and sprockets at the front end of the engine | 9, 12-14 | transmission blue parts landing by the same build rule; the chain sits at one end, as in a real engine (§5, §8) |

## Full narration

L1a (00:00.00): At three thousand RPM, a car engine sets off a hundred bangs a second.  [bright, leaning in, a little amazed; stress "hundred"; contour rising to "hundred", falling on "second"; pace normal; no pause. Second half of the loop take: it starts at once, with no breath before "At"]

L1b (00:04.12): That's what moves your car, so let's take one apart.  [matter-of-fact, then inviting; stress "moves" and "apart"; contour level on "car", falling on "apart"; pace normal]

L2a (00:07.18): How does it work?  [curious, a real question; stress "work"; contour rising; pace normal]

L2b (00:08.08): We start with a cylinder, a smooth round hole.  [warm, showing; stress "cylinder"; contour level on the comma, falling on "hole"; pace normal]

L2c (00:10.71): Then a piston, with rings to seal it tight.  [even, next step; stress "piston"; contour level on the comma, falling on "tight"; pace normal]

L3a (00:13.37): What makes it push?  [curious, a real question; stress "push"; contour rising; pace normal]

L3b (00:14.38): The head goes on top, with a spark plug.  [clear, placing a part; stress "top"; contour level, falling on "plug"; pace normal]

L3c (00:16.80): Fuel and air drop in, and one spark shoves it down.  [building, then a push; stress "one spark" and "shoves"; contour rising on "in", falling on "down"; pace normal]

L4a (00:19.95): But a piston only goes up and down.  [thoughtful, a small problem; stress "only"; contour level, falling on "down"; pace normal]

L4b (00:21.90): So a rod hangs from a pin inside it.  [brightening, the answer starts; stress "rod"; contour level, falling on "it"; pace normal]

L4c (00:24.35): The other end grips the crankshaft, and its offset arms turn every push into a spin.  [explaining, arriving; stress "grips" and "spin"; contour level on the comma, falling on "spin"; pace normal]

L5a (00:29.01): But bangs come only now and then.  [slightly worried, a problem; stress "only"; contour falling; pace normal]

L5b (00:31.02): A heavy flywheel keeps it turning between them, and its teeth are where the starter motor grabs.  [warm, steady; stress "flywheel" and "teeth"; contour level on the comma, falling on "grabs"; pace normal]

L6 (00:36.31): But now the burnt gas is stuck, with no way out.  [the turn: concerned, at or just under the baseline; stress "stuck"; contour falling on "stuck" and again on "out"; pace normal. No silence before it any more: the turn is carried by "But" and the stopped motion]

L7a (00:38.99): Two valves fix that, one lets air in, one lets gas out.  [relieved, bright; stress "fix" and "out"; contour level on the commas, falling on "out"; pace normal]

L7b (00:42.98): Springs snap them shut again.  [quick, satisfied; stress "snap"; contour falling on "again"; pace normal]

L8a (00:44.77): But who opens them on time?  [curious, a real question; stress "who"; contour rising; pace normal]

L8b (00:46.46): A camshaft, with lobes like eggs.  [playful, a small smile; stress "eggs"; contour falling; pace normal]

L8c (00:48.98): Each one pushes its valve as it turns.  [clear, explaining; stress "pushes"; contour falling on "turns"; pace normal]

L9a (00:51.18): What turns the camshaft?  [curious, a real question; stress "turns"; contour rising; pace normal]

L9b (00:52.36): A sprocket twice the size of the crank's, and an eighty-link chain, so it turns half as fast.  [clear, adding up; stress "twice" and "half"; contour level on the commas, falling on "fast"; pace normal]

L10a (00:58.08): Now it runs.  [satisfied, brief; stress "runs"; contour falling; pace normal]

L10b (00:59.12): Credit goes to Nikolaus Otto, in eighteen seventy-six.  [respectful, matter-of-fact; stress "Otto"; contour level on the comma, falling on "seventy-six"; pace normal]

L11a1 (01:02.66): Down, it draws air in.  [crisp, counting; stress "Down" and "Up"; contour a small drop on each stroke; pace normal]

L11a2 (01:04.46): Up, it squeezes.  [crisp, counting; stress "Down" and "Up"; contour a small drop on each stroke; pace normal]

L11b1 (01:06.07): Bang, it's shoved down.  [crisp, then a hit; stress "Bang" and "Up"; contour a small drop on each stroke; pace normal]

L11b2 (01:07.75): Up, it pushes gas out.  [crisp, then a hit; stress "Bang" and "Up"; contour a small drop on each stroke; pace normal]

L11c (01:09.69): Two turns of the crank, one bang.  [certain, a little amazed; stress "one"; contour level then falling on "bang"; pace normal]

L12 (01:11.86): That's a bumpy ride, so four cylinders take turns.  [wry, then bright; stress "bumpy" and "turns"; contour falling on "ride", rising slightly on "cylinders", falling on "turns"; pace normal]

L13a (01:15.11): At three thousand RPM, each cylinder fires twenty-five times a second.  [building, steady; stress "twenty-five"; contour level on the comma, falling on "second"; pace normal]

L13b (01:19.37): Times four, a hundred.  [landing, certain; stress "hundred"; contour rising on "four", falling on "hundred"; pace normal, "hundred" slower]

L14a (01:20.82): Those tiny explosions are what move your car.  [warm, settled; stress "move"; contour level then falling on "car"; pace normal]

L14b (01:23.77): So next time you hit the highway, just remember that  [bright, leaning towards the listener; stress "highway" and "remember"; contour rising and held open on "that", never a final fall; pace normal. First half of the loop take: it runs into "at three thousand RPM" on frame 0]

(loop: L14b has no end of its own. "… just remember that" → frame 0 → "at three thousand RPM, a car engine sets off a hundred bangs a second.")

Total 277 words (v14: 191; hyphenated numbers count as two). 79.4 s of speech in 86.0 s. Listen draft: `audio/narration_draft_v15.wav`; the seam: `audio/loop_test_v15.wav`; times: `audio/voice/draft3/timing.json`.

## Checks

| Check | Result | Evidence |
|---|---|---|
| VO fits its shot | pass | the shots are cut to the recorded voice, so needed = held: S1 speech ends 00:06.92, shot ends 00:07.08; S2 speech ends 00:13.11, shot ends 00:13.29; S3 speech ends 00:19.69, shot ends 00:19.88; S4 speech ends 00:28.75, shot ends 00:28.92; S5 speech ends 00:36.05, shot ends 00:36.25; S6 speech ends 00:38.89, shot ends 00:38.92; S7 speech ends 00:44.61, shot ends 00:44.71; S8 speech ends 00:50.92, shot ends 00:51.08; S9 speech ends 00:57.82, shot ends 00:58.00; S10 speech ends 01:02.40, shot ends 01:02.58; S11 speech ends 01:11.60, shot ends 01:11.79; S12 speech ends 01:14.94, shot ends 01:15.04; S13 speech ends 01:20.72, shot ends 01:20.75; S14 speech ends 01:26.00, shot ends 01:26.00. The picture fits too: `render/sync_audit.mjs`. |
| On-screen text readable | partial | subtitles: 29 cues, each up from 0.05 s before its first word until the next cue; shortest `Times four, a hundred.` 1.45 s, `But a piston only / goes up and down.` 1.95 s, `turn every push into a spin.` 2.01 s; under the 1.8 s minimum: `Times four, a hundred.` (1.45 s). The "spoken length + 0.6 s" rule cannot be met when the voice never stops (Known flaws). Labels: times are in the shot blocks; no label jumps and no two texts overlap (`render/label_flips.mjs`, `window.CHECK` every 1/12 s). |
| Narration flows | pass | Seams: 1→2 "take one apart" → "How does it work?"; 2→3 piston → "What makes it push?"; 3→4 "shoves it down" → "But a piston only goes up and down"; 4→5 "spin" → "But bangs come only now and then"; 5→6 "But now"; 6→7 "stuck" → "Two valves fix that"; 7→8 "But who opens them"; 8→9 "camshaft" → "What turns the camshaft?"; 9→10 "Now it runs"; 10→11 the weakest, carried by the picture and "it"; 11→12 "one bang" → "That's a bumpy ride"; 12→13 "cylinders" → "each cylinder"; 13→14 "a hundred" → "Those tiny explosions"; 14→1 one sentence across the seam. |
| Spoken register | n/a (read once anyway) | `references/narration-id.md` is Indonesian only; there is no English reference. Unchanged from v2. |
| Subject named early | pass | "car engine" is spoken at 0:01.7-0:02.1; the whole engine is on screen from frame 0 |
| Practical use early | pass | "That's what moves your car" starts at 0:04.1 |
| Hook | pass | frame 0 is moving; "hundred" is now spoken at about 0:02.7 (v14: 0:03.5), so the 100 can land inside 0-3 s |
| Every shot has a reason | pass | each shot's Composition says why it is framed that way and each camera move is tied to a part landing, a problem or a count (shots 01-14). |
| Closing beat | n/a by user decision | no close: the film must not feel finished (user, 2026-12-18). The last line is the first half of the first sentence. |
| Fields complete | pass | all 14 shot blocks have the 14 fields; camera keys sit inside Movement, sub-assembly order inside Visual. |
| Delivery directed | pass | all 33 lines; new notes for the 13 new lines and the two loop halves |
| Translation complete | pass | every direction in the shots, including the new close-up, cut beat, kit snap, bench point, draw-on wrap, grow-in, hold with drift, glide, slow push and pull-back, merge rule and SFX families, has a row in Script → In this style. |
| Parts on their words (v15) | pass, 1 miss | `render/review_v15/sync_audit.txt`: 43 of 44 named parts and actions within 0.40 s of their word. Miss: "grips" (00:24.77), the rod cap closes at 00:27.63, because the crank has to be there first. Longest stretch with nothing moving in the frame 0.60 s |
| Camera speed | pass | `render/review_v15/camera_speed.txt`: at most 1.76 % of d, 1.19 % of d of target travel and 0.25 degrees of azimuth a frame; position and drift speed continuous at every glide end |
| Framing close (v5) | partial (known flaws) | subject widths per hold in `render/review_v5/camera_speed.txt`: the hook 89-94 %, the crank 72-76 %, the single cylinder 67-88 % (92 % of its height), the inline four 79-84 %; tall or thin subjects (block with piston bench 42 %, head and bolts 34-37 %, valves 62 %, sprockets 42 %) are bound by the height of the frame. 3 of 87 landings under 90 % inside the frame (the two runners and one runner bolt, listed under Known flaws). |
| One pace (v12-v15) | pass | `render/review_v15/pace_audit.txt`: every class keeps its v14 length; `PACE.settle` (a rest) went from 5 to 3 frames, no factor on the table |
| No empty gaps (v15) | pass | silencedetect d=0.2 on the voice alone (peak -3 dBFS). At -40 dB: longest between takes 0.29 s (before L9a), 0.29 s (before L2a), 0.28 s (before L12); longest inside a take 0.29 s (L2c), 0.29 s (L7a), 0.29 s (L13a); none over 0.30 s. v14: 33 s without speech, gaps up to 2.46 s. At the stricter -35 dB, soft word endings count as silence too: longest 0.39 s (L9b). |
| Words (v15) | pass with notes | `asr_check.py` base.en: 30 of 33; L3a heard "makes a push", L7b "snapped", L10b "Nickel House Auto". Whisper small hears L3a right and keeps mishearing the name Otto (the v14 take, unchanged). |
| Voice (v15) | pass | `voice_check.py`: 0 of 33 flagged, no sag; reference 181 Hz, median 186 Hz, 3.59 words/s |
| Loop seam, voice (v15) | pass | L14b and L1a are one take cut at one sample; the seam in `loop_test_v15.wav` matches the uncut take (residual -123 dB, one gain). Level 1 s before/after -20.3 / -20.1 dB, pitch 216 / 217 Hz; no silence at the cut |
| Loop seam, picture (v15) | pass | `render/review_v15/loop_check.txt`: the drawing at 86.00 s is the drawing at 0 (0 pixels differ); camera, crank and pieces take the same step over the seam as beside it; pixel step 5.82 against 5.13-6.00 |
| Loop seam, sound (v15) | pass by measurement | `audio/measure.json`, `render/review_v15/audio_check.txt`: the voice stem is `narration_draft_v15.wav` times one gain (residual -152 dB); in the mp4 the level 1 s before/after the seam is -15.6 / -15.4 dB and the sample step on it 0.003 (median step beside it 0.013); tails, reverb, ducking and limiter run round the ring |
| Mix (v15) | pass | `engine-four-stroke-v15.mp4`: -14.0 LUFS, true peak -1.8 dBFS; voice over music 16.5 dB, over sfx 10.6 dB in the speech regions; the limiter takes at most 2.9 dB |
| File length (v15) | pass | 2064 frames; picture and sound both 86.000 s in the container; the sound decodes to 4,128,000 samples, with no black, frozen or silent tail |
| Sound on picture (v15) | pass | `audio/check_sync.py`: 33 takes within 0.04 ms of `timing.json`; 39 of 43 large hits rise within one frame of their event (median 0.2 ms), 4 measure 51-59 ms off (guide rail, tensioner, two bangs; cues are placed on the event) |
| Words in the final mix (v15) | pass with notes | `asr_check.py` base.en: 4 of 33 lines differ in words: L3a "makes a push", L3c "Fuel an air", L7b "spring", L10b the name Otto; L1a and L13a differ only in how the number is written. The sentence over the seam is heard whole |

### Formula checklist

Copy these boxes into the script's **Checks**. The list is *synthesis*: reusable, not a measured threshold.

**Choose the topic**
- [x] People ask "how can that be?" from the device alone.
- [x] Most viewers own, use or have seen the device.
- [x] There is one hidden thing that can be *seen*, not only told.
- [x] There is a consequence the viewer feels: smell, danger, money, disgust or awe.
- [x] If the topic is weak, the door is changed (open on its odd effect) and the device is still named.

**Write**
- [x] One question, written as one sentence. ("How does it work?", shot 2)
- [x] Key picture chosen first, then the hook, then the last line, then the middle.
- [x] The device's name is in the first or second sentence, before "this machine". ("a car engine", in the first sentence)
- [x] The first two sentences read without picture let a listener name the device.
- [x] Practical use is said by 10 s: the problem it solves and what the device does. ("That's what moves your car", 0:05.3)
- [ ] The 0-3 s hook is a visible contrast with stakes, not only a question about the mechanism. (partly: frame 0 is a firing cylinder close up and the pull-back shows four, the 100 lands at 0:03.5; shot 1, Known flaws)
- [x] The last line returns to that use with a checked claim and does not summarise the mechanism. (L14a; L14b then runs into the first line)
- [ ] 2-3 hand moments (load, set, empty or clean) have a place in the script, one before 10 s. (n/a: the user asked for no hands in this film)
- [x] Every sentence has its own picture.
- [x] Beats connect with "but" or "so", not "and then".
- [x] Component jargon comes after the part is seen, or not at all. (rod, crank, flywheel, camshaft are each spoken as or after the part lands; the sub-part names are only on labels, after the sub-part has landed)
- [x] Every number and every "you probably think…" is checked. (new: 80 links from a 35.0 cm centre distance and 1.257 cm pitch; 395 / 170 from the parts table)

**Before render**
- [x] Frame 0 already moves, has one focus, and reads without sound. (cylinder 3 firing, close)
- [ ] 0-3 s shows a contrast with stakes, with one big display word moving on the beat. (partly: the display word 100 lands on the beat at 0:03.5, not by 0:03.0)
- [x] The name label appears as the name is spoken, and the whole device is visible by 5 s. (CAR ENGINE tag at 0:02.3; whole engine by 0:02.0)
- [x] The first mechanism shows by 10 s, after the name and the use are clear. (the block builds from 0:07.75, the piston at its bench from 0:09.5)
- [x] No greeting, logo, agenda, definition or "let's take a look".
- [x] A small answer every 7-10 s, and one "but" at about 55-75 %, before the answer. (unchanged from v2; the main turn at 0:28.8 is 36 %, earlier than the formula's band because each part answers the problem before it)
- [ ] Text stays in x 120-888, y 288-1248. (to be checked on the stills: the close-up keys put labels in the top third; check after the build)
- [x] Type: condensed display face for hook, key words and numbers; one accent word; snap or scale entry on the beat; labels grow from their part on a leader; subtitles fixed. (this style's display face is Silkscreen, not a condensed face; otherwise as v2)
- [ ] The user approved the hand model sheet (Look step) before production; every poor hand shot is cut. (n/a: no hands)
- [x] Full-bleed vertical: the picture fills top to bottom; tall parts are followed by a pull back or vertical pan. (close-ups keep the stage and grid behind the part to the frame edges)
- [ ] Close of 4-5 s from the end of the last answer line. (n/a in v15: a perfect loop instead, per the user)

### Known flaws

- **Builds inside glides (v16):** five builds and the first chain slide of shot 12 begin in the last part of a camera glide (cam tower 0.51 s, head 0.45 s, cam sprocket 0.45 s, chain slide 0.40 s, intake port 0.21 s, flywheel 0.12 s), so that the voice never waits. Nothing is still building when the camera leaves.
- **Head and gas (v16):** on "goes on top" the head hovers 7 cm over the bore; it comes down onto the deck only after the gas is in (00:17.15-00:17.77).
- **Subtitle holds (v15):** with no gaps in the voice, no cue can stay up 0.6 s after its words; `Times four, a hundred.` is also under 1.8 s.
- **The last subtitle (v15)** stays up to the last frame and the first one takes its place on frame 0, like any other change of line.
- **The cold open (v15)** is cut out of a running sentence: it starts with the voice already at speed and no breath. Judged by measurement and speech recognition only; a person has to hear it.

- **Valves go in from above (stylised assembly order).** In a real head the valve goes in from the chamber side before the head is bolted down; here the head is already on the block when the valves are needed (shot 7), so each valve drops through its guide from above. The guides, springs, retainers, keepers, buckets and runners are fitted in their real order. The honest alternative (lift the head off, fit the valves from below, put it back) costs about 1.5 s the shot doesn't have, and lifting the head would also let the trapped gas out on screen.
- **Stylised parts, flagged in the parts table:** the water jacket as four stacked block rings (a real block is one casting); a built-up crankshaft (true for single-cylinder engines, not for a forged inline-four crank); a ring gear with 48 teeth instead of about 110-150 (so it reads at 12 px a tooth and does not alias in shot 5's turning); rings and gasket drawn about 1.6-2 × thicker than real so they read; the timing chain pitch 1.257 cm (about 1.6 × a real 8 mm chain) so the links stay at about 13 px pitch even in the widest shot (shot 14, d 480).
- **Crowded passages (v16):** shot 12 still has up to 46 kit pieces building at once (v15: 71), and two neighbouring cylinders overlap by about 0.1 s. Shots 4 and 7 stay dense.
- **Kit snaps break the "one landing per beat" rule** of STYLE.md §5 on purpose; each is named in its shot. Shot 12 lands three whole cylinders as kits of pre-built sub-assemblies, so those pieces are not built one by one on screen (they were for cylinder 1).
- **Labels over parts (v5, by decision):** with the parts framed close, a label, a subtitle or a display number may lie over a part or over another text; the placer of v4 is gone. A label whose part is cut by the frame points its leader at the frame edge.
- **Long parts cut by the frame (v16):** 4 of 86 landings have less than 90 % of their box in the frame: hbolt1 81 %, hbolt2 71 %, runnerI 38 %, runnerE 38 %.
- **Tall subjects (v16):** the block with the piston over it, the head and the valve pair are bound by the height of the frame, so they stay under 70 % of its width.
- **The hook (v16):** the closed engine is whole for 1.5 s, then the cut opens it; the exploded view that follows is seen close and cut by the frame edges.
- **Fastest zoom (v16):** 1.76 % of d a frame, at 00:13.42 (limit 2 %).
- **Text over parts (v16):** the FIG. line runs over tall subjects in shots 2-4, 9 and 11; subtitles lie over the engine throughout.
- **Detail switching:** the distance-merge rule switches a part's outline on and off; done only during camera moves or landings, it should not be seen, but a held frame near the 12 px threshold could show it. Check on the contact sheet.
- **The slow-motion label in shot 11 is a computed value** (1/180 for a 0.04 s cycle shown in about 7.2 s); the actual speed curve comes from the master clock.
- **Hands** are left out on purpose (user decision).

## Revision notes

- **2026-12-18, v15 (this file), approved by the user on 2026-12-18 (narration and seam), from the user's notes on v14:** the narration feels held up waiting for the part animations; narration must always be there with no empty gaps; the end must be a perfect loop in picture and voice. The picture is rebuilt on the new voice; Output `engine-four-stroke-v15.mp4`, 86.0 s; `engine-four-stroke-v15-looptest.mp4` is its last 8 s followed by its first 8 s. v14 is kept as `SCRIPT.v14.md`, the unbuilt draft of this file as `SCRIPT.v15draft.md`.
  - **Cause:** v14 is 93.5 s long and holds 60.1 s of speech. Its takes were recorded for the 80 s v8 film, and v14 added 13.5 s of build time (`shots.js` INSERTS) around them without new words, so 33 s had no voice, with gaps up to 2.46 s, mostly in shots 2-9.
  - **Words:** shots 1-9 rewritten and longer (277 words, v14 191), naming the part while it is built. Shots 10-13 unchanged. Shot 14 drops "Now about that oil change." and ends in mid-sentence, completed by the first line.
  - **Voice:** 13 new lines and 1 loop take (both halves of the seam) recorded in `audio/voice/draft3/`; 18 v14 takes reused. 86.0 s, 79.4 s of it speech.
  - **Picture and sound rules for the build:** see "v15 rules".
  - **Picture (built):** one clock: `shots.js` reads the word times from `audio/voice/draft3/timing.json` (`W()`); INSERTS, VO_V8, VO_AT and the v8 clock are gone. Same `PACE` per class; room comes from overlaps and earlier starts. New order or motion: plate and liner together; the head goes over, then down; crank shaft before its arms; teeth after the flywheel is on and turning; valves hang open until both springs snap them shut; larger sprocket first. No closing reveal and no title card.
  - **Loop:** the last camera hold is hold 1 one film length later, the crank is on shot 1's count from 01:13.9. Found on the way: the chain drifted a third of a link over the film (it now moves 16 whole links a turn), and the bolts of cylinders 2-4 were turning during shot 1.
  - **Checks:** `render/review_v15/`, `render/loop_check.mjs`, `render/sync_audit.mjs`, `render/determinism.mjs`. Preview: `render/preview_v15.mp4`.
  - **Label fix (shot 3):** FUEL and AIR ended 0.5 s after the spark, AIR was pinned to the right column, where the chamber is, and only the last label to pop could be lit. They now end 0.1 s before the spark, stand left, and are lit as a pair (`shots.js` shot 3, `engine.js` drawText `pair`).
  - **Sound:** one clock, no offset table. SFX: same recorded material per piece; the closing swishes, the 100 Hz drone of the old ending and the loud first bang are gone, so shot 14 sounds like shot 1; both valves now also hit their seats at 00:44.46. Music: the same piece re-timed, see Production Setup, BGM; the three old silences are gone. Mix: the voice is the approved file times one gain (no compressor or per-take gain); sfx, music, reverb, ducking and limiter run round the 86 s ring.
  - **Delivery:** `render/mux_loop.py` instead of `core/render/mux.sh`, whose loudnorm and limiter start from rest at the seam; the AAC pre-roll holds the end of the film, not silence.

- **2026-12-18, v14 (this file), from the user's note on v13:** "the assembly animation needs to be more dramatic: highlight the part that is being assembled, let it appear from its smallest units and expand into its full form, with small particles when the component is assembled." Output `engine-four-stroke-v14.mp4`, 93.5 s (v13 88.0 s). The v13 files are `*.v13.*`.
  - **Voxel build (`voxel.js`, shots.js `VOX`):** a large or medium part starts as one block with its neighbours, then a thin band of blocks runs through it; behind the band it is the real, finished surface with its clean section face. The part carries a pale-yellow line while it builds, which fades over 6 frames after it lands, and small hard-edged cubes fly off. Hard edges only, no glow.
  - **Light version:** bolts, rings, shells, clips, springs, retainers, keepers, guides, gasket, teeth and links keep their v13 entry and pace, with the same line and 2-4 cubes on landing (fewer in the long runs).
  - **One duration per class (shots.js `PACE.vox`):** L 28 frames (head, flywheel disc), M 20 (side plate, liner, piston, rod, cam tower, camshaft, cam sprocket), S 13 (the rest), K 10 with coarser blocks for every shot-12 kit. A build starts 6 frames before the one before it lands, so one or two parts build at a time.
  - **Time:** `INSERTS` shot 2 +2, shot 3 +1, shot 4 +4.5, shot 5 +2.5, shot 7 +1, shot 8 +1, shot 9 +1.5 (seconds on the v8 clock). Narration is not re-recorded or stretched; longest gap between takes 2.46 s.
  - **Order:** the ring gear lands after the flywheel disc is finished; a kit piece that sits on a voxel-built part lands after it.
  - **Sound:** each build has a bed of short ticks cut from the recordings of its own material, denser where more blocks land, in place of the synthetic grow-in pop; the landing hits are unchanged.
  - **Fixed from v13:** the intake runner's flange and bolt are in the frame; the EGG-SHAPED LOBES label no longer covers the lobe; the exhaust runner's mesh was inside out, so its whole outside was drawn as a hatched section.
  - **Checks:** `render/review_v14/` (cut_audit.md, pace_audit.md, camera_speed.txt).
  - **Known flaws:** the shot-12 kits build many parts at once; the outer ends of both runners run off the frame in shot 7; some light pieces are only a few pixels wide in the whole-engine views, so their highlight is hard to see.

- **2026-12-18, v13, from the user's note on v12:** "the assembly is animated with the part built in full, but then it gets cut away right after, because the film is showcasing the inside of the engine. I think it's enough to animate only the assembly that is visible when the part is in its cut state." Output `engine-four-stroke-v13.mp4`, 88.0 s (v12 89.5 s). The v12 files are `*.v12.*`. Where the shot sections above say a part lands whole and is cut on a beat, this note replaces them.
  - **Cause:** shots.v12.js `CUTS` (lines 154-157) landed the block, the head and the towers whole and cut them on their own beats (9.29, 16.53, 45.45 s); engine.v12.js (1039-1055) switched each cut on at that time and flew a solid slug out of each port. The schedule did not know the section, so pieces in the removed half had their own landings.
  - **Rule (shots.js `SECTION`, `HOUSING`, `inSection`):** every housing part is in its section shape from the frame it appears, at the bench too, until the closing reveal. A piece wholly on the camera side of its section plane is not built, not labelled and silent; the trains close up at the shared pace. engine.js checks the `HOUSING` table against the geometry at load and stops if they disagree.
  - **Pieces no longer built (they appear in the closing reveal):** near side plate, 2 of 4 head bolts, exhaust port tube, 1 of 2 bolts on each runner, near cam tower, its cap and its 2 bolts; the same ten in every shot-12 kit. The two port slugs and the five cut beats with their swishes are gone.
  - **Other build changes:** the intake port grows in like any other part; the near upper main shell goes on after the crank is seated (its saddle is not in the section, so in v12 it hung in the air); the near cap's two bolts end in the cap while the section is open.
  - **Whole-engine moment kept:** the closing reveal, 82.75-83.50 s (`CLOSE`): cut to whole, and never cut again. The opening engine is in section, as before.
  - **Time:** `INSERTS` shot 2 +0.5 (was +1.0), shot 3 and shot 8 none (were +0.5 each). `PACE` is unchanged.
  - **Voice:** no line mentions a cut or a whole part, nothing re-recorded, every take whole. The starts in `VO_AT` are now tied to the motion they describe. Longest gap between takes 2.31 s.
  - **Labels:** HEAD BOLTS "2 EACH SIDE" (was "4 · CROSS ORDER"), CAM CAP "2 BOLTS" (was CAM CAPS "4 BOLTS"), CAMSHAFT "IN ITS TOWER" (was "ON 2 TOWERS"), to match what is in the picture; MAIN BEARINGS points at the near bearing. Labels that jumped now keep one side and one row (`pin`): render/label_flips.mjs 0 (v12: 9).
  - **Checks:** `render/review_v13/` (cut_audit.md, pace_audit.md, camera_speed.txt); `render/cut_audit.mjs` is new.
  - **Known flaws:** the rear head bolt is hidden behind the casting as it goes in; the intake runner and its bolt still land off frame, and the shot-12 kits still land many parts at once (as in v12); the near main bearing stays in the picture without the plate that holds it, because the far one is hidden by the crank webs.

- **2026-12-18, v12, from the user's note on v11:** "the animation pace is not consistent, maybe because it is chasing the duration, so some animations get cut off or sped up too much." Output `engine-four-stroke-v12.mp4`, 89.5 s (v11 80.0 s). The v11 files are `*.v11.*`. Shot times in the sections above are on the v8 clock; film time = shots.js `toNew(v8)`.
  - **Cause:** the film clock was fixed at 80 s and every build had typed start and end times fitted into the slot left over (shots.v11.js `NB`, `BENCH`, `SLIDES`), while the camera glides kept their v8 times. The same kind of motion took different times, and 19 build motions were still running when the camera moved. Measured in `render/review_v12/pace_audit.md` (`render/pace_audit.mjs`).
  - **Fix: one pace rule (shots.js `PACE`).** Grow-in 6 / 7 / 8 frames (small / medium / large) and a 4-frame bounce; 3 frames from piece to piece, 5 for large ones; every bolt 14 frames at 22 degrees a frame (the plug, runner, tensioner and kit bolts too); travels .25 s + .8 s per 1000 px with a smoothstep; teeth and links 40 a second; 5 frames of rest before a move, a cut or the camera leaving; every crank speed change spread over .5 s. The schedule chains the motions, so no build has a typed length.
  - **Time added (shots.js `INSERTS`, whole beats):** shot 2 +1.0, shot 3 +0.5, shot 4 +3.5, shot 5 +2.0, shot 7 +1.0, shot 8 +0.5, shot 9 +1.0 s.
  - **Choreography changed:** the rod cap, its shell and its two bolts are fitted with the main caps as one train at the bottom of the stroke (was a rush after a half turn); the crank then makes one turn with the bang that stalls (shot 5); the pump in shot 4 is two up-and-down cycles instead of three; the exhaust valve train starts while the intake keepers go in, with the same moves in the same time; the front end slides to its new place in one move in shot 12 (was three).
  - **Voice:** every take whole and unstretched; `VO_AT` places L2b, L3a, L3b1, L4b, L5a, L5b, L8b and L9b on their picture. Longest gaps 2.42 s (L4b-L5a and L5a-L5b).
  - **Camera:** the v8 holds and drift; glides start after the last landing of their beat. Maxima: d 1.77 %, target 1.20 % of d a frame (v11 1.78 and 1.20).
  - **Sound:** all times from the new events; music level unchanged (MUSIC_DROP_DB 6.0), the last chord fades to silence at the final frame.
  - **Known flaws:** the pump runs at 411 deg/s against 250-360 elsewhere; the shot-12 kits still land many parts at once; the intake runner lands off frame (as in v8); the rings, keepers and cam-cap bolts stay small at the v8 framing.

- **2026-12-18, v11, from the user's note on v10:** "v10 is too long; the detail is fine, but the assembly does not need the camera to zoom on each small part one by one. Compact the video to about 80 s: keep the v10 detail, make the camera less dynamic, take the big picture and speed the assembly up." Output `engine-four-stroke-v11.mp4`, 80.0 s (v10 141.5 s, v8 80.0 s). The v10 files are `SCRIPT.v10.md`, `shots.v10.js` (engine.js unchanged), `audio/gen_sfx_v9.v10.py` and `audio/*.v10.*`.
  - **Timeline: no inserted windows.** shots.js `INSERTS` is empty, so film time is the v8 clock again (toNew / toOld are the identity); every v8 landing, cut, bench move, crank key, music cue and voice start is back at its v8 time. Small moves: the flywheel disc lands 24.5 (was 24.75); the piston leaves its bench 10.55 (was 10.5); the head is cut 15.3 (v9 rule: after its bolts).
  - **Voice:** every take whole and unstretched at its v8 start (the v10 moves of L2b, L4b, L5a are gone); one subtitle per take (shots.js `SUBS`). Longest gap between takes 1.45 s (L5b-L6, L9b-L10a).
  - **Builds, fast and inside their beat (shots.js `NB`, film time = v8 time), each with all its v10 pieces:** piston rings 9.55-10.49 (5 pieces, 0.3 s each, 0.16 s apart; shot 2, under L2b "Let's build one piece by piece"); head bolts 14.60-15.21 (cross order 1-4-2-3, 0.4 s each, 0.07 s apart; shot 3, under L3b1); main shells, crankshaft in 7 pieces (0.06 s apart), seat, lower shells, caps and 4 cap bolts 20.69-22.50 (cross order, 0.37 s each, 0.06 s apart; shot 4, under L4b "So a rod and crank make it spin"); rod shell, rod cap and 2 bolts 22.79-23.40 (crank pin at the top); flywheel disc, ring-gear band, 48 teeth (24.77-25.55, 60 a second), slide onto the flange 25.58-25.92, 6 bolts in star order 25.92-26.58 (shot 5, under L5a's end and L5b "So a flywheel keeps it turning"); exhaust spring, retainer, press, 2 keepers, release, bucket 34.45-35.45 (shot 7, under L7); cam caps and bolts 38.70-39.47 (shot 8, under L8b); crank sprocket 16 teeth 42.13-42.40 (60 a second), cam sprocket 32 teeth 42.62-43.12 (64 a second), cam-sprocket bolt 43.00-43.40 (shot 9, under L9a), then the chain link by link 43.4-45.6 as in v8. Moves in film time: crank seat `BENCH_F.crank` 21.56-21.76, flywheel slide `BENCH_F.flywheel` 25.58-25.92 (`FW_AT` 25.58), exhaust spring `SPRING_LOCK_F.E` 34.85-35.27.
  - **Camera: the v8 plan.** The v10 close build holds (`FR10`, render/solve10.mjs) and their glides are gone; shots.js `CAM10` is now the 13 v8 holds (one steady framing per beat on the whole sub-assembly, slow drift) with v8's smootherstep glides (`GLIDES11`). Three glides start later so a build that ends a beat finishes inside its hold: 15.0 -> 15.3 (head bolts), 23.23-24.43 -> 23.35-24.55 (rod-cap bolts; same 1.2 s), 26.17 -> 26.6 (flywheel bolts). 292 of 1920 frames differ from v8's camera, all inside those three glides and the holds beside them. render/frame.mjs --check (`render/review_v11/camera_speed.txt`): the same maxima as v8 (d 1.784 %/frame, target 1.199 % of d, az 0.157 deg, el 0.061 deg a frame; inside holds 0.191 % and 0.084 deg); every built piece lands at least 90 % inside the frame (exceptions as in v8: the runners and their nuts, and the pieces hidden behind the cut).
  - **Labels:** plain film-time spans again; the label of the part being built pops when its build starts, so it is the primary while it is built (PISTON RINGS 9.6, HEAD BOLTS 14.62, CONNECTING ROD 19.75, CRANKSHAFT 21.06, MAIN BEARINGS 21.65, ROD CAP 23.0, RING GEAR 24.45, FLYWHEEL 25.58, FLYWHEEL BOLTS 25.94, EXHAUST VALVE 34.5, VALVE SPRING 34.7, CAMSHAFT 38.75, CAM CAPS 38.95, CRANK SPROCKET 41.95, CAM SPROCKET 42.45, TIMING CHAIN 43.4); the v8 dim second CAM SPROCKET / CRANK SPROCKET labels are folded into one label each. The red `?` of shots 6-7 now ends 34.4 (was 35.5): at the v8 framing it covered the exhaust spring top while the keepers went in.
  - **Sound (audio/gen_sfx_v9.py):** the same recorded sounds per piece. Hits now crowd, so a landing drops 1.5 dB per neighbour within 60 ms (at most 4.5 dB), gear-tooth taps drop by their rate (-3 dB at 60 a second), each bolt drops 1.5 dB per other bolt turning at the same time (at most 4.5 dB), and the ratchet clicks of all bolts are thinned to one every 45 ms (45 -> 28 clicks). Music regenerated on the v8 grid, MUSIC_DROP_DB 6.0 unchanged (voice over music 16.0 dB, voice over sfx 10.7 dB in the speech regions). Mix -14.1 LUFS, true peak -1.1 dBFS.
  - **Checks:** audio/check_sync.py 29 takes, 0 out of bounds; determinism: 4 frames (5.0, 21.3 and 42.95 mid-build, 66.0) rendered twice, md5 equal; gen_sfx_v9.py run twice, sfx_raw.wav sha1 equal. Final file -14.1 LUFS, peak -1.4 dBFS (mux).
  - **Known flaws:** at the v8 framing the small builds are small: the piston rings build at the top edge of the frame (piston about 30 % of the width), the exhaust keepers and the cam-cap bolts are a few dozen pixels, the crank sprocket sits at the lower edge of the sprocket hold; the bolts turn only 0.33-0.4 of a turn (22 degrees a frame cap) with 2-3 ratchet clicks each; the rod cap is partly behind the crank web as in v8/v10; the intake runner and its nuts still land off frame (as in v8).

- **2026-12-18, v10 (this file), fix round on v9:** voice and subtitles out of step with the picture, labels naming the wrong part during the new builds, new builds framed too small. Output `engine-four-stroke-v10.mp4`, 141.5 s (v9 89.0 s).
  - **Cause of the drift:** v9 placed every take at F(v8 start) but windows opened mid-line (L2b, L3b1, L4b, L5a, L7, L8b), so a line kept talking over a build it did not describe and ended before its own picture returned; subtitles used a separate per-shot table. **Fix:** eight windows, each sitting in a gap between takes (shots.js `INSERTS`, `WS`); each window holds the glide in, the build at a close framing and the glide out. Every take starts at shots.js `VO` (v8 start through the windows, `VO_AT` overrides for L2b inside the rings window, L4b after the crank window, L5a after the rod-cap window); audio/gen_mix.py places each take whole, unstretched, at that film time (events_v3.json `vo`); subtitles are one cue per take from the same starts (shots.js `SUBS`). Check: audio/check_sync.py measures speech on/off in vo.wav against each cue and the window edges: 29 takes, 0 out of bounds, no take crosses a window edge.
  - **Windows (film time):** piston rings 10.4-16.9; head bolts 21.75-24.75; crankshaft, main shells, caps and bolts 29.95-38.95; rod shell, rod cap, rod bolts 41.5-49.0 (crank pin at the top, after the spin); ring gear, flywheel slide, flywheel bolts 51.0-59.0; exhaust spring, retainer, keepers, bucket 69.85-78.85; cam caps and bolts 81.77-89.27; sprocket teeth and cam bolt 93.45-104.45. Landings that belong to a window run in film time (shots.js `NB`, `BENCH_F`, `SPRING_LOCK_F`, `FW_AT`).
  - **Labels:** every label, big text and subtitle runs in film time (engine.js drawText via shots.js `filmSpans`); each window has its own label on the part being built (PISTON RINGS, HEAD BOLTS, CRANKSHAFT, MAIN BEARINGS, ROD CAP, RING GEAR, FLYWHEEL BOLTS, VALVE SPRING, CAM CAPS, CAM SPROCKET, CRANK SPROCKET); CONNECTING ROD and the old CRANKSHAFT/FLYWHEEL cards no longer cover a build.
  - **Camera:** shots.js `CAM10`: film-time holds with close framings solved per build (`FR10`, render/solve10.mjs), smooth trapezoid glides in the gaps. frame.mjs --check: max d 1.95 %/frame, 0 frames over 2 %, tgt 1.26 %d/frame, az 0.31 deg/frame, pos 2.17 %d/frame.
  - **Sound:** sfx and music follow the windows through events_v3.json; the flywheel hum weight starts at the flywheel landing (gen_sfx_v9.py `FW_T`). MUSIC_DROP_DB 6.0 unchanged. Mix -14.3 LUFS integrated, true peak -1.4 dBFS (file).
  - **Known flaws:** the film is 52 s longer, with VO silences of up to 9-11 s across the windows; main shells half hidden behind the crank webs; the rod cap is 45 % unhidden at the best angle; the exhaust spring is height-bound (45-52 % width); the intake runner and its nuts still land off frame (same list as v8).

- **2026-12-17, v9 (this file), from the user's notes on v8:** "besides the chain, can other parts be animated piece by piece? as many as possible"; every piece its own recorded sound.
  - **Timeline: 80.0 s -> 89.0 s.** Nine windows inserted into the v8 clock (shots.js `INSERTS`; the v8 clock stands still inside each window while the new build plays; every later landing, cut, camera hold and glide, label, subtitle, music cue and voice line moves by the windows before it; all windows are whole beats, so the music stays on the 120 bpm grid). v8 time -> seconds added: 0:10.40 piston rings +1.5; 0:14.65 head bolts +0.5; 0:21.00 crankshaft built up +1.0; 0:22.00 main-cap bolts +0.5; 0:23.30 rod-cap bolts +0.5; 0:25.03 ring-gear teeth +1.5; 0:25.60 flywheel bolts +0.5; 0:34.96 exhaust keepers +0.5; 0:39.40 cam-cap bolts +0.5; 0:42.95 sprocket teeth and cam-sprocket bolt +2.0. Film time = v8 time + every window before it (`toNew` / `toOld`). The voice is not cut or sped up: each take starts at its moved start; a take that runs across a window ends that much earlier against the picture, and its subtitle stays up through the window. The head now lands whole and is cut after its bolts (cut 0:17.3; v8 cut it at 0:14.25 before the bolts).
  - **Piece-by-piece builds (shots.js `NB`, film time):** piston rings 0:09.75-0:11.71: oil-ring expander, lower rail, upper rail, second ring, top ring, 0.4 s apart; each is spread open, slides down over the crown and snaps shut in its groove; the gaps end staggered. Head bolts 0:16.10-0:17.24, cross order 1-4-2-3: each bolt grows over its hole and turns down its thread (0.6 turn at 22 degrees a frame, the hex visibly turning), the last 2 frames a torque turn. Crankshaft 0:22.95-0:24.20: rear journal, rear web, rear counterweight, crank pin, front web, front counterweight, front journal (webs and counterweights are now separate pieces). Main-cap bolts 0:24.85-0:25.96 (cross), rod-cap bolts 0:26.65-0:27.44. Ring gear 0:29.12-0:30.42: 48 teeth one by one round the flywheel band. Flywheel bolts 0:31.05-0:32.44, star order 1-4-2-5-3-6 (seen from the crank-flange side). Exhaust valve keepers 0:40.96-0:41.41: with the spring pressed, the two keeper halves slide in from either side, then the spring is released onto them. Cam-cap bolts 0:45.70-0:46.49 (the two on the cut side). Sprocket teeth: crank sprocket 16 teeth 0:50.10-0:50.55, cam sprocket 32 teeth 0:50.50-0:51.30, then the cam-sprocket bolt 0:51.35-0:51.89, before the chain.
  - **Bearing shells:** each shell is now a half with its locating tab and an oil hole; the main bearings land as two halves (upper in the saddle 0:22.75, lower in the cap 0:24.60), the rod bearing the same (0:21.90 / 0:26.50).
  - **Not built piece by piece:** the intake keepers (the intake spring sits in the uncut half of the head, its top behind the pocket wall, so a slide there could not be seen: they keep their v8 landing), the two cam-cap bolts and the cap on the camera side of the cut (hidden), the runner bolts and the tensioner bolt.
  - **Sound (audio/gen_sfx_v9.py, recorded samples from ~/.claude/lemo/lemo-sfx):** every bolt a run of ratchet-wrench clicks (one per 30 degrees of turn, round-robin, pitch and level jitter, a little higher as it tightens), a light steel clunk for the torque and a small steel seat tick; every ring and rail a light spread tick, a faint scrape down the crown and a steel-clip snap; every keeper a tiny clip click; every gear tooth a steel tap cut from a workshop metal-tapping recording (round-robin, seeded jitter; the small crank sprocket pitched higher); the crank pieces and shells land in their own material (steel, bearing shell). Music bed unchanged at 6 dB down; voice over music 16.1 dB, voice over sfx 10.6 dB in the speech regions; -14 LUFS. The v8 file is `SCRIPT.v8.md`.

- **2026-12-17, v8 (`SCRIPT.v8.md`), from the user's review of `engine-four-stroke-v7.mp4`:** "the smallest components lack detail; in the reference the chain is very detailed and, when it appears, it is assembled link by link and sounds busy; lower the music."
  - **Chain:** 80 real roller-chain links (figure-8 inner and outer side plates, rollers, riveted pin heads; inner plates darker steel, outer plates bright steel), rollers seated in the sprocket gaps and moving with the crank (no texture slide). Built link by link 0:43.4-0:45.6 (about 36 links a second, each grows in over 4 frames as it slides onto the path), from the bottom of the crank sprocket up the slack side, over the cam sprocket and down the guide side; was a 0.75 s draw-on 0:43.5-0:44.25.
  - **Sprockets:** roller-chain tooth form (round roller seats, narrow tips; 16 and 32 teeth), the cam sprocket's teeth phased to the rollers; the crank sprocket gets a hub boss.
  - **Small parts:** bolts with a flat washer and a cut thread; split piston rings with their end gaps (staggered) and a three-piece oil ring (two rails, a slotted expander); circlips open with lugs; valve springs with closed end coils; a stepped retainer with a taper bore; keepers with a lip; spark plug with a threaded shell, sealing washer, hex with crimp collar, ribbed white ceramic insulator, terminal nut.
  - **Timeline (shot 9 only, film length unchanged):** tensioner lands 0:45.75 (was 0:44.25, swing 0:45.5-0:45.75); the crank stays still until 0:45.9 and turns twice by 0:48.5 (first bang 0:48.96, was 0:48.99); HALF SPEED and 2 : 1 show 0:45.9-0:48.5 (were 0:45.0-0:48.0); the shot-9 camera hold runs to 0:45.75 and its glide to shot 10 is 0:45.75-0:49.0 (was 0:44.5-0:49.0). Narration, subtitles and every other time are unchanged.
  - **Sound:** one recorded chain-link click per link (round-robin, pitch and level jitter; outer links add a quieter pin click); music bed 6 dB lower (voice over music 16 dB in the speech regions, was 10 dB); voice and sfx balance unchanged; -14 LUFS. The v7 file is `SCRIPT.v7.md`.

- **2026-12-17, v5 (this file), from the user's second review of `engine-four-stroke-v4.mp4`:** "the view to the object is too far; take this frame as an example (the piston, the rod and the two side plates fill the frame; parts cut off; the ROD label with a leader over the plate; the subtitle over the rod's big end); it is fine when some parts are cut off because the camera zooms on the object while explaining that part, and the label problem should not be a problem." The earlier note still holds (calm camera, steady shots, no aggressive zoom, no whips).
  - **Cause:** `render/frame.mjs --solve` (v4) fitted the union of everything a shot built, plus the part it attaches to, inside a safe box (x 60-1020, y 200-1060, less the text regions) for the whole shot, so d was fixed by the widest moment of the shot and the part being explained was small.
  - **Framing:** one hold per subject (the part being explained), solved to 0.84 of the frame width (height-bound where tall), centred on row 850; no safe box, no text regions, no label-overlap constraints (Production Setup, Camera (v5)). Glides of 1.2-4.8 s between subjects, arriving before the next part grows in.
  - **Labels:** placer removed; side and row come from the part's screen position (Production Setup, Camera (v5), Labels).
  - **Sound:** landing times unchanged; pans recomputed from the new screen x; same mix and -14 LUFS.
  - **Unchanged:** narration, subtitles, on-screen text content, part design, grow-in, colours, music, the 14 shots and their times. The v4 file is `SCRIPT.v4.md`.

- **2026-12-17, v4 (this file), from the user's review of `engine-four-stroke-v3.mp4`:** "the camera moves too fast and too aggressively; several changes from shot A to shot B look cut and broken; the camera must not zoom in and out aggressively, every assembled component must be shown steadily, the camera only drifting slowly left or right; the camera moves smoothly while the assembly can stay punchy; components appear by growing from a small object to full size."
  - **Camera:** per-shot holds with a slow drift and glides between them replace the v3 keys, whips, kicks, landing impacts and five hard cuts (Production Setup, Camera; each shot's Movement).
  - **Assembly:** every part grows in at its place; later moves (rod, valves, benches, chain, kit front end) slower and eased; landing times unchanged (Production Setup, Assembly; each shot's Visual).
  - **Sound:** grow pops added, camera whooshes removed; music plan, drop-outs, voice and -14 LUFS unchanged.
  - **Unchanged:** narration, subtitles, on-screen text content, part detail, colours, the 14 shots and their times. The v3 file is `SCRIPT.v3.md`.

- **2026-12-17, v3, from the user's notes on the delivered `engine-four-stroke.mp4`:** "the components need more detail and the assembly needs more detail, each assembly down to the smallest unit, and the sound effects and the camera should play too." v2 is kept as `SCRIPT.v2.md`.
  - **Narration, VO timing, subtitles and the 14-shot structure:** unchanged, word for word and frame for frame (the recorded voice is reused).
  - **Parts:** a parts table down to the smallest unit (50 sub-part types; 170 pieces in one cylinder, 395 in four), with colour, model size, what shows in the cut, the shot it lands in and a model-or-merge decision.
  - **Assembly:** shots 2-9 rewritten so each assembly is built from its pieces in order on the 0.25 s grid (kit snaps named where time is short); shot 12 lands three cylinders as kits; shot 1 ends on the engine coming apart into its 395 parts; shot 14 closes the cut cylinder by cylinder.
  - **Camera:** per-shot keys; single-cylinder distances 45-165 cm instead of 196-315 cm; push-ins, close-ups, tracks, whips, orbits, pull-backs, a truck and kicks, each with its reason in Composition.
  - **Sound:** an SFX family table and a timed SFX list per shot; music plan, both drop-outs and -14 LUFS unchanged.
  - **On-screen text:** 3 new labels and 6 second lines; label times moved to the new landings.
  - **Treatment:** the sound-design table in `TREATMENT.md` updated for the new foley (sections A, B, D, F, H).
- **2026-12-17, v2 (approved):** narration rewritten in our own words, 191 words at 80.0 s; problem-then-answer for every part; strokes as actions; ratio and Otto; sign-off. See `SCRIPT.v2.md`.
- **2026-12-17, earlier (v1):** see `SCRIPT.v1.md`.
