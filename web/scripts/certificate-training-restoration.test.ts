import fs from "node:fs";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
import { test } from "node:test";
import restorations from "../lib/certificate-training-restorations.json";
import poolIndex from "../lib/pool-index.json";
import { restoreCertificateQuestion } from "../lib/certificate-training-restoration";
import { adaptCbtQuestion } from "../lib/cbt-adapter";
import type { CbtExamData } from "../lib/cbt-data";

test("restored certificate questions use matching source and accepted answers in practice", () => {
  const entries = Object.entries(restorations);
  assert.ok(entries.length > 0);
  const archives = new Map<string,CbtExamData[]>();
  const pools = new Map<string,{dates:[string,string][];invalidQuestions:[number,number][]}>();
  let multiple=0;
  for (const [key, record] of entries) {
    const [stem, examId, number]=key.split(":");
    if (!archives.has(stem)) {
      archives.set(stem,JSON.parse(fs.readFileSync(new URL("../.exam-sources/pools/"+stem+".json",import.meta.url),"utf8")));
      const id=(poolIndex as Record<string,{id:string}>)[stem].id;
      pools.set(stem,JSON.parse(gunzipSync(fs.readFileSync(new URL("../public/exam-pools/"+id+".gz",import.meta.url))).toString()));
    }
    const source=archives.get(stem)!.find(exam=>exam.exam_id===examId)!.questions.find(q=>q.number===Number(number))!;
    const restored=restoreCertificateQuestion(stem,examId,source);
    assert.ok(restored,key);
    assert.deepEqual(restored.acceptedAnswers,record.answers,key);
    assert.deepEqual(restored.choices.filter(choice=>choice.is_correct).map(choice=>choice.number),[...record.answers].sort((a,b)=>a-b),key);
    assert.deepEqual(adaptCbtQuestion(restored,1).acceptedAnswers,record.answers,key);
    assert.equal(restoreCertificateQuestion(stem,examId,{...source,text:source.text+"!"}),undefined,key);
    const pool=pools.get(stem)!;
    const paper=pool.dates.findIndex(([id])=>id===examId);
    assert.ok(paper>=0,key);
    assert.ok(!pool.invalidQuestions.some(([p,n])=>p===paper&&n===Number(number)),key);
    if(record.answers.length>1)multiple++;
  }
  assert.ok(multiple>0);
});
