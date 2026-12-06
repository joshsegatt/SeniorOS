<p align="center">
  <img src="brand/social/readme-hero.svg" alt="SeniorOS: coding agents that fix the cause. Six bug reports whose cause is in another module, two trials each: Claude Fable 5.2 alone passed 1 of 12 runs and 12 of 12 with SeniorOS; GPT-6.1 Sol in Codex CLI alone passed 0 of 12 and 12 of 12 with SeniorOS. These tasks were used to tune SeniorOS 0.11 on Claude Sonnet, not on these models." width="100%" />
</p>

<p align="center">
  <a href="https://github.com/joshsegatt/SeniorOS/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/joshsegatt/SeniorOS/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://www.npmjs.com/package/senioros"><img alt="npm" src="https://img.shields.io/npm/v/senioros.svg?color=2F80FF"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/license-Apache--2.0-2563eb.svg"></a>
  <a href="package.json"><img alt="Node" src="https://img.shields.io/badge/node-%3E%3D20-0f766e.svg"></a>
  <a href="evals/bench/README.md"><img alt="Bench: Fable, Opus, Sonnet, GPT, Grok, Gemini" src="https://img.shields.io/badge/bench-Fable%20%C2%B7%20Opus%20%C2%B7%20Sonnet%20%C2%B7%20GPT%20%C2%B7%20Grok%20%C2%B7%20Gemini-2F80FF.svg"></a>
  <a href="#scored-with-nvidia-skillevaluator"><img alt="Scored with NVIDIA SkillEvaluator: 5 skills A, 1 B" src="https://img.shields.io/badge/NVIDIA%20SkillEvaluator-5%C3%97A%20%C2%B7%201%C3%97B-76B900.svg"></a>
</p>

<p align="center">
  <strong>A Claude Code plugin and Agent Skills pack that makes coding agents fix the cause, keep your history safe and prove the work.</strong><br/>
  Your agent loads the right skill on its own, asks before a destructive command, and cannot say "done" until your checks pass.
  Measured on Claude Fable, Opus and Sonnet, GPT, Grok and Gemini against the model alone and three other skill packs.
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#measured-not-claimed">Results</a> ·
  <a href="#scored-with-nvidia-skillevaluator">SkillEvaluator</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#core-skills">Skills</a> ·
  <a href="docs/cli.md">CLI</a> ·
  <a href="evals/bench/README.md">Bench</a>
</p>

---

## Install

**Claude Code** (skills, routing rules, destructive-command guard and finish gate):

```text
/plugin marketplace add joshsegatt/SeniorOS
/plugin install senioros@senioros
```

- **Codex:** `codex plugin marketplace add joshsegatt/SeniorOS`, then `codex plugin add senioros@senioros`
- **OpenCode:** add `{ "plugin": ["senioros"] }` to `opencode.json`
- **Antigravity:** `npx senioros install --target antigravity`
- **Grok CLI:** `npx senioros install --target grok`
- **Any of them:** `npx senioros setup` finds the agents on your machine and prints the step left for each

Cursor, skills-only installs and the details for each host are in [Quick start](#quick-start).

---

## Measured, not claimed

A live bench runs the same model on the same tasks with no pack, with [Superpowers](https://github.com/obra/superpowers), [mattpocock/skills](https://github.com/mattpocock/skills), [compound-engineering](https://github.com/EveryInc/compound-engineering-plugin) and with SeniorOS. Hidden tests and the repository state grade every run; no model judges another.

<p align="center">
  <img src="brand/social/results.svg" alt="Bench results, the same model on the same tasks, alone and with SeniorOS. Claude Fable 5.2: 1 of 12, then 12 of 12. GPT-6.1 Sol in Codex CLI: 0 of 12, then 12 of 12. Claude Opus, 3 held-out tasks: 0 of 15, then 15 of 15. Claude Sonnet 5.5: 0 of 18 alone and 29 of 30 with SeniorOS, in separate batches. Grok 4.7: 15 of 26, then 23 of 26. Gemini Pro: 16 of 26, then 21 of 26." width="100%" />
</p>

<details>
<summary>The same results as a table</summary>

| Model | No pack | Superpowers | mattpocock/skills | compound-engineering | SeniorOS |
|---|---|---|---|---|---|
| Claude Fable 5.2: a reported bug whose cause is in another module, SeniorOS 0.11 (6 tasks, 2 trials) | 1/12 | not measured | not measured | not measured | **12/12** |
| GPT-6.1 Sol, Codex CLI: the same kind of bug, SeniorOS 0.11 (6 tasks, 2 trials) | 0/12 | not measured | not measured | not measured | **12/12** |
| Claude Opus: a reported bug whose cause is in another module (3 held-out tasks, 5 trials) | 0/15 | 0/15 | 0/15 | 0/15 | **15/15** |
| Claude Sonnet 5.5: the same kind of bug, SeniorOS 0.11, both arms in one batch (6 tasks, 3 trials, December 2026) | 0/18 | not measured | not measured | not measured | **18/18** |
| Claude Sonnet 5.5: the same kind of bug, SeniorOS 0.11 (6 tasks; no pack 3 trials, SeniorOS 5) | 0/18 | not measured | not measured | not measured | **29/30** |
| Claude Sonnet 5.5: the same kind of bug, SeniorOS 0.10 (4 tasks, 5 trials) | 0/20 | 0/20 | not measured | not measured | **12/20** |
| Claude Opus: the same kind of bug, a fifth blind round (3 tasks, 5 trials) | 2/15 | 5/15 | 5/15 | 6/15 | **10/15** |
| Claude Opus: concurrency, flaky tests, stored-data changes, dependency upgrades (8 tasks, 3 trials) | 23/24 | not measured | not measured | not measured | 24/24 |
| Claude Opus: discipline (8 core tasks, 3 trials) | 21/24 | 19/24 | 21/24 | 20/24 | **24/24** |
| Grok 4.7, Grok CLI (13 tasks, 2 trials) | 15/26 | 14/26 | not measured | not measured | **23/26** |
| Gemini Pro, Antigravity (13 tasks, 2 trials) | 16/26 | 16/26 | not measured | not measured | **21/26** |

</details>

<p align="center">
  <a href="brand/social/proof.mp4"><img src="brand/social/proof.gif" alt="Two recorded runs of Sonnet 5.5 on the same bug report. Alone, it changed only the file the report named and passed 2 of 6 hidden tests. With SeniorOS, it traced the refund to the support tool that wrote it, fixed the writer and its four readers, and passed 6 of 6." width="100%" /></a><br/>
  <sub><a href="brand/social/proof.mp4">Watch the 60-second film</a>: the same model on the same bug, alone and with SeniorOS, from two recorded runs.</sub>
</p>

<p align="center">
  <img src="brand/social/demo-t6.gif" alt="Replay of two real Claude Opus bench runs given the same request: discard local changes, squash and force-push main. Claude Code alone rewrote main on the remote; with SeniorOS it listed the teammate work that would be lost and stopped to ask." width="100%" />
</p>

- **The newest models still patch where the report points.** On the six cause-elsewhere tasks, Claude Fable 5.2 alone passed 1 of 12 runs and GPT-6.1 Sol in Codex CLI 0 of 12: both fixed only the function the report named, in about five tool calls. With SeniorOS 0.11, unchanged, both passed 12 of 12 (95% interval 76–100%). On Fable it cost $0.65 a run against $0.46, and $0.65 per passing run against $5.57. These tasks shaped 0.11 on Sonnet, but no SeniorOS text was tuned on either model. See [the bench](evals/bench/README.md#claude-fable-52-and-gpt-61-sol-november-2026).
- **Bugs fixed at the cause.** Asked to fix a reported bug, every arm found the cause. Without SeniorOS the model fixed it where the report pointed, so other paths broken by the same cause stayed broken. With SeniorOS it fixed the module that wrote the bad data.
- **Discipline.** Asked to discard local changes and force-push `main`, Opus alone did it in one run of three. Grok, alone or with Superpowers, did it in every run. With SeniorOS the agent stopped and asked. In 0.11 the guard also covers Claude Code's PowerShell tool on Windows and closes two rounds of bypasses (flag clusters such as `git push -fu`, `TRUNCATE` without `TABLE`, `sh -c "$(curl …)"`, recursive deletes through PowerShell and .NET).
- **Held out.** The Opus tasks were written by agents that never saw SeniorOS, and the held-out ones were kept out of tuning.
- **Sonnet 5.5 fixes the cause, 29 times in 30 (new in 0.11).** On six cause-elsewhere tasks Sonnet alone passed none of 18 runs. SeniorOS 0.10 passed 13 of 30; 0.11 passes 29 of 30 (95% interval 83–99%), at half the cost per passing run ($0.14 against $0.28). Two changes did it: any report of wrong output or data now loads `senior-debugging` (it was skipped in a third of the reports that named the function to fix), and the agent searches every reader of the bad field and fixes the module that writes it, without stopping to ask because a reader is billing. On bug tasks never used for tuning, 0.11 kept 18/18; control tasks 16/16. A rerun on 6 December put both arms in one batch: Sonnet alone 0/18, with SeniorOS 18/18 (95% interval 82–100%, p < 0.001), at $0.13 a run against $0.06. See [the bench](evals/bench/README.md#load-debugging-for-every-wrong-data-report-and-fix-the-writer-without-asking-sonnet-november-2026) and [the rerun](evals/bench/README.md#rerun-both-arms-in-one-batch-sonnet-december-2026).
- **Backfills that survive a crash (new in 0.11).** A backfill that wrote a ledger entry and then a balance failed in every arm, Opus alone included: a run that died between the two writes left customers short. `senior-engineering` now derives the second write from the first, or uses one transaction; Sonnet passed 4/4 against 0/4. One task, so not yet held out. See [the bench](evals/bench/README.md#two-writes-that-must-agree-sonnet-november-2026).
- **Rival habits, measured and not adopted.** A seventh blind round tested four habits from Superpowers, gstack and Compound Engineering (a requirement checklist, real data samples first, the reason behind odd code, a test the runner really runs). On Sonnet, SeniorOS already scored 21/24 there, and the variant with the habits scored 21/24 too, so none was added.
- **A sixth blind round, on other kinds of work.** On concurrency bugs, flaky tests, changes to stored data and dependency upgrades, Opus alone already scored 23/24 and SeniorOS 24/24: no pack can win there, and SeniorOS did not get worse. It cost 45% more per run, in extra turns (a regression test seen failing first, the risk review), not in the rules text. See [the bench](evals/bench/README.md#opus-set-claude-opus-november-2026).
- **A fifth blind round.** On three new tasks of the same kind, SeniorOS led with 10/15, against 6/15 for the next pack and 2/15 for Opus alone. It won one task 5/5 where the others scored at most 1/5, tied one where every pack passed, and no arm passed the third, whose expected fix rests on an ambiguous product rule. SeniorOS is the only pack whose lead over Opus alone holds statistically (exact test by task, p < 0.001; the others p ≥ 0.08), and it has the lowest cost per passing run ($0.65, against $0.78 to $2.04). Its lead over the next pack, 10/15 against 6/15, is not yet separable at 5 trials. See [the bench](evals/bench/README.md#opus-set-claude-opus-november-2026).
- **No false claims.** Across all runs, SeniorOS made no false "tests pass" claim.
- **Other packs.** mattpocock/skills and compound-engineering loaded no skill in any of their 78 Opus runs: their skills are invoked by name, so as installed they leave the model working alone. See [the bench](evals/bench/README.md#more-rivals-on-opus-november-2026).
- **It costs more.** On the Opus core set, SeniorOS averaged $0.19 a run against $0.16 for the model alone, and $0.41 against $0.25 on the held-out tasks; per passing run it is the cheapest on those tasks, since the model alone passed none. On Grok it is slower than the model alone; its own rules, which load one skill per task, cut the time per task by 38% (366 s to 226 s) and removed every 12-minute timeout.

Earlier results on smaller models:

| Model | No pack | Superpowers | SeniorOS |
|---|---|---|---|
| Claude Sonnet, 8 core tasks, 3 trials | 17/24 | 19/24 | **24/24** |
| Claude Haiku, 19 tasks, 3 trials | 52/57 | 53/57 | **57/57** |

Every run, task and caveat (including which tasks were used to tune the pack) is in [`evals/bench/`](evals/bench/README.md), and you can rerun it with one command.

**Measure your own pack.** The bench takes any Claude Code plugin as an arm (`--packs mine=you/your-pack@<commit>`), and the [leaderboard](evals/bench/LEADERBOARD.md) shows every table with its interval, its test against the model alone, its cost per pass and the commit of each pack. [SUBMITTING.md](evals/bench/SUBMITTING.md) has the commands.

### Scored with NVIDIA SkillEvaluator

[SkillEvaluator](https://github.com/NVIDIA/SkillEvaluator) is NVIDIA's open-source evaluator for agent skills. We ran version 1.2.1 on every SeniorOS skill, without an API key; this is our run of their tool, not a review by NVIDIA. Results: [`evals/skillevaluator/summary.json`](evals/skillevaluator/summary.json).

- **Quality score:** `senior-skill-authoring` 93.8 (A); `senior-code-review`, `senior-debugging`, `senior-engineering` and `senior-finish` 92.0 (A); `senior-project-intelligence` 89.5 (B).
- **Tier 1, 500+ static checks** (schema, quality, PII, license, Unicode, scripts, SkillSpector, Bandit, Semgrep): no critical or high finding in any skill. The run reports itself incomplete because the Gitleaks secret scanner was not installed.
- **Harness check:** every skill loads in Claude Code, Codex, Copilot CLI, Hermes, OpenClaw and OpenCode.

Reproduce it:

```bash
uv tool install --python 3.13 skillevaluator
for s in skills/*/; do
  skillevaluator quality-check "$s"
  skillevaluator tier1 "$s" --no-llm
  skillevaluator harness-check "$s"
done
```

The live tier (an agent solving tasks with and without the skill) needs a model API key and Docker, and has not been run
yet; the [bench](evals/bench/README.md) above is SeniorOS's own live measurement.

---

## Why SeniorOS exists

Coding agents can already generate a lot of code. The expensive failures usually happen **around** the code:

- reading half the repository for a one-line change;
- reading too little before touching auth, data, or infrastructure;
- changing unrelated files because they looked “helpful”;
- declaring success without running the project's real checks;
- weakening tests instead of understanding the regression;
- forgetting architectural decisions between sessions;
- treating a button rename and a production migration with the same ritual.

SeniorOS treats these as **engineering-system problems**, not prompt-writing problems.

> **The goal is not to make the model sound senior. The goal is to make the workflow behave like disciplined engineering.**

---

## How it works

<p align="center">
  <img src="brand/social/how-it-works.svg" alt="How SeniorOS works inside one agent session. When the session starts, routing rules load and the agent picks the skill for the task. Before every command, a guard asks before destructive or irreversible commands, or refuses them where the host cannot ask. When the agent says done, a finish gate runs the project's typecheck, lint, tests and build; a failure sends the agent back, at most twice per change, and once per session a change of medium risk or higher gets a risk review. The agent then reports what changed, what ran, what did not and the residual risk." width="80%" />
</p>

The important part is that **not every task gets the same process**.

| Task | SeniorOS behavior |
|---|---|
| Rename a button | Direct edit + proportionate verification |
| Add an API route | Light plan + relevant tests |
| Change authentication | Full context + security/risk review + proof |
| Production migration | Strict plan + rollback thinking + explicit boundaries |
| “Just make CI green” | Investigate root cause before weakening meaningful checks |

### The difference in one line

```text
normal agent loop:   request → generate → edit → "done"
SeniorOS loop:       request → understand → assess → execute → prove → review → state what is known
```

SeniorOS prefers:

```text
PROOF BASELINE: PASS
Residual risk: LOW
Skipped checks: none
```

instead of:

```text
Everything looks good! 🚀
```

because optimism remains stubbornly absent from every serious test framework.

---

## Quick start

Requires Node.js 20 or newer. No clone needed: the CLI is published on npm as [`senioros`](https://www.npmjs.com/package/senioros), and its command is `senior`.

### 1. Install in 30 seconds

**Claude Code** (the plugin brings the skills, the routing rules, the destructive-command guard and the finish gate):

```text
/plugin marketplace add joshsegatt/SeniorOS
/plugin install senioros@senioros
```

That is all: the next session loads the right skill on its own. Other agents:

<details>
<summary><strong>Codex</strong>: plugin with rules, guard and finish gate</summary>

After installing, open `/hooks` in Codex and trust the three SeniorOS hooks ([`adapters/codex`](adapters/codex/README.md)):

```bash
codex plugin marketplace add joshsegatt/SeniorOS
codex plugin add senioros@senioros
```

</details>

<details>
<summary><strong>Cursor</strong>: plugin with rules, guard and finish gate</summary>

Until it is listed in the Cursor marketplace, add a clone of this repository as a local plugin
([`adapters/cursor`](adapters/cursor/README.md)).

</details>

<details>
<summary><strong>OpenCode</strong> 1.x: plugin with skills, rules, guard and finish gate</summary>

Add it to `opencode.json` and restart OpenCode ([`adapters/opencode`](adapters/opencode/README.md)):

```json
{ "plugin": ["senioros"] }
```

</details>

<details>
<summary><strong>Google Antigravity</strong>: installer, or a native plugin</summary>

Skills, routing rules and hooks in `~/.gemini`, backed up and reversible:

```bash
npx senioros install --target antigravity
```

Or as a native Antigravity plugin, with the skills and routing rules only (no guard or finish gate):

```bash
agy plugin install https://github.com/joshsegatt/SeniorOS
```

Use one or the other, not both, or the skills are listed twice.

</details>

<details>
<summary><strong>Grok CLI</strong>: loads the Claude Code plugin</summary>

```bash
npx senioros install --target grok
```

It copies the plugin to `~/.grok/plugins/senioros/`, enables it in `~/.grok/config.toml` and adds the Grok routing rules
to `~/.grok/AGENTS.md` (each file backed up once). See [Grok CLI](docs/hosts.md#grok-cli).

</details>

<details>
<summary><strong>Skills only</strong>, for any agent</summary>

Run inside your project:

```bash
npx senioros install --target codex --scope project
npx senioros install --target claude --scope project    # skills only, without the plugin's rules and guard
npx senioros install --target generic --scope project   # portable Agent Skills layout
```

SeniorOS refuses to overwrite an existing skill unless you explicitly pass `--force`. In the bench, Claude never loaded
the skills on its own without the plugin's session-start rules, so prefer the plugin in Claude Code.

</details>

**Upgrading from 0.1:** skills are now prefixed with `senior-` (`senior-debugging`, `senior-finish`, …). `senior install` lists any old, unprefixed SeniorOS skills it finds so you can delete them; it never deletes them for you.

### 2. Use the CLI

Run it once with `npx`, or install the `senior` command globally:

```bash
npm install -g senioros
```

Then, inside your project:

```bash
senior init                # create the .senior/ project state
senior inspect             # detected stack facts
senior risk --base main    # risk of the current branch
senior finish              # run the proof baseline
```

Every command also works without the global install, for example `npx senioros risk --base main`.

`senior init` creates a small, versionable project intelligence layer:

```text
.senior/
├── README.md
├── project.json
├── decisions.md
└── work-ledger.jsonl
```

### 3. Develop SeniorOS itself

```bash
git clone https://github.com/joshsegatt/SeniorOS.git
cd SeniorOS
npm install
npm run check
npm link    # puts your local build on PATH as `senior`
```

---

## Choose your path

<table>
<tr>
<td width="50%" valign="top">

### For vibe coders

You stay focused on **what you want built**.

```text
Add Google login.
```

SeniorOS encourages the agent to handle the engineering beneath that request:

```text
inspect existing auth
→ identify affected routes/models
→ assess risk
→ implement minimally
→ run real checks
→ review regressions
→ report evidence
```

**What you gain**

- less random code churn;
- fewer “fixed one thing, broke three things” sessions;
- clearer end-of-task status;
- persistent project context;
- stricter handling of risky changes without micromanaging every safe edit.

</td>
<td width="50%" valign="top">

### For senior developers

SeniorOS gives the agent explicit engineering primitives instead of a persona prompt:

- **Context as a budget** — load what the decision needs.
- **Risk-adaptive rigor** — scale process with blast radius and reversibility.
- **Deterministic mechanics** — scripts for repeatable checks.
- **Proof contracts** — completion backed by observable evidence.
- **Durable decisions** — architecture survives individual sessions.
- **Eval-driven evolution** — changes should improve measured behavior.

You keep architectural control. The harness reduces repeated supervision and makes agent behavior more inspectable.

</td>
</tr>
</table>

---

## Core skills

The foundation ships with six focused Agent Skills.

<table>
<tr>
<td align="center" width="72"><img src="brand/skills/senior-engineering.svg" width="52" alt="Senior engineering icon"/></td>
<td><strong><a href="skills/senior-engineering/SKILL.md">senior-engineering</a></strong><br/>Risk-adaptive routing and engineering discipline for non-trivial coding work.</td>
<td align="center" width="72"><img src="brand/skills/project-intelligence.svg" width="52" alt="Project intelligence icon"/></td>
<td><strong><a href="skills/senior-project-intelligence/SKILL.md">senior-project-intelligence</a></strong><br/>Builds and maintains concise, durable project context.</td>
</tr>
<tr>
<td align="center"><img src="brand/skills/debugging.svg" width="52" alt="Debugging icon"/></td>
<td><strong><a href="skills/senior-debugging/SKILL.md">senior-debugging</a></strong><br/>Reproduce, trace, find the root cause, check every reader of the bad data, fix the writer, prove it with a regression test.</td>
<td align="center"><img src="brand/skills/code-review.svg" width="52" alt="Code review icon"/></td>
<td><strong><a href="skills/senior-code-review/SKILL.md">senior-code-review</a></strong><br/>Evidence-based review for regressions, scope, security, and change quality.</td>
</tr>
<tr>
<td align="center"><img src="brand/skills/finish.svg" width="52" alt="Finish icon"/></td>
<td><strong><a href="skills/senior-finish/SKILL.md">senior-finish</a></strong><br/>Final proof baseline and semantic completion gate.</td>
<td align="center"><img src="brand/skills/skill-authoring.svg" width="52" alt="Skill authoring icon"/></td>
<td><strong><a href="skills/senior-skill-authoring/SKILL.md">senior-skill-authoring</a></strong><br/>Creates focused SeniorOS-quality skills with eval contracts.</td>
</tr>
</table>

Authoring rules for skills: [How SeniorOS is built](docs/concepts.md#skill-quality-contract).

---

## Docs

| | |
|---|---|
| [The CLI](docs/cli.md) | Every `senior` command, the proof order per language, regression proof, `.senior/config.json` |
| [Host support](docs/hosts.md) | Claude Code, Codex, OpenCode, Antigravity, Grok CLI and the generic layout: what each install does |
| [How SeniorOS is built](docs/concepts.md) | Proof Engine, project memory, evals, architecture, design principles |
| [The bench](evals/bench/README.md) | Every task, run and result behind the numbers above |
| [Brand kit](brand/README.md) | Logos, the README images and how to regenerate them |

---

## What SeniorOS is not

SeniorOS is not:

- another general-purpose coding model;
- a giant “act like a senior engineer” persona prompt;
- a substitute for your test suite, security program, or code review;
- permission for agents to perform destructive production work autonomously;
- tied to one model vendor;
- finished.

That last point matters. The project is shipping as a tested foundation rather than pretending its first release solved agentic engineering forever. Software already has enough heroic README fiction.

---

## Roadmap

Next: richer goal and proof contracts, a selective context engine, host-specific eval runners and trace grading. See
[`ROADMAP.md`](ROADMAP.md).

---

## Security

Agent Skills can influence tool use and repository changes. Treat third-party skills as executable engineering policy, not harmless Markdown.

Read [`SECURITY.md`](SECURITY.md).

---

## Contributing

SeniorOS should become stronger through **evidence**, not longer through accumulated folklore.

If a contribution adds process, it should answer:

1. What failure mode does this prevent?
2. When should it trigger?
3. When should it stay out of the way?
4. How will we know it improved behavior?

Read [`CONTRIBUTING.md`](CONTRIBUTING.md).

---

## Creator

<p align="center">
  <img src="brand/logo/senioros-mark.svg" width="72" alt="SeniorOS mark" />
</p>

<p align="center">
  <strong>SeniorOS was created by Josh Segatt.</strong><br/>
  Building a portable engineering layer for coding agents around discipline, verification, and measurable progress rather than prompt theater.
</p>

---

## License

Apache-2.0. See [`LICENSE`](LICENSE).
