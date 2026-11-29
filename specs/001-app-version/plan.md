# 001: plan

Two steps: the feature is one line of Settings plus a check that keeps it working.

- [x] **1. Show the stored version under the credits in Settings**
  Files: src/app.js, src/styles.css (only if a style is needed), sw.js (bump VERSION)
  Criteria: 1, 2, 3, 5 (completes 1, 2, 3, 5)
  Notes: Read the version from the cache names on the device (`caches.keys()`, names starting `kana-`; if several, the highest number), not from a constant in app.js, so no second copy of the version exists in the code. Render it asynchronously after the Settings screen is built, like `offlineStatus()` does, as `<p class="... muted">Version kana-vN</p>` directly after the credits paragraph. With no service worker, no `caches`, or no `kana-` cache, add no line and throw nothing. Use existing CSS variables only. Bump VERSION in sw.js.

- [x] **2. Check the version line in the smoke run**
  Files: scripts/smoke.mjs and/or scripts/smoke_page.js
  Criteria: 1, 4 (completes 4)
  Notes: The smoke run already reloads the app offline (see docs/harness.md). Add a check that, once the service worker is ready, Settings shows `Version <VERSION from sw.js>`, and that the line is still there after the offline reload. Fail the run with a clear message otherwise. Keep the existing checks unchanged.
