"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import type { UnitComic } from "@/lib/unit-comics";
import { ComicInfoDialog, ComicMapButton, ComicSourcesDialog, type ComicSource } from "./ComicPopups";
import styles from "./comic.module.css";

export default function ComicReader({comic, sources, previousEpisode, nextEpisode}: {comic:UnitComic; sources:ComicSource[]; previousEpisode?:string; nextEpisode?:string}) {
  const [page,setPage] = useState(0);
  const [popup,setPopup] = useState<"sources"|"review">();
  const start = useRef<{x:number;y:number} | null>(null);
  const chapter = comic.chapters[page];
  const lesson = "/notes/" + comic.noteId;
  const sourceIds = new Set(chapter.panels.flatMap(panel=>panel.sources ?? []));
  const pageSources = sources.filter(source=>sourceIds.has(source.key));

  useEffect(()=>{
    function restorePage() {
      const id = window.location.hash.slice(1);
      const next = comic.chapters.findIndex(item=>item.id===id);
      setPage(next < 0 ? 0 : next);
    }
    restorePage();
    window.addEventListener("hashchange",restorePage);
    window.addEventListener("popstate",restorePage);
    return ()=>{
      window.removeEventListener("hashchange",restorePage);
      window.removeEventListener("popstate",restorePage);
    };
  },[comic.chapters]);

  function goTo(index:number) {
    if(index<0 || index>=comic.chapters.length || index===page)return;
    setPage(index);
    const url = new URL(window.location.href);
    url.hash = comic.chapters[index].id;
    window.history.replaceState(window.history.state,"",url);
    window.scrollTo({top:0,behavior:"instant"});
  }

  useEffect(()=>{
    function keydown(event:KeyboardEvent) {
      if(document.querySelector("dialog[open]") || event.ctrlKey || event.altKey || event.metaKey || event.repeat)return;
      if(event.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName))return;
      if(event.key==="ArrowRight" || event.key==="ArrowLeft") {
        event.preventDefault();
        goTo(page+(event.key==="ArrowRight"?1:-1));
      }
    }
    window.addEventListener("keydown",keydown);
    return ()=>window.removeEventListener("keydown",keydown);
  });

  function swipeStart(event:PointerEvent<HTMLElement>) {
    if(!event.isPrimary || event.button!==0)return;
    start.current={x:event.clientX,y:event.clientY};
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function swipeEnd(event:PointerEvent<HTMLElement>) {
    if(!event.isPrimary)return;
    const first=start.current;
    start.current=null;
    if(!first)return;
    const {clientX,clientY}=event;
    const dx=clientX-first.x;
    const dy=clientY-first.y;
    if(Math.abs(dx)>=50 && Math.abs(dx)>Math.abs(dy)*1.3)goTo(page+(dx<0?1:-1));
  }

  return <article className={styles.reader}>
    <header className={styles.toolbar}>
      <div className={styles.top}>
        <Link href={lesson+"?view=summary"} aria-label="요약노트로 돌아가기">‹ 노트</Link>
        <div className={styles.series}><h1>{comic.title}</h1><span>{comic.subtitle}</span></div>
        <span className={styles.pageCount}>{page+1}/{comic.chapters.length}</span>
      </div>
      <div className={styles.tools}>
        <ComicMapButton events={chapter.places.map(place=>place.event)}><span aria-hidden="true">⌖</span> 지도</ComicMapButton>
        <button onClick={()=>setPopup("sources")} aria-haspopup="dialog" disabled={!pageSources.length}><span aria-hidden="true">▣</span> 사료 <small>{pageSources.length}</small></button>
        <button onClick={()=>setPopup("review")} aria-haspopup="dialog"><span aria-hidden="true">☰</span> 핵심 정리</button>
      </div>
    </header>
    <section className={styles.comicPage} key={chapter.id} aria-label={chapter.title + " · " + (page+1) + "페이지"}
      onPointerDown={swipeStart} onPointerUp={swipeEnd} onPointerCancel={()=>{start.current=null;}}
      style={{"--chapter-color":chapter.color} as React.CSSProperties}>
      <div className={styles.pageHeading}>
        <span>{chapter.date}</span>
        <h2>{chapter.title}</h2>
      </div>
      <div className={styles.sheet}>
        {chapter.panels.map((panel,index)=>{
          const boundaries=[0,...chapter.cuts,1536];
          const offset=boundaries[index];
          const height=boundaries[index+1]-offset;
          return <figure key={index} className={styles.panel} style={{aspectRatio:`1024 / ${height}`}}>
            <div className={styles.panelArt}><img src={chapter.image} alt={panel.narration} draggable={false}
              style={{transform:`translateY(-${offset/1536*100}%)`}}/></div>
            <div className={styles.speechRow} data-paired={!!panel.reply} data-guide-right={chapter.id!=="iron" && panel.speaker==="돌이"}>
              <div className={styles.bubble} data-mascot={panel.speaker==="돌이"}><p><span className={styles.speaker}>{panel.speaker} </span>{panel.line}</p></div>
              {panel.reply&&<div className={styles.bubble} data-mascot={panel.reply.speaker==="돌이"}><p><span className={styles.speaker}>{panel.reply.speaker} </span>{panel.reply.line}</p></div>}
            </div>
            {panel.caption&&<figcaption className={styles.caption}>{panel.caption}</figcaption>}
          </figure>;
        })}
      </div>
    </section>
    <nav className={styles.pager} aria-label="웹툰 페이지">
      {page===0&&previousEpisode?<Link href={"/comics/"+previousEpisode}>‹ 이전 화</Link>:<button type="button" onClick={()=>goTo(page-1)} disabled={page===0}>‹ 이전</button>}
      <div className={styles.pagerCenter}>
        <div className={styles.dots}>{comic.chapters.map((item,index)=><button key={item.id} aria-label={(index+1)+"페이지 "+item.title} aria-current={index===page?"page":undefined} onClick={()=>goTo(index)}/>)}</div>
        <span aria-live="polite">{page+1} / {comic.chapters.length} · {page===comic.chapters.length-1?"마지막 페이지":"옆으로 밀어 넘기기"}</span>
      </div>
      {page===comic.chapters.length-1?(nextEpisode?<Link href={"/comics/"+nextEpisode}>다음 화 ›</Link>:<button type="button" onClick={()=>setPopup("review")}>복습 →</button>):<button type="button" onClick={()=>goTo(page+1)}>다음 ›</button>}
    </nav>
    {popup==="sources"&&<ComicSourcesDialog sources={pageSources} close={()=>setPopup(undefined)}/>}
    {popup==="review"&&<ComicInfoDialog title={chapter.title+" · 핵심 정리"} close={()=>setPopup(undefined)}>
      <div className={styles.tags}>{chapter.keywords.map(keyword=><span key={keyword}>{keyword}</span>)}</div>
      <ol className={styles.notes}>{chapter.panels.map((panel,index)=><li key={index}><strong>{panel.caption ?? (index+1)+"컷"}</strong><p>{panel.narration}</p></li>)}</ol>
      <div className={styles.reviewLinks}>
        <Link href={lesson+"?view=summary&event="+chapter.places[0].event}>요약노트 보기</Link>
        <Link href={lesson+"?view=practice&event="+chapter.places[0].event}>관련 기출 풀기</Link>
        <Link href="/study/image-quiz">사료 맞히기 게임</Link>
      </div>
      <small className={styles.disclosure}>등장인물과 대사는 창작이며, 만화 그림은 AI로 제작한 역사 재현 일러스트입니다.</small>
    </ComicInfoDialog>}
  </article>;
}
