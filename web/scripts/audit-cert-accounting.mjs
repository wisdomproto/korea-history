import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { reviewAccounting } from './cert-accounting-review.mjs';
import * as sectionsModule from '../lib/cert-sections.ts';
import * as unitsModule from '../lib/pool-units.ts';
import * as illustrationsModule from '../lib/study-illustrations.ts';

const { certificateSections, certificateSectionPool } = sectionsModule.default ?? sectionsModule;
const { groupPoolConcepts } = unitsModule.default ?? unitsModule;
const { chapterIllustration, illustrationPath } = illustrationsModule.default ?? illustrationsModule;
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
const index = read('../lib/pool-index.json');
for (const stem of ['전산회계-1급','전산회계-2급','전산세무-1급','전산세무-2급']) {
  const papers = read(`../.exam-sources/pools/${stem}.json`);
  const pool = JSON.parse(gunzipSync(fs.readFileSync(new URL(`../public/exam-pools/${index[stem].id}.gz`, import.meta.url))));
  const review = reviewAccounting(stem,papers);
  assert.equal(review.unresolved.length, 0);
  assert.equal(pool.unlinked.length, 0);
  assert.equal(pool.meta.questions, papers.reduce((sum,paper)=>sum+paper.questions.length,0));
  const sections = certificateSections(stem).map(section => {
    const partition = certificateSectionPool(pool,section.id);
    const units = groupPoolConcepts(partition,`${stem}-${section.title}`);
    assert.equal(units.flatMap(unit=>unit.concepts).length,partition.concepts.length);
    for (const unit of units) {
      const picture = chapterIllustration(stem,unit.title,section.title);
      assert.ok(picture && fs.existsSync(new URL(`../public${illustrationPath(picture)}`,import.meta.url)));
      for (const [,notes] of unit.concepts) for (const [body,answer,other,,,,,mode] of notes) {
        if (mode === 'summary') continue;
        assert.ok(answer && other && answer !== other);
        assert.equal(body.split(answer).length,2);
      }
    }
    return {title:section.title,questions:partition.meta.questions,concepts:partition.meta.concepts,drills:partition.meta.drills,units:units.length};
  });
  assert.equal(sections.reduce((sum,section)=>sum+section.questions,0),pool.meta.questions);
  console.log(JSON.stringify({stem,questions:pool.meta.questions,choices:pool.meta.choices,linked:pool.meta.linked,concepts:pool.meta.concepts,drills:pool.meta.drills,visuallyReviewed:review.visuallyReviewed.length,sections}));
}
