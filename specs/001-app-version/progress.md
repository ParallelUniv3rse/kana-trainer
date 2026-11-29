# 001: progress

## Step 1, round 1

- Changed: src/app.js adds `storedVersion()`, which reads `caches.keys()`, keeps names starting `kana-` and returns the one with the highest trailing number. Settings appends `<p class="app-version muted">Version kana-vN</p>` right after the credits once it resolves, the same async pattern as `offlineStatus()`. src/styles.css adds `.app-version` (same .82rem size as credits, 6px top margin, colour from `.muted`). sw.js VERSION bumped to `kana-v6`.
- Decisions: No version constant in app.js; the line comes only from the cache name. With no `serviceWorker` in navigator, no `caches`, no `kana-` cache, or a throwing `caches.keys()`, it returns null and no line is added. The line is inserted after `.credits` rather than appended to the screen, so it stays below the credits regardless of order.
- For later steps: the line is `p.app-version` with text `Version <VERSION>`, added asynchronously after Settings renders, so step 2's smoke check should wait for the selector rather than read it immediately.
- verify.sh: pass, `--smoke` pass. light-settings.png and dark-settings.png show `Version kana-v6` under the credits.

## Step 2, round 1

- Changed: scripts/smoke.mjs reads `VERSION` from sw.js once at start. New `stored(page)` waits for `navigator.serviceWorker.ready` and a cache named exactly `VERSION`; new `expectVersion(page, when)` opens Settings, waits up to 5 s for `.app-version` and records a problem like `light: Settings should show "Version kana-v6", got no version line` if the text differs. Each mode now waits for the stored cache before opening Settings, so `light-settings.png` and `dark-settings.png` from the smoke run show the version line. After the offline reload (and its screenshot), the run opens Settings again and checks the line.
- Decisions: The check pushes to `problems` instead of throwing, so a missing line doesn't hide later checks. Existing checks are unchanged; the only reordering is that the Settings screenshot is now taken after the service worker has stored the files. No served file changed, so VERSION stays `kana-v6`.
- For later steps: none planned. Negative check done by hand: with the line text changed to `Ver ...` in src/app.js, the smoke run failed in light, dark and offline with the message above (change reverted).
- verify.sh: pass, `--smoke` pass. Smoke light-settings.png shows `Version kana-v6` under the credits.
