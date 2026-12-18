# lemo-script: a production-script stage for films

Date: 2026-12-15. Status: design approved, not implemented.

## Goal

Add a production-script stage between the treatment and the build. A new plugin skill, `lemo-script`, writes (or checks) a shot-by-shot `SCRIPT.md` for every film, translates its live-action directions into the chosen style, runs a few mechanical checks, and stops for the user's approval before any look frame or page is built.

### Success criteria

1. Every film has an approved `SCRIPT.md` in its project folder before step "Look" starts. The approval is a mandatory stop, like the storyboard stop but not opt-in.
2. Every shot in that script carries all thirteen fields listed under **Template** (Timecode, Duration, Shot type, Angle, Lens, Movement, Composition, Lighting, Visual, Transition, Narration, On-screen text, Sound/SFX). A field may say `none`, never be missing.
3. The script ends with a **Script → In this style** table that maps every live-action direction it uses to how the style's `STYLE.md` renders it.
4. The checks under **Checks** are run and their results written into the script before it is shown to the user.
5. A script written for the air fryer topic with the skill is at least as complete, field for field, as `films/dehumidifier-60s/SCRIPT.md` (see **Verification**).
6. `python3 tools/directory.py <version>` and `python3 tools/release.py check` still pass.

## Root cause

The workflow has no production-script stage, so agents go from a prose treatment straight to code.

- `AGENTS.md:71-88` (Workflow) runs Brief → Treatment → Look → Storyboard (opt-in) → Produce → Deliver. Nothing between the treatment and the build fixes what is said, shown and heard in each shot.
- `DIRECTOR.md:44-55` (§4) asks the treatment for a shot list, but only in prose and only with framing, angle, move, duration and *why* (`DIRECTOR.md:51`). It has no per-shot narration, lighting, on-screen text, SFX or transition. Those are decided implicitly while coding.
- The storyboard (`DIRECTOR.md:64-66`) is the only stop before production, and it is opt-in (`AGENTS.md:77`, `AGENTS.md:86`), so by default nothing is approved before the build.

Evidence from the films (all git-ignored, kept locally):

- **Worked:** `films/dehumidifier/` and `films/dehumidifier-60s/`. The user supplied full scripts before the build: `films/dehumidifier/SCRIPT.md` has 28 shots, each with Timecode, Shot type, Angle, Lens, Movement, Composition, Lighting, Visual, Transition, Narration, On-screen text and Sound (`films/dehumidifier/SCRIPT.md:50-72` for shot 1), plus production notes (`:616-690`). The 60 s version (`films/dehumidifier-60s/SCRIPT.md`, identical to the user's own `naskah_video_cara_kerja_dehumidifier.md`) has a Production Setup header (target, format and tone at `:2-4`, the rest at `:8-15`), a seven-column table (`:19`) and notes for the editor (`:30-34`), including continuity such as the display reading going from 80 % to 50 %. The agent's brief then translated it into the style (`films/dehumidifier/BRIEF.md:50-64`, table at `:54`) and re-timed it against a speech rate (`:66-78`).
- **Weak:** `films/air-fryer/SCRIPT.md` is 19 lines, written by the agent: one table row per shot with a one-sentence Picture column and no shot type, angle, lens, lighting, transition or sound (`:7-17`). Build started about 41 minutes later with no storyboard. The user's review then found a weak hook, generic text, no hands, no closing and a cropped vertical frame (memory note `cutaway-formula-feedback`).
- **Reworked:** `films/air-fryer-cutaway/SCRIPT.md` (190 lines, per-beat blocks with VO, subtitles, display type, picture/camera, hands, sound) fixed all five problems (`films/air-fryer-cutaway/SELF-CHECK.md`, "The five problems from the review"). The difference was the script, not the drawing code.

The fix that removes the cause is a mandatory, structured script stage. A longer paragraph in `DIRECTOR.md` §4 would leave the stage optional and unchecked, which is how `films/air-fryer` happened.

## Non-goals

- No code tool in this change: the checks are done by the agent and written into the script. A `check_script.py` (word counts, field completeness) can follow once the format has settled.
- No change to `STYLE.md` files, `core/`, or any demo.
- No new storyboard behaviour: the storyboard stays opt-in and comes after Look.
- No per-platform publishing advice beyond what a formula needs for the script (safe zones, length).
- Not tied to the user's private style `cutaway-mechanism-vertical` in `~/.claude/lemo/lemo-my-styles/`: the formula names library styles only.
- No formulas besides the cutaway one in this change; the folder is made so more can be added.

## File layout

```
plugin/skills/lemo-script/
  SKILL.md                      the skill: when it runs, inputs, steps, checks, the approval stop
  templates/SCRIPT.md           the empty script: Production Setup, shot blocks, summary table, notes, translation, checks
  formulas/cutaway-mechanism.md the first formula: "how a device works", cutaway explainer, vertical or horizontal
```

- **`SKILL.md`**: frontmatter `name: lemo-script`; the description triggers on "write the script", "production script", "naskah", "shot list", and on the lemo-opuscar Workflow step 3. Body in English, under ~120 lines. It is the only place that says how the stage runs; `AGENTS.md` and `DIRECTOR.md` point to it.
- **`templates/SCRIPT.md`**: the skeleton the agent copies into the project folder and fills in. Field labels in English; the content written into it is in the film's language (decision 9).
- **`formulas/cutaway-mechanism.md`**: an English distillation of `films/_research/reports/Cutaway Mechanism Explainer Formula.md` (git-ignored, in Indonesian) and its notes in `films/_research/research_notes/Cutaway Mechanism Explainer Formula/` (`script_craft.md`, `youtube_shorts_teardown.md`), plus the two feedback notes. It is the first time this material enters the repo.

Both plugin manifests need no change: `.claude-plugin/marketplace.json` points at `./plugin`, and Claude Code finds every folder under `plugin/skills/`, so `lemo-script` ships with the existing `lemo-opuscar` plugin.

## SKILL.md behaviour

**Runs** as Workflow step 3, after `TREATMENT.md` and before Look. Also on its own when the user asks for a script.

**Reads:**
1. The project folder's `TREATMENT.md` (structure, logline, arc, cue map) and the brief.
2. The style's `STYLE.md` (palette, light, camera grammar, type, native moves, pitfalls). Not `DEMO.md` (AGENTS.md "Treatment first" still holds).
3. A formula from `formulas/` when one fits the film's genre (today: a device or mechanism explainer → `cutaway-mechanism.md`). The skill names the formula it used in the script header, or says `none`.
4. `DIRECTOR.md` §7 for the reading-time rules (`DIRECTOR.md:81-86`).
5. The user's own script, when they bring one.

**Steps (agent writes the script):**
1. Copy `templates/SCRIPT.md` to `<project>/SCRIPT.md`.
2. Fill **Production Setup** from the brief and the treatment.
3. Write the shot blocks in order. Shot timecodes sit on the treatment's bar grid (cue map, `DIRECTOR.md:53`). Every shot states its reason in Composition or Visual ("why this framing").
4. Apply the formula's rules, if any, and tick its checklist inside the script.
5. Build the summary table and **Notes for editor** from the blocks (never write them separately: they are views of the same shots).
6. Write the **Script → In this style** table: one row per distinct live-action direction used (lens, light, move, transition, effect), with the shots it appears in and how this style renders it, quoting the `STYLE.md` section. Where the style cannot do a direction, say what replaces it (pattern: `films/dehumidifier/BRIEF.md:54-64`).
7. Run the **Checks** and write the results table into the script. Fix any failure before showing it; a check that cannot pass (the user's fixed line, say) is listed as a known flaw.
8. **Stop for approval.** Show the user the summary table, the full narration, the check results and the one or two things you are least sure about. Wait. Changes go back into the shot blocks, then steps 5-7 run again. Approval is recorded at the top of `SCRIPT.md` with the date.

**Steps (the user brings a script):** do not rewrite it. Copy it to `<project>/SCRIPT.md` unchanged in content, map it onto the template's fields where it already has them, list fields it lacks as gaps (filled by the agent only for picture details: lens, lighting, transition; never narration or facts without asking), then steps 6-8. The user's text wins on content, `STYLE.md` wins on look (as `films/dehumidifier/BRIEF.md:50-52`).

**Writes:** `<project>/SCRIPT.md` only. Nothing in `styles/`, `core/` or the skill folder.

**Subagents:** writing and checking the script is research-and-writing work, so it goes to a subagent under the AGENTS.md **Subagents** rules; the approval stop and the verdict stay in the main session.

## Template outline (`templates/SCRIPT.md`)

```
# <Title>: production script
Approved: <date, or "not yet">   Formula: <file or none>   Language: <film language>

## Production Setup
Target duration · Format and aspect (with frame size and fps) · Tone · Visual method (how this style draws the film) · Colour language (table: element → colour) ·
Lighting (key/fill/rim or the style's equivalent) · Audio: VO voice, BGM genre and tempo, SFX palette

## Shots
### Shot NN · <name>
- Timecode: mm:ss.s-mm:ss.s        - Duration: n.n s
- Shot type:                       - Angle:
- Lens:                            - Movement:
- Composition:   (includes the reason for this framing)
- Lighting:
- Visual:        (what happens, in order)
- Transition:    (into the next shot)
**Narration (VO):** "…"  (word count · seconds at the stated rate)
**On-screen text:** `…`  (type role: display / label / tag / subtitle; in at, out at)
**Sound/SFX:** …

## Summary
| Timing | Duration | VO | Visual | Shot / Angle / Move | Zoom & Light | On-screen text |

## Notes for editor
Pacing and transitions · SFX moments (by timecode) · Continuity (props, readouts, e.g. a display reading 80 % → 50 %)

## Script → In this style
| Direction in the script | Shots | In this style (STYLE.md §) |

## Full narration
(one block, for the recording and the speech check)

## Checks
| Check | Result | Evidence |
```

The summary columns copy `films/dehumidifier-60s/SCRIPT.md:19` so a script reads the same whether the user or the agent wrote it.

## Formula outline (`formulas/cutaway-mechanism.md`)

Style-agnostic. Fits styles whose `STYLE.md` can cut a device open; from `styles/README.md:86-91`: Color-Coded Mechanism (`precise-mechanism`), Line-Art Cutaway (`hardcore-info`), Exploded Teardown (`teardown`), and with care Instruction Manual Art (`instruction-manual`) and Isometric Infographic (`iso-infographic`). Every rule is labelled as in the report: *evidence* (platform statement, measured), *correlation*, *creator advice*, *synthesis*, or *user judgement* (one review, not audience data). Sections:

1. **When to use.** One device, one question ("how does X work"), 45-60 s, vertical 9:16 or 16:9.
2. **Structure with times** for 45 s and 60 s: hook 0-3, promise and use 3-10, step 1, core mechanism (with 2-3 s silent), "but…", answer, close (report `:52-66`, synthesis).
3. **Hook within 3 s, with contrast and stakes:** two things visible at once that matter to the viewer ("a spoon of oil vs a pan of oil"); one big display word on the beat; the mechanism question may follow, never alone (report `:90-98`; user judgement).
4. **Name the device:** spoken in the first or second sentence and on screen by 5 s, the whole object visible by 5 s; "this machine" only after (report `:70-78`; memory `explainer-films-name-the-subject`). Test: read the first two sentences without picture; the listener can name the device.
5. **Practical use by 10 s:** the problem it solves, shown where it is used; the last line returns to it with a checked claim, not a summary of steps (report `:80-88`).
6. **Hands showing use:** 2-3 moments (load, set, empty or clean), one before 10 s; a hand model sheet approved first; a poor hand shot is cut, not shipped (report `:100-106`).
7. **Full-bleed vertical framing:** the picture fills 1080x1920, text stays in the safe zone x 120-888, y 288-1248; tall parts are followed by pan or pull back, never shrunk to a band (report `:108-115`, `:205`).
8. **Display type with snap entry:** condensed display face (the style's own if it has one), one accent word per screen, scale or snap on the beat, labels grow from their part on a leader, subtitles fixed, 2-5 words per phrase; no flat top-left text block with a wipe (report `:167-178`).
9. **Middle:** new information every 2-3 s in the hook and 3-5 s after; a small answer every 7-10 s; one "but" at 40-60 %; about 12 shots per 60 s (report `:157-161`, correlation).
10. **Close, 3-4 s, back to frame 0:** whole device again, one practical takeaway line, title and series card, last frame flows into frame 0 (report `:182-190`).
11. **Checklist** (choose topic / write / before render), translated from report `:270-306`, as tick boxes the skill copies into the script's Checks.
12. **Limits:** no first-hand retention data for this genre; timings are synthesis to test, not proven (report `:324-338`).

Not carried over: view counts of named videos, the dehumidifier-specific advice, and the private style name.

## Checks

Run on every script before the approval stop; results go into the script's **Checks** table.

| Check | Rule | Source |
|---|---|---|
| VO fits its shot | words ÷ shot duration at or under the rate for the film's language, plus 0.25 s per pause | rates below |
| On-screen text readable | each text held at least letters ÷ 15 + 1.5 s (Latin) or characters ÷ 4.5 + 1.5 s (CJK) after it lands; subtitles at least 1.8 s and spoken length + 0.6 s; a title card at least 4 s | `DIRECTOR.md:82-84` |
| Subject named early | the device or subject is spoken and on screen in the first 5 s | memory `explainer-films-name-the-subject`; report `:74-75` |
| Practical use early | what it is for is said by 10 s | report `:82` |
| Hook | something visible and specific in the first 3 s, frame 0 already moving | report `:60`, `:94` |
| Every shot has a reason | Composition or Visual says why | `DIRECTOR.md:51` |
| Closing beat | a planned close exists (not a hard cut after the last line) | report `:182-190`; memory `cutaway-formula-feedback` |
| Fields complete | every shot has all thirteen fields | this spec |
| Translation complete | every direction in the shots has a row in **Script → In this style** | this spec |

The "subject named", "practical use" and "hook" rules apply to every explainer, with or without a formula; a non-explainer film (a story, a poem) records them as `n/a` with a one-line reason.

**Speech rates** (stated in the script header, then corrected from the recorded voice; TECHNIQUE.md §4's speech check gives real word timings):

- Indonesian: 2.0-2.5 words/s for a film with silent pauses. *Synthesis* from the report (`:68`), which measured 2.3-2.8 words/s over whole durations in popular Indonesian explainers.
- English: about 2.2 words/s (130 wpm). *Assumption*: the starting rate used in `films/dehumidifier/BRIEF.md:68`; no measured source in the repo.
- Chinese: about 4 characters/s. *Assumption*, no source in the repo; replace it with the measured rate after the first recording.

## Doc changes

The edits to `AGENTS.md` and `DIRECTOR.md` keep the exact sentences that `tools/directory.py` `EDITS` replaces (`tools/directory.py:68-128`): in `AGENTS.md` the "Adding a style" row (`AGENTS.md:14`, EDITS `:69`) and the "One exception: a style cut from real material…" sentence (`AGENTS.md:34`, EDITS `:71`); in `DIRECTOR.md` the edge-tts sentence (`DIRECTOR.md:19`, EDITS `:74`) and " Before delivery, put your contact sheet next to the demo poster…" (`DIRECTOR.md:118`, EDITS `:78`). None of the edits below touch them; the build stops if one does (`tools/directory.py:170`).

**`AGENTS.md`**
- Routing table: a row "Writing or checking the production script | [`plugin/skills/lemo-script/SKILL.md`](plugin/skills/lemo-script/SKILL.md)".
- Workflow (`:71-88`): insert step 3 **Script** ("Write `SCRIPT.md` with the lemo-script skill, or check the user's own. **Stop and wait for approval**, for every film."), renumber Look, Storyboard, Produce, Deliver to 4-7. Brief (`:73-82`) gains "whether they have a script of their own".
- Subagents (`:97`): "the brief questions, the script approval, the storyboard stop…".

**`DIRECTOR.md`**
- §4 (`:44-55`): items 4 and 5 (`:51-52`: shot list, beat sheet) become one line: "Shot list and beat sheet: in `SCRIPT.md`, written after the treatment with the lemo-script skill (AGENTS.md, Workflow)." The cue map stays in the treatment, since the script's timecodes sit on its grid.
- New short §4b "The script" (or a paragraph at the end of §4): approval is mandatory; point to the skill. Section numbers after it unchanged.
- §11 (`:114-134`): add "Picture, voice and text match the approved `SCRIPT.md`; any change made during production is listed", and add `SCRIPT.md` to the **Deliver** list after `TREATMENT.md` (`:129`).

**`plugin/skills/lemo-opuscar/SKILL.md`** step 3: "…the treatment, the script (the `lemo-script` skill in this plugin, `$LIB/plugin/skills/lemo-script/SKILL.md`), production and delivery." `$LIB` is a sparse clone in skill mode that includes `plugin/`, so the path resolves.

**`tools/directory/SKILL.md`** (the directory edition's copy): the same sentence, with the edition's path.

## Directory edition

`tools/directory.py` bundles only the paths in `KEEP` (`:22-24`) and writes one skill, `skills/lemo-opuscar/` (`:175-178`). `plugin/` is not in `KEEP`, so without changes the edition would ship `AGENTS.md` pointing at a missing file. Changes:

1. Copy `plugin/skills/lemo-script/` to `skills/lemo-script/` in the edition (next to `:175-178`), so it is a second skill there too.
2. Rewrite the path in the bundled guides the way `SETUP_OLD` is rewritten (`:63`, `:165-166`): `plugin/skills/lemo-script/` → a wording that names the skill (for example "the lemo-script skill's folder"), since the edition's `$LIB` is a copy at `~/.lemo-opuscar` with no fixed path to the plugin.
3. `REUSE_ROOT` (`:43-61`): add `skills/lemo-script/**` to the CC-BY-NC-4.0 annotation for its Markdown.
4. `check()` (`:239-260`) covers the new files already (personal info, local paths, size, 512-file cap; three files added).
5. `MAINTAINING.md:84` ("Directory edition"): mention the second skill.

## Verification

1. `python3 tools/directory.py 1.1.0` (any `X.Y.Z`, `:150`; 1.1.0 = new feature per `MAINTAINING.md:89`): builds into `.release/directory/` and must end with `✓ directory edition`. Then grep the output for `plugin/skills/lemo-script` (expect none) and check `skills/lemo-script/SKILL.md` exists.
2. `python3 tools/release.py check`: no local paths, secrets or process wording in the new files (`tools/release.py:38`, `:176-178`). The formula must not contain home-folder paths or the Indonesian/Chinese process words the check lists.
3. `claude plugin validate plugin/` (and the built edition): both skills found.
4. **Dry run.** In a scratch project, run the skill for "how an air fryer works" in Color-Coded Mechanism, Indonesian, 9:16, ~50 s, with the treatment from `films/air-fryer/TREATMENT.md`. Compare the result with `films/dehumidifier-60s/SCRIPT.md`: every column of its table (`:19`) and every Production Setup item (`:2-15`) and editor note type (`:30-34`) has a filled counterpart; every shot has all thirteen fields; the Checks table is filled; the formula's name, use and hook checks pass. Also compare with `films/air-fryer/SCRIPT.md`: the new script must cover what its 19 lines lacked (shot type, angle, lens, lighting, transition, sound per shot).

## Risks

- **Directory packaging:** forgetting step 1-2 above ships a dangling pointer; the build doesn't fail on a missing link by itself, only on a changed `EDITS` anchor. The plan adds a build-time guard that stops the build when any edition file still contains `plugin/skills/lemo-script`; Verification step 1's grep checks it too.
- **Two shot lists:** if `DIRECTOR.md` §4 keeps its shot list, agents write it twice and the two drift. The doc change removes it from the treatment.
- **Extra stop slows every film.** Mitigated by showing a compact summary, not the full script; the user can approve in one reply.
- **Live-action vocabulary in a flat style:** "lens 35 mm" or "rim light" may push agents toward effects a style forbids. The translation table is mandatory and `STYLE.md` wins on look.
- **Speech rates for English and Chinese are assumptions.** They are marked so, and corrected from the first recording.
- **Formula evidence is thin:** the report itself rates most timings as synthesis and the user rated one formula film worse (memory `explainer-films-name-the-subject`). The formula keeps the labels so agents don't treat it as proven.
- **Research stays git-ignored:** shipped files never cite git-ignored `films/` paths or agent memory notes; the formula names its source only as "an internal research review (2026)" in its Limits section. Readers see only the distilled rules, so the formula must stand alone.
