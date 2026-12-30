import test from "node:test";
import assert from "node:assert/strict";
import {reviewPoolStudy} from "./pool-study-review.mjs";

const question = (number, text, answer, wrong) => ({
  number, text, correct_answer: 1, choices: [
    {number: 1, text: answer, is_correct:true},
    {number: 2, text: wrong, is_correct:false},
  ],
});
const note = (body, answer, n, other="") => [body, answer, other, 0, n, ""];
const group = (label, card) => [label, [card], [[0,card[4],5]]];

test("reference facts do not become arbitrary recall questions and original questions remain", () => {
  const papers = [{exam_id:"fixture",questions:[
    question(1,"데이터베이스 속성에 대한 옳은 설명은?","속성은 개체의 특성을 기술한다.","개체는 속성이다."),
    question(2,"데이터베이스의 기능에 대한 옳은 설명은?","질의에 대하여 실시간 처리 및 응답이 가능하도록 지원한다.","삭제만 지원한다."),
    question(3,"다음 그림을 보고 맞는 것을 고르시오","다음 그림은 A이다.","다음 그림은 B이다."),
  ]}];
  const pool={stem:"정보처리기사",meta:{questions:3},dates:[["fixture","2026"]],concepts:[
    group("속성",note("속성은 개체의 특성을 기술한다.","속성",1)),
    group("데이터베이스",note("질의에 대하여 실시간 처리 및 응답이 가능하도록 지원한다.","데이터베이스",2)),
    group("그림",note("다음 그림은 A이다.","그림",3)),
  ]};
  const reviewed=reviewPoolStudy(pool,papers,{addConcepts:false}).pool;
  assert.equal(reviewed.meta.cards,2);
  assert.equal(reviewed.meta.drills,1);
  assert.equal(reviewed.concepts.find(c=>c[0]==="데이터베이스")[1][0][7],"summary");
  assert.deepEqual(reviewed.unlinked,[[0,3]]);
  assert.equal(reviewed.meta.questions,3);
});

test("curated law corrections require original source evidence", () => {
  const papers=[{exam_id:"fixture",questions:[
    question(1,"분묘기지권에 대한 옳은 설명은?","분묘기지권을 시효 취득하는 경우에는 지료를 지급할 필요가 없다.","항상 성립한다."),
  ]}];
  const pool={stem:"공인중개사-1차",meta:{questions:1},dates:[["fixture","2010"]],concepts:[
    group("분묘기지권",note("분묘기지권을 시효 취득하는 경우에는 지료를 지급할 필요가 없다.","분묘기지권",1)),
  ]};
  const reviewed=reviewPoolStudy(pool,papers).pool;
  assert.equal(reviewed.meta.cards,1);
  assert.match(reviewed.concepts[0][1][0][0],/청구한 날부터/);
  assert.equal(reviewed.meta.linked,1);
});

// The correct answer key of an "incorrect statement" item identifies a false
// proposition. Do not teach it as a true study note.
test("negative questions produce true propositions and comparable false alternatives", () => {
  const papers=[{exam_id:"fixture",questions:[question(1,"탄성 변형에 대한 설명으로 옳지 않은 것은?","탄성 변형은 하중을 제거한 뒤에도 변형이 영구적으로 남는다.","탄성 변형은 하중을 제거하면 본래 형태를 회복한다.")]}];
  const pool={stem:"9급-국가직-공무원-건축구조",meta:{questions:1},dates:[["fixture","2024"]],concepts:[]};
  const {pool:result}=reviewPoolStudy(pool,papers);
  const comparison=result.concepts.flatMap(c=>c[1]).find(n=>n[7]==="comparison");
  assert.ok(comparison);
  assert.equal(comparison[1],papers[0].questions[0].choices[1].text);
  assert.equal(comparison[2],papers[0].questions[0].choices[0].text);
});

test("a reviewed source can be retained as explanation without creating a recall card",()=>{
  const papers=[{exam_id:"qn20160319",questions:[question(14,"중의적 표현에 대한 문항", "정수가 흰 바지를 입고 있다.","미희가 보고 싶은 친구들이 많다.")]}];
  const pool={stem:"9급-국가직-공무원-국어",meta:{questions:1},dates:[["qn20160319","2016"]],concepts:[]};
  const result=reviewPoolStudy(pool,papers).pool;
  const concept=result.concepts.find(c=>c[0]==="구조적 중의성의 확인");
  assert.ok(concept);
  assert.equal(concept[1][0][7],"summary");
});

test("a reviewed reading explanation can omit a literal blank answer",()=>{
  const q=question(18,"다음 글이 주장하고 있는 것은?","주장 A","주장 B");
  q.images=[{url:"https://example.test/cbt-images/qn/qn20140322/qn20140322m18.gif"}];
  const papers=[{exam_id:"qn20140322",questions:[q]}];
  const pool={stem:"9급-국가직-공무원-국어",meta:{questions:1},dates:[["qn20140322","2014"]],concepts:[]};
  const result=reviewPoolStudy(pool,papers).pool;
  const concept=result.concepts.find(c=>c[0]==="설명문·논설문의 중심 내용과 근거");
  assert.ok(concept);
  assert.equal(concept[1][0][7],"summary");
  assert.equal(result.meta.linked,1);
  const repeated=reviewPoolStudy(result,papers);
  assert.equal(repeated.stats.removed,0);
  assert.equal(repeated.stats.added,0);
  assert.deepEqual(repeated.pool.concepts,result.concepts);
});

test("reviewed PSAT cases share a reusable study skill without passage trivia",()=>{
  const questions=[18,25].map(number=>({...question(number,"다음 글의 논증을 평가하시오.","보기 A","보기 B"),images:[{url:`https://example.test/cbt-images/qd/qd20240302/m${number}.gif`}]}));
  const papers=[{exam_id:"qd20240302",questions}];
  const pool={stem:"psat-언어논리",meta:{questions:2},dates:[["qd20240302","2024"]],concepts:[]};
  const result=reviewPoolStudy(pool,papers).pool;
  const concept=result.concepts.find(c=>c[0]==="실험과 인과추론");
  assert.ok(concept);
  const summaries=concept[1].filter(card=>card[7]==="summary");
  assert.equal(summaries.length,1);
  assert.equal(concept[2].length,2);
  assert.equal(summaries[0][5],"");
  assert.ok(summaries[0][0].includes("독립변인"));
});
