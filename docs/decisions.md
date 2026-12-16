# Project decisions

## 2026-12-16 — Publish site difficulty as a static file

- Decision: Admins edit `js/site-difficulty.js` and publish the existing static
  site. Do not add a compile step or a backend admin panel. The shipped file
  keeps the current Easy, Medium, Hard, and Hardcore combat. Hardcore's
  one-life rules stay in code.
- Approval: Implementation choice while completing GitHub issue 81, confirmed
  by the owner on 2026-12-16 after checking the workflow. The issue asked to
  precompile the settings. This repository has no game compile step, and the
  project rules forbid a new build pipeline without an owner decision.
- Rationale: The four skill levels already exist. A data file can change enemy
  count, health, damage, speed, wave gap, and the ramp without a second enemy
  table or a protocol change.
- Consequences: Players of one deployment share that file. Co-op combat follows
  the host deployment. Invalid numbers fall back to the shipped value and log a
  console warning. Instructions live in `docs/site-difficulty.md`.
- Supersedes: None. The Medium baseline and one-life rules from issue 023
  remain.

## 2026-12-16 — Patch development-only Dependabot findings

- Decision: Keep ESLint at 10.13.0. Override `cross-spawn` to 7.1.2 and
  `minimatch` to 11.0.13, and pin `terser` to 5.51.3, including the copy used by
  `html-minifier-terser`. Do not add these packages to the game client.
- Approval: Owner instruction on 2026-12-16 to address the open Dependabot
  alerts.
- Rationale: Alerts 5 and 9 need `minimatch` 11.0.8 or newer. `npm audit` also
  reports `GHSA-3924-r96c-gp9w`, which needs 11.0.10 or newer, so the override
  uses the current 11.0.13 release. Alerts 8 and 10 need `cross-spawn` 7.1.1
  or newer; 7.1.2 is the current 7.x release. Alerts 6 and 7 need `terser`
  5.51.3. ESLint 10.17.0 still declares `minimatch` `^11.0.5` and
  `cross-spawn` `^7.0.6`, so those ranges still allow the vulnerable releases.
  The overrides select the patched releases without an ESLint upgrade.
- Consequences: All three packages stay development-only. The 2026-11-01
  `minimatch` 11.0.3 override and the 2026-11-02 Terser 5.51.2 pin are
  superseded for version selection only. Minification behavior is unchanged.
- Supersedes: The version pins in the 2026-11-01 minimatch decision and the
  Terser version in the 2026-11-02 production-minification decision.

## 2026-11-10 - Deliver the current public changes to GitHub main

- Decision: Push the tracked packaging changes on `fix/website-coop-package`,
  create a pull request and merge it into GitHub main after required checks.
  Do not push `personal-server` or include ignored personal configuration,
  recordings, database files or website output.
- Approval: Explicit owner instruction in chat on 2026-11-10 to catch up public
  changes on GitHub before continuing co-op diagnostics.
- Rationale: Establish a synchronized main before the next investigation.
- Consequences: GitHub delivery is authorized for this task. Website deployment
  and the manual Publish game workflow remain separate and are not authorized.
- Supersedes: The local-only delivery scope for the packaging implementation;
  the private-branch publication restriction remains in effect.

## 2026-11-10 - Merge the website packager into local main

- Decision: Merge `fix/website-coop-package` into local `main` after checking
  current origin and validation. Keep `personal-server` local and unpublished.
- Approval: Explicit owner instruction in chat on 2026-11-10.
- Rationale: Make conditional website packaging available on the main branch.
- Consequences: Only tracked packaging, tests and documentation enter main;
  ignored credentials, recordings and build output remain outside Git. This
  authorizes the local merge, with no remote push, PR or deployment.
- Supersedes: The local-integration-only destination in the preceding personal
  website branch decision; the private-branch publication restriction remains.

## 2026-11-10 - Keep personal website configuration on a local branch

- Decision: Commit the conditional PHP packaging work and fast-forward it
  locally into `personal-server`. Use that branch for personal website builds;
  do not push or publish it to GitHub.
- Approval: Explicit owner instruction in chat on 2026-11-10.
- Rationale: The owner uses this branch for personal server settings.
- Consequences: Keep `personal-server` checked out for the local site work.
  Ignored PHP credentials, soundtrack files and build output remain untracked.
  No PR, remote push or website deployment is part of this handoff. This
  overrides the usual PR handoff for this local integration only.

## 2026-11-10 - Conditionally package PHP for the personal website

- Decision: `npm run build:website` evaluates the selected PHP config locally
  and includes the co-op PHP service, `php/.htaccess`, and that config only
  when its `enabled` flag is boolean true. GitHub release packages stay static.
- Approval: Owner request on 2026-11-10 to automate conditional PHP packaging
  for a Hostinger Premium website. Config selection, a fixed file allowlist,
  and private-config isolation are agent implementation choices.
- Rationale: The existing website build omitted the PHP service entirely.
- Consequences: Website builds require local PHP. Enabled output contains
  credentials and is intended only for the PHP host. Server paths, SQLite
  permissions, STUN/TURN and cron still require production configuration.
  No upload, publication or changes to the owner's config are authorized by
  this packaging work. No earlier gameplay decision is superseded.
- Details and validation: [website deployment](website-deployment.md).

## 2026-11-08 — Deterministic Firefox loopback test transport

- Decision: Disposable Firefox test profiles permit loopback ICE candidates and
  expose local candidate addresses to their isolated peer contexts. Production
  browser preferences and the game's WebRTC configuration are unchanged.
- Approval source: Agent implementation choice for this batch's local validation.
- Rationale: The full run reached 216 passing cases but two Firefox co-op cases
  reported ICE negotiation failures on the host network. Same-machine regression
  tests should not depend on multicast host discovery. Mozilla's
  [preference definitions](https://github.com/mozilla-firefox/firefox/blob/main/modules/libpref/init/all.js)
  identify the loopback setting as test support.
- Consequences: This still exercises real data channels, recovery and protocol
  authority, but does not establish ordinary Firefox LAN/WAN connectivity.
  No assertion, console-error check, timeout or retry policy is relaxed.
- Supersedes: Default ICE candidate preferences in disposable Firefox automation
  profiles only; no gameplay or hosting decision is changed.

## 2026-11-08 — Bound progression browser-test concurrency

- Decision: Default to two browser workers, retaining the existing explicit
  `NEON_TEST_WORKERS=1..4` override. Keep every test, assertion, timeout and
  zero-retry policy.
- Approval source: Agent implementation choice within the owner's authorized
  progression batch and preference for slower, correct completion.
- Rationale: Concurrent multi-client fixtures overloaded the local introduction
  and rendering workload; four-worker runs exhibited setup timeouts. Limiting
  the test pool isolates correctness checks from unnecessary host contention.
- Consequences: Push/publish validation may take longer. The dedicated four-client
  stress run is still separate and its poor frame times remain recorded; reducing
  test concurrency is not a game optimization or performance acceptance.
- Supersedes: The default four-worker setting recorded in issue039 only. No game
  population, visual setting, release process or branch guard changes.

## 2026-11-08 — Combined progression implementation handoff

- Decision: Complete issues 045–049 and parent 040 on one task branch, using
  delegated work, focused commits and one combined owner playtest handoff.
- Approval source: Owner instructions in this session, including permission to
  review and commit the three existing loopback-port test-tool changes.
- Rationale: Reduce repeated owner verification and conversation overhead while
  preserving implementation review and automated validation.
- Consequences: This task supersedes the older serial branch/PR prerequisites
  and one-agent workflow for these issues. Agents share explicit file ownership;
  the primary agent integrates and reviews the result. Owner playtesting remains
  pending until actually performed. No push, PR, merge or deployment is delegated.
- Supersedes: Serial delivery requirements for this batch only. Gameplay rules
  approved in 041 and data-preservation requirements remain in force.

## 2026-11-06 — Progression rules and integration contracts

- Decision: Adopt the owner answers D1–D12 in
  [issue 041 / GitHub #58](work-to-be-done/041-progression-contracts.md) and its
  [integration contract](progression-contracts.md). New runs have a hull primary,
  two additional offensive slots, an initially empty separate defense, and
  slotless passives. Installed equipment remains for the run; progression is
  immediate, with shared XP gains and individual earned levels.
- Decision: Use only the approved new catalog. At final cutover, old checkpoints
  and named ships are incompatible, with export-before-removal or explicit
  removal choices. Preserve original data until that choice; do not convert,
  silently trim, overwrite or maintain a released legacy gameplay mode. Preserve
  compatible settings, stats and logbook data. New-format saved ships retain
  their earned progression under existing host permission/difficulty rules.
- Approval source: Explicit owner answers in the issue #58 design chat on
  2026-11-06, including numeric starting tables, reward pacing/fallback, targeting,
  defense uptime, consumables, timing and performance/playtest gates.
- Rationale: Remove reward-choice interruptions and loot competition with
  predictable progression, bounded mechanics and explicit compatibility handling.
- Consequences: 042–048 implement serially against the contract behind an
  inactive boundary; 049 owns final activation and integrated validation.
  Numeric approval is not owner playtest acceptance. Technical API, identity,
  authority and serialization choices are separately labeled agent decisions in
  041. No gameplay, storage changes, release or deployment occurs in this task.
- Supersedes: Corresponding open questions/proposed defaults in 040 and the
  planning entry below, notably its unresolved migration policy and proposed
  Aegis duration refresh. Issue 010's historical evidence stays unchanged; its
  current gameplay remains until validated cutover. This does not authorize
  pushing, creating a PR, merging or starting another issue.

## 2026-11-06 — Uninterrupted cooperative progression planning

- Decision: Plan immediate shared progression with individual random additional
  weapons, stackable passives and predictable duplicates, retaining the four hulls
  with role-specific primaries. Three offensive slots include the primary; one
  separate defensive quick-use slot does not require switching offensive weapons.
- Approval: Owner requested the spec and GitHub implementation tickets, explicitly
  choosing "Three weapon slots plus a separate defensive slot" on 2026-11-06.
- Rationale: Remove co-op reward-menu waiting and loot competition while preserving
  ship identity and tactical choices during combat.
- Consequences: [Issue 040](work-to-be-done/040-uninterrupted-coop-progression.md)
  is the parent specification; 041–049 partition sequential implementation.
  Numeric tuning and identified gameplay/compatibility questions remain proposals
  until resolved in 041. Planning does not authorize silently discarding old ships.
- Supersedes: The discussion draft's defense-within-three-slots proposal. Issue
  010's accepted deferred-choice behavior remains the implemented behavior until
  the complete replacement is validated; its historical evidence is unchanged.
- Agent implementation choice: One parent GitHub issue and nine dependent tickets,
  mirrored in the local tracker. Different agents work successively under the
  existing one-task/one-PR workflow, not simultaneous conflicting branches.
- Delivery scope: Documentation and issue creation only; no gameplay changes,
  commit, push, PR, merge, publication or agent implementation dispatch.

Record accepted project-wide decisions here. Task-specific design decisions belong
in their issue documents under `work-to-be-done/`. Proposals remain explicitly
unresolved until approved. Add a new entry when superseding a decision so the
reason for the change remains visible.

## 2026-10-29 — Task branches and owner-managed review

- Decision: All changes use a task branch. Follow-up work on the same unmerged
  task may reuse its branch. The owner pushes to GitHub, creates the PR, arranges
  review by themselves or another AI, and merges unless explicitly delegated.
- Rationale: Make changes independently reviewable as the project grows toward
  distribution.
- Approval: Explicit owner instruction on 2026-10-29.
- Consequences: `AGENTS.md` governs this workflow. Local issue documents retain
  scope, status, and validation evidence; they do not substitute for PR review.
  Small maintenance tasks need no separate backlog issue.
- Supersedes: The previous workflow did not require task branches.

## 2026-10-29 — Durable decision records

- Decision: Record material decisions during development, including rationale,
  approval source, consequences, and superseded decisions. Keep project-wide
  decisions here and task-specific decisions in their issue documents.
- Rationale: Preserve context beyond chat history for future contributors and
  reviewers.
- Approval: Owner requested ongoing decision documentation on 2026-10-29;
  record location and format are agent implementation choices.
- Consequences: Unresolved proposals remain labeled as such. Decision records
  ship with the related change and link to affected issues where relevant.
- Supersedes: No previous project-wide decision log; issue decision records remain
  in place.

## 2026-10-29 — Browser targets and release policy

- Decision: Target current stable desktop Firefox, Google Chrome, and Chromium
  as development goals, not guarantees. Use date-based application versions rather
  than semantic versioning. Introduce a changelog after a deployment process exists.
  No save-compatibility policy exists during local development; no public deployment
  exists yet.
- Rationale: Establish distribution goals without claiming unverified support or
  imposing library versioning and compatibility promises on the development game.
- Approval: Explicit owner instruction on 2026-10-29. Current stable desktop scope
  is an agent documentation choice; it does not establish OS or device guarantees.
- Consequences: The README contains the target matrix. Deployment and changelog
  work is Planned in issue 013. Exact version format and release procedures remain
  unresolved. Local storage must still be preserved where practical.
- Supersedes: No prior accepted release-version or save-compatibility policy.

## 2026-10-29 — Initial CI/CD and save policy

- Decision: Use GitHub Actions and GitHub Pages, with a single manual release
  dispatch, separate from merge. No rollback procedure during development.
- Decision: Use `YYYY.MM.DD.####`, with America/New_York dates and a four-digit
  release-workflow run number that does not reset daily.
- Decision: Developers handle compatibility. Unsupported saves offer export
  followed by removal, or removal without export. Keep compatible saves.
- Decision: Implement JavaScript syntax/lint, existing and future regression
  checks, and browser smoke tests now. Defer later checklist topics.
- Rationale: A small reviewed workflow fits the existing static client-side game.
- Approval: Explicit owner instructions in this chat on 2026-10-29, including
  approval of the timezone and run-number convention.
- Consequences: A minimal public-file staging step is necessary for safe Pages
  publication; it introduces no minifier or bundler. One-time GitHub settings and
  hosted validation remain owner work. No actual publication is authorized here.
- Agent choices: Node 24, ESLint correctness rules without bulk formatting,
  Playwright Chromium/Firefox, fixed local test port, incompatible-save checks
  based on format/map version and readable object structure, unchanged save key.
- Supersedes: The unresolved save compatibility, version format and release
  procedure portions of the earlier browser/release policy above. Browser support
  targets remain in effect; exact date versions and the release procedure are now
  resolved. Issue 013 is implemented and awaiting hosted validation.

See [issue 013](work-to-be-done/013-deployment-and-changelog.md) and the
[operational guide](development-and-releases.md) for scope and evidence.
## Implementation and validation

### 2026-10-29 — Practical web development conventions

- Approval: Owner requested a practical style guide for developers and AI agents.
  The detailed conventions are agent implementation choices within that scope.
- Decision: Add `docs/web-development-style-guide.md` and link it from the README,
  contributor guidance, and agent instructions. Cover incremental code style,
  module boundaries, game loops, accessible UI, CSS, data handling, and validation.
- Rationale: Provide consistent review guidance for the existing browser game
  without adding a framework, formatter, build dependency, or broad rewrite.
- Consequences: Apply conventions to new and changed code. Existing code is not
  certified compliant; browser support and accessibility remain validation goals.
  No gameplay or runtime behavior changed and no new tooling is implied.
- Validation: Local Markdown link targets and fragments were checked and
  `git diff --check` passed. Runtime tests were not needed for documentation edits.

### 2026-10-29 — Cross-platform whitespace policy

- Owner requested a repository whitespace policy on this branch. Agent choices:
  `.gitattributes` uses automatic text detection with LF checkout on all platforms;
  `.editorconfig` defaults to UTF-8 without BOM, final newline, two spaces, and
  trimmed trailing whitespace. Markdown hard breaks, Makefile tabs, and Windows
  command-script CRLF have explicit exceptions.
- Rationale: Keep diffs consistent across platforms without transforming binary
  assets or adding a formatter/build dependency.
- Consequences: Contributor and agent instructions reference the policy. No
  existing source files are reformatted or bulk-renormalized. EditorConfig needs
  editor support; it is not an automated enforcement check.
- Validation: All existing tracked files were reported as LF by `git ls-files
  --eol` before the change. Attribute checks and `git diff --check` passed after
  the change. No runtime behavior changed.

- Changed files: `AGENTS.md`, `CONTRIBUTING.md`,
  `README.md`, `docs/work-to-be-done/README.md`, issue 013, and this log.
- Documentation-only workflow update; no gameplay or runtime behavior changed.
- Validation: `git diff --check` passed. Referenced local document paths and
  heading anchors were checked against the checkout. No runtime tests are needed
  for this documentation-only change. Owner PR review remains pending. The owner
  authorized committing these documentation changes; pushing and merging remain
  owner-managed.

### Follow-up — Repository ignore rules

- Owner requested a project `.gitignore` on the same branch on 2026-10-29.
- Added focused rules for browser artifacts, designated local profile/save
  directories, credentials, optional development dependencies, caches, and
  editor/OS temporary files. This is an agent implementation choice; source
  images, JSON validation evidence, and shared agent configuration remain trackable.
- Checks: `git diff --check` and representative `git check-ignore` checks passed.
  Existing `.playwright-mcp/` artifacts remain on disk and are now ignored.

### 2026-10-30 — Co-op shared pause is server-owned

- Owner requested that menus pause all co-op members, that the game only continue
  after every member marks ready, and that a 3-second countdown run on all clients
  before resuming.
- Decision: The signaling server owns the room pause state. Clients send
  `pause_request` and `ready_signal` over the signaling WebSocket (not the WebRTC
  gameplay channel); the server broadcasts `global_pause`, `ready_state`,
  `countdown_start`, and `global_resume`. A countdown is cancelled and the room
  returns to `PAUSED` if a member's socket drops.
- Rationale: Only the server sees every member, so it is the only place that can
  decide when all are ready. Keeping the handshake on the signaling socket avoids
  depending on which gameplay transport happens to be active.
- Approval: Explicit owner instruction on 2026-10-30. Message names, 3-second
  duration, and `PAUSED`/`COUNTDOWN`/`PLAY` states are agent implementation choices.
- Consequences: The old boolean `pause` gameplay message is retired; clients keep
  a local `Coop.pauseState` mirror for UI. Pause state is in-memory and is lost if
  the server restarts. The protocol is documented in
  [docs/coop-protocol.md](coop-protocol.md) and validated by
  `tools/ci/coop-smoke.spec.cjs` (requires Node 20+ for Playwright).
- Supersedes: The earlier co-op note that guest menus could not pause the host and
  that pause ownership was unresolved.
- Superseded on 2026-10-31 by “One PHP co-op path.” The hosting browser owns
  shared pause. The signaling server described here is no longer a play path.

## 2026-10-31 — One PHP co-op path

- Decision: The only co-op play path is PHP, one SQLite file, an opt-in STUN or
  TURN list in a server config file, and a WebRTC data channel. PHP introduces
  the browsers. The hosting player's browser owns lobby membership, ready-up,
  launch, shared pause, respawns, revival, and rejoin. There is no gameplay
  relay and no Node signaling process.
- Rationale: Ordinary and free PHP hosting cannot run a Node signaling process,
  and two introduction servers should not be maintained.
- Approval: Explicit owner instruction on 2026-10-31, including the instruction
  to implement issue 015. That instruction approves writing the PHP scripts and
  changing the client. The config file, SQLite, a 10-minute crash cleanup, a
  daily sweep of rows older than 24 hours, and the 30-second host check-in are
  the owner's choices. The 2-hour default TURN credential lifetime is an agent
  default recorded in the issue, and the config file can change it.
- Consequences: The sample config leaves co-op off. CO-OP UPLINK stays visible
  and is disabled until the admin enables at least one address. A direct link
  that never opens stays on the co-op screen. Details and checks are in
  [issue 015](work-to-be-done/015-php-coop-introduction.md).
- Supersedes: The 2026-10-30 decision that the signaling server owns shared
  pause. It also supersedes the issue 015 note that writing the PHP scripts was
  not approved by the original request.

## 2026-10-31 — Fight messages will use a binary payload

- Decision: Co-op fight messages will use a versioned binary layout. Lobby,
  pause, and one-time setup stay JSON. An ordinary ship `state` will no longer
  carry the full participant snapshot. A version mismatch closes the link.
  Tick rates, positions, and host authority stay as they are.
- Rationale: Free STUN and TURN relays have a low byte budget. The owner wants
  room for up to four players later without paying for relay bandwidth. STUN
  still only discovers addresses. The saved bytes are data-channel bytes.
- Approval: Owner approved the plan on 2026-10-31. The field widths, type
  bytes, and size ceilings are agent implementation choices recorded in
  [issue 016](work-to-be-done/016-coop-binary-payloads.md).
- Consequences: The codec is on `feat/coop-binary-payloads`. Both browsers
  must load the same build. A version mismatch closes the link once.
  Four-player links, deflate, and delta worlds are out of scope. Measured
  sizes and the field-width choices are in issue 016.
- Supersedes: Nothing.

## 2026-11-01 — Local checks before push

- Decision: Routine pushes do not run the check suite on GitHub Actions. A
  pre-push hook runs `npm run check` on the developer machine and rejects the
  push when it fails. The manual Publish game workflow still runs that suite
  against the staged site before deploying.
- Rationale: Actions minutes are shared across the owner's repositories. The
  browser suite was about 14 minutes on every push to main and on pull requests.
- Approval: Explicit owner instruction on 2026-11-01.
- Consequences: `node tools/ci/install-hooks.cjs` points this clone at
  `.githooks`. `npm ci --ignore-scripts` does not install the hook; the
  development guide lists that command. `git push --no-verify` skips the hook.
  A delete-only push skips the suite. Browser tests run fully parallel with at
  most 4 workers, an agent choice so the single PHP test server is not flooded.
  Issue 013 stays Implemented — needs validation because hosted publication is
  still unvalidated.
- Supersedes: The part of the 2026-10-29 CI/CD decision that ran the check suite
  on pull requests and pushes to main. Pages publication, the manual release
  dispatch, versions, and the save policy stay in effect.

## 2026-11-01 — One current branch, rebased on main

- Decision: Keep one task branch and one open pull request in flight. Fetch and
  fast-forward local `main` before starting a new branch. Rebase the task
  branch onto `origin/main` before pushing and before merging. Do not merge
  `origin/main` into a task branch. The pre-push hook rejects a branch push
  that is behind `origin/main` or that adds a merge commit.
- Rationale: The owner works alone, with one AI at a time, on one issue at a
  time. Branches still conflicted because a second branch was cut from a stale
  `main`, and because merging `main` into a task branch made GitHub unable to
  rebase the pull request. The shared conflict file has been the backlog index.
- Approval: Owner instruction on 2026-11-01.
- Consequences: [AGENTS.md](../AGENTS.md#stay-current-with-main) is the
  procedure. A blocked issue is recorded and left; it does not authorize a
  second branch. `--force-with-lease` is allowed only on the task branch after
  a rebase. `main` is never force-pushed.
- Supersedes: The allowance, in the 2026-10-29 task-branch workflow, to start
  from a local `main` whose remote freshness is unknown, and the allowance to
  continue a different issue while blocked.

## 2026-11-01 — Pointer capture and pause on focus loss

- Decision: During play, a primary click on the playfield requests pointer
  lock when the "capture pointer while playing" setting is on. The setting
  defaults on. Pause, or any leave from play, releases the pointer. Window
  blur or a hidden document calls `G.pauseGame`, including when capture is off
  or the browser denied it. Co-op uses that same pause, which already requests
  the shared pause. Esc remains the remapped pause action. If the browser
  consumes Esc to leave pointer lock, that unlock opens pause.
- Rationale: A click on another monitor was leaving the run live. Pointer lock
  cannot be forced, so focus loss has to pause whether or not capture succeeded.
  A second pause flag would desync co-op.
- Approval: Owner instruction on 2026-11-01, recorded in
  [issue 019](work-to-be-done/019-pointer-lock-and-focus-pause.md). The owner
  chose default on, and release as soon as pause opens. The remaining behavior
  is the issue's Do list, which the owner asked to implement.
- Consequences: Old settings blobs stay valid. Touch does not request lock.
  Returning focus does not resume the run and does not restore held movement
  or fire. A neutral stick is still required after the pause.
- Supersedes: Nothing.

## 2026-11-01 — Voluntary save backup file

- Decision: One JSON file, file version 1, holds the stored checkpoint and
  settings, including control bindings. It does not hold the co-op browser
  identity. Import always asks, and it runs only from the main menu. A file
  this build cannot load does not change local storage. Later profile lists
  extend this file with a new file version rather than a second export path.
- Rationale: The player needs to move a run to another browser without a
  server, and without a live checkpoint overwriting the file they just imported.
- Approval: Owner instruction on 2026-11-01, recorded in
  [issue 020](work-to-be-done/020-save-export-import.md).
- Consequences: Issues 024, 025, and 026 should add their stored data to this
  file. The incompatible-save export/remove dialog is unchanged.
- Supersedes: Nothing. The 2026-10-29 rule that unsupported saves offer export
  or removal stays in effect.

## 2026-11-01 — Source-only scenario commands

- Decision: Issue 021 uses console commands, without a password or panel, in
  source single-player sessions only. Production staging omits the command file
  and script tag. Commands cover hull/color, weapons, player level, sector,
  named enemy spawning, invulnerability, and kill-all. File import stays in 020.
- Rationale: Repeatable setups without playing to the desired state.
- Approval: Owner agreed to both scope recommendations in chat on 2026-11-01.
- Consequences: Dev runs save only through the normal manual checkpoint action.
  Normal new runs and loaded stored checkpoints retain ordinary save behavior.
  See [issue 021](work-to-be-done/021-dev-mode.md) for implementation choices.
- Supersedes: Nothing.

## 2026-11-02 — Add debugging only when needed

- Decision: Do not implement a debug logging subsystem now. Add focused
  debugging when a concrete problem requires it.
- Rationale: The owner wants to keep performance optimal and avoid diagnostic
  work without a current need. No performance improvement is claimed or measured.
- Approval: Owner instruction in chat on 2026-11-02: debugging can be added
  when needed. See [issue 022](work-to-be-done/022-debug-logging.md).
- Consequences: Issue 022 is Done as a decision with no logging code added.
  [Issue 021](work-to-be-done/021-dev-mode.md) needs no logging subsystem.
  [Issue 034](work-to-be-done/034-crash-reports.md) remains a separate,
  unapproved proposal. Existing error reporting stays unchanged.
- Supersedes: The unresolved logging proposal in issue 022; this records the
  owner's decision rather than approving a logging implementation.


## 2026-11-02 — Ordered progression features and Hardcore persistence

- Decision: Implement issues 023, 024, 025 and 026 in order, merging each into
  main before starting the next. The owner explicitly delegated these merges.
- Rationale: Keep one active issue and avoid stale branches for shared storage
  and menus.
- Approval: Owner instruction in chat on 2026-11-02.
- Consequences: Use a separate task branch and validation record for each issue;
  no next issue begins before the previous merge. Owner playtesting remains
  distinct from agent checks.
- Supersedes: Owner-managed push/PR/merge delivery for these four issues only.

- Decision: Medium keeps current combat and the last skill choice persists.
  Hardcore uses Hard combat in single-player and co-op, allows fresh pilots
  only, removes its single-player checkpoint on death and offers no restore.
  Co-op has zero revives, including at sector boundaries; dead players stay
  spectators until the whole team dies. Preserve settings, named loadouts,
  lifetime stats and logbook. Co-op preserves separate single-player saves.
- Rationale: One life ends the pilot's run without deleting the player's profile.
- Approval: Owner answers in chat on 2026-11-02. Approved initial numeric values
  and detailed implementation choices are recorded in
  [issue 023](work-to-be-done/023-skill-levels.md#implementation-and-validation).
- Consequences: Issue 024 must disallow loadout starts in Hardcore; issues 025
  and 026 must preserve their profile data after Hardcore death. Combat feel
  still requires owner playtesting.
- Supersedes: Single-player-only Hardcore and unresolved wipe proposals in 023.


## 2026-11-02 — Named earned ships and sector unlocks

- Decision: Keep up to three uniquely named earned ships (32-character names),
  storing hull/color, level/XP, equipment, cores and slot counts without power
  scaling. A new map may begin up to that ship's highest reached sector. Hardcore
  requires fresh pilots. The owner accepted the completed strong-ship rule.
- Rationale: Preserve earned pilots and shorten the route to later sectors.
- Approval: Owner answers in chat on 2026-11-02; see
  [issue 024](work-to-be-done/024-named-ship-loadouts.md).
- Consequences: Co-op requires host opt-in, defaults off, displays chosen ships
  before readiness, and limits the starting sector to every pilot's unlock.
  Unknown equipment prevents a launch visibly without removing the stored ship.
  Hull/color remain fixed within a run; checkpoint deletion preserves ships.
  Backup version 2 includes the list; version 1 imports preserve an existing list.
- Supersedes: Conflicting unapproved sector-1-only and co-op proposals in 024;
  extends the version-1-only backup rule without changing its confirmation flow.


## 2026-11-02 — Local player tallies and lifetime profile

- Decision: Record per-match and lifetime counters in a profile shared by all
  named ships, included in backups and retained after Hardcore death. Default
  recording on; off hides match boards and stops new counts, preserving history.
  Existing end-of-run data remains alongside the new tally.
- Rationale: The owner wants personal progress records without a public score
  service, with precise per-shot and inventory-event meanings.
- Approval: Owner answers in chat on 2026-11-02; exact counters and definitions
  are recorded in [issue 025](work-to-be-done/025-player-stats.md).
- Consequences: Host confirms co-op shot hits, kills and objectives; clients own
  their other counters and supply their board rows. Show a board on team wipe
  and departure; use the latest remote row on departure. Profile persistence is
  shared with issue 026. Backup version 3 adds the profile, while versions 1/2
  preserve any existing profile. Hardcore removes its checkpoint, not totals.
- Supersedes: Unapproved attribution/toggle/profile proposals in 025; extends
  the version-2 named-ship backup decision with the same confirmation flow.

## 2026-11-02 — Lifetime enemy logbook

- Decision: Catalog every enemy style, grouped by role, with undiscovered names
  hidden as Unknown. Use concise factual copy from current behavior. Discover
  enemies present in the sector, including alive enemies on co-op join and later
  spawns. All present participants discover; only the killing pilot receives a
  destruction count, with the host confirming guest credit.
- Rationale: Keep encounters and personal kills distinct in a persistent catalog.
- Approval: Owner answers in this chat on 2026-11-02; see
  [issue 026](work-to-be-done/026-enemy-logbook.md).
- Consequences: Logbook recording remains on when player stats are off and
  survives Hardcore death. It shares the lifetime profile. Backup version 4
  includes the book; older backups preserve the destination's existing book.
  Agent implementation choice: profile schema 2 migrates schema 1; cumulative
  per-participant confirmations avoid duplicate kill credit on retries/rejoin.
- Supersedes: Unapproved structure, discovery, boss ordering and Hardcore wipe
  questions in issue 026. Extends the version-3 backup decision using the existing
  confirmation and four-key rollback flow.

## 2026-11-02 — Enemy friendly fire declined

- Decision: Do not implement enemy friendly fire; close issue 027 as a decision.
- Rationale: The owner chose not to pursue the feature. No further reason was
  supplied; no performance or balance benefit is claimed.
- Approval: Explicit owner instruction in chat on 2026-11-02 to document,
  commit, and merge this update.
- Consequences: No toggle, damage, reward, or kill-credit changes are added.
  Issues 025 and 026 need no friendly-fire integration for this task. Other
  issues retain their scope and status. See
  [issue 027](work-to-be-done/027-enemy-friendly-fire.md).
- Supersedes: The unapproved feature proposals and open questions in issue 027.
  Any future implementation requires a new owner decision.

## 2026-11-02 — Four-player co-op scope

- Decision: Fixed capacity of four, actual roster determined by connected ready
  players at launch; no count selector. Lock that roster during each run and
  allow its participants to reconnect. Use a host-centered star and a new wire
  version that refuses older clients. Keep respawn and difficulty rules unchanged.
- Rationale: The owner wants invitations to determine group size and explicit
  control over bringing earned ships into a match.
- Approval: Owner instruction and answers in chat on 2026-11-02; see
  [issue 028](work-to-be-done/028-coop-four-players.md).
- Consequences: Host-controlled saved loadouts default off. When enabled, each
  player explicitly opts into a saved ship; otherwise they start fresh. Protocol,
  PHP introduction, and client updates must ship together. Merge is authorized;
  deployment remains separate. Owner multiplayer validation is still required.
- Supersedes: Issue 028's proposed count selector and per-player respawn formula.

## 2026-11-02 — Hull roles for new runs (issue 029)

- Decision: implement the exact owner-approved table in [issue 029](work-to-be-done/029-ship-stats-and-colors.md).
- Approval source: owner's voice-chat approval explicitly relayed in the implementation request on 2026-11-02.
- Rationale: distinguish fast scout, heavy, balanced and glass cannon roles while preserving the current visuals.
- Consequences: colors stay cosmetic; weapons/upgrades remain shared; shapes and outline hitboxes stay unchanged. New solo/co-op runs use hull bases before upgrades. Existing checkpoints retain legacy bases through later rebuilds. This supersedes issue 002's equal-stat hull decision only.
- Agent implementation choice: named saved ships begin new runs using current hull bases and saved equipment/upgrades, rather than freezing old hull balance. Checkpoints remain distinct from named ships.
- Owner playtest approval, 2026-11-02: the owner played the game and likes the changes; the follow-up instruction explicitly accepts hull handling/balance. This completes the pending subjective acceptance for issue 029. No detailed per-hull/device/WAN test is claimed.

## 2026-11-02 — Optional production minification

- Decision: Minify separate HTML, CSS, and classic JS files through the existing
  public packager. Publish defaults to minified output with an explicit
  unminified switch. Keep local source play build-free, retain LICENSE/version
  metadata, publish no source maps, and add no image tooling while the artifact
  contains no images.
- Approval: Owner explicitly approved the proposed scope and pinned build-only
  dependencies in chat: Terser 5.51.2 (BSD-2-Clause), Clean-CSS 5.3.3 (MIT), and
  HTML-Minifier-Terser 7.2.0 (MIT), after direct/transitive licensing review. See
  [issue 032](work-to-be-done/032-production-minification.md).
- Rationale: Reduce the production transfer size while keeping the unminified
  fallback, source workflow, namespace properties, and load order intact.
- Consequences: No bundling or property renaming. Agent implementation choice:
  strip comments/whitespace with JS compression and mangling disabled, CSS level
  0, and conservative HTML whitespace. Stage validation must serve actual public
  bytes; the co-op PHP endpoint remains a CI fixture rather than an artifact file.
  [Issue 033](work-to-be-done/033-github-release-packages.md) must reuse this
  packager for both download variants. No publication is authorized here.
- Supersedes: Issue 013’s minification deferral only. Deployment validation,
  changelog setup, source maps, bundling, and broader release work retain their
  existing limits.

## 2026-11-02 — One process for Pages and both release downloads

- Decision: Keep one manual Publish dispatch on main. Retain the Pages Minify
  checkbox, always attach both staged-site ZIPs, use a lightweight Git tag equal
  to the existing date/run version, and add no database or changelog. Release
  notes contain only version and source commit. Names are
  `neon-nexus-<version>-min.zip` and `neon-nexus-<version>-full.zip`.
- Approval: Owner explicitly approved this flow and both MIT artifact actions
  (upload v7.0.2, download v8.0.2) after licensing review; see
  [issue 033](work-to-be-done/033-github-release-packages.md). This approves
  implementation, not executing a real release.
- Rationale: Give players both packages without a second publication process or
  a second minifier. Keep the selected Pages artifact and download bytes aligned.
- Consequences: Freeze the date for both builds; reject existing tags and verify
  context, hashes, and the tag target. Agent implementation choice: upload to a
  draft and publish only after both assets pass digest verification. Partial
  failure is visible and leaves successful Pages publication in place, with
  manual recovery and no automatic rollback, deletion, or replacement.
- Supersedes: Issue 033's minified-only Pages proposal; the approved issue 032
  checkbox remains. Issue 013's first deployment and changelog validation remain
  separate; no release history or deployment success is assumed.

## 2026-11-03 — Use full Chromium for native input checks

- Decision: Select the existing locked Playwright Chromium binary through its
  `chromium` channel, preserving native pointer-lock assertions. Keep Firefox.
- Approval source: Agent implementation choice during the owner-authorized
  [issue 033](work-to-be-done/033-github-release-packages.md) publication fix.
- Rationale: Linux Headless Shell emits extra locked-pointer recentering events;
  the same-version full Chromium passes both native-input checks. This mode is
  [documented by Playwright](https://playwright.dev/docs/browsers#chromium-new-headless-mode).
- Consequences: No dependency/version change or synthetic input fallback. An
  explicit empty favicon avoids full Chromium requesting a nonexistent file.
  Test environment evidence must distinguish full Chromium from Headless Shell;
  neither establishes physical-controller or real-GPU validation.
- Supersedes: The test runner's implicit Chromium Headless Shell selection only.

## 2026-11-04 — Defer crash reports; begin procedural music revision

- Decision: Defer [issue 034](work-to-be-done/034-crash-reports.md) without a
  return date and proceed to [issue 035](work-to-be-done/035-music.md).
- Approval source: Owner instruction in chat on 2026-11-04.
- Rationale: The owner wants to postpone crash reports and improve the music now.
- Consequences: No crash-report implementation; music remains local and generated
  by code, with an ambient techno / arcade direction throughout the game and
  reduced repetition/listening fatigue. The owner subsequently chose removal of the old
  score with no selector, and a steady combat techno beat with ambient layers.
  Listening approval of the implementation remains required.
- Agent implementation choices: retain the existing intensity and local co-op
  playback, without a new boss layer; leave sound effects and volume defaults
  unchanged. See issue 035 for arrangement details and validation evidence.
- Supersedes: The proposed immediate sequence from issue 033 to issue 034 only.

## 2026-11-05 — Optional private soundtrack for local website builds

- Decision: Accept owner-supplied generated WAV music as optional local assets;
  convert and include it only in explicitly requested local website staging.
  Retain procedural music when recordings are absent or unavailable.
- Approval source: Owner request in chat and answer selecting local website
  builds while keeping GitHub release ZIPs music-free, 2026-11-05.
- Rationale: The procedural revision improved the score but did not meet the
  owner's intended musical quality. They supplied six generated tracks.
- Consequences: Keep originals/conversions ignored under assets; no upload,
  remote asset store, Actions secret or automatic publication. The existing
  Publish workflow still produces a music-free Pages site and both release ZIPs.
  Website files remain publicly retrievable after the owner uploads them; Git
  exclusion does not make hosted media private. The code license grants no
  rights to the optional soundtrack; include a notice with website music.
- Agent implementation choices: local FFmpeg conversion to 192 kbps stereo MP3,
  cache by source/profile/content hashes, generated playlist, shuffled streaming
  via the existing music bus and controls. Source play stays procedural; local
  recorded-music testing serves the staged website. See
  [issue 035](work-to-be-done/035-music.md) and [music guide](music.md).
- Supersedes: The 2026-11-04 procedural-only music constraint for optional local
  website builds only. SFX stay procedural; backend/CDN/framework restrictions,
  manual release approval, and owner-managed commits remain unchanged.

## 2026-11-05 — Accept recorded soundtrack for local testing

- Decision: Accept the implemented soundtrack and commit the current changes
  locally on the existing music branch.
- Approval source: Owner in chat: "I like it. Please commit all the changes."
- Rationale: The owner likes the recorded-music result after local testing.
- Consequences: Record listening acceptance in issue 035; keep the separate
  natural tab-hide check pending because it was not explicitly reported. The
  ignored recordings remain outside Git. No push, PR, merge or publication is
  authorized by this approval.
- Supersedes: Pending owner listening acceptance for the recorded soundtrack.

## 2026-11-05 — Graphics polish and mobile play declined

- Decision: Close [issue 036](work-to-be-done/036-graphics-polish.md) and
  [issue 037](work-to-be-done/037-mobile-play.md) as owner-declined work.
  Do not implement the optional graphics polish or pursue the mobile play
  investigation. Reopening either requires a new owner decision.
- Rationale: The owner decided against both proposals; no further rationale
  was supplied.
- Approval source: Explicit owner instruction in chat on 2026-11-05, including
  authorization to commit, push, create a PR, and merge into main.
- Consequences: Preserve the current graphics and desktop browser targets.
  No mobile support is claimed and no device trial is planned. Update both
  issue records, the backlog, and the todo list. Other issues and their pending
  validation remain unchanged. This is a documentation-only closure.
- Supersedes: The Planned status, proposed work, open questions, and original
  implementation acceptance criteria in issues 036 and 037. No release or
  deployment is authorized by this decision.

## 2026-11-05 — Save import restores stored bytes under quota pressure

- Decision: If a validated backup fails while it is being written, restore the
  captured checkpoint, settings, ship list, and profile bytes. Remove or shrink
  imported values before writing an original value that needs more space, and
  continue the remaining keys after one write fails. When every captured value
  is back, the failure may say stored data was left unchanged. When any value
  cannot be restored, the failure must not say that, and the import offers a
  recovery backup built from the captured bytes. Backup file versions 1–4 and
  unrelated origin keys stay intact.
- Rationale: A smaller incoming checkpoint and a larger incoming ship list can
  fill the origin quota before the profile write. Restoring the old checkpoint
  first then fails, and the previous message claimed the stored data was unchanged.
- Approval: Agent implementation choice for GitHub issue 46 on 2026-11-05.
  The owner delegated the fix through the open-issue queue. No new gameplay.
- Consequences: A partial restore can leave storage different from both the
  original and the imported file. The recovery backup is a file-version 4
  download, and a tab copy when session storage accepts it. See
  [issue 020](work-to-be-done/020-save-export-import.md) for the preservation contract.
- Supersedes: Nothing. The 2026-11-01 rule that an unreadable file does not
  change local storage stays in effect. This covers a readable file whose write
  fails after storage has already changed.

## 2026-11-05 — Fractional active-weapon indexes are rejected

- Decision: A checkpoint whose `activeWeapon` is present and not a safe integer
  is rejected. Loading and import do not replace live or stored state. Omitted
  and null indexes stay valid and hydrate as bay 0. An accepted integer that
  falls outside the weapon list is clamped to the final hydrated array.
  Hydration itself always stores a safe integer in that range.
- Rationale: `0.5` with two valid weapons passed the finite-number check, then
  survived clamping, so the ship had no active weapon and weapon switching
  could not recover firing. Rejecting the checkpoint keeps a damaged file from
  replacing a working save. Normalizing only at hydration would still import
  the damaged checkpoint.
- Approval: Agent implementation choice for GitHub issue 47 on 2026-11-05.
  The owner delegated the fix through the open-issue queue. No new gameplay.
- Consequences: Continue is not offered for that checkpoint; the existing
  incompatible-save prompt applies. Saved ships already require an in-range
  integer index, so their rule is unchanged.
- Supersedes: Nothing.

## 2026-11-05 — Co-op introduction requests are bounded per session

- Decision: Each co-op introduction request, including its response body, ends
  within 8 seconds or when its session ends. Polling is owned by that
  session's generation. An older request's completion cannot clear the newer
  session's poll or change its room. A stalled status, host, or join ends in
  an error the player can retry. A stalled poll does not close a live room or
  its peer links.
- Rationale: One module-wide polling flag stayed true until a request settled.
  Leaving and hosting again kept the new room from polling while the old
  request was pending.
- Approval: Agent implementation choice for GitHub issue 48 on 2026-11-05.
  The owner delegated the fix through the open-issue queue. No new gameplay.
- Consequences: A slow introduction service is retried instead of waited on
  forever. A roster write that times out does not end the match; an explicit
  roster rejection still does.
- Supersedes: Nothing.

## 2026-11-06 — Documentation-only pushes and opt-in test tracing

- Decision: After the existing branch-sync guards, documentation-only branch
  pushes skip the full local suite. The allowlist is root Markdown, Markdown
  under `docs/`, and `LICENSE`. Existing refs compare against their remote tip;
  new branches compare against the merge base with fetched main. Unknown paths,
  failed Git queries, tags and dirty/untracked code retain the full suite.
- Decision: Browser tracing becomes opt-in with `NEON_TEST_TRACE=1`; failed
  tests capture screenshots by default. No test, assertion, browser project,
  timeout or retry policy is removed or relaxed.
- Decision: Keep the original maximum of four browser workers. An eight-worker
  trial passed once but exposed a fourth-player join timeout in the delivery
  hook, so that increase was withdrawn. Suppress routine PHP connection/success
  messages; preserve startup, warnings and HTTP errors. Diagnostic mode restores
  the full server log.
- Rationale: Avoid running gameplay tests for documentation and avoid recording
  full diagnostic traces throughout every successful push check.
- Approval: Owner requested faster tests without removing tests and skipping
  documentation-only pushes on 2026-11-06. The conservative allowlist and
  diagnostic setting are agent implementation choices. Timing validation is
  recorded in [issue 039](work-to-be-done/039-faster-push-checks.md).
- Consequences: Reproducing a failure with full traces requires opting in.
  Manual publication still runs the entire suite against both staged packages.
- Supersedes: The unconditional pre-push suite and default retained-on-failure
  tracing settings only. Branch-sync and test coverage requirements remain.

## 2026-11-08 - Seeking weapons can acquire destructible structures

- Decision: Seeker Missiles and Arc Projector include live progression anchors
  and destructible caches alongside enemy units, using the same world-space
  range, initial aim cone, line of sight and distance/ID ordering. Arc hops can
  visit either kind once. Seekers reacquire when a structure is destroyed.
- Rationale: The owner observed that aiming these weapons at nearby structures
  could not acquire them, preventing expected objective attacks.
- Approval: Explicit owner playtest correction on 2026-11-08; implementation
  uses the existing targeting rules without new balance values or input paths.
- Consequences: Nearby aimed structures compete equally with units; walls,
  range and aim still constrain acquisition. Bomb/mortar and primary weapons
  retain existing objective collision/area damage. No save/wire format change.
- Supersedes: Enemy-only acquisition in 041 D7 and the targeting contract only.
  See [043](work-to-be-done/043-offensive-area-weapons.md) for verification.

## 2026-11-09 - Defer remaining progression validation

- Decision. Defer all remaining validation for GitHub #57, #64 and #66 until
  the game is live and the owner has other players available. Track these local
  issues as Blocked and keep the GitHub issues open for later follow-up.
- Rationale. The owner cannot currently perform the outstanding checks.
- Approval. Explicit owner instruction in this chat on 2026-11-09.
- Consequences. Preserve merged implementation, completed automated checks,
  owner playtesting and solo performance evidence. Outstanding criteria stay
  unchecked. Resume with the existing pending-case inventory when live players
  are available. No completion date is set.
- Supersedes. Immediate pursuit of the remaining validation for these three
  issues. Detailed evidence and resume conditions are in
  [049](work-to-be-done/049-progression-integration-validation.md#owner-deferred-validation--2026-11-09).

## 2026-11-09 - Close delivered progression trackers and transfer validation

- Decision. Close GitHub #57, #64 and #66. Mark their local implementation
  records Done with remaining validation transferred to local 050 / GitHub #75.
- Rationale. Implementation is merged. The owner wants later multiplayer
  validation tracked independently until the game is live and players exist.
- Approval. Explicit owner request in this chat on 2026-11-09.
- Consequences. Keep outstanding criteria unchecked in historical records and
  carry them into the Blocked follow-up. Preserve completed evidence and record
  future measurements before completing the new issue. No date is scheduled.
- Supersedes. The same-day decision to keep #57, #64 and #66 open as Blocked.
  The deferral itself continues under
  [050](work-to-be-done/050-live-multiplayer-validation.md).
