---
name: feature
description: Turn a few lines of intent into an approved spec - a short interview, then specs/NNN-slug/intent.md and spec.md, then stop for approval. Use for every new feature or behaviour change in this repo.
argument-hint: "<what you want, in a few lines>"
---

# Feature: intent to spec

Intent: $ARGUMENTS

1. Read docs/harness.md and specs/README.md. Read only as much code and docs as you need to ask good questions. If the intent is empty, ask what the user wants.
2. Number the feature: the next free NNN in specs/ (start at 001), with a short slug. Create `specs/NNN-slug/` and write intent.md from the template, keeping the user's words as they wrote them.
3. Interview the user with AskUserQuestion: at most 5 questions in total, only ones whose answers change the spec. Ask about behaviour and edges, not about things the code or docs already settle. Fewer is better; none is fine. Record the answers in intent.md. If nobody can answer (a non-interactive run), choose, and list each choice under "Assumptions" in spec.md.
4. Write spec.md from the template. Every acceptance criterion is numbered and checkable by a script or visible in a screenshot. Rewrite any that is not. Stay at the level of behaviour; how to build it belongs in plan.md. Set `Status: draft`.
5. If you are on main, switch to a new branch `feature/NNN-slug`. Run `scripts/verify.sh`, then commit `specs/NNN-slug/` and push the branch (never main), so the draft survives a cloud session.
6. Show the user the spec (the criteria in full) and **stop**. Ask them to approve or change it. Do not plan or build in this turn.

When the user approves: set `Status: approved` with today's date in spec.md, commit it, then invoke the `plan` skill and carry on through `build` and `ship-feature` without asking for anything else.

Approval comes from the user in chat. Never set it yourself.
