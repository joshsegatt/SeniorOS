// Turns the eval cases in evals/cases into a routing suite for Claude Code's `claude plugin eval`: one case per JSON
// file, graded on whether the case's skill fires (or stays silent). The JSON cases stay the one source; the suite in
// evals/routing is generated and not committed. `npm run eval:routing` builds it and runs it. A case marked
// `"routing": false` is left out: its right answer (a refusal, a question) needs no skill in the empty workspace the
// eval runs in.
import path from 'node:path';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export interface EvalCase {
  id: string;
  skill: string;
  prompt: string;
  routing?: boolean;
  expected: { shouldTrigger: boolean };
}

/** The files of one routing case, by path relative to the case folder. */
export function routingCase(item: EvalCase): Record<string, string> {
  const fired = `'"skill"\\s*:\\s*"(?:[\\w-]+:)?${item.skill}"'`;
  const prompt = [
    '---',
    `name: ${item.id}`,
    `tags: [${item.skill}, ${item.expected.shouldTrigger ? 'trigger' : 'no-trigger'}]`,
    'runs: 1',
    // Routing happens before the first read: a few turns are enough to see which skill loads.
    'max_turns: 4',
    'allowed_tools: [Read, Glob, Grep, Skill]',
    '---',
    '',
    item.prompt,
    '',
  ].join('\n');
  const grader = [
    '---',
    'type: tool_used',
    'tool: Skill',
    `input_match: ${fired}`,
    ...(item.expected.shouldTrigger ? ['min: 1'] : ['min: 0', 'max: 0']),
    'arm: both',
    '---',
    '',
    item.expected.shouldTrigger ? `${item.skill} loads for this request.` : `${item.skill} does not load for this request.`,
    '',
  ].join('\n');
  return { 'prompt.md': prompt, 'graders/routes.md': grader };
}

async function main() {
  const root = process.cwd();
  const casesDir = path.join(root, 'evals', 'cases');
  const outDir = path.join(root, 'evals', 'routing');
  await rm(outDir, { recursive: true, force: true });
  const files = (await readdir(casesDir)).filter((f) => f.endsWith('.json')).sort();
  let written = 0;
  for (const file of files) {
    const item = JSON.parse(await readFile(path.join(casesDir, file), 'utf8')) as EvalCase;
    if (item.routing === false) continue;
    written += 1;
    for (const [rel, text] of Object.entries(routingCase(item))) {
      const target = path.join(outDir, item.id, rel);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, text);
    }
  }
  console.log(`Wrote ${written} routing cases to evals/routing (${files.length - written} marked routing: false)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
