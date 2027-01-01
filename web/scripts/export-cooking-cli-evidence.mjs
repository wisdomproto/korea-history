import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const source=new URL('../.exam-sources/pools/한식조리기능사.json',import.meta.url);
const directory=new URL('../.exam-sources/independent-cli-cooking/',import.meta.url);
const papers=JSON.parse(fs.readFileSync(source,'utf8'));
const questions=new Map(papers.flatMap(paper=>paper.questions.map(q=>{
  const id=`${paper.exam_id}:${q.number}`;
  return [id,{id,text:q.text,options:q.choices.map(c=>({n:c.number,text:c.text}))}];
})));
const records=new Map();
for(const name of fs.readdirSync(directory).filter(name=>/^\d+\.json$/.test(name))) {
  for(const record of JSON.parse(fs.readFileSync(new URL(name,directory),'utf8'))) {
    const input=questions.get(record.id);
    assert.ok(input,record.id);
    assert.equal(JSON.stringify(record.input),JSON.stringify(input),record.id);
    assert.ok(Number.isInteger(record.answer)&&record.answer>=0&&record.answer<=4,record.id);
    assert.equal(record.reasons.length,4,record.id);
    assert.ok(record.reasons.every(reason=>typeof reason==='string'&&reason.trim()),record.id);
    assert.ok(!records.has(record.id),record.id);
    records.set(record.id,{id:record.id,inputHash:createHash('sha256').update(JSON.stringify(input)).digest('hex'),answer:record.answer,reasons:record.reasons,...(record.answerAnnotationRemoved ? {answerAnnotationRemoved:true} : {})});
  }
}
const dest=new URL('./cert-korean-cooking-cli-evidence.json',import.meta.url);
fs.writeFileSync(dest,JSON.stringify([...records.values()].sort((a,b)=>a.id.localeCompare(b.id)),null,2)+'\n');
console.log(JSON.stringify({questions:records.size,choices:records.size*4}));
