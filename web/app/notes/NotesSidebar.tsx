"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { atlasChapterHref, withExamReturn } from "@/lib/atlas-navigation";
import { lessonView } from "./LessonTabs";
import { comparable } from "@/lib/note-passages";
import styles from "./reader.module.css";

export interface NoteItem {
  id:string; title:string; eraLabel:string; sectionId:string; search?:string;
}
interface Props {
  atlas?:boolean;
  notes:NoteItem[]; grouped:Record<string,NoteItem[]>; active:NoteItem;
  recent:Map<string,string>; close:()=>void; navigate:(id?:string)=>void; pinned:boolean;
}

export default function NotesSidebar({ notes, grouped, active, recent, close, navigate, pinned, atlas }:Props) {
  const params=useSearchParams();
  const [search,setSearch] = useState("");
  const [expanded,setExpanded] = useState(active.sectionId);
  const list = useRef<HTMLDivElement>(null);
  const query = comparable(search);
  const entries = Object.entries(grouped).map(([id,items])=>({
    id, items:query ? items.filter(n=>comparable(n.title+" "+n.eraLabel+" "+(n.search??"")).includes(query)) : items,
  })).filter(g=>g.items.length);
  const previous = [...recent.keys()].flatMap(id=>notes.filter(n=>n.id===id && id!==active.id)).slice(0,2);
  useEffect(()=>{setExpanded(active.sectionId); setSearch("");},[active.id,active.sectionId]);
  useEffect(()=>{
    const el=list.current;
    if (!el) return;
    const row = el.querySelector<HTMLElement>('[aria-current="page"]');
    if (query || (row && row.offsetTop+row.offsetHeight<=el.clientHeight)) el.scrollTop=0;
    else if (row) {
      const target=row.offsetTop-el.clientHeight*.42;
      const start=Array.from(el.querySelectorAll<HTMLElement>("section > button,section > a"))
        .find(item=>item.offsetTop>=target);
      el.scrollTop=start?.offsetTop??target;
    }
  },[active.id,query,expanded,previous.length]);

  const view = lessonView(params, params.get("atlasTab")==="source" ? "practice" : params.has("event") ? "summary" : "memory");
  function link(n:NoteItem,quick=false) {
    const here=n.id===active.id;
    const saved = recent.get(n.id);
    const resume = saved && (quick || new URLSearchParams(saved).get("view")===view);
    const href = atlas ? atlasChapterHref(n.id,params) : withExamReturn("/notes/"+n.id+(resume ? saved : "?view="+view),params);
    return <Link key={n.id} prefetch={false} scroll={!!atlas} href={href}
      aria-current={here?"page":undefined} title={n.title}
      onClick={event=>{
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (here) event.preventDefault();
        navigate(n.id);
      }}><small>{quick?"↶":n.id.slice(-2)}</small><span>{n.title.replace(/\uFE0F/g,"").trim()}</span></Link>;
  }

  return <nav id="notes-list" className={styles.panel} aria-label="시대별 노트 목록">
    <div className={styles.head}>
      <h2>단원 목차 <small>{notes.length}</small></h2>
      <button type="button" onClick={close} aria-label={pinned?"왼쪽 목차 접기":"노트 목록 닫기"}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d={pinned?"m14 6-6 6 6 6":"m6 6 12 12M6 18 18 6"}/>
        </svg>{pinned?"접기":"닫기"}
      </button>
    </div>
    <label className={styles.search}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <input type="search" aria-label="노트 검색" placeholder="노트 제목, 인물, 사건 검색" value={search} onChange={e=>setSearch(e.target.value)}/>
    </label>
    {!query && !!previous.length && <div className={styles.recent}>
      <h3>최근 본 노트</h3>{previous.map(n=>link(n,true))}
    </div>}
    <div ref={list} className={styles.list}>
      {entries.map(({id,items})=>{
        const show=!!query || expanded===id;
        return <section key={id}>
          <button onClick={()=>setExpanded(show?"":id)} disabled={!!query} aria-expanded={show}>
            <span>{items[0].eraLabel}</span><small>{items.length}</small>
            {!query && <b aria-hidden="true">{show?"−":"+"}</b>}
          </button>
          {show && items.map(n=>link(n))}
        </section>;
      })}
      {!entries.length && <p role="status">일치하는 노트가 없어요.</p>}
    </div>
    <Link href={"/notes?section="+active.sectionId} className={styles.index} onClick={()=>navigate()}>시대별 요약노트 전체 보기 →</Link>
  </nav>;
}
