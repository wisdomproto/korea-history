import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { reviewKoreanCooking, cookingReviewedFigures } from './cert-korean-cooking-review.mjs';
import * as sectionsModule from '../lib/cert-sections.ts';
import * as unitsModule from '../lib/pool-units.ts';
import * as illustrationsModule from '../lib/study-illustrations.ts';

const { certificateSections, certificateSectionPool } = sectionsModule.default ?? sectionsModule;
const { groupPoolConcepts } = unitsModule.default ?? unitsModule;
const { chapterIllustration, illustrationPath } = illustrationsModule.default ?? illustrationsModule;
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
const stem = '한식조리기능사';
const papers = read(`../.exam-sources/pools/${stem}.json`);
const { id } = read('../lib/pool-index.json')[stem];
const pool = JSON.parse(gunzipSync(fs.readFileSync(new URL(`../public/exam-pools/${id}.gz`, import.meta.url))));
const review = reviewKoreanCooking(papers);
const sourceCount = papers.reduce((count, paper) => count + paper.questions.length, 0);
assert.equal(pool.meta.questions, sourceCount);
assert.equal(pool.meta.linked + pool.unlinked.length, sourceCount);
assert.equal(review.unresolved.length, 0);
assert.equal(pool.unlinked.length, 0);
const figures = read(`../public/study-visuals/${id}.json`);
for (const key of Object.keys(figures)) assert.ok(cookingReviewedFigures.has(key), key);
const sections = certificateSections(stem).map(section => {
  const partition = certificateSectionPool(pool, section.id);
  const units = groupPoolConcepts(partition, `${stem}-${section.title}`);
  assert.equal(units.flatMap(unit => unit.concepts).length, partition.concepts.length);
  for (const unit of units) {
    const picture = chapterIllustration(stem, unit.title, section.title);
    assert.ok(picture && fs.existsSync(new URL(`../public${illustrationPath(picture)}`, import.meta.url)));
    for (const [, notes] of unit.concepts) {
      for (const [body, answer, other, , , , , mode] of notes) {
        if (mode === 'summary') continue;
        assert.ok(answer && other && answer !== other);
        assert.equal(body.split(answer).length, 2);
      }
    }
  }
  return { title: section.title, questions: partition.meta.questions, concepts: partition.meta.concepts, drills: partition.meta.drills, units: units.length };
});
assert.equal(sections.reduce((sum, section) => sum + section.questions, 0), sourceCount);
const report = {
  stem, questions: sourceCount, choices: pool.meta.choices, linked: pool.meta.linked, concepts: pool.meta.concepts,
  drills: pool.meta.drills, reviewedImageQuestions: Object.keys(figures).length,
  imageAttachments: review.audits.reduce((sum, row) => sum + row.images, 0),
  textFieldsWithoutConceptLink: review.audits.reduce((sum, row) => sum + row.missing.length, 0),
  sections, audits: review.audits,
};
fs.writeFileSync(new URL(`../.exam-sources/${stem}-review-audit.json`, import.meta.url), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ ...report, audits: undefined }));
