# 001: progress

## Step 1, round 1

- Changed: src/app.js adds `storedVersion()`, which reads `caches.keys()`, keeps names starting `kana-` and returns the one with the highest trailing number. Settings appends `<p class="app-version muted">Version kana-vN</p>` right after the credits once it resolves, the same async pattern as `offlineStatus()`. src/styles.css adds `.app-version` (same .82rem size as credits, 6px top margin, colour from `.muted`). sw.js VERSION bumped to `kana-v6`.
- Decisions: No version constant in app.js; the line comes only from the cache name. With no `serviceWorker` in navigator, no `caches`, no `kana-` cache, or a throwing `caches.keys()`, it returns null and no line is added. The line is inserted after `.credits` rather than appended to the screen, so it stays below the credits regardless of order.
- For later steps: the line is `p.app-version` with text `Version <VERSION>`, added asynchronously after Settings renders, so step 2's smoke check should wait for the selector rather than read it immediately.
- verify.sh: pass, `--smoke` pass. light-settings.png and dark-settings.png show `Version kana-v6` under the credits.
