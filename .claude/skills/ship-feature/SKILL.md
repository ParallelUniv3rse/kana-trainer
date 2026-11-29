---
name: ship-feature
description: Final full evaluation of a built feature, then push and open a pull request with links to spec.md and eval.md and screenshots embedded. Use when every plan step has passed.
argument-hint: "[NNN]"
---

# Ship

Feature: $ARGUMENTS (default: the highest-numbered folder in specs/ whose plan steps are all `[x]`)

(Called ship-feature because Claude Code reserves the name `ship`.)

1. Check every step in plan.md is `[x]`.
2. Start a fresh `evaluator` subagent for `final` over the whole feature. On a fail, run one `generator` per round on the findings and evaluate again; after 3 failed rounds, stop and ask the user with the findings.
3. Commit eval.md and shots/.
4. `git fetch origin main`. If main has moved, merge it in, make sure VERSION in sw.js differs from main's, and run `scripts/verify.sh --smoke` again.
5. Push the branch. Never push to main.
6. Open a pull request into main with `gh pr create`, or the GitHub tools if `gh` is missing. The body has:
   - one paragraph on what changed
   - links to spec.md and eval.md on the branch
   - the final verdict table from eval.md
   - the phone-sized screenshots that show the criteria, light and dark, embedded as `![name](https://github.com/OWNER/REPO/blob/COMMIT_SHA/specs/NNN-slug/shots/name.png?raw=true)`, with OWNER/REPO from `git remote get-url origin` and the full SHA of the pushed commit
   - anything not verified, said plainly
7. Give the user the PR link. They review and merge; you never merge.
