import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { reviewBaking, bakingReviewedImages } from './cert-baking-review.mjs';
import * as sectionModule from '../lib/cert-sections.ts';
import * as illustrationModule from '../lib/study-illustrations.ts';
import * as unitsModule from '../lib/pool-units.ts';

const { certificateSectionFor, certificateSections, certificateSectionPool } = sectionModule.default ?? sectionModule;
const { chapterIllustration, illustrationPath } = illustrationModule.default ?? illustrationModule;
const { groupPoolConcepts } = unitsModule.default ?? unitsModule;
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
const index = read('../lib/pool-index.json');

for (const stem of ['제과기능사', '제빵기능사']) {
  const papers = read(`../.exam-sources/pools/${stem}.json`);
  const review = reviewBaking(papers);
  const pool = JSON.parse(gunzipSync(fs.readFileSync(new URL(`../public/exam-pools/${index[stem].id}.gz`, import.meta.url))).toString());
  const questions = papers.reduce((sum, paper) => sum + paper.questions.length, 0);
  const choices = papers.reduce((sum, paper) => sum + paper.questions.reduce((total, question) => total + question.choices.length, 0), 0);
  assert.equal(pool.meta.questions, questions);
  assert.equal(pool.meta.choices, choices);
  assert.equal(pool.meta.linked, questions - review.unresolved.length);
  assert.deepEqual(review.unresolved, []);
  assert.deepEqual(pool.unlinked, []);
  const imageIds = papers.flatMap(paper => paper.questions.filter(question => question.images?.length || question.choices.some(choice => choice.images?.length)).map(question => `${paper.exam_id}:${question.number}`));
  assert.ok(imageIds.every(id => bakingReviewedImages.has(id)), 'source image review missing');
  for (const [title, notes, refs] of pool.concepts) {
    for (const [p, number, mask] of refs) {
      const question = papers[p].questions.find(q => q.number === number);
      assert.ok(question && mask > 0 && mask < 2 ** (question.choices.length + 2), `${title}: source reference`);
      assert.ok(review.rows[papers[p].exam_id].some(row => row[0] === number && row[2] === title), `${title}: review row missing`);
    }
    for (const [body, answer, other, p, number, image, , mode] of notes) {
      assert.ok(papers[p].questions.some(question => question.number === number));
      assert.ok(!body.includes('___'), `${title}: unresolved placeholder`);
      assert.ok(!image, `${title}: source image should remain linked through its exam`);
      if (mode !== 'summary') {
        assert.ok(answer && other && answer !== other, `${title}: invalid choices`);
        assert.equal(body.split(answer).length, 2, `${title}: ambiguous answer occurrence`);
      }
    }
  }
  const sections = certificateSections(stem).map(section => {
    const partition = certificateSectionPool(pool, section.id);
    const units = groupPoolConcepts(partition, `${stem}-${section.title}`);
    assert.ok(units.length > 0 && partition.meta.drills > 0, section.title);
    for (const unit of units) {
      const picture = chapterIllustration(stem, unit.title, section.title);
      assert.ok(picture && fs.existsSync(new URL(`../public${illustrationPath(picture)}`, import.meta.url)), `${unit.title}: diagram missing`);
      for (const [, notes, refs] of unit.concepts) {
        assert.ok(notes.every(note => certificateSectionFor(pool, note[3], note[4]) === section.id));
        assert.ok(refs.every(ref => certificateSectionFor(pool, ref[0], ref[1]) === section.id));
      }
    }
    return { title: section.title, questions: partition.meta.questions, concepts: partition.meta.concepts, drills: partition.meta.drills };
  });
  assert.equal(sections.reduce((sum, section) => sum + section.questions, 0), questions);
  const byId = new Map(review.audits.map(audit => [audit.id,audit]));
  const unmatchedOptions = new Map();
  const matchedOptions = new Set();
  for (const paper of papers) for (const question of paper.questions) {
    const id = `${paper.exam_id}:${question.number}`;
    const audit = byId.get(id);
    for (const choice of question.choices) {
      const normalized = (choice.text ?? '').normalize('NFC').replace(/\s+/g,' ').trim();
      const key = normalized || `${id}:${choice.number}:image`;
      if (!audit.missing.includes(choice.number + 1)) {
        matchedOptions.add(key);
        continue;
      }
      const contexts = unmatchedOptions.get(key) ?? [];
      contexts.push({id,number:choice.number,question:question.text});
      unmatchedOptions.set(key,contexts);
    }
  }
  const report = {
    stem, questions, choices, linked: pool.meta.linked, concepts: pool.meta.concepts, drills: pool.meta.drills,
    reviewedImageQuestions: imageIds.length, fieldsFullyMatched: review.audits.filter(audit => audit.missing.length === 0).length,
    matchedOptionFields: review.audits.reduce((sum, audit) => sum + audit.covered.filter(bit => bit >= 2).length, 0),
    distinctMatchedOptionTexts:matchedOptions.size,
    distinctUnmatchedOptionTexts:unmatchedOptions.size,
    unmatchedOptionContexts:Object.fromEntries(unmatchedOptions),
    sourceErrors: pool.invalidQuestions?.length ?? 0, sections,
    audits: review.audits,
  };
  fs.writeFileSync(new URL(`../.exam-sources/${stem}-baking-report.json`, import.meta.url), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ ...report, audits: undefined, unmatchedOptionContexts:undefined }));
}
