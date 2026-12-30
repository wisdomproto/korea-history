import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { reviewBeautyCertification } from './cert-beauty-review.mjs';
import * as certificateSectionsModule from '../lib/cert-sections.ts';
import * as poolUnitsModule from '../lib/pool-units.ts';
import * as studyIllustrationsModule from '../lib/study-illustrations.ts';
const { certificateSectionFor, certificateSectionPool, certificateSections } = certificateSectionsModule.default ?? certificateSectionsModule;
const { groupPoolConcepts } = poolUnitsModule.default ?? poolUnitsModule;
const { chapterIllustration, illustrationPath } = studyIllustrationsModule.default ?? studyIllustrationsModule;

const read = url => JSON.parse(fs.readFileSync(new URL(url, import.meta.url), 'utf8'));
const index = read('../lib/pool-index.json');
for (const stem of ['미용사일반','미용사피부','미용사네일']) {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(stem)) continue;
  const papers = read(`../.exam-sources/pools/${stem}.json`);
  const review = reviewBeautyCertification(stem, papers);
  const pool = JSON.parse(gunzipSync(fs.readFileSync(new URL(`../public/exam-pools/${index[stem].id}.gz`, import.meta.url))).toString());
  const questionCount = papers.reduce((count,paper) => count + paper.questions.length,0);
  const choiceCount = papers.reduce((count,paper) => count + paper.questions.reduce((sum,question) => sum + question.choices.length,0),0);
  const sources = new Map(papers.map(paper => [paper.exam_id,new Map(paper.questions.map(question => [question.number,question]))]));
  assert.equal(pool.meta.questions, questionCount);
  assert.equal(pool.meta.choices, choiceCount);
  assert.equal(pool.meta.linked + pool.unlinked.length, questionCount);
  for (const [title, notes, refs] of pool.concepts) {
    for (const [paper, number, mask] of refs) {
      const id = pool.dates[paper][0];
      const question = sources.get(id)?.get(number);
      assert.ok(question, `${stem}: missing source ${id}:${number}`);
      assert.ok(mask > 0 && mask < 2 ** (question.choices.length + 2), `${id}:${number} invalid mask`);
      assert.ok(review.rows[id].some(row => row[0] === number && row[2] === title));
    }
    for (const [body, answer, other, paper, number, , , mode] of notes) {
      assert.ok(sources.get(pool.dates[paper][0])?.has(number));
      if (mode !== 'summary') {
        assert.ok(answer && other && answer !== other, `${title}: invalid answer`);
        assert.equal(body.split(answer).length, 2, title);
      }
    }
  }
  const sections = certificateSections(stem).map(section => {
    const partition = certificateSectionPool(pool, section.id);
    const units = groupPoolConcepts(partition, `미용-${section.title}`);
    assert.equal(units.flatMap(unit => unit.concepts).length, partition.concepts.length);
    assert.ok(units.length > 0, section.title);
    assert.ok(partition.meta.drills > 0, `${stem}: missing drills in ${section.title}`);
    for (const unit of units) {
      const picture = chapterIllustration(stem, unit.title, section.title);
      assert.ok(picture && fs.existsSync(new URL(`../public${illustrationPath(picture)}`, import.meta.url)), unit.title);
      for (const [, notes, refs] of unit.concepts) {
        assert.ok(notes.every(note => certificateSectionFor(pool,note[3],note[4]) === section.id));
        assert.ok(refs.every(ref => certificateSectionFor(pool,ref[0],ref[1]) === section.id));
      }
    }
    return { title: section.title, questions: partition.meta.questions, linked: partition.meta.linked, concepts: partition.meta.concepts, drills: partition.meta.drills, units: units.length };
  });
  assert.equal(sections.reduce((sum,section) => sum + section.questions,0), questionCount);
  const report = {stem, questions: questionCount, choices: choiceCount, linked: pool.meta.linked, concepts: pool.meta.concepts, drills: pool.meta.drills, unresolved: review.unresolved, unlinked: pool.unlinked.map(([p,n]) => `${pool.dates[p][0]}:${n}`), sections, audits: review.audits ?? review.audit};
  fs.writeFileSync(new URL(`../.exam-sources/${stem}-review-audit.json`, import.meta.url), JSON.stringify(report,null,2));
  console.log(JSON.stringify({...report,audits:undefined}));
}
