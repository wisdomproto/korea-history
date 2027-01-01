import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { individualCookingReview } from './cert-korean-cooking-individual.mjs';

const papers=JSON.parse(fs.readFileSync(new URL('../.exam-sources/pools/한식조리기능사.json',import.meta.url),'utf8'));
const review=individualCookingReview(papers);
const questions=new Map(papers.flatMap(paper=>paper.questions.map(q=>[`${paper.exam_id}:${q.number}`,q])));
const images=values=>(values??[]).map(value=>value.local_path??value.url);
const fingerprint=q=>createHash('sha256').update(JSON.stringify([
  q.text,images(q.images),q.choices.map(choice=>[choice.number,choice.text,images(choice.images)]),q.correct_answer,
])).digest('hex');
const notices={};
for(const record of review.adjudicated) {
  const question=questions.get(record.id);
  if(!question||record.options.length!==4) throw Error(record.id);
  notices[question.question_id]={
    fingerprint:fingerprint(question),archivedAnswer:question.correct_answer,
    message:record.reason,sources:record.sources??[],choiceReasons:record.options.map(option=>option.reason),
  };
}
fs.writeFileSync(new URL('../lib/cooking-review-notices.json',import.meta.url),JSON.stringify(notices,null,2)+'\n');
console.log(JSON.stringify({questions:Object.keys(notices).length}));
