import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { reviewSecurityAssociate, securityAssociateReviewedImages } from './cert-security-associate-review.mjs';
import * as certificateSectionsModule from '../lib/cert-sections.ts';
import * as poolUnitsModule from '../lib/pool-units.ts';
import * as studyIllustrationsModule from '../lib/study-illustrations.ts';
import * as examMetadataModule from '../lib/security-associate-exams.ts';
const { certificateSectionFor, certificateSectionPool, certificateSections } = certificateSectionsModule.default ?? certificateSectionsModule;
const { groupPoolConcepts } = poolUnitsModule.default ?? poolUnitsModule;
const { chapterIllustration, illustrationPath } = studyIllustrationsModule.default ?? studyIllustrationsModule;
const { securityAssociateQuestionUrl } = examMetadataModule.default ?? examMetadataModule;
const read = path => JSON.parse(fs.readFileSync(new URL(path,import.meta.url),'utf8'));
const stem = '정보보안산업기사';
const papers = read(`../.exam-sources/pools/${stem}.json`);
const {id} = read('../lib/pool-index.json')[stem];
const pool = JSON.parse(gunzipSync(fs.readFileSync(new URL(`../public/exam-pools/${id}.gz`,import.meta.url))).toString());
const review = reviewSecurityAssociate(papers);
const source = new Map(papers.map(paper => [paper.exam_id,new Map(paper.questions.map(question => [question.number,question]))]));
const questions = papers.reduce((sum,paper)=>sum+paper.questions.length,0);
const choices = papers.reduce((sum,paper)=>sum+paper.questions.reduce((count,q)=>count+q.choices.length,0),0);
for (const paper of papers) for (const question of paper.questions) {
  assert.equal(securityAssociateQuestionUrl(stem,paper.exam_id,question.number),question.sourceUrl);
}
assert.equal(pool.meta.questions,questions);
assert.equal(pool.meta.choices,choices);
assert.equal(pool.meta.linked+pool.unlinked.length,questions);
assert.deepEqual(review.unresolved,[]);
assert.deepEqual(pool.unlinked,[]);
const invalid = new Set((pool.invalidQuestions??[]).map(([p,n])=>`${p}:${n}`));
const topicKey = title => title.normalize('NFC').replace(/\s/g,'').toLowerCase();
for(const [title,notes,refs] of pool.concepts){
  for(const [paper,number,mask] of refs){
    const exam=pool.dates[paper][0];
    const q=source.get(exam)?.get(number);
    assert.ok(q && mask>0 && mask<2**(q.choices.length+2),`${exam}:${number}`);
    assert.ok(review.rows[exam].some(row=>row[0]===number&&topicKey(row[2])===topicKey(title)), `${exam}:${number} ${title}`);
  }
  for(const [body,answer,other,paper,number,,,mode] of notes){
    assert.ok(source.get(pool.dates[paper][0])?.has(number));
    assert.ok(!body.includes('___'), title+': unfilled placeholder');
    if(mode!=='summary'){
      assert.ok(!invalid.has(`${paper}:${number}`),`${title}: invalid source used for a drill`);
      assert.ok(answer&&other&&answer!==other,title);
      assert.equal(body.split(answer).length,2,title);
    }
  }
}
const sections=certificateSections(stem).map(section=>{
  const partition=certificateSectionPool(pool,section.id);
  const units=groupPoolConcepts(partition,`${stem}-${section.title}`);
  assert.equal(units.flatMap(unit=>unit.concepts).length,partition.concepts.length);
  assert.ok(units.length && partition.meta.drills>0,section.title);
  for(const unit of units){
    const picture=chapterIllustration(stem,unit.title,section.title);
    assert.ok(picture&&fs.existsSync(new URL(`../public${illustrationPath(picture)}`,import.meta.url)),unit.title);
    for(const [,notes,refs] of unit.concepts){
      assert.ok(notes.every(note=>certificateSectionFor(pool,note[3],note[4])===section.id));
      assert.ok(refs.every(ref=>certificateSectionFor(pool,ref[0],ref[1])===section.id));
    }
  }
  return {title:section.title,questions:partition.meta.questions,linked:partition.meta.linked,concepts:partition.meta.concepts,drills:partition.meta.drills,units:units.length};
});
assert.equal(sections.reduce((sum,section)=>sum+section.questions,0),questions);
const imageQuestions=papers.flatMap(paper=>paper.questions.filter(q=>q.images?.length||q.choices.some(choice=>choice.images?.length)).map(q=>`${paper.exam_id}:${q.number}`));
assert.deepEqual([...securityAssociateReviewedImages].sort(),imageQuestions.sort(), 'All source image-bearing questions reviewed');
assert.ok(pool.concepts.every(([,notes])=>notes.every(note=>!note[5])), 'Private archive images must not be copied into the pool');
const figures={};
const report={stem,questions,choices,linked:pool.meta.linked,concepts:pool.meta.concepts,drills:pool.meta.drills,figures:Object.keys(figures).length,reviewedImages:securityAssociateReviewedImages.size,invalidQuestions:invalid.size,unresolved:review.unresolved,sections,audits:review.audits};
fs.writeFileSync(new URL(`../.exam-sources/${stem}-review-audit.json`,import.meta.url),JSON.stringify(report,null,2));
console.log(JSON.stringify({...report,audits:undefined}));
