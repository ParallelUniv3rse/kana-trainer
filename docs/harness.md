# Harness

Rules for every Claude task in this repo, and how a feature gets from a few lines of intent to a pull request.

## Rules

- End every task with `scripts/verify.sh` passing. A Stop hook enforces it.
- New features and behaviour changes go through `specs/` and the skills. Small fixes don't need a spec.
- The constraints in CLAUDE.md hold: no build step, no npm, no frameworks, offline, relative paths.
- Never edit generated files. Change the `build/` script and run it.
- No script or hook calls a model or needs an API key. Model work happens in Claude Code sessions and subagents.
- Never push to main or merge a pull request.

## A feature, start to finish

You step in twice: to approve the spec, and to review the pull request.

| Step | Skill | Result |
|---|---|---|
| 1 | `/feature <intent>` | up to 5 questions, then intent.md and spec.md; **stops for your approval** |
| 2 | `plan` | plan.md, 3–8 steps |
| 3 | `build` | per step: a fresh generator, then a fresh evaluator; at most 3 rounds, then it asks you |
| 4 | `ship-feature` | final evaluation, push, pull request; **you review and merge** |

After you approve, 2–4 run on their own. To resume in a new session, say "build NNN": the files hold all the state.

The generator and evaluator are defined in `.claude/agents/`. The evaluator gets the spec, the diff, script output and screenshots, never the generator's notes or reasoning. The rubric is in `.claude/skills/evaluate/SKILL.md`.

## Checks

```bash
scripts/verify.sh                  # quick, no browser while there is no tests.html
scripts/verify.sh --smoke          # adds the browser run
scripts/verify.sh --smoke --shots /tmp/shots
```

| Check | Fails when |
|---|---|
| files | a served file is missing from `FILES` in sw.js, or a listed file doesn't exist |
| version | a served file differs from main but `VERSION` doesn't |
| generated | a generated file changed and its build/ script didn't |
| rules | a URL to another origin, package.json or node_modules, or an absolute path like `/src` |
| tests | a test in tests.html fails (skipped until the file exists) |
| smoke | a kana lesson, review, drill, trace or match round breaks, the first word lesson (one wrong answer) doesn't reach its finish screen, or the first picture book doesn't play in Listen mode through its questions to its finish screen, light or dark; a console error; the app doesn't reload offline, or a word lesson or the book doesn't play after the offline reload |

"Served" means `src/`, `icons/` and web files in the repo root, except `tests.html` (see `scripts/served.py`). Test modules that the app doesn't load belong in `tests/`.

The version and generated checks compare against `origin/main` (or `main`). If neither exists, run `git fetch origin main`.

### tests.html

When its tests have run, the page sets:

```js
window.testResults = { passed: 12, failed: 1, failures: [{ name: 'srs intervals', message: '...' }] };
```

### Smoke run

`scripts/smoke_page.js` answers the exercises from inside the page. It gives the app a stand-in Japanese voice so listening exercises always appear, and seeds `Math.random`. A new kana or word exercise type, or a renamed screen element, needs a matching change there. The word lesson runs after the kana sessions, so adding it didn't change what they draw. The first book runs after the word lesson: its short lesson for new words when it has any, then Listen to the end (the stand-in voice has no `speaking`, so pages turn on the reader's timer, about 3 s each), a check that every line was spoken in order, and its questions. `window.__smoke.said()` returns what the voice was asked to say.

## Hooks

In `.claude/settings.json`:

- **Before Edit or Write**: generated files are blocked, with a pointer to the build script.
- **After Edit or Write** under `src/`: a reminder while `VERSION` is still main's.
- **Stop**: runs the quick `verify.sh` (no smoke) and blocks while it fails. After 3 blocks in a row it lets the turn end with a warning, so Claude can stop and ask.

Cloud sessions also have their own Stop hook about unpushed commits. It lives outside the repo; both run.

## Setup

**Cloud sessions:** nothing. Chromium and Playwright are preinstalled; don't install them again.

**Your machine**, once (needs Python 3, Node, git, and `gh` for pull requests):

```bash
npm install -g playwright
```

```bash
playwright install chromium
```

Installed globally, so the repo gets no package.json. The scripts look for Playwright through `NODE_PATH` and `npm root -g`. `PLAYWRIGHT_MODULE` and `CHROMIUM_PATH` override where they look.

**Running unattended:** the build loop runs scripts, commits and pushes. The repo grants no permissions; if your permission mode asks about each of these, the loop waits for you.

## Choices that differ from the first design

- The final skill is `ship-feature`, not `ship`: Claude Code reserves `ship` and would not load it.
- `plan` shares its name with the built-in plan mode command. Claude invokes the skill itself, so you don't need to type it.
- Added `.claude/agents/` to fix what the generator and evaluator may do, and the helpers `served.py`, `lib.sh`, `browser.mjs` and `smoke_page.js`.
- `rules` allows XML namespace URLs and the KanjiVG credit link in Settings; neither is fetched.
- `/feature` commits and pushes the draft spec before stopping, so it survives a cloud session.
- The Stop hook gives up after 3 blocks instead of blocking forever.
- Anthropic's [harness article](https://www.anthropic.com/engineering/harness-design-long-running-apps) found that newer models needed less: it moved to one evaluation at the end and dropped the per-step resets. The [SDLC playbook](https://claude.com/resources/articles/the-ai-native-sdlc-playbook) adds a human approval of the plan. This harness keeps a fresh generator and evaluator per step and only your two stops. If a feature costs too much usage, cutting the per-step evaluation is the first thing to try.
