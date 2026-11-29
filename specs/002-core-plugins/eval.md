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
