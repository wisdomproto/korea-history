import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { ruleReview } from './cert-diat-individual-rules.mjs';
import { diatCorrectionFor } from './cert-diat-answer-corrections.mjs';
const root = path.resolve(import.meta.dirname, '..', '.exam-sources');
const pools = ['diat-정보통신상식','diat-정보통신상식구'];
const questions = pools.flatMap(pool => JSON.parse(fs.readFileSync(path.join(root,'pools',pool+'.json'),'utf8')).flatMap(paper => paper.questions.map(question => ({...question,id:paper.exam_id+':'+question.number,pool}))));
const contextFingerprint = question => createHash('sha256').update(JSON.stringify([question.text,question.images,question.choices,question.correct_answer])).digest('hex');
const sourceById=new Map(questions.map(question=>[question.id,question]));
const originPaths = ['origins.jsonl','image-origins.jsonl','salvage-origins.jsonl','tail-origins.jsonl'].map(name=>path.join(root,'diat-cli-review',name));
const cliOrigins = new Set(originPaths.flatMap(originPath=>fs.existsSync(originPath) ? fs.readFileSync(originPath,'utf8').trim().split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line).id) : []));
const adjudicationPath = path.join(import.meta.dirname,'diat-adjudicated-review.json');
const adjudications = new Map((fs.existsSync(adjudicationPath)?JSON.parse(fs.readFileSync(adjudicationPath,'utf8')):[]).map(record=>{
 const question=sourceById.get(record.id);
 if(!question||record.hash!==contextFingerprint(question)||record.reasons.length!==4||!record.sources.length||!record.source_dates) throw Error('Invalid adjudication: '+record.id);
 return [record.id,record];
}));
const manual = new Map();
const manualPaths = ['diat-individual-manual.tsv','diat-image-manual.tsv','diat-cli-salvage-manual.tsv','diat-cli-tail-manual.tsv'].map(name=>path.join(import.meta.dirname,name));
for (const line of manualPaths.flatMap(filename=>fs.existsSync(filename)?fs.readFileSync(filename,'utf8').trim().split(/\r?\n/):[])) {
  if (!line.trim() || line.startsWith('#')) continue;
  const [id,expected,...rest] = line.split('	');
  if (rest.length!==6 || !sourceById.has(id)) throw Error('Invalid manual row: '+id);
  const fingerprint=rest.pop();
  if(fingerprint!==contextFingerprint(sourceById.get(id))) throw Error('Review context changed: '+id);
  const status=rest.pop();
  const review={ expected: Number(expected)||null, status, options:rest.map((reason,index)=>({number:index+1,reason})), method:cliOrigins.has(id)?((sourceById.get(id).images?.length||sourceById.get(id).choices.some(c=>c.images?.length))?'cli-image-independent':'cli-independent'):'manual' };
  const previous=manual.get(id);
  if(previous){
    // Independent overlapping batches may disagree. Preserve both reasons and
    // require adjudication rather than making either result authoritative.
    if(previous.expected!==review.expected || previous.status!==review.status) manual.set(id,{
      expected:null,status:'conflict',method:'independent-review-disagreement',
      options:previous.options.map((option,index)=>({...option,reason:option.reason+' / 추가 검수: '+review.options[index].reason})),
      alternateReviews:[previous,review]
    });
  } else manual.set(id,review);
}
const key = question => !question.images?.length && !question.choices.some(choice=>choice.images?.length)
  ? JSON.stringify([question.text,question.choices.map(({number,text,is_correct})=>[number,text,is_correct]),question.correct_answer]) : null;
const duplicateManual = new Map();
for (const question of questions) if(manual.has(question.id)&&key(question)) {
  const context=key(question);
  const previous=duplicateManual.get(context);
  const current={...manual.get(question.id),from:question.id};
  if(!previous) duplicateManual.set(context,current);
  else if(previous.expected!==current.expected || previous.status!==current.status) duplicateManual.set(context,{
    expected:null,status:'conflict',from:previous.from,method:'independent-review-disagreement',
    options:previous.options.map((option,index)=>({...option,reason:option.reason+' / 동일 문항 추가 검수: '+current.options[index].reason})),
    alternateReviews:[previous,current]
  });
}
const counts={questions:questions.length,choices:questions.reduce((n,q)=>n+q.choices.length,0),statuses:{},methods:{},verifiedMethods:{},adjudicatedUnverifiedChoices:0,adjudicatedVerifiedChoices:0,imageChoices:0,imageVerifiedChoices:0};
const conflicts=[];
const ledger=questions.map(question=>{
  const shared=duplicateManual.get(key(question));
  const flagged=shared?.method==='independent-review-disagreement'?shared:manual.get(question.id)||shared;
  const result=flagged||ruleReview(question);
  const sourceConsistent = question.choices.filter(c=>c.is_correct).length===1 && question.choices.find(c=>c.is_correct)?.number===question.correct_answer;
  const correction=diatCorrectionFor(question);
  const status=correction && result?.expected===correction.answer?'verified':!sourceConsistent?'source-key-inconsistent':!result?'not-independently-verified':result.status&&result.status!=='verified'?result.status:result.expected!==question.correct_answer?'source-conflict':'verified';
  if(correction) counts.correctedChoices=(counts.correctedChoices||0)+question.choices.length;
  counts.statuses[status]=(counts.statuses[status]||0)+question.choices.length;
  if(question.images?.length||question.choices.some(choice=>choice.images?.length)){
    counts.imageChoices+=question.choices.length;
    if(status==='verified') counts.imageVerifiedChoices+=question.choices.length;
  }
  // Date-sensitive law and product behavior can change between exams containing
  // identical text; an adjudication must identify the examined occurrence.
  const adjudication=adjudications.get(question.id);
  if(adjudication) counts[status==='verified'?'adjudicatedVerifiedChoices':'adjudicatedUnverifiedChoices']+=question.choices.length;
  const method=manual.has(question.id)?result.method:flagged?flagged.method+'-exact-duplicate':result?.method||'none';
  counts.methods[method]=(counts.methods[method]||0)+question.choices.length;
  if(status==='verified') counts.verifiedMethods[method]=(counts.verifiedMethods[method]||0)+question.choices.length;
  const record={id:question.id,pool:question.pool,sourceAnswer:question.correct_answer,effectiveAnswer:correction?.answer??question.correct_answer,correction:correction??null,expected:result?.expected??null,method,status,reviewedFrom:flagged?.from??null,adjudication:adjudication??null,choices:question.choices.map(choice=>({number:choice.number,status,reason:result?.options?.find(option=>option.number===choice.number)?.reason??null}))};
  if(result&&(status==='source-conflict'||status==='conflict')) conflicts.push({id:question.id,text:question.text,options:question.choices.map(c=>c.text),answer:question.correct_answer,result});
  return record;
});
const target = path.join(root,'diat-individual-review-audit.json');
const temporary = target + '.' + process.pid + '.tmp';
fs.writeFileSync(temporary,JSON.stringify({counts,conflicts,ledger},null,2)+'\n');
fs.renameSync(temporary,target);
console.log(JSON.stringify({counts,conflicts},null,2));
