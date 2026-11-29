# 001: app version in Settings

Status: approved 2026-11-29

## Goal

Settings shows which version of the app is stored on this device, so you can tell whether a phone has picked up an update. The version is the `VERSION` name of the service worker's cache (for example `kana-v6`), shown as a line of small muted text under the credits.

## Acceptance criteria

Each one is checkable by a script or visible in a screenshot.

1. Once the app is stored, Settings shows `Version kana-vN` below the credits, where `kana-vN` equals `VERSION` in sw.js — check: Playwright script comparing the line with sw.js; screenshot `light-settings.png`.
2. The line names the version of the stored files: it comes from the cache on the device, and no second copy of the version number is added to the code — check: Playwright script that renames the cache and sees the line follow; diff.
3. When nothing is stored yet, or the browser has no service worker, there is no version line and no console error — check: Playwright script with service workers blocked; screenshot.
4. The line is still there after an offline reload — check: Playwright script with the server stopped.
5. The line uses the muted colour and is readable in light and dark mode at 390×844 — check: screenshots `light-settings.png`, `dark-settings.png`.

## Out of scope

- A separate release number, changelog or "update available" message
- Forcing an update
- Changing how the service worker caches

## Plug-in types affected

None. There is no core/ yet.

## Content files changed

None.

## Assumptions

- The wording is `Version kana-vN`, in English like the rest of Settings.
- If more than one `kana-` cache exists (during an update), the highest number is shown.
