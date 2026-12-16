# <Title>: production script

Approved: <YYYY-MM-DD, or "not yet">   Formula: <formula file, or none>   Language: <film language>
Speech rate: <n> words/s (or chars/s), <source: assumption | measured from recording>

<!-- Labels stay in English. Everything you write into the fields is in the film's language. -->

## Production Setup

- **Target duration:** <seconds, and the hard maximum if there is one>
- **Format and aspect:** <9:16 or 16:9 or …, frame size in px, fps>
- **Tone:** <three or four words>
- **Visual method:** <how this style draws the film: medium, line, shading, how a device is opened, what stands in for live action or 3D>
- **Colour language:**

  | Element | Colour |
  |---|---|
  | <element, e.g. hot air> | <colour name and hex from STYLE.md> |

- **Lighting:** <key / fill / rim, or the style's equivalent (flat fills, glow, shading mode); what changes between sections>
- **Audio:**
  - VO voice: <engine and voice, or the user's recording; the baseline delivery: register, energy, distance from the mic>
  - BGM: <genre, tempo in BPM, where it drops>
  - SFX palette: <the few sound families the film uses>

## Shots

<!-- Copy this block once per shot, in order. Every field is present in every block: a field may say `none`, never be missing.
     Timecodes sit on the treatment's cue-map bar grid; they are the only timing of each cut, key action and subtitle. Composition or Visual says why the shot is framed this way. -->

### Shot 01 · <name>

- **Timecode:** <mm:ss.s-mm:ss.s>
- **Duration:** <n.n s>
- **Shot type:** <extreme wide / wide / full / medium / close / extreme close / insert>
- **Angle:** <eye level / high / low / top-down / side / three-quarter / dutch>
- **Lens:** <wide / normal / long, or mm equivalent; or none>
- **Movement:** <static / push / pull / pan / tilt / track / orbit / crane / zoom; start → end>
- **Composition:** <where the subject sits, what is in front and behind, and why this framing>
- **Lighting:** <the light in this shot, in live-action terms or the style's own>
- **Visual:** <what happens, in order>
- **Transition:** <into the next shot: cut / match cut / push-through / dissolve / … ; or none for the last shot>
- **Narration (VO):** "<line>" (<n> words · <n.n> s at the stated rate; or none)
- **Delivery (VO):** <intent; stress "<word>"; contour rising / falling / level / rise-fall; pace slower / normal / faster, pauses marked / in the line; or none when there is no VO>
- **On-screen text:** `<text>` (<display / label / tag / subtitle>; in at <mm:ss.s>, out at <mm:ss.s>; or none)
- **Sound/SFX:** <ambience, foley, music state, accents on which beat>

## Summary

<!-- Built from the shot blocks, one row per shot; never written separately. Rebuild it after every change to the blocks. -->

| Timing | Duration | VO | Visual | Shot / Angle / Move | Zoom & Light | On-screen text |
|---|---|---|---|---|---|---|
| <mm:ss-mm:ss> | <n s> | "<line>" | <Visual, short> | <Shot type / Angle / Movement> | <Lens or zoom / Lighting> | <On-screen text> |

## Notes for editor

<!-- Built from the shot blocks too; never written separately. -->

- **Pacing and transitions:** <where the film speeds up and slows down, the breath, how the transitions carry the viewer>
- **SFX moments (by timecode):** <mm:ss.s: the sound and what it marks>
- **Continuity:** <props, readouts, colours or positions that must stay consistent or change in a set way, e.g. a reading going from one value to another>

## Script → In this style

<!-- One row per distinct direction used in the shots: every Lens, Lighting, Movement and Transition value, and every effect.
     Quote the STYLE.md section. Where the style cannot do a direction, say what replaces it. STYLE.md wins on look. -->

| Direction in the script | Shots | In this style (STYLE.md §) |
|---|---|---|
| <e.g. rim light> | <01, 04> | <how this style renders it, or what replaces it; §n> |

## Full narration

<!-- Every VO line in order, as one block, for the recording and the speech check, each followed by its Delivery in brackets. Total words and seconds at the stated rate. -->

<narration>

## Checks

<!-- Evidence for VO fits its shot and On-screen text readable: every item as needed vs held seconds, tightest named. Pass only when all were computed and none is short. -->

| Check | Result | Evidence |
|---|---|---|
| VO fits its shot | pass / fail / n/a | |
| On-screen text readable | pass / fail / n/a | |
| Subject named early | pass / fail / n/a | |
| Practical use early | pass / fail / n/a | |
| Hook | pass / fail / n/a | |
| Every shot has a reason | pass / fail / n/a | |
| Closing beat | pass / fail / n/a | |
| Fields complete | pass / fail / n/a | |
| Translation complete | pass / fail / n/a | |

For a film that is not an explainer (a story, a poem), Subject named early, Practical use early and Hook are `n/a`, each with a one-line reason in Evidence.

### Formula checklist

<!-- paste the formula's checklist here, or write `none` -->

### Known flaws

<!-- Checks that cannot pass (a fixed line from the user, say), each with why; or none -->
