"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useRef, type ReactNode } from "react";
import { eventDate } from "@/lib/history-events";
import { noteEvents, noteTarget } from "@/lib/atlas-navigation";
import { lessonLinks, type Card, type Lesson } from "@/lib/lesson-links";
import { clearQuiz, navigate } from "../imjin/lesson-navigation";
import { PracticePanel } from "../kings/KingPractice";
import { lessonView, type View } from "../LessonTabs";
import { usePassageLinks } from "../NoteTimeline";
import LessonHeader, { readingTop, scrollToLesson } from "../LessonHeader";
import LessonSummary, { type SummaryData } from "../LessonSummary";
import { useLessonMap } from "../useLessonMap";
import SourceGallery from "../sources/SourceGallery";
import StudyBoard from "./StudyBoard";
import RecallBoard from "./RecallBoard";
import styles from "../kings/kings.module.css";
import css from "./lesson.module.css";

interface Props {
  id:string;
  data:Lesson; passages:Record<string,string>;
  summary:SummaryData; more:ReactNode; imjin?:ReactNode;
}
type Scope={event?:string;card?:string};

export default function NoteLesson({id,data,passages,summary,more,imjin}:Props) {
  const params=useSearchParams();
  const root=useRef<HTMLDivElement>(null);
  const article=useRef<HTMLDivElement>(null);
  const events=noteEvents(id);
  const cards=data.topics.flatMap(t=>t.cards);
  const card=cards.find(c=>c.answer===params.get("card"));
  const selected=events.find(e=>e.id===(card?.event??params.get("event")));
  const current=selected??noteTarget(id).event;
  const view=lessonView(params,params.get("atlasTab")==="source" && !imjin ? "practice" :
    selected || (imjin && (params.has("fromExam") || params.has("quiz") || params.has("review") || params.has("material"))) ? "summary":"memory");
  const special=!!imjin && view==="summary";
  const scope={card:card?.answer,event:selected?.id};
  const count=(s:Scope)=>lessonLinks(data.links,s).length;
  const contextOnly=card && lessonLinks(data.links,scope).every(l=>l.evidence==="context");
  const related=cards.filter(c=>c.event===current?.id);
  const move=useCallback((to:View, scope:Scope={}, replace=false)=>{
    navigate({...clearQuiz,gallery:null,atlasSource:null,atlasTab:null,atlasYear:null,filter:null,view:to,
      card:scope.card??null,event:scope.event??null},undefined,replace);
    if (!replace) scrollToLesson();
  },[]);
  const map=useLessonMap(id,view==="map",current?.id);
  usePassageLinks(article,id,passages,view==="summary" && !imjin,selected?.id,card?.answer,map,data.topics);

  function switchView(to:View) {
    if(to===view) return;
    if(view==="summary" && !imjin && (to==="map" || to==="practice" || to==="sources") && window.scrollY>120) {
      const top=readingTop(root.current);
      const center=(top+window.innerHeight)/2;
      const rows=Array.from(article.current?.querySelectorAll<HTMLElement>("[data-map-event]")??[])
        .map(el=>({event:el.dataset.mapEvent,rect:el.getBoundingClientRect()}))
        .filter(({rect})=>rect.height>0 && rect.bottom>top && rect.top<window.innerHeight)
        .sort((a,b)=>Math.abs(a.rect.top-center)-Math.abs(b.rect.top-center));
      if(rows.length && !rows.some(r=>r.event===selected?.id))
        return to==="map" ? map(rows[0].event) : move(to,{event:rows[0].event});
    }
    if(to==="map") return map(current?.id);
    if(to==="memory" && !card && selected) return move(to,{event:selected.id,card:related[0]?.answer});
    move(to,scope);
  }
  const onCard=(c?:Card)=>({card:c?.answer,event:c?.event});
  const practice=(c:Card)=>move("practice",onCard(c));
  const active=card?.answer??selected?.title;
  if (view==="map") return <p role="status">역사 지도를 불러오는 중…</p>;
  const total = count(scope);
  return <div className={styles.lesson+" "+css.lesson} ref={root}>
    <LessonHeader id={id} view={view} change={switchView}/>
    <div hidden={view!=="memory"}>
      <RecallBoard key={id} id={id} data={data} selected={card} focus={c=>move("memory",onCard(c),true)}
        practice={practice} map={map} summary={c=>move("summary",onCard(c))}/>
    </div>
    {view==="board" && <StudyBoard summary={summary} key={id} id={id} cards={cards} map={map} practice={event=>move("practice",{event})} count={event=>count({event})}/>}
    {special && imjin}
    {view==="sources" && <SourceGallery mode="lesson" note={id} event={selected?.id} group={card?.answer} title={active}/>}
    {view==="practice" && <>
      <PracticePanel auto questions={data.questions} subject={kind=>lessonLinks(data.links,scope,kind)}
        map={map} reset={()=>move("practice",{},true)} scopeSelect={
          <select aria-label="기출 범위" className={styles.select}
            value={card?.answer??(selected?"event":"all")}
            onChange={e=>move("practice",onCard(cards.find(c=>c.answer===e.target.value)),true)}>
            <option value="all">단원 기출 전체</option>
            {selected && !card && <option value="event">{selected.title.split(" (")[0]}</option>}
            {cards.filter(c=>c===card || count(onCard(c))>0).map(c=>
              <option key={c.answer} value={c.answer}>{c.answer}</option>)}
          </select>
        }/>
      <details className={styles.more}><summary>단원 전체 키워드로 더 풀기</summary>{more}</details>
    </>}
    <div className={styles.summary} hidden={view!=="summary"} ref={article}>
      <LessonSummary data={summary} label={imjin ? undefined : active} date={selected && eventDate(selected)} clue={card?.clue}
        count={total} review={contextOnly}>
        {view==="summary"&&<StudyBoard continuous focus={selected?.id} summary={summary} key={id} id={id} cards={cards} map={map} practice={event=>move("practice",{event})} count={event=>count({event})}/>}
      </LessonSummary>
    </div>
  </div>;
}
