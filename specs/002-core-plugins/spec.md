# 002: split the app into core and plug-ins

Status: approved 2026-11-29 (the user asked in chat for the plan to be rewritten as specs and implemented in a subsession)

## Goal

`src/app.js` holds the router, every screen, the lesson runner and all seven kana exercises. Split it into a small core and plug-ins, following "Architecture" in `docs/implementation-plan.md`, so later features add exercises, item kinds, path nodes and courses as new files without editing the core. Nothing visible changes, and saved progress keeps working. The feature also adds `tests.html`.

## Acceptance criteria

Each one is checkable by a script or visible in a screenshot.

1. `src/core/` holds `dom.js`, `router.js`, `runner.js` and `registry.js`, and `src/app.js` only imports, registers the courses and starts the router (under 60 lines) — check: file listing; `wc -l src/app.js`.
2. The runner never names an exercise type: `grep -nE "'(intro|pick-reading|pick-char|listen|type|trace|match)'" src/core/` prints nothing — check: that command.
3. Each of the seven kana exercises is its own file in `src/courses/kana/exercises/`, exporting `{ type, render(ex, ctx) }`, and reaches the runner only through `ctx` (`stage`, `answer`, `mark`, `setFoot`, `next`, `say`, `settings`, `item`) — check: tests.html test "kana exercises registered" lists the seven types; grep shows no exercise file imports from `src/core/runner.js` internals other than through `ctx`.
4. Item kinds are looked up by id prefix (`h:`, `k:`), and the kana kind gives the same verdict text, speech and finish-screen chip as today — check: tests.html tests "item kind for h:あ" and "item kind for k:ア" comparing with the strings the current app produces.
5. Courses are registered in `src/courses/index.js`; the kana course supplies the Learn and Characters screens, and the nav still shows Learn, Characters, Settings in that order with the same icons — check: screenshots `light-learn.png`, `dark-learn.png`, `light-chart.png`, `light-settings.png` compared with the same screens on main.
6. Path node types are a registry; the kana path's lesson and review nodes are registered node types and draw as before — check: tests.html test "kana node types"; screenshot `light-learn.png`.
7. Kana behaviour is unchanged: `scripts/verify.sh --smoke` passes with `scripts/smoke_page.js` and `scripts/smoke.mjs` unmodified — check: verify output; `git diff origin/main -- scripts/` is empty.
8. Progress saved by the current app loads unchanged: a Playwright script seeds `kana.progress.v1` with finished lessons, XP and a streak, reloads, and the Learn path and status bar show them — check: script output; screenshot `light-learn-seeded.png`.
9. `tests.html` exists, reports through `window.testResults`, and covers SRS grading and intervals, the kana lesson, review and drill builders (queue length and exercise types for a seeded `Math.random`), the registry, and the item kinds — check: `node scripts/run_tests.mjs` passes with at least 15 tests.
10. Every new module is in `FILES` in `sw.js`, `VERSION` is bumped, and the app reloads offline — check: `scripts/verify.sh --smoke` (files, version, smoke offline).

## Out of scope

- Anything in the words track
- Any change to how the kana track looks or behaves
- New settings
- Picture kinds (they arrive with the words track in 003)

## Plug-in types affected

Creates the registries for courses, path nodes, exercises and item kinds, and moves the kana track into them. `src/core/` is created here; this is the feature that may edit it.

## Content files changed

None.

## Assumptions

- `src/lesson.js` moves to `src/courses/kana/lesson.js` and `src/trace.js` stays shared (the words track reuses `gridSvg` and the tracer), at `src/core/trace.js` or where it is.
- `tests.html` sits in the repo root, is not in `FILES`, and its test modules live in `tests/`.
