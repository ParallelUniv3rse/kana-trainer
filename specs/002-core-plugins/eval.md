# 002: evaluation

## Step 1, round 1 — PASS

Range: `e90d4b4..HEAD`

In scope: AC5, AC6 (registry part), AC10 (partly). AC1 is only advanced by this step.

| Item | Result | Evidence |
|---|---|---|
| AC5 | pass | `src/courses/index.js` registers `[kana]`; `src/core/router.js:30-32` builds the nav from course tabs plus Settings. `scripts/verify.sh --smoke --shots` on HEAD and on e90d4b4 (worktree; no `src/` or `index.html` difference from origin/main), compared pixel by pixel: light/dark learn, chart and every lesson, review and drill shot are byte-identical. shots/light-learn.png, shots/dark-learn.png, shots/light-chart.png, shots/dark-chart.png. Settings differs only in the Offline row: the base shot caught "Checking…", HEAD caught the resolved message. Markup and `offlineStatus()` are identical (`src/courses/kana/settings.js:23,44-56` vs base `src/app.js:414,436-446`), so it is async timing. shots/light-settings.png, shots/dark-settings.png |
| AC6 (registry part) | pass | `src/courses/kana/nodes.js:9,24,36` registers `lesson` and `review` in `makeRegistry()`; `src/courses/kana/course.js:107,116` draws and starts nodes via `nodeTypes.get(nodeTypeOf(lesson))`. light-learn.png identical to base. The tests.html test is step 3 |
| AC10 (partly) | pass | `sw.js` VERSION kana-v5 → kana-v6, `src/lesson.js` removed and all ten new modules added; verify: `PASS files`, `PASS version`, smoke (includes offline reload, light-offline.png identical to base) |
| R1 | pass | all in-scope criteria met, rows above |
| R2 | pass | `scripts/verify.sh --smoke`: files, version, generated, rules, smoke PASS; tests SKIP (no tests.html yet); `verify: ok` |
| R3 | pass | smoke passes with `scripts/` unchanged (`git diff origin/main -- scripts/` empty); all 44 smoke shots identical to base except the Settings timing noted under AC5 |
| R4 | n/a | no Words tab; the diff touches only the kana track |
| R5 | pass | screens pixel-identical to base in light and dark (shots/dark-learn.png, shots/dark-chart.png, shots/dark-settings.png); no hex colours in `src/core/` or `src/courses/` (grep) |
| R6 | n/a | this feature creates `src/core/` and the spec allows it to edit core |
| R7 | pass | nav keeps `aria-label="Sections"` and labelled buttons (`src/core/router.js:44-46`); `sheet` focuses its button (`src/core/dom.js:39`); `reduced()` still checks `prefers-reduced-motion` (`src/core/dom.js:12`); markup unchanged per the pixel comparison |

Findings

None.

## Step 2, round 1 — PASS

Range: `90d86d9..HEAD`

In scope: AC1, AC2, AC7 (completed by this step). AC3 and AC4 are only advanced; their tests.html tests are step 3.

| Item | Result | Evidence |
|---|---|---|
| AC1 | pass | `ls src/core` → `dom.js kinds.js registry.js router.js runner.js`; `wc -l src/app.js` → 19. app.js only imports, registers each course's tabs, exercises and kinds, and starts the router and service worker (`src/app.js:8-19`) |
| AC2 | pass | `grep -rnE "'(intro\|pick-reading\|pick-char\|listen\|type\|trace\|match)'" src/core/` prints nothing (rc=1). The spec's command lacks `-r` and errors on a directory, so it was run recursively. The runner dispatches with `exercises.get(ex.type)` (`src/core/runner.js:205-207`) |
| AC7 | pass | `scripts/verify.sh --smoke`: smoke PASS, `verify: ok`; `git diff origin/main -- scripts/` is empty |
| AC3 (advanced) | — | seven files in `src/courses/kana/exercises/`, each `export default { type, render(ex, ctx) }`; ctx is exactly stage, answer, mark, setFoot, next, say, settings, item (`src/core/runner.js:185-196`); `grep -rn import src/courses/kana/exercises/` shows only `core/dom.js`, `trace.js`, `../ui.js`, `../lesson.js`, no runner import |
| AC4 (advanced) | — | `src/core/kinds.js` looks kinds up by prefix; `src/courses/kana/kind.js:8-9` verdict and chip match base `src/app.js:170-171,395,436` character for character |
| R1 | pass | every in-scope criterion met, rows above |
| R2 | pass | `scripts/verify.sh --smoke --shots`: files, version, generated, rules, smoke PASS; tests SKIP (no tests.html yet); `verify: ok`. VERSION stays kana-v6 from step 1, which differs from main's kana-v5, as `check_version.sh` requires |
| R3 | pass | all 45 smoke shots from HEAD are byte-identical to those from 90d86d9 (worktree run, `cmp`), covering every exercise type, lesson/review/drill finish screens, light and dark. Own Playwright run with seeded `Math.random`, answering every exercise wrong until out of hearts and using keys `2` and Enter: the log of verdict HTML, heart counts, button labels, final screen markup and focus is identical on base and HEAD (`diff` empty), as are the screenshots. shots/light-lesson-wrong.png, shots/dark-lesson-wrong.png, shots/light-out-of-hearts.png, shots/dark-out-of-hearts.png, shots/light-lesson-match.png, shots/dark-lesson-trace.png, shots/light-lesson-done.png, shots/dark-drill-done.png |
| R4 | n/a | no Words tab; the diff touches only the kana track and core |
| R5 | pass | `src/styles.css` unchanged in the diff; no colour literals added; `bigKana` still prepends `gridSvg()` (`src/courses/kana/ui.js:88-92`); light and dark shots identical to base (see R3) |
| R6 | n/a | this feature creates `src/core/` and the spec allows it to edit core |
| R7 | pass | quit button `aria-label` (`src/core/runner.js:64`), sound button `aria-label="Play sound"` (`src/courses/kana/ui.js:57`); footer button gets focus after an answer (`runner.js:176`) and finish screens focus their first button (own run: focus on "Try again"); key shortcuts 1-4 and Enter still work (own run); `reduced()` gates the stage animation (`runner.js:208`) and the smoke dark run uses reduced motion |

Findings

None.

## Step 3, round 1 — PASS

Range: `4e0408a..HEAD`

In scope: AC3, AC4, AC6, AC8, AC9, AC10 (completed by this step).

| Item | Result | Evidence |
|---|---|---|
| AC3 | pass | `node scripts/run_tests.mjs` → `20 tests passed`, including "kana exercises registered" (`tests/registry.test.js:38-45`), which checks the list is exactly intro, pick-reading, pick-char, listen, type, trace, match, each with a `render` function, and that the kana course supplies them. `grep -rn import src/courses/kana/exercises/` shows imports only from `core/dom.js`, `trace.js`, `../ui.js` and `../lesson.js`; none from `core/runner.js` |
| AC4 | pass | "item kind for h:あ" and "item kind for k:ア" pass (`tests/kinds.test.js:8-27`). The literal verdict `<span class="jp" lang="ja">あ</span> is a` and chip `<span class="jp">あ</span><small>a</small>` match main's `src/app.js:598-599` (verdict) and `:823` (finish-screen chip), checked with `git show origin/main:src/app.js` |
| AC6 | pass | "kana node types" passes (`tests/registry.test.js:47-60`): types `lesson`, `review`, each with draw and start, every path lesson resolves to a type, and the lesson node's markup is compared with a literal. The smoke run's light-learn shot matches the step 1 evidence (shots/light-learn.png) |
| AC8 | pass | Own Playwright script (scratchpad, not repo) seeds `kana.progress.v1` with four finished lessons, 8 learned items, 135 XP, 25 XP today and a 4-day streak, then reloads. Output on HEAD: `status: 4 day streak 25 / 20 XP`; nodes `h-vowels-1`, `h-vowels-2`, `h-vowels-review`, `h-k-1` are `node done … completed`, `け こ` is `node current`, the rest locked; no console or page errors. The same script against an origin/main worktree gives identical text output and byte-identical screenshots (`cmp`). shots/light-learn-seeded.png (top: status bar, path), shots/light-learn-seeded-path.png (scrolled to the current node) |
| AC9 | pass | `tests.html` sets `window.testResults` through `tests/harness.js:52`; `node scripts/run_tests.mjs` → `20 tests passed` (≥15). Covers SRS grading and intervals (`tests/srs.test.js`, 6 tests), lesson, review and drill builders with queue lengths and exercise types under seeded `Math.random` (`tests/lesson.test.js`), the registry (`tests/registry.test.js`) and item kinds (`tests/kinds.test.js`). No test touches `localStorage` (`grep -rn "localStorage\|store" tests/` empty) |
| AC10 | pass | `scripts/verify.sh --smoke --shots`: `PASS files`, `PASS version`, `PASS smoke` (includes the offline reload). `sw.js` VERSION `kana-v6` (main `kana-v5`); `tests.html` and `tests/` are not in `FILES`, as the spec says |
| R1 | pass | every in-scope criterion met, rows above |
| R2 | pass | `scripts/verify.sh --smoke --shots`: files, version, generated, rules, tests, smoke all PASS; `verify: ok` |
| R3 | pass | diff adds only `tests.html` and `tests/*`; `src/` untouched; smoke passes with `git diff origin/main -- scripts/` empty; seeded-progress run identical to main (AC8) |
| R4 | n/a | no Words tab; the diff adds only test files |
| R5 | n/a | no served file or screen changes; `tests.html` is a developer page outside the app and not cached |
| R6 | n/a | no exercise, picture kind or content file added; the spec allows this feature to edit core |
| R7 | n/a | no app UI changed; the diff adds only the developer test page and test modules |

Findings

None.

## Final, round 1 — PASS

Range: `2165042..eec49d1` (merge-base origin/main..HEAD)

All criteria re-checked from scratch. Comparisons against main use a detached worktree of `2165042` in the scratchpad (removed afterwards).

| Item | Result | Evidence |
|---|---|---|
| AC1 | pass | `ls src/core` → `dom.js kinds.js registry.js router.js runner.js`; `wc -l src/app.js` → 19. `src/app.js:2-19` only imports, registers each course (tabs, exercises, kinds) and starts the router and service worker |
| AC2 | pass | `grep -rnE "'(intro\|pick-reading\|pick-char\|listen\|type\|trace\|match)'" src/core/` prints nothing (rc=1; run with `-r` since the spec's form errors on a directory). Dispatch is `exercises.get(ex.type)` (`src/core/runner.js:205-207`) |
| AC3 | pass | tests.html "kana exercises registered" passes (`node scripts/run_tests.mjs` → `20 tests passed`); seven files in `src/courses/kana/exercises/`, each `export default { type, render(ex, ctx) }`; ctx is stage, answer, mark, setFoot, next, say, settings, item (`src/core/runner.js:184-196`). `grep -rn import src/courses/kana/exercises/` shows only `core/dom.js`, `trace.js`, `../ui.js`, `../lesson.js`; no exercise or `ui.js` imports `core/runner.js` (`soundButton` takes `say` as a parameter, `ui.js:55`) |
| AC4 | pass | "item kind for h:あ" and "item kind for k:ア" pass (`tests/kinds.test.js:8-27`). The literals match main's `src/app.js:598-599` (verdict), `:823,864` (chip) and `:591` (speech of `item.kana`); lookup by prefix in `src/core/kinds.js:13-19` |
| AC5 | pass | `src/courses/index.js` registers `[kana]`. The 45 smoke shots from HEAD and from main (`scripts/verify.sh --smoke --shots` in both trees) are byte-identical (`cmp`), including learn, chart and settings in light and dark. shots/light-learn.png, shots/dark-learn.png, shots/light-chart.png, shots/dark-chart.png, shots/light-settings.png, shots/dark-settings.png |
| AC6 | pass | "kana node types" passes (`tests/registry.test.js:46-60`); `src/courses/kana/nodes.js` registers `lesson` and `review`; light-learn.png identical to main (AC5) |
| AC7 | pass | `scripts/verify.sh --smoke` → smoke PASS, `verify: ok`; `git diff origin/main -- scripts/` and `git diff 2165042 -- scripts/` are empty |
| AC8 | pass | Own Playwright script seeds `kana.progress.v1` (4 finished lessons, 8 learned items, 135 XP, 25 XP today, 4-day streak) and reloads, light and dark. Output: `status: 4 day streak 25 / 20 XP`; nodes あいう, えお, Vowels review, かきく `done … completed`, けこ `current`, rest locked; stored XP still 135; no console or page errors. Same script on main: identical text output and byte-identical screenshots. shots/light-learn-seeded.png, shots/dark-learn-seeded.png, shots/light-learn-seeded-path.png, shots/dark-learn-seeded-path.png |
| AC9 | pass | `tests.html` reports via `window.testResults` (`tests/harness.js`); `node scripts/run_tests.mjs` → `20 tests passed` (≥15): SRS grading and intervals (6, `tests/srs.test.js`), lesson/review/drill builders under seeded `Math.random` (`tests/lesson.test.js`), registry (`tests/registry.test.js`), item kinds (`tests/kinds.test.js`) |
| AC10 | pass | all 22 files under `src/core` and `src/courses` appear in `sw.js` FILES (grep loop, none missing); `VERSION` kana-v5 → kana-v6; tests.html and tests/ not in FILES; verify `PASS files`, `PASS version`, smoke PASS including the offline reload. shots/light-offline.png |
| R1 | pass | AC1–AC10 met, rows above |
| R2 | pass | `scripts/verify.sh --smoke --shots <tmp>`: files, version, generated, rules, tests, smoke PASS; `verify: ok` |
| R3 | pass | all 45 smoke shots (every exercise type; lesson, review and drill flows and finish screens; light and dark) byte-identical to main; seeded-progress run identical to main (AC8); `scripts/` unchanged. Trace and match call `ctx.mark` then `ctx.answer(true)`; `mark` ORs the missed flag (`runner.js:56-59`, same as main `app.js:485-488`), so scheduling is unchanged |
| R4 | n/a | no Words tab; the diff touches the kana track, core, tests and docs only |
| R5 | pass | `src/styles.css` and `index.html` unchanged; no colour literals in `src/core` or `src/courses` (grep for hex/rgb/hsl empty); intro character sits in the dashed practice square (shots/light-lesson-intro.png, shots/dark-lesson-intro.png); dark screens identical to main (shots/dark-learn.png, shots/dark-settings.png) |
| R6 | n/a | the spec makes this the feature that creates and may edit `src/core/` |
| R7 | pass | aria-labels: 11 in main's app.js, 11 across `src/core` and `src/courses` (quit, progress, hearts `runner.js:64-66`, nav `router.js:50`, Play sound `ui.js:57`). Keyboard: own script tabs to the Characters nav button, Enter opens the Characters screen; gold focus ring visible and identical to main in both modes (shots/light-focus-nav.png, shots/dark-focus-nav.png). Focus moves to the foot button after an answer (`runner.js:176`, reached by trace and match through `ctx.answer`) and to the first button on finish screens (`runner.js:221`). Reduced motion: `reduced()` gates the stage animation (`runner.js:208`), the single use in main |

Findings

None.
