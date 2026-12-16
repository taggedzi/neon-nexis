# GitHub #81 — Site level advanced difficulty control

Status: Done

An admin needs to set enemy count, health, damage, speed, wave gap, and the
ramp for Easy, Medium, Hard, and Hardcore before the site is published. See
[GitHub #81](https://github.com/taggedzi/neon-nexis/issues/81) and
[the admin instructions](../site-difficulty.md).

## Acceptance criteria

- [x] `js/site-difficulty.js` sets enemies, health, damage, speed, wave gap, and
      ramp for the four existing skill choices.
- [x] The shipped file reproduces the current Easy, Medium, Hard, and Hardcore
      combat, including the recorded Medium sector 1 and sector 10 baseline.
- [x] `linear`, `elliptical`, `asymptotic`, and `smooth` change how quickly
      combat reaches full intensity. `linear` at rate 1 matches the previous
      formulas, including growth after sector 10.
- [x] An invalid value falls back to the shipped value and reports a console
      warning. The page still loads.
- [x] Instructions name the file, the publish step, and the effect of each value.
- [x] Hardcore still ends the run on death and removes that run's checkpoint.
- [x] Owner confirmed on 2026-12-16 that editing the static file, then
      publishing it, is the intended admin workflow.

## Implementation and validation

### Decisions — 2026-12-16

Approval source: implementation choice for GitHub #81. The issue asked for
settings that are precompiled and published. This repository serves the game
as static files and does not add a build step or a backend without an owner
decision. The choice is recorded in [the decision log](../decisions.md).

- The admin file is `js/site-difficulty.js`. `js/difficulty.js` validates it
  once at load and exposes the existing `N.SKILLS` fields plus separate
  `health` and `damage`. `strength` remains an alias of `damage`. `frequency`
  remains `1 / waveGap`.
- Shipped numbers are the issue 023 multipliers. Medium stays the current
  combat. The shared ramp is linear, full spawn pressure at sector 10, rate 1,
  and time weight 1.
- `sectorsToFull` times the spawn-pressure blend. For `linear`, `rate` scales
  the old per-sector and within-sector stat slopes and those stats do not stop
  at the horizon. The other shapes reach the linear value of `sectorsToFull`
  at that sector, then plateau.
- Invalid fields fall back one field at a time. The four skill keys stay fixed
  so saves and co-op messages do not change. Hardcore's one-life rules stay in
  the existing game-over and co-op paths.
- A preset button keeps its current sentence while that preset matches the
  shipped profile. A changed preset shows the numeric summary instead.
- Co-op still sends the skill id. The host simulation uses the host
  deployment's file.

### Changed files

- `js/site-difficulty.js`, `js/difficulty.js`, `index.html`: the admin file and
  its loader.
- `js/enemies.js`, `js/sim.js`, `js/game.js`: count, health, damage, speed,
  wave gap, and ramp use the validated preset.
- `js/ui.js`: a changed preset shows its numbers. A shipped preset keeps the
  current sentence.
- `js/content.js`: the sector-10 horizon comment only. `N.SKILLS` moved to
  `js/difficulty.js`.
- `tools/check-site-difficulty.cjs`, `tools/ci/site-difficulty.spec.cjs`: curve,
  fallback, and in-game measurements.
- Node harnesses that boot combat now load the two new scripts in page order.
- `docs/site-difficulty.md`, `docs/decisions.md`, `AGENTS.md`, and this index.

### Checks — 2026-12-16

- Implementation commit: `53a5d07`.
- `npm run check` passed on Windows with Node 26.15.0. Syntax and lint passed.
  Unit checks passed, including `tools/check-site-difficulty.cjs`. The browser
  phase passed 224 tests and skipped 2. Those skips are the existing scripted
  retention measurements.
- Playwright used Chromium 156.0.8078.4 and Firefox 157.0. PHP 8.4.13 served
  the pages. Google Chrome was not run. A physical controller was not rechecked.
- The new browser spec selects Easy and Hardcore, reads the skill note, launches,
  and measures health, contact, shots, move speed, and wave gap. Elliptical
  sector 5 is below linear, asymptotic sector 5 is above linear, and both meet
  linear at sector 10. Hardcore health 0.5, damage 2, and wave gap 2 apply
  independently. Invalid values restore the Medium sector-10 baseline, the
  original Medium sentence, and a console warning.
- `tools/ci/skill-levels.spec.cjs` still passes, including the Medium sector 1
  and sector 10 baseline and Hardcore checkpoint removal.
- The spawn regression still passes, so the shipped linear ramp keeps the
  issue 005 cadence. Co-op Hardcore death tests still pass.
- No performance claim. The shipped file does not change default combat, so
  this pass is not a new balance playtest.
- Three pre-push runs failed in `tools/ci/menu-layout.spec.cjs` on the
  settings disclosure test. Enter reached Back: `showScreen` focuses its first
  control 30 ms after the screen opens, and that timer landed after the test
  had focused the movement summary. The test now waits for Back to receive
  that focus, then moves to the summary. It scrolls Driving into view before
  the click. The test does not exercise difficulty.

### Owner confirmation — 2026-12-16

The owner checked the workflow and confirmed that it works. Editing
`js/site-difficulty.js` and publishing the static site is the accepted admin
workflow. No acceptance item remains.
