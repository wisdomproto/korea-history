import assert from "node:assert/strict";
import test from "node:test";
import { studySourceResponse as GET } from "../lib/study-source-response";
import { noteEvents } from "../lib/atlas-navigation";
import { getAllExams } from "../lib/data";
import { KINGS_NOTE, kings, countries, comparisons, reigns, capitalStory } from "../lib/king-study";
import { kingGuides } from "../lib/king-guides";
import { eventLinks, kingLinks, linksForKing } from "../lib/king-questions";
import { getStudyPractice, getStudySources } from "../lib/study-sources";
import { getNoteById } from "../lib/notes";

const events = noteEvents(KINGS_NOTE);
const eventIds = new Set(events.map(e=>e.id));
const practice = getStudyPractice(KINGS_NOTE);
const source = new Map(getAllExams().flatMap(e=>e.questions.map(q=>[q.id,q] as const)));

test("All original kings have an in-unit shortcut, with three recall cards per country",()=>{
  const html = getNoteById(KINGS_NOTE)!.content;
  const rows = [...html.matchAll(/<tr>\s*<td><span class="keyword">([^<]+)<\/span>/g)].map(m=>m[1]);
  assert.deepEqual(rows,Object.keys(reigns));
  for (const id of Object.values(reigns).flat()) assert.ok(eventIds.has(id), id);
  for (const country of countries) assert.equal(kings.filter(k=>k.country===country).length,3);
  for (const k of kings) assert.ok(linksForKing(k.name,"direct").length,k.name);
  for (const {rows} of comparisons) {
    for (const [name,,,id] of rows) assert.ok(reigns[name]?.includes(id),name);
    assert.ok(kingLinks(rows.map(row=>row[3])).length);
  }
  assert.deepEqual(capitalStory.map(s=>events.find(e=>e.id===s.id)?.year),[427,475,475,538,553,554]);
  for (const step of capitalStory) {
    assert.ok(events.find(e=>e.id===step.id)?.place);
    if (step.from) assert.ok(events.find(e=>e.id===step.from)?.place);
  }
});

test("Curated questions and explanations match local papers, with no duplicate or correct distractors",()=>{
  assert.equal(practice.length,new Set(practice.map(q=>q.id)).size);
  assert.deepEqual(new Set(practice.map(q=>q.id)),new Set(Object.keys(kingGuides).map(Number)));
  for (const q of practice) {
    const original = source.get(q.id)!;
    assert.equal(q.examNumber*1000+q.questionNumber,q.id);
    assert.equal(q.correctAnswer,original.correctAnswer);
    assert.deepEqual(q.choices,original.choices);
    assert.ok(q.imageUrl && q.explanation && q.explanation.length>24);
    assert.ok(q.choices.every((choice,i)=>choice || q.choiceImages?.[i]));
  }
  for (const event of events) {
    for (const link of kingLinks([event.id])) {
      const q = practice.find(q=>q.id===link.id);
      assert.ok(q,String(link.id));
      if (link.kind==="trap") {
        assert.ok(link.choice && q.choices[link.choice-1]);
        assert.notEqual(link.choice,q.correctAnswer,link.id+" "+event.id);
      }
    }
  }
  assert.ok(kingLinks(undefined,"trap").length>0);
  assert.equal(linksForKing("성왕").find(x=>x.id===78004)?.kind,"direct");
  assert.equal(linksForKing("문주왕").find(x=>x.id===78004)?.choice,1);
  const capitals = ["n104-475-1","n104-538"];
  assert.equal(kingLinks(capitals).filter(x=>x.id===78004).length,1);
  assert.ok(kingLinks(capitals,"trap").some(x=>x.id===78004));
});

test("The two events of 475 have distinct sources. Unmatched events never inherit the common drill",async()=>{
  const id = "n104-475-1";
  const links = eventLinks(id).links;
  assert.deepEqual(links.filter(l=>l.kind==="direct").map(l=>l.id),[65003]);
  assert.ok(links.some(l=>l.kind==="compare" && l.id===77050));
  assert.equal(getStudyPractice(KINGS_NOTE,"n104-475")[0].id,58003);
  assert.deepEqual(getStudyPractice(KINGS_NOTE,id).map(q=>q.id),links.map(l=>l.id));
  assert.deepEqual(getStudyPractice(KINGS_NOTE,"n104-100").map(q=>q.id),[45004]);
  assert.deepEqual(getStudyPractice(KINGS_NOTE,"n104-bc57"),[]);
  const images = getStudySources(KINGS_NOTE,id);
  assert.deepEqual(images.filter(i=>!i.related).map(i=>i.questionId),links.map(l=>l.id));
  assert.ok(images.filter(i=>i.kind==="note").length>=5);
  const ruler = getStudySources(KINGS_NOTE,"n104-372","소수림왕").filter(i=>!i.related);
  assert.deepEqual(ruler.map(i=>i.questionId),linksForKing("소수림왕").map(l=>l.id));
  const pair = getStudySources(KINGS_NOTE,undefined,"백제 천도").filter(i=>!i.related);
  assert.ok(pair.some(i=>i.questionId===65003) && pair.some(i=>i.questionId===64006));
  assert.ok(!pair.some(i=>i.questionId===63007));
  const api = GET(new Request("http://localhost/api/study/sources?question=78004&note=s1-04"));
  assert.equal((await api.json()).question.explanation,kingGuides[78004]);
  assert.match(kingGuides[78004],/웅진 천도 → 문주왕/);
});
