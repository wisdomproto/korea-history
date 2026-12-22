"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { eventDate } from "@/lib/history-events";
import { noteEvents } from "@/lib/atlas-navigation";
import { KINGS_NOTE, capitalStory, comparisons, kings, reigns } from "@/lib/king-study";
import { eventLinks } from "@/lib/king-questions";
import SourceGallery from "../sources/SourceGallery";
import MemoryBoard from "./MemoryBoard";
import { useLessonMap } from "../useLessonMap";
import LessonHeader, {readingTop, scrollToLesson} from "../LessonHeader";
import LessonSummary, {type SummaryData} from "../LessonSummary";
import {revealPassage} from "../NoteTimeline";
import KingPractice, {type KingQuestion, type Scope} from "./KingPractice";
import styles from "./kings.module.css";

import StudyBoard from "../lesson/StudyBoard";
import {lessonView, type View} from "../LessonTabs";
const events = noteEvents(KINGS_NOTE);

interface Props {
  questions: KingQuestion[];
  passages: Record<string,string>;
  summary: SummaryData;
  more: ReactNode;
}

export default function KingLesson({questions, summary, more}:Props) {
  const params = useSearchParams();
  const selected = events.find(e=>e.id===params.get("event"));
  const king = Object.keys(reigns).find(name=>name===params.get("king"));
  const topic = comparisons.find(c=>c.label===params.get("topic"))?.label;
  const view = lessonView(params, params.get("atlasTab")==="source" ? "practice" : selected ? "summary" : "memory");
  const current = selected ?? events.find(e=>e.id===capitalStory[0].id)!;
  const root = useRef<HTMLDivElement>(null);
  const article = useRef<HTMLDivElement>(null);
  const group = view==="summary" ? undefined : topic ?? king;
  const activeKing = king || kings.find(k=>selected && reigns[k.name].includes(selected.id))?.name;

  // Keep event IDs as the common address across the lesson, gallery and atlas.
  function move(to:View, scope:Scope = {}, replace=false) {
    const url = new URL(window.location.href);
    for (const key of ["gallery","atlasYear","atlasTab","atlasSource","quiz","filter","king","event","topic"]) url.searchParams.delete(key);
    url.searchParams.set("view",to);
    const id = scope.event ?? (scope.king && reigns[scope.king]?.[0]);
    if (id) url.searchParams.set("event",id);
    if (scope.king) url.searchParams.set("king",scope.king);
    if (scope.topic) url.searchParams.set("topic",scope.topic);
    window.history[replace ? "replaceState" : "pushState"](null,"",url);
    if (!replace) scrollToLesson();
  }
  function switchView(to:View) {
    if (to===view) return;
    if (view==="summary" && (to==="map" || to==="practice" || to==="sources")) {
      // If the student has read on, follow the visible row. Keep the exact
      // incident when the highlighted row is still in the reading area.
      const top = readingTop(root.current);
      const center = (top + window.innerHeight) / 2;
      const visible=Array.from(article.current?.querySelectorAll<HTMLElement>("[data-book] [data-map-event]")??[])
        .map(el=>({id:el.dataset.mapEvent,rect:el.getBoundingClientRect()}))
        .filter(({rect})=>rect.bottom>top&&rect.top<innerHeight)
        .sort((a,b)=>Math.abs(a.rect.top-center)-Math.abs(b.rect.top-center));
      if(visible.length&&window.scrollY>120&&!visible.some(row=>selected?.id===row.id)){
        const event=visible[0].id;
        return to==="map"?map(event):move(to,{event});
      }
      const rows = Array.from(article.current?.querySelectorAll<HTMLTableRowElement>("tr[data-reign]") ?? [])
        .map(row=>({name:row.dataset.reign!,rect:row.getBoundingClientRect()}))
        .filter(({rect})=>rect.bottom>top && rect.top<window.innerHeight);
      const distance = ({rect}:typeof rows[number])=>Math.abs(rect.top+rect.height/2-center);
      const reading = rows.sort((a,b)=>distance(a)-distance(b))[0];
      if (reading && window.scrollY>120 && !rows.some(row=>selected && reigns[row.name].includes(selected.id))) {
        return to==="map" ? map(reigns[reading.name][0]) : move(to,{king:reading.name});
      }
    }
    if (to==="map") {
      const topicEvent = comparisons.find(c=>c.label===topic)?.rows[0][3];
      return map(topicEvent ?? current.id);
    }
    move(to, {event:selected?.id, king:to==="summary"?undefined:king, topic:to==="practice" || to==="sources"?topic:undefined});
  }
  const map = useLessonMap(KINGS_NOTE,view==="map",current.id);
  const practice = (scope:Scope)=>move("practice",scope);

  useEffect(()=>{
    if (view!=="summary" || !article.current) return;
    const rows = article.current.querySelectorAll<HTMLTableRowElement>("[data-note-body] tbody tr");
    const cleanup: (()=>void)[] = [];
    let first: HTMLTableRowElement | undefined;
    for (const row of rows) {
      const name = row.cells[0].textContent?.trim() ?? "";
      const ids = reigns[name];
      if (!ids || row.cells.length !== 3) continue;
      const picked = selected && ids.includes(selected.id);
      row.dataset.reign=name;
      if (picked) { row.classList.add(styles.highlight); first ??= row; }
      const link = document.createElement("button");
      link.className=styles.rowMap;
      link.type="button";
      link.setAttribute("aria-label", name+" 지도 보기");
      link.textContent="지도 ↗";
      link.onclick=()=>map(picked ? selected.id : ids[0]);
      row.cells[0].append(link);
      cleanup.push(()=>{link.remove();delete row.dataset.reign;row.classList.remove(styles.highlight);});
    }
    if (first) revealPassage(first);
    return ()=>cleanup.forEach(fn=>fn());
  },[selected,view,map]);

  if (view==="map") return <p role="status">역사 지도를 불러오는 중…</p>;
  const total = selected && eventLinks(selected.id).links.length;
  return <div className={styles.lesson} ref={root}>
    <LessonHeader id={KINGS_NOTE} view={view} change={switchView}/>
    <div hidden={view!=="memory"}>
      <MemoryBoard selected={activeKing} selectedEvent={selected?.id}
        focus={name=>move("memory",{king:name},true)} map={map} practice={practice}/>
    </div>
    {view==="board" && <StudyBoard summary={summary} id={KINGS_NOTE} map={map} practice={event=>practice({event})} count={event=>eventLinks(event).links.length}/>}
    {view==="sources" && <SourceGallery mode="lesson" note={KINGS_NOTE} event={selected?.id} group={group} title={group ?? selected?.title}/>}
    {view==="practice" && <>
      <KingPractice questions={questions} scope={{king,event:selected?.id,topic}} setScope={scope=>move("practice",scope,true)} map={map}/>
      <details className={styles.more}><summary>단원 전체 키워드로 더 풀기</summary>{more}</details>
    </>}
    <div className={styles.summary} hidden={view!=="summary"} ref={article}>
      <LessonSummary data={summary} label={selected?.title} date={selected && eventDate(selected)}
        count={total}>
        {view==="summary"&&<StudyBoard continuous focus={selected?.id} summary={summary} id={KINGS_NOTE} map={map} practice={event=>practice({event})} count={event=>eventLinks(event).links.length}/>}
      </LessonSummary>
    </div>
  </div>;
}
