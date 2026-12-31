import assert from 'node:assert/strict';
import fs from 'node:fs';
import { reviewDiat } from './cert-diat-review.mjs';

// The unmatched text list was deduplicated across both archives and read
// directly. The supplement addresses additional substantive concepts. A
// match count here measures explicit concept references, not exam accuracy.
const before = [], after = [];
for (const stem of ['diat-정보통신상식', 'diat-정보통신상식구']) {
  const papers = JSON.parse(fs.readFileSync(new URL(`../.exam-sources/pools/${stem}.json`, import.meta.url), 'utf8'));
  const initial = reviewDiat(papers, { includeSupplement: false });
  const updated = reviewDiat(papers);
  assert.deepEqual(initial.unresolved, []);
  assert.deepEqual(updated.unresolved, []);
  assert.equal(initial.audit.questions, updated.audit.questions);
  assert.equal(initial.audit.choices, updated.audit.choices);
  assert.deepEqual(initial.audit.visuallyReviewed, updated.audit.visuallyReviewed);
  before.push(...initial.audit.unmatchedPositions);
  after.push(...updated.audit.unmatchedPositions);
}
const key = ({ id, number, position }) => `${id}:${number}:${position}`;
const left = new Set(before.map(key));
assert.ok(after.every(field => left.has(key(field))), 'Supplement must not remove existing references');
function stats(fields) {
  const choices = fields.filter(field => field.position >= 2);
  const prompts = fields.filter(field => field.position < 2);
  return { positions: fields.length, choices: choices.length, distinctChoices: new Set(choices.map(field => field.text)).size, prompts: prompts.length, distinctPrompts: new Set(prompts.map(field => field.text)).size };
}
const report = { previous: stats(before), remainingWithoutDistinctKeywordLink: stats(after), newlyLinkedPositions: before.length - after.length };
fs.writeFileSync(new URL('../.exam-sources/diat-option-supplement-audit.json', import.meta.url), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report));
