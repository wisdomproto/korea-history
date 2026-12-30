import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { reviewComputerSkills } from './cert-computer-skills-review.mjs';

const index = JSON.parse(fs.readFileSync(new URL('../lib/pool-index.json', import.meta.url), 'utf8'));
for (const stem of ['컴퓨터활용능력-1급', '컴퓨터활용능력-2급']) {
  const papers = JSON.parse(fs.readFileSync(new URL(`../.exam-sources/pools/${stem}.json`, import.meta.url), 'utf8'));
  const { rows, unresolved, audits } = reviewComputerSkills(papers, { collectUnmatched: true });
  const pool = JSON.parse(gunzipSync(fs.readFileSync(new URL(`../public/exam-pools/${index[stem].id}.gz`, import.meta.url))).toString());
  const questions = papers.reduce((sum, paper) => sum + paper.questions.length, 0);
  const choices = papers.reduce((sum, paper) => sum + paper.questions.reduce((count, question) => count + question.choices.length, 0), 0);
  assert.equal(pool.meta.questions, questions);
  assert.equal(pool.meta.choices, choices);
  assert.equal(pool.meta.linked + pool.unlinked.length, questions);
  const source = new Map(papers.map(paper => [paper.exam_id, new Map(paper.questions.map(question => [question.number, question]))]));
  const stats = new Map();
  for (const [title, notes, refs] of pool.concepts) {
    for (const [paper, number, mask] of refs) {
      const question = source.get(pool.dates[paper][0])?.get(number);
      assert.ok(question, `${title}: missing source ${paper}:${number}`);
      assert.ok(mask > 0 && mask < 2 ** (question.choices.length + 2));
      const normalize = text => text.normalize('NFC').replace(/\s/g, '').toLowerCase();
      assert.ok(rows[pool.dates[paper][0]].some(row => row[0] === number && normalize(row[2]) === normalize(title)));
    }
    for (const [body, answer, other, paper, number, , , mode] of notes) {
      const section = Math.floor((number - 1) / 20) + 1;
      assert.ok(source.get(pool.dates[paper][0])?.has(number));
      if (mode !== 'summary') {
        assert.ok(answer && other && answer !== other);
        assert.equal(body.split(answer).length, 2);
      }
      const count = stats.get(section) ?? { summary: 0, drill: 0 };
      count[mode === 'summary' ? 'summary' : 'drill']++;
      stats.set(section, count);
    }
  }
  const report = { stem, questions, choices, concepts: pool.meta.concepts, linked: pool.meta.linked, unlinked: pool.unlinked.map(([p, n]) => `${pool.dates[p][0]}:${n}`), unresolved, subjects: [...stats], audits };
  fs.writeFileSync(new URL(`../.exam-sources/${stem}-review-audit.json`, import.meta.url), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ ...report, audits: undefined }));
}
