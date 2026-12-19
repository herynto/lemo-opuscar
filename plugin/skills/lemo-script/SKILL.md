---
name: lemo-script
description: Write or check the shot-by-shot production script (SCRIPT.md) for a Lemo-Opuscar film, after the treatment and before any look frame or page is built, then stop for the user's approval. Use when the user asks to "write the script", for a "production script", a "naskah" or a "shot list" for a film, when they bring a script of their own to check, and at step 3 (Script) of the library's Workflow (`AGENTS.md`). Not for building, animating, recording or rendering the film.
---

# lemo-script

A production script fixes, shot by shot, what is shown, said, written and heard before anything is built. It is a mandatory stop: no storyboard, look frame, page or recording starts until the user has approved `SCRIPT.md`.

## Where things are

- `$LIB` is the Lemo-Opuscar library root: the path the lemo-opuscar skill's setup prints (`LIB=<path>`), or the repo root in a clone. When this skill runs on its own and there is no library yet, set it up first as the lemo-opuscar skill's step 1 says (its `SKILL.md`, in this plugin's `lemo-opuscar` skill folder).
- `templates/SCRIPT.md`, `formulas/` and `references/` are in this skill's own folder, next to this file. Read them from there; never write a path to this skill's folder into a film's files.
- The project folder is the film's folder (`$LIB/AGENTS.md`, "Where things go").

## When it runs

- Workflow step 3 (Script) of `$LIB/AGENTS.md`: after `TREATMENT.md` is written, before the storyboard.
- On its own, whenever the user asks for a script or brings one to check.

## Reads

1. The project's `TREATMENT.md` (structure, logline, arc, cue map) and the brief.
2. The style's `STYLE.md` (palette, light, camera grammar, type, native moves, pitfalls). Not `DEMO.md`: the treatment-first rule in `$LIB/AGENTS.md` still holds.
3. A formula from `formulas/` when one fits the film: a device or mechanism explainer ("how does X work") → `formulas/cutaway-mechanism.md`. Otherwise none. The header names the formula used, or `none`.
4. `$LIB/DIRECTOR.md` §7 for the reading-time rules.
5. The user's own script, when they bring one.
6. For a film narrated in Indonesian, `references/narration-id.md`: how Indonesian explainers actually talk, drawn from real transcripts. Write the narration from it and run its read-aloud checklist.

## Steps (you write the script)

1. Copy `templates/SCRIPT.md` to `<project>/SCRIPT.md`. Fill the header: formula, language, speech rate and its source (**Speech rates** below).
2. Fill **Production Setup** from the brief and the treatment.
3. Draft the narration first, as one spoken piece (**Narration flow** below), and read it aloud before cutting it into shots. Then write the shot blocks in order, all fourteen fields each (`none` is allowed, a missing field is not). Timecodes sit on the treatment's cue-map bar grid, and they are the only place where each cut, key action and subtitle is timed: the treatment's cue map holds only tempo, bar grid, instrumentation and section boundaries. Every shot says why it is framed that way, in Composition or Visual. Write the fields in live-action terms (lens, light, move) where that is clearest; step 6 translates them. Direct every VO line in **Delivery (VO)** (**Delivery** below): the recording is directed from it, so a line without it gets read flat.
4. Apply the formula's rules, if any. Paste its checklist (`## 11. Checklist` in `formulas/cutaway-mechanism.md`) under **Formula checklist** and tick each box the script satisfies, with the shot ids. A box that can only be checked later (a model sheet, a rendered frame) stays open, marked with the step that checks it; a box the script fails stays open and goes into **Known flaws**.
5. Build **Summary** and **Notes for editor** from the shot blocks. Never write them separately: they are views of the same shots.
6. Write **Script → In this style**: one row per distinct direction used in the shots (every lens, light, move and transition value, and every effect), the shots it appears in, and how this style renders it, quoting the `STYLE.md` section. Where the style cannot do a direction (transparency, lens blur, a fade the style forbids), say what replaces it. On-screen text and labels use the film's language even when the style's `STYLE.md` shows labels in another language: that language describes the demo (`$LIB/AGENTS.md`, "Style and story": "The language on screen is the film's too").
7. Write **Full narration**, each line followed by its delivery note in brackets, then run the **Checks** and write the results table. Fix any failure in the shot blocks and rebuild steps 5-6 before showing it. A check that cannot pass is listed under **Known flaws**.
8. **Stop for approval.** First make a listen draft: the **Full narration** spoken by the film's chosen voice (`$LIB/TECHNIQUE.md` §4), one take per shot line, joined with the planned pauses and no music, saved as `<project>/audio/narration_draft.wav`. It is for judging how the words sound, not the final recording. Run both take checks on it first (`$LIB/TECHNIQUE.md` §4): the words (`asr_check.py`) and the voice (`voice_check.py`: the same speaker in every take, no sag over the film). One take in another voice ruins the draft for the listener, however good the script. If the chosen voice can't run, use any engine that speaks the language and say which. Measure each line's real length in the draft: where a line no longer fits its shot, re-time the shots on the bar grid or trim words, so the script the user approves is timed to the voice that will speak it. Give the user its path: a narration is approved by ear, not by reading. Then show the user the summary table, the full narration, the check results and the one or two points you are least sure about. Wait. Changes go back into the shot blocks, then steps 5-7 run again. On approval write `Approved: <YYYY-MM-DD>` in the header. The storyboard (`$LIB/DIRECTOR.md` §4c), the next stop, does not start before that line is there.
9. **After approval.** Any later change goes back into `SCRIPT.md` first. A change to narration, on-screen text, facts or structure (shots added, cut or reordered) needs the user's approval again: show what changed and update the `Approved:` date. Timing-only nudges (a shot a few frames longer, a subtitle moved to the spoken word) keep the date and are listed at delivery (`$LIB/DIRECTOR.md` §11).

## Steps (the user brings a script)

The user's text wins on content, `STYLE.md` wins on look.

1. Copy `templates/SCRIPT.md` to `<project>/SCRIPT.md` and move the user's script into it unchanged in content: their narration, on-screen text, facts, numbers, order and timings, word for word. Keep their file too.
2. Map what they wrote onto the template's fields where they already have them. A field they wrote stays as they wrote it.
3. List every field they lack as a gap, shot by shot.
4. Fill gaps yourself only for picture details: lens, lighting, transition, and the like. Never change or add narration, on-screen text or facts without asking. When a line won't fit its shot, a fact looks wrong, or a formula rule clashes with their text, ask; if they keep it, record it under **Known flaws**.
5. Then steps 5-9 above.

## Checks

Run on every script before the approval stop; results go into the script's **Checks** table, with the evidence (numbers, shot ids). **Evidence rule:** the two measurable rows (VO fits its shot, On-screen text readable) record the computed numbers, each item as `needed vs held` seconds (or available), with the tightest items named; a row passes only when every item was computed and none is short. A bare "pass" is not evidence. Each subtitle line counts as an item.

| Check | Rule |
|---|---|
| VO fits its shot | needed = words ÷ rate for the film's language (**Speech rates**), scaled by the line's Delivery pace (slower ×1.15, faster ×0.9), + 0.25 s per pause, including every pause marked in Delivery; needed at or under the shot's duration |
| On-screen text readable | each text held at least letters ÷ 15 + 1.5 s (Latin) or characters ÷ 4.5 + 1.5 s (CJK) after it lands; subtitles at least 1.8 s and spoken length + 0.6 s; a title card at least 4 s (`$LIB/DIRECTOR.md` §7) |
| Narration flows | **Full narration** read aloud as one piece, without the picture, sounds like one person talking: every line follows from the one before (**Narration flow**); list each seam between lines and the word or idea that carries it; a seam carried by nothing is a failure |
| Spoken register | Indonesian films: the narration passes the read-aloud checklist in `references/narration-id.md`, item by item; other languages: `n/a` unless the skill has a reference for them |
| Subject named early | the device or subject is spoken and on screen in the first 5 s (formula §4) |
| Practical use early | what it is for is said by 10 s (formula §5) |
| Hook | with a formula, its hook rule governs (cutaway-mechanism §3: a visible contrast with stakes in 0-3 s, frame 0 already moving); without one, something visible and specific in the first 3 s, frame 0 already moving |
| Every shot has a reason | Composition or Visual says why (`$LIB/DIRECTOR.md` §8) |
| Closing beat | a planned close exists, not a hard cut after the last line; with the cutaway formula, 4-5 s from the end of the last answer line with the title card held at least 4 s inside it (formula §10) |
| Fields complete | every shot has all fourteen fields |
| Delivery directed | every shot with VO has a Delivery with all four parts (intent, stress, contour, pace and pauses); a question rises unless the note says why not; the turn and the answer line each carry a deliberate change from the line before (pitch, pace or a pause) |
| Translation complete | every direction in the shots has a row in **Script → In this style** |

"Formula" here is `formulas/cutaway-mechanism.md`. Subject named early, Practical use early and Hook apply to every explainer, with or without a formula. A film that is not an explainer (a story, a poem) records them as `n/a` with a one-line reason.

## Narration flow

A narration is one person talking, not a row of captions. Writing it shot by shot gives short, complete sentences that each stand alone, and the listener hears jumps: a question answered by a fact that doesn't sound like an answer, a new part named with no "and here".

- **Write it whole, then cut.** Draft the full narration as one monologue from the treatment's arc, read it aloud, then split it over the shots. Never write it line by line inside the shot blocks.
- **Every seam is carried.** Each line follows from the one before by a connective (in Indonesian: *jadi, karena, makanya, nah, tapi, terus, di sini, jawabannya*), an answer that echoes the question's words, or a reference back ("udara panas *itu*"). After a question, the next line answers it in words that sound like an answer.
- **Commas are pauses.** TTS engines pause at every comma, about 0.3-0.7 s. Put a comma only where a pause is wanted; a clause that should run on gets none.
- **Spoken, not written.** The register a person would use explaining at a kitchen table to a friend: particles and short clauses are fine, fragments that only work under a picture are not.
- **Subtitles follow the speech, not the reverse.** Cut subtitles at the speech's natural phrase breaks, and keep the voice continuous inside a thought: the + 0.6 s hold (`$LIB/DIRECTOR.md` §7) is met by holding a subtitle into the next phrase's first words or by showing two short phrases together, never by cutting the sentence into separate sentences with silences between them. Where the style's subtitle block has room for two lines, a subtitle may carry a whole short sentence; prefer that to cutting a sentence into pieces of three or four words. Silence is placed for the story (before the turn, the native move), not to fit subtitles.

## Delivery

How each VO line is spoken, written so the person or engine recording it can follow it without guessing. Write it in English (it is a direction, not film text); quote the stressed words in the film's language.

- **Intent:** what the line does to the viewer and the feeling under it, in two or three words (`curious, teasing`; `calm, certain`; `low, warning`). Not a bare "neutral".
- **Stress:** the one or two words that carry the line, quoted (`"sesendok"`). One stress per phrase; the accent word on screen and the stressed word usually match.
- **Contour:** the pitch shape: rising (a real question, a suspended "if…"), falling (a statement, an answer), level (a list, a setup that continues into the next line), or rise-fall.
- **Pace and pauses:** slower, normal or faster than the stated rate; pauses marked with `/` in the quoted line, with a length when it matters (`/ 0.4 s`).

The Production Setup's **VO voice** line sets the narrator's baseline (register, energy, distance from the mic); a shot's Delivery says only how its line moves from that baseline. Over the film the deliveries make an arc: the hook leans in, the explanation stays even, the turn darkens or slows, the answer resolves and drops. The arc is around the baseline, not a slide down from it: only the turn's one or two lines go slower or lower, and only a little. The turn is carried by the pause before it and its first word ("Tapi"), with the pitch at most 2-3 semitones under the baseline and the pace still normal; a turn read half an octave down sounds like a different, tired narrator, not a warning. The line after the turn is already on its way back up; the answer comes back up to the baseline energy and pace, and "drops" means the last line's final cadence, not a slower, quieter read. Calm intents (`content`, `settled`, `relieved`) in a row read as the narrator running out of energy: from the answer on, at least every other line keeps the hook's brightness. Two lines in a row with the same intent and contour are a flat read: change one, or say why.

The recording follows it (`$LIB/TECHNIQUE.md` §4): with an engine that takes an emotion or style prompt, the intent goes into the prompt; with one that clones a reference, pick the reference take closest to the intent; the pace sets the speed, the pauses become silences in the clip. A take that misses its Delivery's contour or stress is redone like a misread line.

## Speech rates

State the rate in the script header with its source, then correct it from the recorded voice: the speech check in `$LIB/TECHNIQUE.md` §4 gives real word timings.

- Indonesian: 2.0-2.5 words/s for a film with silent pauses. *Synthesis* from measured 2.3-2.8 words/s over whole durations in popular Indonesian explainers (formula §9). Human short-form narrators run faster (Kok Bisa? shorts: 2.9-3.4 words/s over whole durations, music included; `references/narration-id.md`), but a TTS voice may not: Higgs v3 "clear lighter" read a casual Indonesian script at **2.16 words/s** of speech (`films/air-fryer-v3` listen draft, 2026-12-16).
- **Plan with the voice's own rate.** When the film's voice has a measured rate, use it, not the language default. When it hasn't, plan at the low end and let the listen draft (step 8) set it.
- **Fit by structure, not by shrinking sentences.** The word budget is the voice's rate × the speaking time (the film minus its planned silences). When the narration runs over, first use the room up to the film's hard maximum, then cut a whole beat or sentence; never shorten every sentence to fit. A slow voice means fewer sentences, not shorter ones.
- English: about 2.2 words/s (130 wpm). *Assumption*: no measured source.
- Chinese: about 4 characters/s. *Assumption*: replace it with the measured rate after the first recording.

## Writes

`<project>/SCRIPT.md` only. Nothing in `styles/`, `core/` or this skill's folder.

## Subagents

Writing and checking the script is research-and-writing work: it goes to a subagent under the **Subagents** rules in `$LIB/AGENTS.md`. Brief it with the library root and project folder as absolute paths, this skill's folder, the files above and the report to return. The approval stop and the verdict on the script stay in the main session.
