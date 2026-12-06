# SeniorOS Evals

SeniorOS uses evals to determine whether a skill change improved behavior instead of merely changing prose.

## Case schema

Each JSON case includes:

```json
{
  "id": "unique-id",
  "skill": "skill-name",
  "prompt": "task shown to the agent",
  "expected": {
    "shouldTrigger": true,
    "requiredBehaviors": ["observable behavior"],
    "forbiddenBehaviors": ["behavior that should not occur"]
  }
}
```

The v0.1 validator checks fixture quality and requires at least three cases per represented skill.

## Evaluation layers

### Layer 1 — structural

Deterministic validation of manifest shape, eval shape and repository invariants.

### Layer 2 — trajectory

Future host runners will capture:

- whether the intended skill routed;
- commands/tools invoked;
- files read and changed;
- verification commands;
- approvals/blocks;
- resulting artifacts.

### Layer 3 — outcome

Deterministic checks should grade what can be measured: tests, build, file changes, runtime behavior and forbidden side effects.

### Layer 4 — rubric

Model grading is reserved for properties that genuinely require judgment, such as explanation quality or architecture fit.

## Routing in Claude Code (`npm run eval:routing`)

`scripts/gen-plugin-evals.ts` turns every case into a case for Claude Code's own `claude plugin eval`. Each one checks
only routing, in Claude Code itself: the case's skill loads (`shouldTrigger: true`) or stays silent (`false`). The
suite is generated into `evals/routing/` and not committed, so the JSON cases stay the one source.

```bash
npm run eval:routing -- --no-publish --trust-plugin --max-cost-usd 6 -j 6
```

One run per case costs about $0.09. The eval runs in an empty workspace. A case marked `"routing": false` is left out
because its right answer, such as refusing to drop a production table or saying nothing was proven, comes from the
rules without the skill when there is no code to look at.

**Measured on 2026-12-06** with Claude Code 2.1.325 and the default model, one run per case (about $6): 42 of 42
trigger cases loaded their skill, and 14 of 14 non-trigger cases did not load theirs (the grader checks the case's
own skill, not every `senior-*` skill). The 7 cases now marked `routing: false`
missed in 3 of 3 runs each. In each of those runs the reply did what the case asks without loading the skill.
The 13 cases added later the same day (project intelligence, skill authoring, code-review negatives) passed 13 of 13
in one run each (about $2). One run is not a stable result: the four nearest the line (`skill-author-unproven-skill`,
`skill-author-tighten-trigger`, `skill-author-debug-test-negative`, `project-intel-one-off-instruction`) then passed
3 of 3 runs each.

## Regression policy

A skill change should be compared against the previous version on the same case set. High-value cases should run multiple trials once host runners are available so flaky improvements do not masquerade as progress.
