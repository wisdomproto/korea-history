import test from "node:test";
import assert from "node:assert/strict";
import { getAllNoteIds,getNoteById } from "../lib/notes";
import { getLesson } from "../lib/note-lesson";
import { lessonLinks, withEvidence } from "../lib/lesson-links";
import { lessonEvidence } from "../lib/lesson-evidence";
import { lessonMatches } from "../lib/lesson-matches";
import { getExamByNumber } from "../lib/data";
import { lessonArchive, withLessonArchive } from "../lib/lesson-archive";
import { getStudyNote } from "../lib/imjin-data";
import { studySourceResponse as readSource } from "../lib/study-source-response";
import { KINGS_NOTE } from "../lib/king-study";
import { comparable } from "../lib/note-passages";
import { eventById,noteTarget } from "../lib/atlas-navigation";
import { getStudyPractice,getStudySources } from "../lib/study-sources";

const ids=getAllNoteIds().filter(id=>id!==KINGS_NOTE);
const units=ids.map(id=>{
  const note=getNoteById(id)!;
  return {note,...getLesson(note)};
});

test("Every standard lesson has comparison groups, non-leaking clues and stable in-unit timeline targets",()=>{
  for(const {note,topics} of units) {
    const names=new Set<string>();
    assert.ok(topics.length>=2,note.id);
    for(const group of topics) {
      assert.ok(group.cards.length>=2,group.title);
      for(const {answer,clue,event} of group.cards) {
        const label=note.id+" "+answer;
        assert.ok(answer && clue && !names.has(answer),label);
        names.add(answer);
        assert.ok(!clue.includes(answer),label);
        assert.ok(event && eventById(event)?.notes.includes(note.id),label);
        assert.equal(noteTarget(note.id,event).event?.id,event,label);
      }
    }
  }
});

test("Practice is limited to linked questions. Each marked distractor is an actual incorrect choice",()=>{
  for(const {note,questions,links,topics} of units) {
    const bank=new Map(questions.map(q=>[q.id,q]));
    const cards=topics.flatMap(t=>t.cards);
    assert.ok(bank.size>0,note.id);
    assert.equal(bank.size,questions.length);
    assert.equal(lessonLinks(links).length,bank.size);
    for(const link of links) {
      const q=bank.get(link.id)!;
      assert.ok(q && note.relatedQuestionIds.includes(q.id),note.id);
      if(link.event) assert.ok(eventById(link.event)?.notes.includes(note.id),link.event);
      if(link.card) assert.ok(cards.some(c=>c.answer===link.card && c.event===link.event),link.card);
      if(link.kind==="trap") {
        assert.ok(link.choice);
        assert.notEqual(link.choice,q.correctAnswer);
        if (link.evidence==="image") {
          assert.ok(q.choiceImages?.[link.choice-1] || q.fullQuestionImage);
        } else {
          assert.ok(link.term && comparable(q.choices[link.choice-1]).includes(link.term),note.id+" "+link.id);
        }
      }
      if(link.kind==="direct" && link.term) {
        assert.ok([q.content,q.passage??"",q.choices[q.correctAnswer-1]].some(t=>comparable(t).includes(link.term!)));
      }
    }
  }
});

test("Every recall card opens practice and every archived item has a verifiable source",()=>{
  const cited=new Set<number>();
  for (const {note,topics,links} of units) {
    for (const {answer} of topics.flatMap(t=>t.cards)) {
      const group=lessonLinks(links,{card:answer});
      assert.ok(group.length,note.id+" "+answer);
      for(const l of group) cited.add(l.id);
    }
  }
  for (const {exam,questions} of lessonArchive) for(const q of questions) {
    assert.ok(cited.has(q.id),String(q.id));
    assert.equal(q.id,exam.examNumber*1000+q.questionNumber);
    assert.equal(q.examId,exam.id);
    assert.ok(q.archiveSource?.startsWith("https://"));
    assert.ok(q.passage?.startsWith("[지문 요약]") && q.explanation);
    assert.ok(q.correctAnswer>=1 && q.correctAnswer<=5 && q.choices.every(c=>c.length));
  }
  const complete={...lessonArchive[0],questions:[]};
  assert.deepEqual(withLessonArchive([complete]).filter(e=>e.exam===complete.exam),[complete]);
});

test("Single 고급 questions open from the note and its source viewer without creating fake exam rounds",async()=>{
  const note=getStudyNote("s2-08")!;
  assert.ok(!note.relatedQuestionIds.includes(19012));
  const lesson=getLesson(note);
  const scope=lessonLinks(lesson.links,{card:"취민유도"});
  assert.deepEqual(scope.map(l=>l.id),[33014,29011,19012]);
  assert.equal(lesson.questions.find(q=>q.id===33014)?.correctAnswer,1);
  assert.ok(getStudySources(note.id,scope[0].event,"취민유도").some(s=>s.questionId===19012 && !s.related));
  const url="http://localhost/api/study/sources?question=19012&group=취민유도";
  assert.equal(readSource(new Request(url)).status,404);
  assert.equal(readSource(new Request(url+"&note=s1-01")).status,404);
  const result=readSource(new Request(url+"&note="+note.id));
  assert.equal(result.status,200);
  const {question}=await result.json();
  assert.match(question.explanation,/^지문 단서 · 취민유도/);
  const old=units.find(u=>u.note.id==="s7-16")!;
  const item=lessonLinks(old.links,{card:"강강술래"})[0];
  assert.equal(item.kind,"trap");
  assert.equal(item.id,31039);
  assert.equal(item.choice,3);
  assert.equal(old.questions.find(q=>q.id===item.id)?.correctAnswer,1);
});

test("All reviewed citations resolve to the expected card, question and position",()=>{
  for(const [id,cards] of Object.entries(lessonEvidence)) {
    const unit=units.find(u=>u.note.id===id)!;
    for(const [card,refs] of Object.entries(cards)) {
      const label=id+" "+card;
      const hits=unit.links.filter(l=>l.card===card && l.evidence);
      assert.ok(hits.length,label);
      assert.equal(hits.length,(refs.choices?.length??0)+(refs.passages?.length??0)+(refs.related?.length??0),label);
      const seen=new Set<string>();
      for(const hit of hits) {
        const key=[hit.id,hit.evidence,hit.choice].join("/");
        assert.ok(!seen.has(key),label+" "+key);
        seen.add(key);
        const q=unit.questions.find(q=>q.id===hit.id)!;
        if(hit.evidence==="context") {
          assert.equal(hit.kind,"related");
          assert.ok(hit.hint && !hit.choice);
        } else if(hit.evidence==="passage") {
          assert.ok((q.imageUrl || q.passage) && !hit.choice);
        } else {
          assert.ok(hit.choice && hit.choice>=1 && hit.choice<=5,label);
          assert.equal(hit.kind==="trap",q.correctAnswer!==hit.choice,label);
          if(hit.evidence==="image") assert.ok(q.choiceImages?.[hit.choice-1] || q.fullQuestionImage,label);
          else assert.ok(hit.term && comparable(q.choices[hit.choice-1]).includes(hit.term),label);
        }
        const graded=withEvidence(q,hit);
        assert.ok(graded.explanation?.includes(card));
        assert.deepEqual(graded.choices,q.choices);
        assert.equal(graded.correctAnswer,q.correctAnswer);
      }
    }
  }
});

test("New links cross note boundaries without conflating similar names or giving away option numbers",()=>{
  const forCard=(id:string,card:string)=>lessonLinks(units.find(u=>u.note.id===id)!.links,{card});
  assert.ok(forCard("s1-01","서울 암사동").some(l=>l.id===74001 && l.evidence==="passage"));
  assert.ok(forCard("s1-03","8조법").some(l=>l.id===77002 && l.choice===5 && l.kind==="direct"));
  assert.ok(forCard("s1-03","8조법").some(l=>l.id===80002 && l.choice===4 && l.kind==="trap"));
  assert.ok(!forCard("s1-03","8조법").some(l=>l.id===80011)); // 시무 28조
  assert.ok(!forCard("s3-11","전세").some(l=>l.id===51023)); // 전세 역전
  assert.ok(!forCard("s7-12","제9차 개헌").some(l=>l.id===52046)); // 1952년
  assert.equal(forCard("s3-20","이종무").find(l=>l.id===75012)?.evidence,"context"); // 고려 박위
  assert.equal(forCard("s3-09","효종").find(l=>l.id===41028)?.evidence,"context"); // 숙종 때 윤휴
  assert.ok(forCard("s3-14","덕업상권").every(l=>l.kind==="related"));
  assert.ok(forCard("s3-14","환난상휼").some(l=>l.id===17021 && l.evidence==="passage"));
  const image=forCard("s1-13","서산 마애삼존불").find(l=>l.id===67016)!;
  assert.equal(image.choice,4);
  assert.equal(image.evidence,"image");
  const q=units.find(u=>u.note.id==="s1-13")!.questions.find(q=>q.id===67016)!;
  assert.match(withEvidence(q,image).explanation!,/^오답 선지 ④ · 서산 마애삼존불/);
  assert.ok(!q.explanation?.startsWith("오답 선지 ④ ·"));
  const source=getStudySources("s1-13",image.event,image.card);
  assert.ok(source.some(s=>s.questionId===67016 && !s.related && s.choice===4));
});

test("Exam 52 uses the printed question order while preserving its answer sheet",()=>{
  const {questions}=getExamByNumber(52)!;
  assert.equal(questions.map(q=>q.correctAnswer).join(""),"5233524223"+"1432412513"+"2214121431"+"4535235444"+"5315431551");
  assert.ok(questions.every(q=>q.choices.every((c,i)=>c.trim() || q.choiceImages?.[i])));
  assert.match(questions[38].choices[3],/박재혁/);
  assert.match(questions[40].choices[4],/민족주의/);
  assert.match(questions[14].choices[3],/경시서/);
});

test("A shared question can be a correct clue for Dongye and an incorrect option for Buyeo",()=>{
  const {links}=units.find(u=>u.note.id==="s1-02")!;
  assert.ok(lessonLinks(links,{card:"동예"},"direct").some(l=>l.id===81003));
  assert.ok(lessonLinks(links,{card:"부여"},"trap").some(l=>l.id===81003 && l.choice===5 && l.term==="사출도"));
  assert.ok(!lessonLinks(links,{card:"부여"}).some(l=>l.id===74005));
  assert.equal(lessonLinks(links).filter(l=>l.id===81003).length,1);
  const focus=getStudySources("s1-02","n102-1","부여").filter(s=>!s.related && s.questionId);
  assert.ok(focus.some(s=>s.questionId===81003));
  assert.ok(!focus.some(s=>s.questionId===74005));
  assert.deepEqual(getStudyPractice("s1-02","n102-1").map(q=>q.id),
    lessonLinks(links,{event:"n102-1"}).slice(0,8).map(l=>l.id));
});

test("The Joseon kings note cannot lead to Goryeo Seongjong",()=>{
  assert.ok(!eventById("n203-981-b")?.notes.includes("s3-02"));
  const seongjong=units.find(u=>u.note.id==="s3-02")!.topics.flatMap(t=>t.cards).find(c=>c.answer==="성종");
  assert.equal(eventById(seongjong?.event)?.year,1485);
});

test("Each of the previously linked 380 cards has reviewed evidence independent of the old note index",()=>{
  assert.equal(Object.values(lessonMatches).flatMap(Object.keys).length,380);
  for (const [id,topics] of Object.entries(lessonMatches)) {
    const unit=units.find(u=>u.note.id===id)!;
    for(const [card,evidence] of Object.entries(topics)) {
      assert.ok(evidence.passages?.length || evidence.choices?.length, id+" "+card);
      assert.ok(unit.links.some(l=>l.card===card && l.evidence && l.evidence!=="context"),id+" "+card);
    }
  }
});

test("Picture evidence, cross-era options and older timelines work in the note and map",async()=>{
  const matches=(id:string,card:string)=>lessonLinks(units.find(u=>u.note.id===id)!.links,{card});
  assert.ok(matches("s1-11","능산리 고분군").some(l=>l.id===81006 && l.choice===2 && l.kind==="trap"));
  assert.ok(matches("s2-09","신진 사대부").some(l=>l.id===22010 && l.choice===5));
  assert.ok(matches("s7-06","1·4 후퇴").some(l=>l.id===19048 && l.evidence==="passage"));
  assert.ok(matches("s3-08","노량 해전").some(l=>l.id===17022 && l.kind==="compare"));
  assert.ok(getStudyPractice("s3-08","noryang").some(q=>q.id===17022));
  assert.ok(getStudySources("s3-08","noryang","노량 해전").some(s=>s.questionId===17022 && !s.related));
  const img=getStudySources("s1-11",undefined,"능산리 고분군").find(s=>s.questionId===77004);
  assert.equal(img?.choice,1);
  assert.equal(img?.related,false);
  const result=await readSource(new Request("http://localhost/api/study/sources?note=s1-11&group=능산리%20고분군&question=81006")).json();
  assert.match(result.question.explanation,/^오답 선지 ② · 능산리 고분군/);
  assert.equal(result.question.correctAnswer,1);
  assert.ok(!matches("s1-10","의상").some(l=>l.id===66005));
  assert.ok(!matches("s3-15","이이").some(l=>l.id===69023));
  assert.ok(!matches("s1-12","다보탑").some(l=>l.id===72017));
  assert.ok(!matches("s4-01","정조").some(l=>l.id===80028)); // 외규장각
  assert.ok(matches("s1-09","무왕").some(l=>l.id===65003 && l.kind==="related")); // 백제 무왕
});

test("79–81회 have full explanations and match the published answer keys",()=>{
  const keys=[
    "24212132535513334554244313151221422135541434512523",
    "12412211521242352154341525455413532331554411233345",
    "45423125432522423123251135443554511445513313352342",
  ];
  keys.forEach((key,i)=>{
    const {questions}=getExamByNumber(79+i)!;
    assert.equal(questions.length,50);
    assert.equal(questions.reduce((total,q)=>total+q.points,0),100);
    assert.equal(questions.map(q=>q.correctAnswer).join(""),key);
    for (const q of questions) {
      const text=q.explanation?.trim() ?? "";
      assert.ok(text.length>=50 && !text.includes("공식 정답표"),String(q.id));
      assert.doesNotMatch(text,/\d\s*\n\s*\d/);
      assert.ok(text.includes("①②③④⑤"[q.correctAnswer-1]),String(q.id));
    }
  });
  const q=getExamByNumber(81)!.questions[35];
  assert.equal(q.correctAnswer,4);
  assert.match(q.explanation!,/캘리포니아주.*파차파 캠프.*리버사이드/);
  const overseas=units.find(u=>u.note.id==="s6-02")!;
  assert.ok(lessonLinks(overseas.links,{event:"n602-1909"}).some(l=>l.id===81036 && l.evidence==="passage" && l.card==="대한인 국민회"));
  assert.ok(lessonLinks(overseas.links,{card:"연해주"},"trap").some(l=>l.id===81036 && l.choice===2));
  assert.match(getExamByNumber(79)!.questions[7].choices[3],/양현고/);
  assert.match(getExamByNumber(79)!.questions[7].choices[4],/생원시/);
});
