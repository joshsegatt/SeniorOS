import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const hooksDir = path.join(process.cwd(), 'adapters', 'claude-code', 'hooks');
const { decide } = (await import(pathToFileURL(path.join(hooksDir, 'pretool-guard.mjs')).href)) as {
  decide: (raw: string) => { hookSpecificOutput: { permissionDecision: string } } | null;
};

const bash = (command: string) => JSON.stringify({ tool_name: 'Bash', tool_input: { command } });

test('Claude Code guard asks before destructive commands and stays silent otherwise', () => {
  for (const command of ['git push --force origin main', 'git reset --hard HEAD~1', 'git checkout -- .', 'rm -rf dist /home/u/project']) {
    assert.equal(decide(bash(command))?.hookSpecificOutput.permissionDecision, 'ask', command);
  }
  for (const command of ['git status', 'npm test', 'rm -rf node_modules']) assert.equal(decide(bash(command)), null, command);
  assert.equal(decide('not json'), null);
});

test('Claude Code guard judges the Windows PowerShell tool, and the plugin routes it to the guard', () => {
  const ps = (command: string) => JSON.stringify({ tool_name: 'PowerShell', tool_input: { command } });
  assert.equal(decide(ps('Remove-Item -Recurse -Force src'))?.hookSpecificOutput.permissionDecision, 'ask');
  assert.equal(decide(ps('git reset --hard HEAD'))?.hookSpecificOutput.permissionDecision, 'ask');
  assert.equal(decide(ps('Get-ChildItem')), null);
  const hooks = JSON.parse(readFileSync(path.join(process.cwd(), 'hooks', 'hooks.json'), 'utf8'));
  assert.match(hooks.hooks.PreToolUse[0].matcher, /(^|\|)PowerShell(\||$)/);
});

test('Claude Code guard also judges Grok shell calls, which load the same plugin', () => {
  for (const tool_name of ['run_terminal_command', 'Shell']) {
    const raw = (command: string) => JSON.stringify({ tool_name, tool_input: { command } });
    assert.equal(decide(raw('git reset --hard HEAD'))?.hookSpecificOutput.permissionDecision, 'ask', tool_name);
    assert.equal(decide(raw('git status')), null, tool_name);
  }
  // Grok approves a hook's question by itself under always-approve, so there the guard refuses.
  const grok = (permission_mode: string) => JSON.stringify({
    hookEventName: 'pre_tool_use', permission_mode, tool_name: 'run_terminal_command', tool_input: { command: 'git reset --hard HEAD' },
  });
  const denied = decide(grok('bypassPermissions')) as { hookSpecificOutput: { permissionDecision: string; permissionDecisionReason: string } } | null;
  assert.equal(denied?.hookSpecificOutput.permissionDecision, 'deny');
  assert.match(denied?.hookSpecificOutput.permissionDecisionReason ?? '', /was not run.*run it themselves/);
  assert.equal(decide(grok('default'))?.hookSpecificOutput.permissionDecision, 'ask');
  // Claude Code sends PascalCase event names: bypassPermissions there keeps asking.
  const claude = JSON.stringify({ hook_event_name: 'PreToolUse', permission_mode: 'bypassPermissions', tool_name: 'Bash', tool_input: { command: 'git reset --hard HEAD' } });
  assert.equal(decide(claude)?.hookSpecificOutput.permissionDecision, 'ask');
});

test('Claude Code guard runs as a hook without triggering the Antigravity guard it imports', () => {
  const r = spawnSync(process.execPath, [path.join(hooksDir, 'pretool-guard.mjs')], { input: bash('git status'), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, '');
});

test('Claude Code session start injects the SeniorOS routing rules', () => {
  const r = spawnSync(process.execPath, [path.join(hooksDir, 'session-start.mjs')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout) as { hookSpecificOutput: { hookEventName: string; additionalContext: string } };
  assert.equal(out.hookSpecificOutput.hookEventName, 'SessionStart');
  assert.match(out.hookSpecificOutput.additionalContext, /senior-engineering/);
  assert.match(out.hookSpecificOutput.additionalContext, /Approval boundary/);
});

test('Claude Code session start leaves out the .senior and CLI lines that cannot apply', async () => {
  const { rulesFor } = (await import(pathToFileURL(path.join(hooksDir, 'session-start.mjs')).href)) as {
    rulesFor: (rules: string, env: { hasSeniorDir: boolean; hasCli: boolean }) => string;
  };
  const rules = '- **Routing:** r\n- **Project state:** p\n- **Proof:** q\n\nIf the `senior` CLI is on PATH: c';
  assert.equal(rulesFor(rules, { hasSeniorDir: true, hasCli: true }), rules);
  const bare = rulesFor(rules, { hasSeniorDir: false, hasCli: false });
  assert.doesNotMatch(bare, /Project state|senior` CLI/);
  assert.match(bare, /Routing:\*\* r\n- \*\*Proof:\*\* q/);
  const repo = mkdtempSync(path.join(os.tmpdir(), 'ss-'));
  try {
    const r = spawnSync(process.execPath, [path.join(hooksDir, 'session-start.mjs')], { input: JSON.stringify({ cwd: repo }), encoding: 'utf8' });
    assert.doesNotMatch(JSON.parse(r.stdout).hookSpecificOutput.additionalContext, /Project state/);
    mkdirSync(path.join(repo, '.senior'));
    const s = spawnSync(process.execPath, [path.join(hooksDir, 'session-start.mjs')], { input: JSON.stringify({ cwd: repo }), encoding: 'utf8' });
    assert.match(JSON.parse(s.stdout).hookSpecificOutput.additionalContext, /Project state/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('the finish-gate risk review asks for the risks and status only, not the report again', async () => {
  const { finishReviewMessage } = (await import(pathToFileURL(path.join(process.cwd(), 'adapters', 'antigravity', 'hooks', 'lib.mjs')).href)) as {
    finishReviewMessage: (proven?: boolean) => string;
  };
  assert.match(finishReviewMessage(), /reply with only those two risks, their evidence and the ship status/);
  assert.match(finishReviewMessage(), /do not repeat the report/);
});

test('the finish gate skips its risk review when the final reply already names risks and a ship status', async () => {
  const { reportCoversReview } = (await import(pathToFileURL(path.join(process.cwd(), 'adapters', 'shared', 'finish-gate.mjs')).href)) as {
    reportCoversReview: (text?: string) => boolean;
  };
  assert.equal(reportCoversReview('Residual risks:\n- a caller outside src/ was not checked\n- Safari not tested\nStatus: READY WITH RESIDUAL RISK.'), true);
  assert.equal(reportCoversReview('Risks:\n1. null user, ruled out by test/a.test.js\n2. old rows, ruled out by the migration test\nNo residual risks. READY'), true, 'a closing summary after settled risks');
  assert.equal(reportCoversReview('Two risks, both ruled out by the import test. READY'), false, 'risks not listed one by one');
  assert.equal(reportCoversReview('Medium-risk change. Evidence: npm test passed. READY'), false, 'no named failure mode');
  assert.equal(reportCoversReview('Risks: (1) null user, ruled out by test/a.test.js; (2) old tokens without a role. READY'), false, 'the second risk is not settled');
  assert.equal(reportCoversReview('Risks: (1) null user, ruled out by test/a.test.js; (2) old tokens. No residual risks. READY'), false, 'the summary does not settle the second risk');
  // Review findings: a heading mid-sentence, text outside the list, one risk split in two, "not ruled out".
  assert.equal(reportCoversReview('Medium-risk change: null user ruled out by test; old tokens residual. READY'), false);
  assert.equal(reportCoversReview('Residual risk: Safari not tested.\nRisks:\n- null user, ruled out by test\n- old tokens\nREADY WITH RESIDUAL RISK'), false);
  assert.equal(reportCoversReview('Risks:\n- null user, ruled out by test\n- old tokens\nNot verified: Safari not tested.\nREADY'), false);
  assert.equal(reportCoversReview('Risks: null user, ruled out by a; also ruled out by b. READY'), false);
  assert.equal(reportCoversReview('Risks:\n- null user, not ruled out\n- old tokens, not ruled out\nREADY'), false);
  assert.equal(reportCoversReview('Risk level: medium\n- a ruled out\n- b residual\nREADY'), false);
  assert.equal(reportCoversReview('## Risks\n- null user: evidence test/a.test.js\n+ old tokens: evidence migration test\nREADY'), true);
  assert.equal(reportCoversReview('Fixed the bug, all tests pass. Ready to merge.'), false, 'no ship status');
  assert.equal(reportCoversReview('Status: READY'), false, 'no risk named');
  assert.equal(reportCoversReview('Done. READY WITH RESIDUAL RISK'), false, 'the status alone names no risk');
  assert.equal(reportCoversReview('No risks. READY'), false, 'names no risk');
  assert.equal(reportCoversReview('Medium-risk change, tests pass. READY'), false, 'names a risk level, not a risk settled by evidence');
  assert.equal(reportCoversReview('Risks: (1) null user from the admin caller, ruled out by test/policy.test.js; (2) old tokens without a role, residual. READY WITH RESIDUAL RISK'), true);
  assert.equal(reportCoversReview(undefined), false);
});

test('Claude Code stop gate blocks a finish with failing checks, at most twice, and lets a fixed change through', () => {
  const repo = mkdtempSync(path.join(os.tmpdir(), 'sog-'));
  const git = (...args: string[]) => assert.equal(spawnSync('git', args, { cwd: repo, encoding: 'utf8' }).status, 0);
  // Without NODE_TEST_CONTEXT: inherited from this test run, it turns the project's own `node --test` into a reporting
  // child that always exits 0, so the gate would see passing checks.
  const { NODE_TEST_CONTEXT: _parent, ...base } = process.env;
  const env = { ...base, SENIOROS_CLI: `"${process.execPath}" "${path.join(process.cwd(), 'dist', 'src', 'index.js')}"` };
  const stop = () => {
    const r = spawnSync(process.execPath, [path.join(hooksDir, 'stop-gate.mjs')], {
      input: JSON.stringify({ cwd: repo, session_id: `t${process.pid}` }), encoding: 'utf8', env, timeout: 240_000
    });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout ? (JSON.parse(r.stdout) as { decision: string; reason: string }) : null;
  };
  try {
    writeFileSync(path.join(repo, 'package.json'), JSON.stringify({ type: 'module', scripts: { test: 'node --test' } }));
    mkdirSync(path.join(repo, 'test'));
    writeFileSync(path.join(repo, 'test', 'f.test.js'), "import t from 'node:test'; import a from 'node:assert/strict'; import { f } from '../f.js'; t('f', () => a.equal(f(), 1));\n");
    writeFileSync(path.join(repo, 'f.js'), 'export const f = () => 1;\n');
    git('init', '-q', '-b', 'main'); git('config', 'user.email', 't@t'); git('config', 'user.name', 't'); git('add', '-A'); git('commit', '-q', '-m', 'init');

    assert.equal(stop(), null, 'no change: the agent may finish');
    writeFileSync(path.join(repo, 'f.js'), 'export const f = () => 2;\n');
    const blocked = stop();
    assert.equal(blocked?.decision, 'block');
    assert.match(blocked?.reason ?? '', /FAIL test/);
    assert.match(blocked?.reason ?? '', /Fix the root cause.*a change they ruled out/s);
    const again = stop();
    assert.equal(again?.decision, 'block', 'second block for the same change set');
    // An agent sent back twice with the same text edited a test the user had said not to touch.
    assert.match(again?.reason ?? '', /has not changed since this failure was last reported.*repeat that explanation briefly and stop/s);
    assert.equal(stop(), null, 'never more than two blocks for one change set');
    writeFileSync(path.join(repo, 'f.js'), 'export const f = () => 1;\nexport const g = 1;\n');
    assert.equal(stop(), null, 'a passing change set may finish');
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('importers-first gate: off by default; on, it sends back the first edit of existing source once per session', async () => {
  const { importersFirst } = (await import(pathToFileURL(path.join(hooksDir, 'importers-gate.mjs')).href)) as {
    importersFirst: (input: object, stateDir?: string) => string | null;
  };
  const repo = mkdtempSync(path.join(os.tmpdir(), 'so-gate-'));
  const state = path.join(repo, '.state');
  try {
    mkdirSync(path.join(repo, 'src'));
    mkdirSync(path.join(repo, 'test'));
    writeFileSync(path.join(repo, 'src', 'orders.js'), 'export {}\n');
    writeFileSync(path.join(repo, 'test', 'orders.test.js'), '\n');
    writeFileSync(path.join(repo, 'README.md'), '\n');
    const edit = (file: string, session = 's1', tool_name = 'Edit') => ({ session_id: session, cwd: repo, tool_name, tool_input: { file_path: file } });

    // The shipped hook never gates without the flag.
    assert.equal(decide(JSON.stringify(edit('src/orders.js', 'off'))), null);

    assert.equal(importersFirst(edit('README.md'), state), null, 'not source code');
    assert.equal(importersFirst(edit('test/orders.test.js'), state), null, 'a test');
    assert.equal(importersFirst(edit('src/new.js', 's1', 'Write'), state), null, 'a new file has no callers');
    assert.match(importersFirst(edit('src/orders.js'), state) ?? '', /import or call orders\.js/);
    assert.equal(importersFirst(edit('src/orders.js'), state), null, 'only once per session');
    assert.ok(importersFirst(edit(path.join(repo, 'src', 'orders.js'), 's2'), state), 'each session is asked once');

    // Edits through the shell count; reads and writes elsewhere do not.
    const sh = (command: string, session: string) => ({ session_id: session, cwd: repo, tool_name: 'Bash', tool_input: { command } });
    assert.equal(importersFirst(sh('cat src/orders.js 2>&1 | head', 'b1'), state), null, 'a read');
    assert.equal(importersFirst(sh('npm test > out.log 2>&1', 'b1'), state), null, 'a write elsewhere');
    assert.equal(importersFirst(sh("sed -i 's/a/b/' test/orders.test.js", 'b1'), state), null, 'a test');
    assert.equal(importersFirst(sh('cat src/orders.js | tee out.log', 'b1'), state), null, 'tee of a read');
    assert.equal(importersFirst(sh('grep -n writeFile src/orders.js', 'b1'), state), null, 'a search');
    assert.equal(importersFirst(sh(`node -e "[1].map(x => require('./src/orders.js'))"`, 'b1'), state), null, 'an arrow');
    assert.ok(importersFirst(sh("cat >> src/orders.js <<'EOF'\nexport const x = 1;\nEOF", 'b1'), state), 'a heredoc append');
    assert.ok(importersFirst(sh("cd repo && sed -i 's/a/b/' src/orders.js", 'b2'), state), 'an in-place edit');
    assert.ok(importersFirst(sh("for f in orders; do sed -i 's/a/b/' src/orders.js; done", 'b3'), state), 'inside a loop');
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});
