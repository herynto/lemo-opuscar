# lemo-script Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a mandatory, structured production-script stage (`SCRIPT.md`, approved by the user) between the treatment and the build, shipped as a second plugin skill `lemo-script`.

**Root cause (from the spec):** the workflow has no production-script stage, so agents go from a prose treatment straight to code: `AGENTS.md:84-88` runs Treatment → Look with nothing in between, `DIRECTOR.md:51-52` asks for the shot list only in prose without narration, lighting, text, SFX or transition, and the only stop before the build is the opt-in storyboard (`AGENTS.md:77`, `:86`). Task 3 removes the cause (the mandatory Script step); Tasks 1-2 give it its content; Task 4 keeps the directory edition, which shares these guides, consistent.

**Architecture:** Three Markdown files under `plugin/skills/lemo-script/` (skill, template, first formula). The library guides (`AGENTS.md`, `DIRECTOR.md`) and the `lemo-opuscar` skill point at it. `tools/directory.py` copies the skill into the directory edition as `skills/lemo-script/` and rewrites the library's pointers to it.

**Tech Stack:** Markdown; Python 3 (`tools/directory.py`, `tools/release.py`); the `claude` CLI for `claude plugin validate`. There is no test suite: every task is verified with concrete commands.

**Spec:** `docs/superpowers/specs/2026-12-15-lemo-script-design.md` (read it whole before any task; sections are cited below by heading).

## Global Constraints

- All repo content in English. Field labels in the template are English; content an agent later writes into a script is in the film's language.
- Do not edit `core/`, `styles/`, any `STYLE.md` or demo.
- No file added by this plan may contain a home-folder path (`/Users/…`, `~/…` personal paths), a `/private/tmp` path, a secret, or the process words in `tools/release.py:176-177`. Do not write "Opus 5.5" or "LemoLab" in the new skill files (DIRECTOR.md §11 greps films for it).
- Shipped files must stand alone: they must not cite git-ignored files (`films/…`, `films/_research/…`) or agent memory notes. Those are sources for the author of this plan's tasks only. The spec's own citations of them stay in the spec.
- The four `EDITS` anchors in `tools/directory.py` must still match exactly once: `AGENTS.md:14` (EDITS `:69`), `AGENTS.md:34` (EDITS `:71`), `DIRECTOR.md:19` (EDITS `:74`), `DIRECTOR.md:118` (EDITS `:78`). Do not reword those lines.
- Every task ends with a commit whose message ends with a blank line, then `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push.
- Directory build output goes to `.release/directory/` (git-ignored, `.gitignore:50`); remove it with `rm -rf .release/directory` after each check. Dry-run output goes under `films/_scratch/` (git-ignored by `/films/`, `.gitignore:86`). Everything under `films/` exists only in the main checkout, not in a fresh worktree: an executor working in a worktree reads `films/…` sources and writes `films/_scratch/` through the main checkout's absolute path.
- Baseline (checked before writing this plan): `python3 tools/release.py check` ends with `✓ no files over 5 MB, no local paths, no secrets…` and prints many `! <slug>: no film …mp4 here` warnings, which are expected locally. `python3 tools/directory.py 1.1.0` ends with `✓ directory edition 1.1.0: 367 files…`. `claude plugin validate plugin/` passes with warnings; the built edition passes.

## Review Focus

- **The directory edition ships a dangling pointer.** `AGENTS.md` links `plugin/skills/lemo-script/SKILL.md`, which does not exist in the edition. Task 4 adds a build-time `die()` when any file in the edition still contains `plugin/skills/lemo-script`, so the build fails instead of shipping it.
- **A doc edit silently breaks an `EDITS` anchor.** Task 3 runs the directory build after its edits; a broken anchor stops the build at `tools/directory.py:170`.
- **The user brings their own script.** The skill must not rewrite narration or facts; Task 2's SKILL.md has a separate step list for this, and the dry run in Task 2 covers only the agent-written path, so the reviewer reads that branch by hand.
- **A non-explainer film** (story, poem): the subject/use/hook checks must be recorded `n/a` with a reason, not failed. Task 2 puts this rule in the Checks table of the template.
- **Script changed after approval.** Changes go back into the shot blocks and steps 5-7 rerun; DIRECTOR.md §11 (Task 3) lists any production-time deviation at delivery.

---

### Task 1: The cutaway-mechanism formula

**Files:**
- Create: `plugin/skills/lemo-script/formulas/cutaway-mechanism.md`

**Interfaces:**
- Consumes: nothing in the repo. Sources (local, git-ignored, read-only): `films/_research/reports/Cutaway Mechanism Explainer Formula.md` (344 lines, Indonesian; the spec cites its line ranges per section), `films/_research/research_notes/Cutaway Mechanism Explainer Formula/script_craft.md` and `youtube_shorts_teardown.md`, and the two project memory notes `cutaway-formula-feedback.md` and `explainer-films-name-the-subject.md` in the Claude Code memory folder for this repository. If the memory notes are not reachable, the spec's "Formula outline" items 3-10 already carry their content.
- Produces: the file path above, and a section **11. Checklist** with three groups of `- [ ]` tick boxes headed `Choose the topic`, `Write`, `Before render`. Task 2's SKILL.md tells the agent to copy that checklist into the script's Checks section.

- [ ] **Step 1: Write the formula.** Sections 1-12 exactly as the spec's "Formula outline (`formulas/cutaway-mechanism.md`)" lists them, in that order, as `## 1. When to use` … `## 12. Limits`. Pinned values to carry verbatim: 45-60 s; 9:16 or 16:9; hook 0-3 s; device spoken in the first or second sentence and on screen by 5 s, whole object visible by 5 s; practical use by 10 s; 2-3 hand moments, one before 10 s; frame 1080x1920 with text safe zone x 120-888, y 288-1248; 2-5 words per subtitle phrase; new information every 2-3 s in the hook and 3-5 s after; a small answer every 7-10 s; one "but" at 40-60 %; about 12 shots per 60 s; close 3-4 s. Section 2 gives two timing tables (45 s and 60 s) built from the report's structure. A short intro paragraph names the fitting library styles by gallery name and folder (Color-Coded Mechanism `precise-mechanism`, Line-Art Cutaway `hardcore-info`, Exploded Teardown `teardown`; with care Instruction Manual Art `instruction-manual`, Isometric Infographic `iso-infographic`) and says the formula is style-agnostic: `STYLE.md` wins on look.
- [ ] **Step 2: Label every rule.** Each rule ends with one label in italics: *evidence*, *correlation*, *creator advice*, *synthesis*, or *user judgement*, taken from the report's own rating. Rules that came from the two memory notes are *user judgement* (one review, not audience data). Say in the intro what each label means, in one line each.
- [ ] **Step 3: Leave out** view counts of named videos, dehumidifier-specific advice, the private style name `cutaway-mechanism-vertical`, any path into `films/`, and any memory-note name. Cite the research only as "an internal research review (2026)" in the Limits section.
- [ ] **Step 4: Verify.**
  - `grep -cE '^## (1[0-2]|[1-9])\. ' plugin/skills/lemo-script/formulas/cutaway-mechanism.md` → `12`
  - `grep -nE 'films/|_research|/Users/|~/|memory|cutaway-mechanism-vertical|Opus 5\.5|LemoLab' plugin/skills/lemo-script/formulas/cutaway-mechanism.md` → no output
  - `grep -c '\- \[ \]' plugin/skills/lemo-script/formulas/cutaway-mechanism.md` → at least 10
  - `python3 tools/release.py check 2>&1 | grep -E 'lemo-script|✗|✓'` → only the `✓ no files over 5 MB…` line (run after `git add`, since the check reads what git would commit).
- [ ] **Step 5: Commit** `plugin/skills/lemo-script/formulas/cutaway-mechanism.md` with message `feat(lemo-script): add the cutaway-mechanism script formula`.

### Task 2: The skill and its template, proven by a dry run

**Files:**
- Create: `plugin/skills/lemo-script/SKILL.md`
- Create: `plugin/skills/lemo-script/templates/SCRIPT.md`

**Interfaces:**
- Consumes: Task 1's formula path and its `## 11. Checklist`.
- Produces: skill name `lemo-script`; the template's thirteen per-shot field labels, exactly `Timecode`, `Duration`, `Shot type`, `Angle`, `Lens`, `Movement`, `Composition`, `Lighting`, `Visual`, `Transition`, `Narration (VO)`, `On-screen text`, `Sound/SFX`; the header line `Approved: … Formula: … Language: …`; the section headings `## Production Setup`, `## Shots`, `## Summary`, `## Notes for editor`, `## Script → In this style`, `## Full narration`, `## Checks`. Task 3's docs and Task 4's build refer to the skill by name and to `SCRIPT.md` by file name only.

- [ ] **Step 1: Write `templates/SCRIPT.md`** following the spec's "Template outline" block, in that order and with those labels. Decisions beyond the outline:
  - The header line also records `Speech rate: <n> words/s (or chars/s), <source: assumption | measured from recording>`.
  - `## Production Setup` keeps the outline's items as bullet labels, including `Visual method` (how the chosen style draws the film; the reference's live-action/3D line maps here); Colour language is a two-column table `| Element | Colour |`.
  - `## Shots` holds one example block `### Shot 01 · <name>` with every field present and a placeholder; a comment line says to copy it per shot and that a field may say `none` but never be missing.
  - `## Summary` uses exactly the columns `| Timing | Duration | VO | Visual | Shot / Angle / Move | Zoom & Light | On-screen text |`, and a comment that it is built from the shot blocks, never written separately (same for Notes for editor).
  - `## Notes for editor` has three sub-bullets: Pacing and transitions, SFX moments (by timecode), Continuity.
  - `## Script → In this style` uses `| Direction in the script | Shots | In this style (STYLE.md §) |`.
  - `## Checks` is a table `| Check | Result | Evidence |` pre-filled with the nine check names from the spec's "Checks" table, in its order, Result column `pass / fail / n/a`; below it a line saying subject/use/hook are `n/a` with a one-line reason for a non-explainer film; then `### Formula checklist` with a comment "paste the formula's checklist here, or write `none`"; then `### Known flaws` for checks that cannot pass.
  - No paths into `films/`, no example content from any real film.
- [ ] **Step 2: Write `SKILL.md`**, under 120 lines. Frontmatter `name: lemo-script`; `description` in one paragraph that triggers on "write the script", "production script", "naskah", "shot list", and on lemo-opuscar's Workflow step 3 (Script), and says it is not for building or rendering the film. Body sections, in this order, carrying the spec's "SKILL.md behaviour" content:
  1. **Where things are**: the library root is `$LIB` (the path the lemo-opuscar skill's setup prints; in a clone, the repo root); this skill's `templates/` and `formulas/` are in this skill's own folder. Never write a path to this skill's folder into a film.
  2. **When it runs**: Workflow step 3, after `TREATMENT.md`, before Look; or on its own when the user asks for a script.
  3. **Reads**: the spec's five items, with library files as `$LIB/DIRECTOR.md` §7 and the style's `STYLE.md`; not `DEMO.md`. Formula choice: a device or mechanism explainer → `formulas/cutaway-mechanism.md`; otherwise `none`, named in the header.
  4. **Steps (you write the script)**: the spec's eight steps. Step 3 pins timecodes to the treatment's cue-map bar grid and puts each shot's reason in Composition or Visual. Step 6's direction rows cover lens, light, move, transition and effect, and say what replaces a direction the style can't do. Step 8, the approval stop, shows the summary table, the full narration, the check results and the one or two least-sure points, then waits; approval is written as `Approved: <YYYY-MM-DD>` in the header.
  5. **Steps (the user brings a script)**: as in the spec: content unchanged, mapped onto the template's fields, gaps listed; the agent fills only picture details (lens, lighting, transition) and asks before touching narration or facts; then steps 6-8. "The user's text wins on content, `STYLE.md` wins on look."
  6. **Checks**: the spec's nine-row table (Check, Rule), with the reading-time numbers verbatim (letters ÷ 15 + 1.5 s Latin, characters ÷ 4.5 + 1.5 s CJK, subtitles ≥ 1.8 s and ≥ spoken length + 0.6 s, title card ≥ 4 s, 0.25 s per pause) and the n/a rule for non-explainers. Sources in this table cite only `$LIB/DIRECTOR.md` §7 and the formula, not the research or memory notes.
  7. **Speech rates**: Indonesian 2.0-2.5 words/s (synthesis from measured 2.3-2.8 words/s in popular explainers); English about 2.2 words/s (130 wpm, assumption); Chinese about 4 characters/s (assumption). Stated in the script header and corrected from the recorded voice (`$LIB/TECHNIQUE.md` §4 speech check).
  8. **Writes**: `<project>/SCRIPT.md` only; nothing in `styles/`, `core/` or this skill's folder.
  9. **Subagents**: writing and checking go to a subagent under AGENTS.md **Subagents**; the approval stop and the verdict stay in the main session.
- [ ] **Step 3: Static checks.**
  - `wc -l < plugin/skills/lemo-script/SKILL.md` → under 120
  - `head -4 plugin/skills/lemo-script/SKILL.md` shows `name: lemo-script`
  - `for f in 'Timecode' 'Duration' 'Shot type' 'Angle' 'Lens' 'Movement' 'Composition' 'Lighting' 'Visual' 'Transition' 'Narration (VO)' 'On-screen text' 'Sound/SFX'; do grep -qF "$f" plugin/skills/lemo-script/templates/SCRIPT.md || echo "missing $f"; done` → no output
  - `grep -rnE 'films/|_research|/Users/|Opus 5\.5|LemoLab' plugin/skills/lemo-script/` → no output
  - `claude plugin validate plugin/` → `✔ Validation passed` (warnings allowed, as at baseline) and its `❯ skills:` line names both `lemo-opuscar` and `lemo-script`; `ls plugin/skills` → `lemo-opuscar lemo-script`
- [ ] **Step 4: Dry run** (Success criteria 2-5). In a fresh subagent that has read only `plugin/skills/lemo-script/SKILL.md` and what it points to, run the skill for "how an air fryer works", style Color-Coded Mechanism (`styles/precise-mechanism/STYLE.md`), Indonesian, 9:16, about 50 s, using `films/air-fryer/TREATMENT.md` as the treatment. Output: `films/_scratch/lemo-script-dryrun/SCRIPT.md` (copy the treatment there first). Skip the approval stop; everything up to it must be done.
- [ ] **Step 5: Compare** (read-only references, git-ignored: `films/dehumidifier-60s/SCRIPT.md`, `films/air-fryer/SCRIPT.md`). Pass when all hold:
  - every Production Setup item of the reference (`films/dehumidifier-60s/SCRIPT.md:2-15`: target duration, format, tone at `:2-4`; visual method, lighting, audio at `:8-15`), every column of its table (`:19`) and every editor-note type (`:30-34`: pacing/transitions at `:31`, SFX by timecode at `:32-33`, continuity at `:34`) has a filled counterpart;
  - every `### Shot` block has all thirteen fields, each non-empty (`none` allowed): count `### Shot` blocks, then, inside the `## Shots` section only (`sed -n '/^## Shots/,/^## Summary/p'`), count each label in its field syntax as written in the template (e.g. `**Visual:**`), which must equal the block count; a bare `grep -c` over the whole file over-counts because the Summary header and Production Setup reuse `Duration`, `Visual`, `Angle`, `Lighting` and `On-screen text`;
  - the Checks table has a result in every row, and the formula's name, use and hook checks pass; the formula checklist is pasted and ticked;
  - shot type, angle, lens, lighting, transition and sound are present per shot (what `films/air-fryer/SCRIPT.md:7-17` lacked);
  - the `Script → In this style` table has a row for every lens, light, move and transition value used in the shots.
  Any failure that comes from the skill or template (an unclear step, a missing field), not from the dry-run agent's writing, is fixed in `SKILL.md` or `templates/SCRIPT.md`, and the dry run is repeated once. Record the comparison result in the task report, not in the repo.
- [ ] **Step 6: Commit** `SKILL.md` and `templates/SCRIPT.md` with message `feat(lemo-script): add the production-script skill and its template`. Leave `films/_scratch/` in place (ignored) for the reviewer.

### Task 3: Make the script stage mandatory in the guides

**Files:**
- Modify: `AGENTS.md:5-14` (routing table), `:73-77` (Brief), `:84-88` (Workflow), `:97` (Subagents)
- Modify: `DIRECTOR.md:44-55` (§4), new §4b after `:55`, `:114-131` (§11, incl. the Deliver list)
- Modify: `plugin/skills/lemo-opuscar/SKILL.md:12` (step 3)

**Interfaces:**
- Consumes: the skill name `lemo-script` and file `SCRIPT.md` from Task 2.
- Produces: the exact link text Task 4 rewrites: in `AGENTS.md` the routing row ``| Writing or checking the production script | [`plugin/skills/lemo-script/SKILL.md`](plugin/skills/lemo-script/SKILL.md) |``. Everywhere else in the library guides, name the skill as "the `lemo-script` skill" without a path, so the routing row is the only place the path appears in `AGENTS.md` and `DIRECTOR.md`.

- [ ] **Step 1: `AGENTS.md`.**
  - Routing table: insert the row above after the `Tool commands and flags` row (`:12`), so the owner-only row (`:14`, an EDITS anchor) stays last and unchanged.
  - Brief: add a bullet after the storyboard bullet (`:77`): "whether they have a script of their own (a production script or narration they wrote): the `lemo-script` skill then checks it instead of writing one;".
  - Workflow: insert step 3 **Script** with the spec's sentence ("Write `SCRIPT.md` with the `lemo-script` skill, or check the user's own. **Stop and wait for approval**, for every film."), renumber Look, Storyboard, Produce, Self-check to 4-7. Step 2 (`:84`) stays word for word.
  - Subagents `:97`: "the brief questions, the script approval, the storyboard stop and every other decision…".
  - Leave `:14` and `:34` byte-identical.
- [ ] **Step 2: `DIRECTOR.md`.**
  - §4: items 4 and 5 (`:51-52`) become one item 4: "**Shot list and beat sheet**: in `SCRIPT.md`, written after the treatment with the `lemo-script` skill (AGENTS.md, Workflow)." Renumber Cue map, Sound design table, Subtitle and title design to 5, 6, 7. The cue map text is unchanged.
  - Add `### 4b. The script` after §4's list, before `## 5. Prove the look`: three or four sentences: every film gets a shot-by-shot `SCRIPT.md` written with the `lemo-script` skill (or the user's own, checked by it); its timecodes sit on the cue map's grid; the user's approval is mandatory before the look frames, unlike the storyboard; any later change goes back into the script. Section numbers 5-13 unchanged.
  - §11: add a bullet after the "Not the demo again" bullet (`:118`, an EDITS anchor, unchanged): "Picture, voice and text match the approved `SCRIPT.md`; any change made during production is listed when you deliver."
  - §11 **Deliver** list: add a bullet `` `SCRIPT.md` (as approved, plus any production-time change noted); `` right after the `` `TREATMENT.md`; `` bullet (`:129`). Ruling: the Deliver list already names `TREATMENT.md`, so by consistency the approved `SCRIPT.md` is a deliverable too.
  - Leave `:19` and `:118` byte-identical.
- [ ] **Step 3: `plugin/skills/lemo-opuscar/SKILL.md:12`**: in step 3's closing list, "…the one round of questions, the treatment, the script (the `lemo-script` skill in this plugin, `$LIB/plugin/skills/lemo-script/SKILL.md`), production and delivery."
- [ ] **Step 4: Verify.**
  - `git diff -U0 AGENTS.md DIRECTOR.md | grep -E '^-' | grep -F -e 'Adding a style to the library' -e 'One exception: a style cut' -e 'edge-tts) and needs a connection' -e 'Before delivery, put your contact sheet'` → no output (no anchor line removed)
  - `grep -nE '^[0-9]\. \*\*' AGENTS.md | sed -n '1,7p'` shows Brief, Treatment, Script, Look, Storyboard, Produce, Self-check numbered 1-7
  - `grep -c 'plugin/skills/lemo-script' AGENTS.md DIRECTOR.md` → `AGENTS.md:1`, `DIRECTOR.md:0`
  - `python3 tools/directory.py 1.1.0 2>&1 | tail -1` → `✓ directory edition 1.1.0: …` (proves every EDITS anchor still matches once); then `rm -rf .release/directory`
  - `grep -c 'lemo-script' plugin/skills/lemo-opuscar/SKILL.md` → at least `1` (step 3 names the skill)
  - `python3 tools/release.py check 2>&1 | grep -E '✗|✓'` → only the `✓` line
- [ ] **Step 5: Commit** the three files with message `docs(workflow): add the mandatory script stage with lemo-script`.

### Task 4: Ship lemo-script in the directory edition

**Files:**
- Modify: `tools/directory.py` (constants near `:63`; `REUSE_ROOT` `:56-60`; `build()` `:160-178`; module docstring `:8-10`)
- Modify: `tools/directory/SKILL.md:12` (step 3)
- Modify: `MAINTAINING.md:84` ("Directory edition" paragraph, line 2 of that section)

**Interfaces:**
- Consumes: Task 3's routing-row link text; Task 2's files under `plugin/skills/lemo-script/`.
- Produces: in the built edition, `skills/lemo-script/SKILL.md`, `skills/lemo-script/templates/SCRIPT.md`, `skills/lemo-script/formulas/cutaway-mechanism.md`; no occurrence of `plugin/skills/lemo-script` anywhere under `.release/directory/`.

- [ ] **Step 1: Copy the skill.** Add `SCRIPT_SKILL = 'plugin/skills/lemo-script'`. In `build()`, next to the plugin-files block (`:172-178`), copy every git-tracked file under `SCRIPT_SKILL` (via `git ls-files -z -- plugin/skills/lemo-script`, same style as `tracked()`) to `skills/lemo-script/<path relative to SCRIPT_SKILL>` in `OUT`. Only tracked files, as the module docstring promises. `die()` if the list is empty or lacks `SKILL.md`.
- [ ] **Step 2: Rewrite the pointers.** Add a list `SCRIPT_REWRITES` of `(old, new)` pairs applied in the same walk loop as `SETUP_OLD` (`:160-166`), in order:
  1. ``[`plugin/skills/lemo-script/SKILL.md`](plugin/skills/lemo-script/SKILL.md)`` → ``the `lemo-script` skill (the second skill in this plugin)``
  2. `$LIB/plugin/skills/lemo-script/SKILL.md` → `the lemo-script skill's SKILL.md` (defensive; the library copy of the lemo-opuscar skill is not bundled today)
  3. `plugin/skills/lemo-script/` → `the lemo-script skill's folder/`
  The rewrite runs before `EDITS` and touches none of their anchors. After `check()`'s walk (or as its own pass before `check()`), `die()` when any text file under `OUT` still contains `plugin/skills/lemo-script`, naming the file.
- [ ] **Step 3: Licences.** In `REUSE_ROOT`, the CC-BY-NC-4.0 annotation's `path` becomes `["*.md", "skills/lemo-opuscar/*.md", "skills/lemo-script/**"]`. Update the module docstring (`:8-10`) to say the edition has two skills, `lemo-opuscar` and `lemo-script`.
- [ ] **Step 4: `tools/directory/SKILL.md:12`**: the same sentence as Task 3 Step 3 but with the edition's path: "…the treatment, the script (the `lemo-script` skill in this plugin, `<skill base directory>/../lemo-script/SKILL.md`), production and delivery." (In the edition, `skills/lemo-opuscar/` and `skills/lemo-script/` are siblings.)
- [ ] **Step 5: `MAINTAINING.md:84`**: after "its own `README.md`, `SECURITY.md` and `SKILL.md`", add "and a second skill, `lemo-script` (copied from `plugin/skills/lemo-script/`, with the library's links to it rewritten)".
- [ ] **Step 6: Verify.**
  - `python3 tools/directory.py 1.1.0 2>&1 | tail -1` → `✓ directory edition 1.1.0: 370 files…` (367 at baseline + 3)
  - `grep -rn 'plugin/skills/lemo-script' .release/directory` → no output
  - `ls .release/directory/skills .release/directory/skills/lemo-script` → `lemo-opuscar lemo-script`; `SKILL.md formulas templates`
  - `grep -n 'lemo-script' .release/directory/skills/lemo-opuscar/library/AGENTS.md .release/directory/skills/lemo-opuscar/SKILL.md` → the rewritten routing row, the Brief bullet, Workflow step 3 and the SKILL.md step 3, no repo paths
  - `grep -n 'lemo-script' .release/directory/REUSE.toml` → the annotation line
  - Negative check of the guard: temporarily append `plugin/skills/lemo-script/` to `plugin/skills/lemo-script/templates/SCRIPT.md`, `git stash`-free: run the build and expect `✗` naming that file; then `git checkout -- plugin/skills/lemo-script/templates/SCRIPT.md`. (The copy reads the working tree of tracked files, so the edit is picked up.)
  - `claude plugin validate .release/directory` → `✔ Validation passed`, with a `❯ skills:` line naming both skills
  - `python3 tools/release.py check 2>&1 | grep -E '✗|✓'` → only the `✓` line
  - `rm -rf .release/directory`; `git status --short` shows only the three modified files.
- [ ] **Step 7: Commit** `tools/directory.py`, `tools/directory/SKILL.md`, `MAINTAINING.md` with message `build(directory): ship lemo-script as a second skill in the edition`.
