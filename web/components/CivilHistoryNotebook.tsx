"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Contents } from "@/app/notes/NotesLayout";
import { lessonView } from "@/app/notes/LessonTabs";
import { NotebookBuddy } from "./HomeIcons";
import s from "./national-notebook.module.css";
import pool from "./pool.module.css";

type HistoryNote = {id:string;title:string;sectionId:string;eraLabel:string;questionCount:number};

export default function CivilHistoryNotebook({exam,examHome,base,subjects,notes,active,children,archiveAvailable}: {
  exam:string;examHome:string;base:string;subjects:{label:string;href:string}[];
  notes:HistoryNote[];active:string;children:ReactNode;archiveAvailable:boolean;
}) {
  const router=useRouter();
  const params=useSearchParams();
  const [open,setOpen]=useState(true);
  const [query,setQuery]=useState("");
  useEffect(()=>{setOpen(!window.matchMedia("(max-width:900px)").matches)},[]);
  const href=(id:string,view:string)=>`${base}/notes?note=${encodeURIComponent(id)}&view=${encodeURIComponent(view)}`;
  const view=lessonView(params,"memory");
  const groups=Array.from(new Set(notes.map(note=>note.sectionId)));
  const search=query.replace(/\s/g,"").toLowerCase();
  return <div className={`${s.course} ${pool.wrap}`}>
    <div className={s.intro} data-screen-only>
      <div><Link href="/civil-notes">공무원 요약노트</Link>　/　<Link href={examHome}>{exam}</Link>
        <h1>한국사 요약노트</h1>
        <div className={`${s.subjects} ${pool.subjects}`}>
          <select aria-label="과목 변경" value={base+"/notes"} onChange={e=>router.push(e.target.value)}>{subjects.map(subject=><option key={subject.href} value={subject.href}>{subject.label}</option>)}</select>
          <Link href={base+"/exam"}>전체 기출문제</Link>
          {archiveAvailable&&<Link href={base+"/notes?view=archive"}>공무원 기출 개념</Link>}
        </div>
      </div>
      <div className={s.stats}><NotebookBuddy theme="civil"/><div>시대별 요약노트 <b>{notes.length}편</b><br/>한능검 학습 자료</div></div>
    </div>
    <Contents.Provider value={{notes,open,toggle:()=>setOpen(value=>!value),noteHref:href}}>
      <div className={s.layout} data-toc-open={open}>
        <aside id="notes-list" className={s.toc} hidden={!open} data-screen-only>
          <strong>단원 목차 <small>{notes.length}</small></strong>
          <input type="search" value={query} onChange={e=>setQuery(e.target.value)} aria-label="단원 검색" placeholder="단원 검색"/>
          <nav aria-label="단원 목록">{groups.map(section=>{
            const items=notes.filter(note=>note.sectionId===section&&`${note.eraLabel}${note.title}`.replace(/\s/g,"").toLowerCase().includes(search));
            return items.length>0&&<div key={section}><strong>{items[0].eraLabel}</strong>{items.map(note=><button key={note.id} aria-current={active===note.id?"step":undefined} onClick={()=>router.push(href(note.id,view))}><small>{String(notes.indexOf(note)+1).padStart(2,"0")}</small><span>{note.title}</span><small>{note.questionCount}</small></button>)}</div>;
          })}</nav>
        </aside>
        <div className={s.study}>{children}</div>
      </div>
    </Contents.Provider>
  </div>;
}
