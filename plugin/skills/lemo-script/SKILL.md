---
name: lemo-script
description: Write or check the shot-by-shot production script (SCRIPT.md) for a Lemo-Opuscar film, after the treatment and before any look frame or page is built, then stop for the user's approval. Use when the user asks to "write the script", for a "production script", a "naskah" or a "shot list" for a film, when they bring a script of their own to check, and at step 3 (Script) of the library's Workflow (`AGENTS.md`). Not for building, animating, recording or rendering the film.
---

# lemo-script

A production script fixes, shot by shot, what is shown, said, written and heard before anything is built. It is a mandatory stop: no look frame, page or recording starts until the user has approved `SCRIPT.md`.

## Where things are

- `$LIB` is the Lemo-Opuscar library root: the path the lemo-opuscar skill's setup prints (`LIB=<path>`), or the repo root in a clone. When this skill runs on its own and there is no library yet, set it up first as the lemo-opuscar skill's step 1 says (its `SKILL.md`, in this plugin's `lemo-opuscar` skill folder).
- `templates/SCRIPT.md` and `formulas/` are in this skill's own folder, next to this file. Read them from there; never write a path to this skill's folder into a film's files.
- The project folder is the film's folder (`$LIB/AGENTS.md`, "Where things go").

## When it runs

- Workflow step 3 (Script) of `$LIB/AGENTS.md`: after `TREATMENT.md` is written, before Look.
- On its own, whenever the user asks for a script or brings one to check.

## Reads

1. The project's `TREATMENT.md` (structure, logline, arc, cue map) and the brief.
2. The style's `STYLE.md` (palette, light, camera grammar, type, native moves, pitfalls). Not `DEMO.md`: the treatment-first rule in `$LIB/AGENTS.md` still holds.
3. A formula from `formulas/` when one fits the film: a device or mechanism explainer ("how does X work") → `formulas/cutaway-mechanism.md`. Otherwise none. The header names the formula used, or `none`.
4. `$LIB/DIRECTOR.md` §7 for the reading-time rules.
5. The user's own script, when they bring one.

## Steps (you write the script)

1. Copy `templates/SCRIPT.md` to `<project>/SCRIPT.md`. Fill the header: formula, language, speech rate and its source (**Speech rates** below).
2. Fill **Production Setup** from the brief and the treatment.
3. Write the shot blocks in order, all thirteen fields each (`none` is allowed, a missing field is not). Timecodes sit on the treatment's cue-map bar grid, and they are the only place where each cut, key action and subtitle is timed: the treatment's cue map holds only tempo, bar grid, instrumentation and section boundaries. Every shot says why it is framed that way, in Composition or Visual. Write the fields in live-action terms (lens, light, move) where that is clearest; step 6 translates them.
4. Apply the formula's rules, if any. Paste its checklist (`## 11. Checklist` in `formulas/cutaway-mechanism.md`) under **Formula checklist** and tick each box the script satisfies, with the shot ids. A box that can only be checked later (a model sheet, a rendered frame) stays open, marked with the step that checks it; a box the script fails stays open and goes into **Known flaws**.
5. Build **Summary** and **Notes for editor** from the shot blocks. Never write them separately: they are views of the same shots.
6. Write **Script → In this style**: one row per distinct direction used in the shots (every lens, light, move and transition value, and every effect), the shots it appears in, and how this style renders it, quoting the `STYLE.md` section. Where the style cannot do a direction (transparency, lens blur, a fade the style forbids), say what replaces it. On-screen text and labels use the film's language even when the style's `STYLE.md` shows labels in another language: that language describes the demo (`$LIB/AGENTS.md`, "Style and story": "The language on screen is the film's too").
7. Write **Full narration**, then run the **Checks** and write the results table. Fix any failure in the shot blocks and rebuild steps 5-6 before showing it. A check that cannot pass is listed under **Known flaws**.
8. **Stop for approval.** Show the user the summary table, the full narration, the check results and the one or two points you are least sure about. Wait. Changes go back into the shot blocks, then steps 5-7 run again. On approval write `Approved: <YYYY-MM-DD>` in the header. Look does not start before that line is there.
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
| VO fits its shot | needed = words ÷ rate for the film's language (**Speech rates**) + 0.25 s per pause; needed at or under the shot's duration |
| On-screen text readable | each text held at least letters ÷ 15 + 1.5 s (Latin) or characters ÷ 4.5 + 1.5 s (CJK) after it lands; subtitles at least 1.8 s and spoken length + 0.6 s; a title card at least 4 s (`$LIB/DIRECTOR.md` §7) |
| Subject named early | the device or subject is spoken and on screen in the first 5 s (formula §4) |
| Practical use early | what it is for is said by 10 s (formula §5) |
| Hook | with a formula, its hook rule governs (cutaway-mechanism §3: a visible contrast with stakes in 0-3 s, frame 0 already moving); without one, something visible and specific in the first 3 s, frame 0 already moving |
| Every shot has a reason | Composition or Visual says why (`$LIB/DIRECTOR.md` §8) |
| Closing beat | a planned close exists, not a hard cut after the last line; with the cutaway formula, 4-5 s from the end of the last answer line with the title card held at least 4 s inside it (formula §10) |
| Fields complete | every shot has all thirteen fields |
| Translation complete | every direction in the shots has a row in **Script → In this style** |

"Formula" here is `formulas/cutaway-mechanism.md`. Subject named early, Practical use early and Hook apply to every explainer, with or without a formula. A film that is not an explainer (a story, a poem) records them as `n/a` with a one-line reason.

## Speech rates

State the rate in the script header with its source, then correct it from the recorded voice: the speech check in `$LIB/TECHNIQUE.md` §4 gives real word timings.

- Indonesian: 2.0-2.5 words/s for a film with silent pauses. *Synthesis* from measured 2.3-2.8 words/s over whole durations in popular Indonesian explainers (formula §9).
- English: about 2.2 words/s (130 wpm). *Assumption*: no measured source.
- Chinese: about 4 characters/s. *Assumption*: replace it with the measured rate after the first recording.

## Writes

`<project>/SCRIPT.md` only. Nothing in `styles/`, `core/` or this skill's folder.

## Subagents

Writing and checking the script is research-and-writing work: it goes to a subagent under the **Subagents** rules in `$LIB/AGENTS.md`. Brief it with the library root and project folder as absolute paths, this skill's folder, the files above and the report to return. The approval stop and the verdict on the script stay in the main session.
