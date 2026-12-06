import test from 'node:test';
import assert from 'node:assert/strict';
import { routingCase, selectRoutingCases } from '../scripts/gen-plugin-evals.js';

const base = { id: 'x', skill: 'senior-debugging', prompt: 'The export crashes on empty carts.' };

test('a trigger case requires the skill to load, matching the plugin-namespaced name', () => {
  const files = routingCase({ ...base, expected: { shouldTrigger: true } });
  const grader = files['graders/routes.md'] ?? '';
  assert.match(grader, /^type: tool_used$/m);
  assert.match(grader, /^min: 1$/m);
  assert.doesNotMatch(grader, /^max:/m);
  const pattern = new RegExp(/^input_match: '(.*)'$/m.exec(grader)?.[1] ?? '$^');
  assert.ok(pattern.test('{"skill": "senioros:senior-debugging"}'));
  assert.ok(pattern.test('{"skill":"senior-debugging"}'));
  assert.ok(!pattern.test('{"skill": "senioros:senior-finish"}'));
  assert.match(files['prompt.md'] ?? '', /The export crashes on empty carts\./);
});

test('a non-trigger case requires the skill to stay silent, scored in every arm', () => {
  const grader = routingCase({ ...base, expected: { shouldTrigger: false } })['graders/routes.md'] ?? '';
  assert.match(grader, /^max: 0$/m);
  assert.match(grader, /^arm: both$/m);
});

test('only cases marked routing: false are left out of the suite', () => {
  const kept = selectRoutingCases([{ routing: false, id: 'a' }, { routing: true, id: 'b' }, { id: 'c' }]).map((c) => c.id);
  assert.deepEqual(kept, ['b', 'c']);
});
