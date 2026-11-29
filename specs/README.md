# Specs

Every feature gets a folder here, `specs/NNN-slug/`, numbered in order from 001. It holds the whole state of the work, so any step can start from a clean context.

| File | Written by | Holds |
|---|---|---|
| intent.md | planner | your words and the interview answers |
| spec.md | planner, approved by you | goal, numbered acceptance criteria, scope |
| plan.md | planner | 3–8 steps, checked off as they pass |
| progress.md | generator | what each step did; the evaluator does not read it |
| eval.md | evaluator | verdicts and evidence, per step and final |
| shots/ | evaluator | phone-sized screenshots |

Start with `/feature <a few lines>`. You approve the spec, then review the pull request. See [docs/harness.md](../docs/harness.md).

Templates are in [_templates/](_templates/). A numbered folder is never reused, even if the feature is dropped.
