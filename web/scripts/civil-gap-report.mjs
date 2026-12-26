import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { visualReviewedRows, directReviewedRows } from "./pool-study-review.mjs";
const root = ".exam-sources/pools/";
const read = p => JSON.parse(fs.readFileSync(p,"utf8"));
const stems = read(".exam-sources/civil-stems.json");
const index = read("lib/pool-index.json");
const report = {pools:0,questions:0,linked:0,unlinked:0,cards:0,drills:0,sourceText:0,unread:0,directSourceQuestions:0,visualSourceQuestions:0,reviewReasons:{},images:{unique:0,retried:0,nonemptyOCR:0,firstImageWithVisualNote:0,withoutFirstImageVisualNote:0},byPool:{}};
const pending=[];
const inventory = read(".exam-sources/unread-image-inventory.json").filter(r=>stems.includes(r.stem));
for(const img of inventory){
  const name=new URL(img.url).pathname.split("/").pop();
  const file=root+"civil-ocr-alt/"+name+".json";
  const result=fs.existsSync(file)?read(file):null;
  const checked=img.position===0 && visualReviewedRows(img.exam).some(r=>r[0]===img.number);
  report.images.unique++;
  if(result&&!result.error)report.images.retried++;
  if(result?.text)report.images.nonemptyOCR++;
  if(checked)report.images.firstImageWithVisualNote++;
  else report.images.withoutFirstImageVisualNote++;
}
for(const stem of stems){
  const meta=index[stem];
  const pool=JSON.parse(gunzipSync(fs.readFileSync("public/exam-pools/"+meta.id+".gz")));
  const papers=read(root+stem+".json");
  const maps=papers.map(p=>new Map(p.questions.map(q=>[q.number,q])));
  for(const paper of papers){
    const direct=new Set(directReviewedRows(paper.exam_id).map(r=>r[0]));
    const visual=new Set(visualReviewedRows(paper.exam_id).map(r=>r[0]));
    report.directSourceQuestions+=paper.questions.filter(q=>direct.has(q.number)).length;
    report.visualSourceQuestions+=paper.questions.filter(q=>visual.has(q.number)).length;
  }
  const stats={questions:meta.questions,linked:meta.linked,unlinked:pool.unlinked.length,cards:meta.cards,drills:meta.drills,sourceText:meta.sourceText??0,unread:meta.unread};
  for(const [p,n] of pool.unlinked){
    const q=maps[p].get(n);
    const right=q.choices.find(c=>c.is_correct);
    const pictures=[...(q.images??[]),...q.choices.flatMap(c=>c.images??[])];
    let reason="specific-concept";
    if(!right||!right.text)reason="missing-text-answer";
    else if(pictures.length)reason="visual-context";
    else if(/국어|영어|언어논리|자료해석|상황판단/.test(stem)&&/글|지문|문맥|윗글|밑줄|독해|추론/.test(q.text))reason="contextual-reading";
    else if(/법령|법률|시행령|시행규칙|규정|조항|판례/.test(q.text))reason="legal-rule";
    else if(/계산|얼마|몇 |수치|값은|구하|크기는|관계식|식은/.test(q.text))reason="calculation";
    report.reviewReasons[reason]=(report.reviewReasons[reason]??0)+1;
    pending.push({stem,exam:papers[p].exam_id,date:papers[p].date,number:n,reason,text:q.text,originalText:q.originalText,choices:q.choices,correctAnswer:q.correct_answer,images:pictures.map(i=>i.url)});
  }
  report.pools++;
  for(const k of Object.keys(stats))report[k]+=stats[k];
  report.byPool[stem]=stats;
}
fs.writeFileSync(".exam-sources/civil-gap-review-report.json",JSON.stringify(report,null,2));
fs.writeFileSync(".exam-sources/civil-gap-pending.jsonl",pending.map(p=>JSON.stringify(p)).join("\n")+"\n");
console.log(JSON.stringify({...report,byPool:undefined},null,2));
