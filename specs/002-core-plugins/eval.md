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
