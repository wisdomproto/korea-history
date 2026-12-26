import test from "node:test";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {examNotebook,isStudyPair,studyUnit} from "../lib/exam-notebook";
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
      assert.ok(isStudyPair(note,u.topicId,p.answer,p.other),p.answer);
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
    assert.ok(isStudyPair(note,u.topicId,p.answer,p.other),p.answer);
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
  // The study curriculum is deliberately narrower than the original evidence
  // index. Verify all original questions and every retained concept separately.
  const sourceIndex=index[note as keyof typeof index];
  const available=new Set(units.flatMap(u=>[...u.questions.map(q=>q.id+":"+q.question.questionNumber),...u.archive.filter(a=>!a.secondary).map(a=>a.id+":"+a.number)]));
  const sourceQuestions=new Set(sourceIndex.flatMap(c=>c.refs.map(([id,n])=>id+":"+n)));
  assert.equal(sourceQuestions.size,count);
  for(const id of sourceQuestions)assert.ok(available.has(id),id);
  assert.deepEqual([...ids].sort(),sourceIndex.filter(c=>studyUnit(note,c.unit,c.answer,c.other)).map(c=>c.key).sort());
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

test("국어 독해는 지문 소재의 암기를 요구하지 않는다",()=>{
 const unit=examNotebook("국어","korean")!.units.find(u=>u.topicId==="reading-modern")!;
 const cards=[...unit.concepts.flatMap(c=>[c,...c.examples]),...unit.drills];
 for(const term of ["정보 기록","정보 처리","초음파","천동설","내온동물","원위전"]){
  assert.ok(!cards.some(c=>c.answer===term||c.other===term),term);
  assert.ok(!unit.textbook.comparisonHtml.includes(term),term);
 }
 assert.ok(cards.some(c=>c.answer==="내용 추론"));
 assert.ok(cards.some(c=>c.answer==="문단 배열"));
 assert.ok(unit.textbook.examples.length>=2);
});

test("네 과목에서 지문 소재와 폐지된 제도·과거 통계는 암기 범위에서 제외한다",()=>{
 const examples=[
  ["국어","korean","literature-modern","매미 울음 끝에"],
  ["국어","korean","discourse","행위 결과 중심 판단"],
  ["영어","english","reading-main","currency debasement"],
  ["영어","english","reading-flow","conscious unbossing"],
  ["영어","english","reading-detail","evaporation"],
  ["행정법","admin-law","t9","건축법상 공급중단 제재"],
  ["행정법","admin-law","t23","구법상 목적 외 이용 예외"],
  ["행정학","admin-pa","t12","2014년 국세 징수액 순위"],
  ["행정학","admin-pa","t4","구 교육과학기술부"]
 ];
 for(const [slug,note,topic,term] of examples){
  const unit=examNotebook(slug,note)!.units.find(u=>u.topicId===topic)!;
  const cards=[...unit.concepts.flatMap(c=>[c,...c.examples]),...unit.drills];
  assert.ok(!cards.some(c=>c.answer===term||c.other===term),term);
  assert.ok(!unit.textbook.comparisonHtml.includes(term),term);
 }
});

test("독해 지문에서 익힐 일반 영어 어휘는 어휘 단원에서 원래 기출과 연결한다",()=>{
 const notebook=examNotebook("영어","english")!;
 const vocabulary=notebook.units.find(u=>u.topicId==="vocabulary")!;
 const reading=notebook.units.find(u=>u.topicId==="reading-main")!;
 const shortage=vocabulary.concepts.find(c=>c.answer==="shortage")!;
 assert.ok(shortage.citations.length);
 assert.ok(!reading.concepts.some(c=>c.answer==="shortage"));
 const [i,n]=shortage.citations[0];
 const dest=notebook.units[i];
 const question=dest.questions[n]??dest.archive[n-dest.questions.length];
 assert.equal(question.id,"w920150418");
});
