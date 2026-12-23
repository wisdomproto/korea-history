import test from "node:test";
import assert from "node:assert/strict";
import {buildCourse,unitFor} from "../lib/national-course";
import {getNoteForSubjectLabel} from "../lib/civil-notes";
import {nationalSeries} from "../lib/national-exams";
import {getSubjectBySlug} from "../lib/exam-types";
import {archivedPapers,archivedRow} from "../lib/national-archive";
import {studyCases} from "../lib/study-case";

test("네 과목의 사례와 비교 예문이 모두 요약과 빈칸에 반영된다",()=>{
  for(const [note,lessons] of Object.entries(studyCases)){
    const series=nationalSeries.find(s=>getNoteForSubjectLabel(getSubjectBySlug(s.slug)!.label)!.slug===note)!;
    const units=buildCourse(series.slug,note)!.units;
    assert.deepEqual(Object.keys(lessons).sort(),units.map(u=>u.topicId).sort());
    for(const unit of units){
      const lesson=lessons[unit.topicId];
      assert.ok(unit.html.includes(lesson.example)&&unit.html.includes(lesson.why));
      assert.deepEqual(unit.pairs.slice(-lesson.practice.length),lesson.practice);
      const prompts=unit.pairs.flatMap(([,a,,b])=>[a,b]);
      assert.ok(prompts.length>=10);
      assert.equal(new Set(prompts).size,prompts.length);
      for(const [a,x,b,y] of lesson.practice){
        for(const [answer,prompt] of [[a,x],[b,y]]){
          assert.equal(prompt.split("___").length,2);
          assert.ok(unit.html.includes(prompt.replace("___","<strong>"+answer+"</strong>")));
        }
      }
    }
  }
});

for(const series of nationalSeries){
  test(series.label+" 단원별 빈칸과 기출 양방향 연결",()=>{
    const subject=getSubjectBySlug(series.slug)!;
    const course=buildCourse(series.slug,getNoteForSubjectLabel(subject.label)!.slug)!;
    const keys=new Set<string>();
    for(const u of course.units){
      assert.ok(u.title&&u.html.trim()&&u.pairs.length,u.topicId);
      for(const [a,x,b,y] of u.pairs){
        assert.ok(a&&b&&x&&y);
        assert.notEqual(a,b);
        assert.notEqual(x,y);
      }
      if(u.questions.length) assert.equal(u.questions.filter(p=>p.hint).length,1,u.title);
      for(const {id,question} of u.questions){
        assert.equal(unitFor(id,question.questionNumber),u.topicId);
        const key=id+"/"+question.questionNumber;
        assert.ok(!keys.has(key));
        keys.add(key);
        assert.equal(question.choiceReasons?.length,4);
        assert.equal(question.choiceCount,4);
      }
    }
    for(const round of series.rounds){
      for(let i=1;i<=round.question_count;i++) assert.ok(keys.has(round.exam_id+"/"+i));
    }
    assert.equal(keys.size,40);
  });
}

test("이전 83회분의 모든 연결이 양방향이며 원문 번호가 유지된다",()=>{
  const rounds=new Set<string>();
  let count=0;
  for(const s of nationalSeries){
    const course=buildCourse(s.slug,getNoteForSubjectLabel(getSubjectBySlug(s.slug)!.label)!.slug)!;
    const archive=archivedPapers(s.label);
    assert.equal(course.count,archive.length+40);
    const ids=new Set<string>();
    for(const p of archive){
      rounds.add(p.id);
      const key=p.id+"/"+p.number;
      assert.ok(!ids.has(key));
      ids.add(key);
      assert.equal(p.units[0],unitFor(p.id,p.number));
      assert.ok(p.topic.trim());
      const reverse=course.units.filter(u=>u.archive.some(a=>a.id===p.id&&a.number===p.number&&a.printed===p.printed));
      assert.deepEqual(reverse.map(u=>u.topicId).sort(),[...p.units].sort(),key);
      count++;
    }
    if(s.slug==="국어") for(const u of course.units){
      assert.ok(u.pairs.length>=5);
      assert.ok(u.html.includes("판단 과정"));
    }
  }
  assert.equal(rounds.size,83);
  assert.equal(count,1657);
  assert.equal(archivedRow("g320180407",19)?.[1],20);
  assert.equal(archivedRow("g320060408",10)?.[1],11);
  assert.equal(archivedRow("g320030511",6)?.[1],7);
  assert.equal(archivedRow("constructor",1),undefined);
});
