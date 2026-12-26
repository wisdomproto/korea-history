import test from "node:test";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {examNotebook} from "../lib/exam-notebook";
import plates from "../lib/history-plates.json";
import index from "../lib/national-index.json";

for(const [slug,note] of Object.entries({"국어":"korean","영어":"english","행정법":"admin-law","행정학":"admin-pa"})){
 test(slug+" 출제 근거, 원문 번호, 중복 및 빈칸 검증",()=>{
  const {units,count}=examNotebook(slug,note)!;
  const ids=new Set<string>(),questions=new Set<string>();
  let drills=0;
  for(const u of units){
   assert.ok(u.concepts.length);
   assert.ok(u.textbook.html.includes("단원의 흐름과 판단 기준"),u.topicId);
   assert.ok(u.textbook.comparisonHtml.includes("개념과 비교 정리"),u.topicId);
   assert.ok(u.textbook.sources.length,u.topicId);
   const cues=new Set<string>();
   for(const c of u.concepts){
    assert.ok(c.citations.length);
    assert.ok(!ids.has(c.key));ids.add(c.key);
    for(const p of [c,...c.examples]){
      assert.notEqual(p.answer,p.other);
      assert.ok(!p.prompt.includes(p.answer),p.answer+" "+p.prompt);
      assert.ok(!cues.has(p.prompt),u.topicId+" "+p.prompt);
      cues.add(p.prompt);drills++;
    }
    const pairs=new Set<string>();
    for(const [i,n,mask] of c.citations){
      const dest=units[i],q=dest.questions[n],a=dest.archive[n-dest.questions.length];
      const id=q?q.id+":"+q.question.questionNumber:a.id+":"+a.number;
      assert.ok(q||a.printed>0);assert.ok(mask>0&&mask<=63);
      assert.ok(!pairs.has(id));pairs.add(id);
      questions.add(id);
    }
   }
   const drillKeys=new Set<string>();
   for(const p of u.drills){
    assert.ok(!drillKeys.has(p.key),p.key);drillKeys.add(p.key);
    assert.notEqual(p.answer,p.other);
    assert.ok(!p.prompt.toLowerCase().includes(p.answer.toLowerCase()),p.answer+" "+p.prompt);
    assert.ok(!cues.has(p.prompt),u.topicId+" "+p.prompt);
    cues.add(p.prompt);
    assert.ok(p.count===null||p.count>0);
    drills++;
   }
   assert.ok(cues.size>=15,u.topicId+" 빈칸 수");
   if(note==="korean"||note==="english"){
    assert.ok(u.textbook.examples.length>=2,u.topicId+" 적용 예시");
    for(const example of u.textbook.examples){
     const dest=units[example.unitIndex],q=dest.questions[example.questionIndex],a=dest.archive[example.questionIndex-dest.questions.length];
     assert.equal(q?.id??a.id,example.id);
     assert.equal(q?.question.questionNumber??a.number,example.number);
     assert.equal(q?.question.questionNumber??a.printed,example.printed);
     if(q)assert.equal(q.question.choiceReasons?.length,4,example.id+":"+example.number);
    }
   }
  }
  assert.equal(questions.size,count);
  assert.equal(ids.size,index[note as keyof typeof index].length);
  console.log(slug,count,"문항",ids.size,"개념",drills,"빈칸");
 });
}
test("웹 도판 파일 및 출처",()=>{
 const sources:Record<string,string[]>=plates.photos;
 for(const i of Object.values(plates.notes).flat()){
   assert.ok(existsSync("public/history-plates/"+i+".webp"));
   assert.ok(sources[i][0]&&sources[i][2]&&sources[i][3],String(i));
 }
 assert.ok(plates.notes["s1-01"].includes(9));
});
