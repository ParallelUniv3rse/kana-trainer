---
name: plan
description: Turn an approved spec.md in specs/ into plan.md with 3-8 steps. Use after the user approves a spec.
argument-hint: "[NNN]"
---

# Plan: spec to steps

Feature: $ARGUMENTS (default: the highest-numbered folder in specs/ with an approved spec and no plan.md)

1. Read spec.md. Refuse to plan, and say why, if it is not `Status: approved`, or if any acceptance criterion cannot be checked by a script or seen in a screenshot.
2. Read the code and docs the spec touches.
3. Write plan.md from the template: 3 to 8 steps. Each step fits in one fresh context, leaves the app working, and names its files and the criteria it advances. Every criterion is covered by some step. Use fewer steps only if the feature really is that small, and say so in the plan.
4. Each step that changes a served file says to bump VERSION (once per branch is enough) and to add new files to FILES.
5. Create progress.md from the template, run `scripts/verify.sh`, commit both, and invoke the `build` skill. The plan needs no approval.
