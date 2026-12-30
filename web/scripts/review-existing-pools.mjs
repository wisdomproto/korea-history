import fs from 'node:fs';
import { gunzipSync,gzipSync } from 'node:zlib';
import { reviewPoolStudy } from './pool-study-review.mjs';
const root='.exam-sources/pools/',out='public/exam-pools/';
const indexPath='lib/pool-index.json';
const index=JSON.parse(fs.readFileSync(indexPath,'utf8'));
const selected=new Set(process.argv.slice(2));
const corrections=JSON.parse(fs.readFileSync('lib/civil-question-corrections.json','utf8').replace(/^\uFEFF/,''));
const report={version:1,pools:0,questions:0,choices:0,checked:0,drill:0,summary:0,added:0,removed:0,reasons:{},byPool:{}};
for(const [stem,meta] of Object.entries(index)){
  if(selected.size&&!selected.has(stem))continue;
  const path=out+meta.id+'.gz';
  const before=JSON.parse(gunzipSync(fs.readFileSync(path)));
  const papers=JSON.parse(fs.readFileSync(root+stem+'.json','utf8'));
  for(const paper of papers)paper.questions=paper.questions.map(q=>corrections[q.question_id]?{...q,text:corrections[q.question_id].text??q.text,images:corrections[q.question_id].images===undefined?q.images:corrections[q.question_id].images,choices:corrections[q.question_id].choices,correct_answer:corrections[q.question_id].correct_answer}:q);
  const {pool,stats}=reviewPoolStudy(before,papers);
  // Seoul notice 2016-369: the source month 26 was a typo for June.
  pool.dates=pool.dates.map(([id,date])=>[id,id==='v920162625'?'2016-06-25':date]);
  if(pool.dates.length!==papers.length||pool.dates.some(([id],i)=>id!==papers[i].exam_id)||pool.meta.questions!==papers.reduce((n,p)=>n+p.questions.length,0))throw Error('source mismatch: '+stem);
  fs.writeFileSync(path+'.part',gzipSync(JSON.stringify(pool),{level:6}));
  fs.renameSync(path+'.part',path);
  index[stem]={...pool.meta,id:meta.id};
  report.pools++;report.questions+=pool.meta.questions;report.choices+=pool.meta.choices;
  for(const k of ['checked','drill','summary','added','removed'])report[k]+=stats[k];
  for(const [reason,count] of Object.entries(stats.reasons))report.reasons[reason]=(report.reasons[reason]??0)+count;
  report.byPool[stem]={before:before.meta.cards,after:pool.meta.cards,drills:pool.meta.drills,linked:pool.meta.linked,unlinked:pool.unlinked.length,...stats};
  if(report.pools%100===0)console.log(report.pools,report.checked,report.drill,report.summary,report.removed);
}
fs.writeFileSync(indexPath+'.part',JSON.stringify(index,null,1)+'\n');fs.renameSync(indexPath+'.part',indexPath);
fs.writeFileSync('.exam-sources/pool-study-review.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({...report,byPool:undefined},null,2));
