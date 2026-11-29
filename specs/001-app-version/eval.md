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
