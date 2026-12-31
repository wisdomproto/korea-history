import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { reviewEstate, estateFigures } from './cert-estate-review.mjs';
import * as sectionModule from '../lib/cert-sections.ts';
import * as unitModule from '../lib/pool-units.ts';
import * as illustrationModule from '../lib/study-illustrations.ts';
const { certificateSections, certificateSectionFor, certificateSectionPool } = sectionModule.default ?? sectionModule;
const { groupPoolConcepts } = unitModule.default ?? unitModule;
const { chapterIllustration, illustrationPath } = illustrationModule.default ?? illustrationModule;
const read=path=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url),'utf8'));
const index=read('../lib/pool-index.json');
for(const stem of ['공인중개사-1차','공인중개사-2차']){
  const papers=read(`../.exam-sources/pools/${stem}.json`);
  const {id}=index[stem];
  const pool=JSON.parse(gunzipSync(fs.readFileSync(new URL(`../public/exam-pools/${id}.gz`,import.meta.url))).toString());
  const reviewed=reviewEstate(stem,papers);
  const source=new Map(papers.map(p=>[p.exam_id,new Map(p.questions.map(q=>[q.number,q]))]));
  const questions=papers.reduce((sum,p)=>sum+p.questions.length,0);
  const choices=papers.reduce((sum,p)=>sum+p.questions.reduce((n,q)=>n+q.choices.length,0),0);
  assert.equal(pool.meta.questions,questions);
  assert.equal(pool.meta.choices,choices);
  assert.deepEqual(reviewed.unresolved,[]);
  assert.deepEqual(pool.unlinked,[]);
  const invalid=new Set((pool.invalidQuestions??[]).map(([p,n])=>`${p}:${n}`));
  for(const [title,notes,refs] of pool.concepts){
    for(const [paper,number,mask] of refs){
      const exam=pool.dates[paper][0];
      const q=source.get(exam)?.get(number);
      assert.ok(q&&mask>0&&mask<2**(q.choices.length+2),`${exam}:${number}`);
      assert.ok(reviewed.rows[exam].some(row=>row[0]===number&&row[2]===title),title);
    }
    for(const [body,answer,other,paper,number,,,mode] of notes){
      assert.ok(source.get(pool.dates[paper][0])?.has(number));
      if(mode!=='summary'){
        assert.ok(!invalid.has(`${paper}:${number}`),title);
        assert.ok(answer&&other&&answer!==other,title);
        assert.equal(body.split(answer).length,2,title);
      }
    }
  }
  const sections=certificateSections(stem).map(section=>{
    const partition=certificateSectionPool(pool,section.id);
    const units=groupPoolConcepts(partition,`중개-${section.title}`);
    assert.equal(units.flatMap(unit=>unit.concepts).length,partition.concepts.length);
    assert.ok(units.length&&partition.meta.drills>0,section.title);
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
  assert.equal(sections.reduce((sum,s)=>sum+s.questions,0),questions);
  const figures=read(`../public/study-visuals/${id}.json`);
  for(const key of Object.keys(figures))assert.ok(estateFigures.has(key),key);
  const official=papers.filter(p=>p.date>='2025-01-01');
  for(const paper of official)for(const q of paper.questions){
    assert.equal(q.choices.length,5);
    assert.equal(q.choices.filter(c=>c.is_correct).length,1);
    assert.ok(q.choices.find(c=>c.number===q.correct_answer).is_correct);
    assert.ok(q.originalText&&q.answerSource&&q.images.length===1);
    assert.ok(fs.existsSync(new URL(`../public${q.images[0].url}`,import.meta.url)));
  }
  const report={stem,questions,choices,linked:pool.meta.linked,concepts:pool.meta.concepts,drills:pool.meta.drills,figures:Object.keys(figures).length,invalidQuestions:invalid.size,officialQuestions:official.reduce((sum,p)=>sum+p.questions.length,0),sections,unresolved:reviewed.unresolved,audits:reviewed.audits};
  fs.writeFileSync(new URL(`../.exam-sources/${stem}-review-audit.json`,import.meta.url),JSON.stringify(report,null,2));
  console.log(JSON.stringify({...report,audits:undefined}));
}
