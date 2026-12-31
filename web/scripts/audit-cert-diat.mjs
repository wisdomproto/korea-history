import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { reviewDiat } from './cert-diat-review.mjs';
import * as unitsModule from '../lib/pool-units.ts';
import * as illustrationsModule from '../lib/study-illustrations.ts';

const { groupPoolConcepts } = unitsModule.default ?? unitsModule;
const { chapterIllustration, illustrationPath } = illustrationsModule.default ?? illustrationsModule;
const read = location => JSON.parse(fs.readFileSync(new URL(location, import.meta.url), 'utf8'));
const index = read('../lib/pool-index.json');

for (const stem of ['diat-정보통신상식', 'diat-정보통신상식구']) {
  const papers = read(`../.exam-sources/pools/${stem}.json`);
  const review = reviewDiat(papers);
  const { id } = index[stem];
  const pool = JSON.parse(gunzipSync(fs.readFileSync(new URL(`../public/exam-pools/${id}.gz`, import.meta.url))).toString());
  const questions = papers.reduce((sum, paper) => sum + paper.questions.length, 0);
  const choices = papers.reduce((sum, paper) => sum + paper.questions.reduce((count, question) => count + question.choices.length, 0), 0);
  assert.equal(pool.meta.questions, questions);
  assert.equal(pool.meta.choices, choices);
  assert.equal(pool.meta.linked, questions);
  assert.deepEqual(pool.unlinked, []);
  assert.deepEqual(review.unresolved, []);

  const source = new Map(papers.map(paper => [paper.exam_id, new Map(paper.questions.map(question => [question.number, question]))]));
  const imageQuestions = papers.flatMap(paper => paper.questions.filter(q => q.images?.length || q.choices.some(choice => choice.images?.length)).map(q => `${paper.exam_id}:${q.number}`));
  assert.deepEqual([...review.audit.visuallyReviewed].sort(), imageQuestions.sort());
  assert.equal(review.audit.unreadImages, 0);
  const topicKey = value => value.normalize('NFC').replace(/\s/g, '').toLowerCase();
  for (const [title, notes, refs] of pool.concepts) {
    for (const [paper, number, mask] of refs) {
      const exam = pool.dates[paper][0];
      const question = source.get(exam)?.get(number);
      assert.ok(question && mask > 0 && mask < 2 ** (question.choices.length + 2), `${exam}:${number}`);
      assert.ok(review.rows[exam].some(row => row[0] === number && topicKey(row[2]) === topicKey(title)), `${exam}:${number} ${title}`);
    }
    for (const [body, answer, other, paper, number,,, mode] of notes) {
      assert.ok(source.get(pool.dates[paper][0])?.has(number), title);
      assert.ok(!body.includes('___'), title);
      if (mode !== 'summary') {
        assert.ok(answer && other && answer !== other, title);
        assert.equal(body.split(answer).length, 2, title);
      }
    }
  }
  const units = groupPoolConcepts(pool);
  assert.ok(units.length > 1, stem);
  assert.equal(units.flatMap(unit => unit.concepts).length, pool.concepts.length);
  for (const unit of units) {
    const picture = chapterIllustration(stem, unit.title);
    assert.ok(picture && fs.existsSync(new URL(`../public${illustrationPath(picture)}`, import.meta.url)), unit.title);
  }
  const report = {
    stem, papers: papers.length, questions, choices, linked: pool.meta.linked, concepts: pool.meta.concepts,
    cards: pool.meta.cards, drills: pool.meta.drills, reviewedImages: review.audit.visuallyReviewed.length,
    positionsWithConceptLinks: review.audit.positionMatches, positionsWithoutDirectConceptLinks: review.audit.unmatchedPositions.length,
    explanationOnly: review.audit.explanationOnly, unresolved: review.unresolved,
    units: units.map(unit => ({ title: unit.title, questions: unit.questions, drills: unit.drills, concepts: unit.concepts.length })),
  };
  fs.writeFileSync(new URL(`../.exam-sources/${stem}-review-audit.json`, import.meta.url), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
}
