import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { individualCookingReview } from './cert-korean-cooking-individual.mjs';

const source = new URL('../.exam-sources/pools/한식조리기능사.json',import.meta.url);
const papers = JSON.parse(fs.readFileSync(source,'utf8'));
const review = individualCookingReview(papers);
const reviewed = new Map(review.reviewed.map(record=>[record.id,record]));
const adjudicated = new Map(review.adjudicated.map(record=>[record.id,record]));
const pending = new Map(review.pending.map(record=>[record.id,record]));
const records = [];
const counts = {verified:0,adjudicated:0,pending:0};
for(const paper of papers) for(const question of paper.questions) {
  const id = `${paper.exam_id}:${question.number}`;
  const results = [reviewed.get(id),adjudicated.get(id),pending.get(id)].filter(Boolean);
  assert.equal(results.length,1,id);
  const result = results[0];
  const status = reviewed.has(id)?'verified':adjudicated.has(id)?'adjudicated':'pending';
  assert.equal(question.choices.length,4,id);
  if(status!=='pending') {
    assert.equal(result.options.length,4,id);
    assert.ok(result.options.every(option=>option.reason?.trim()),id);
  }
  counts[status]+=question.choices.length;
  records.push({
    id,questionId:question.question_id,sourceAnswer:question.correct_answer,
    sourceHash:createHash('sha256').update(JSON.stringify([question.text,question.images,question.choices])).digest('hex'),
    status,basis:result.basis??result.reason,expectedAnswer:result.expectedAnswer??result.expected??null,
    sources:result.sources??(result.source?[result.source]:[]),
    choices:question.choices.map(choice=>({number:choice.number,sourceCorrect:choice.is_correct,status,reason:result.options?.find(option=>option.number===choice.number)?.reason??null})),
  });
}
const total = Object.values(counts).reduce((sum,count)=>sum+count,0);
assert.equal(total,11280);
fs.writeFileSync(new URL('../.exam-sources/cooking-individual-review-audit.json',import.meta.url),JSON.stringify({total,counts,records},null,2));
console.log(JSON.stringify({total,counts}));
