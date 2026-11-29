# 001: evaluation

## Step 1, round 1 — PASS

Range: `ee1b559..ea9acc3`

In scope: AC1, AC2, AC3, AC5 (plan step 1). AC4 belongs to step 2, but was also checked.

Evaluator script: `/tmp/claude-0/eval001/check.mjs` (not in the repo). It uses scripts/browser.mjs at 390×844 and waits for `navigator.serviceWorker.ready` and a `kana-` cache before it opens Settings.

| Item | Result | Evidence |
|---|---|---|
| AC1 | pass | Script: `AC1 light: line="Version kana-v6" expected="Version kana-v6" match=true`, and the same for dark (expected value read from sw.js). `.credits.nextElementSibling === .app-version` is true. shots/light-settings.png |
| AC2 | pass | Script: after the cache is copied to `kana-v99` and `kana-v6` is deleted, the line reads `Version kana-v99`. With caches `kana-v99`, `kana-v7` and `kana-v10`, it reads `Version kana-v99` (highest number). Diff: src/app.js `storedVersion()` reads `caches.keys()`. `grep -rn "kana-v[0-9]"` finds only sw.js:3 |
| AC3 | pass | Script: with `serviceWorkers: 'block'` in light and dark, `line=null errors=[]`. With `navigator.serviceWorker` removed, `line=null errors=[]`. With the service worker present but every cache deleted, `line=null`. shots/light-settings-no-sw.png |
| AC4 | pass (not in scope) | Script: `AC4 offline reload: line="Version kana-v6"` after `server.close()` and a reload |
| AC5 | pass | Computed colour equals `--muted` in both modes: light rgb(107,117,148) = #6B7594, dark rgb(141,152,185) = #8D98B9. Font is 13.12px, like the credits. shots/light-settings.png, shots/dark-settings.png |
| R1 | pass | AC1, AC2, AC3 and AC5 are met (rows above) |
| R2 | pass | `scripts/verify.sh --smoke --shots /tmp/claude-0/eval001/smoke`: files, version, generated, rules and smoke PASS; tests SKIP (no tests.html yet); `verify: ok` |
| R3 | pass | Smoke run passed through lesson, review, drill, chart and offline. The diff touches only Settings (src/app.js:437-454), one CSS rule and VERSION |
| R4 | n/a | No Words tab yet |
| R5 | pass | No characters added. The new rule `.app-version` (src/styles.css:393) sets only font-size and margin. Colour comes from `.muted` → `var(--muted)`. Dark mode: shots/dark-settings.png |
| R6 | n/a | No core/ yet |
| R7 | pass | The line is static text: no new controls, focus or motion. Existing focus and reduced-motion rules are unchanged (src/styles.css:78 and :395) |

Findings

None.

Note, not a finding: in the smoke run's own light-settings.png, Settings shows "Offline: Checking…" and no version line, because the screenshot is taken before the service worker has stored the files. Step 2 adds the smoke check that waits for the service worker.

## Step 2, round 1 — PASS

Range: `df15696..382e47b`

In scope: AC1, AC4 (plan step 2, completes AC4). The diff touches only scripts/smoke.mjs.

Evaluator scratch: `/tmp/claude-0/eval001-s2/` (not in the repo). Mutations were made on copies of the repo there, never in the repo.

| Item | Result | Evidence |
|---|---|---|
| AC1 | pass | `scripts/verify.sh --smoke --shots /tmp/claude-0/eval001-s2/smoke`: `PASS smoke`. The smoke run now reads VERSION from sw.js (smoke.mjs:10) and checks `.app-version` reads `Version kana-v6` in light and dark (smoke.mjs:58-64, 125-126). Its own screenshots now show the line: shots/smoke-light-settings.png, shots/smoke-dark-settings.png. Mutation, line text changed to `Version ${v}x`: smoke exits 1 with `light: Settings should show "Version kana-v6", got "Version kana-v6x"` (and dark, offline) |
| AC4 | pass | smoke.mjs:152 checks the line after `server.close()`, `setOffline(true)` and a reload; the real run passes. Mutation, line rendered only when `navigator.onLine`: smoke exits 1 with only `offline: Settings should show "Version kana-v6", got no version line`. Mutation, line never rendered: three messages (light, dark, offline), and `verify.sh --smoke` prints them under `FAIL smoke` |
| R1 | pass | AC1 and AC4 are met (rows above) |
| R2 | pass | `scripts/verify.sh`: files, version, generated, rules PASS, tests SKIP, `verify: ok`. With `--smoke`: also `PASS smoke`, `verify: ok` |
| R3 | pass | No served file changed (`git diff --stat`: scripts/smoke.mjs only, plus specs). Existing smoke steps are unchanged; the run still goes through lesson, review, drill, chart and offline and reports `smoke ok: intro, pick-reading, trace, type, pick-char, listen, match; offline reload` |
| R4 | n/a | No Words tab yet |
| R5 | n/a | No served file, style or markup changed |
| R6 | n/a | No core/ yet |
| R7 | n/a | No served file changed; no controls, focus or motion added |

Findings

None.

Note, not a finding: in `stored()` (smoke.mjs:67-70) the `includes(v)` result has no effect. `page.waitForFunction` with an async function resolves as soon as the promise settles, even when it resolves to false: a probe waiting for `kana-v999` resolved after 54 ms with value `false` (`/tmp/claude-0/eval001-s2/probe/stored.mjs`). The `await navigator.serviceWorker.ready` inside it does hold the run until the worker is active, which is after its install has filled the cache: with install delayed 14 s on a copy, the dark run waited about 4 s there and passed. So the wait works today; only the cache-name test in it is dead.

## Final — PASS

Range: `2165042..5ba2d21`

Re-checked from scratch at 390×844 with `/tmp/claude-0/eval001-final/check.mjs` (Playwright, scripts/browser.mjs server) and `scripts/verify.sh --smoke`.

| Item | Result | Evidence |
|---|---|---|
| AC1 | pass | check.mjs: light and dark, after the worker stored `kana-v6`, `.app-version` text is `Version kana-v6`, equal to `VERSION` read from sw.js; it is the next sibling of `.credits` and sits below it. smoke `expectVersion` (smoke.mjs:58) passed in both modes. shots/light-settings.png |
| AC2 | pass | check.mjs: cache `kana-v6` copied to `kana-v99` and deleted; re-opening Settings and a full reload both show `Version kana-v99`. Diff: src/app.js:444-454 reads `caches.keys()`; `grep -rn "kana-v[0-9]"` over js/html/css finds only sw.js:3. Assumption also holds: with `kana-v99`, `kana-v7`, `kana-v10` present the line shows `kana-v99` |
| AC3 | pass | check.mjs: (a) all caches deleted, Settings shows no line; (b) context with `serviceWorkers: 'block'`, no line, `caches.keys()` empty; (c) `navigator.serviceWorker` removed, no line. Console errors and page errors: none in all three. shots/light-settings-no-sw.png |
| AC4 | pass | check.mjs: server closed, context offline, reload, Settings shows `Version kana-v6`, no errors (shots/light-settings-offline.png). smoke offline step also runs `expectVersion` (smoke.mjs:152) and passed |
| AC5 | pass | Computed colour equals `var(--muted)` in both modes: light rgb(107,117,148) on paper rgb(242,244,248), contrast 4.15, same colour and size as the credits line above it; dark rgb(141,152,185) on rgb(16,22,43), contrast 6.25. 390×844 shots/light-settings.png, shots/dark-settings.png, line fully in view |
| R1 | pass | AC1-AC5 above |
| R2 | pass | `scripts/verify.sh --smoke`: files, version, generated, rules, smoke PASS; tests SKIP (no tests.html yet); `verify: ok` |
| R3 | pass | smoke lesson, review, drill and offline runs pass in light and dark; diff touches only Settings (src/app.js:437-454) and one CSS rule |
| R4 | n/a | no Words tab yet; the new line is English like the rest of Settings |
| R5 | pass | no new characters on screen, so no practice square involved; styles.css:393 adds size and margin only, colour comes from `.muted` (`var(--muted)`); dark mode shots/dark-settings.png |
| R6 | n/a | no core/ yet; no exercise, picture kind or content file added |
| R7 | pass | no new controls or icon buttons; the line is plain text with no motion. Existing reduced-motion rule unchanged (styles.css:395) |

Findings

None.
