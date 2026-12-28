"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import Link from "next/link";
import { atlasHref } from "@/lib/atlas-navigation";
import { eventDate, type HistoryEvent } from "@/lib/history-events";
import type { StudySource } from "@/lib/source-types";
import { useLessonDialog } from "@/app/notes/imjin/useLessonDialog";
import AtlasMap from "@/app/notes/atlas/AtlasMap";
import SourceGallery, { openSourcePicture } from "@/app/notes/sources/SourceGallery";
import styles from "./comic.module.css";

export type ComicSource = Pick<StudySource, "key" | "title" | "src" | "caption" | "photo">;

const MapContext = createContext<(ids:string[])=>void>(()=>{});

function MapPopup({events, noteId, unitTitle, close}: {
  events: HistoryEvent[]; noteId:string; unitTitle:string; close:()=>void;
}) {
  const {dialog} = useLessonDialog();
  const [event,setEvent] = useState(events[0]);
  return <dialog ref={dialog} className={styles.mapDialog} aria-label="웹툰 속 역사 지도"
    onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget)close();}}>
    <div className={styles.mapDialogHead}>
      <div>
        <small>{eventDate(event)}</small>
        <h2>{event.title.replace(/\s*\([^)]*\)$/, "")}</h2>
      </div>
      <button onClick={close} autoFocus aria-label="지도 팝업 닫기">×</button>
    </div>
    <div className={styles.mapDialogBody}>
      {events.length > 1 && <div className={styles.mapChoices}>
        {events.map(place=><button key={place.id} aria-pressed={place.id === event.id} onClick={()=>setEvent(place)}>{place.title.replace(/\s*\([^)]*\)$/, "")}</button>)}
      </div>}
      <AtlasMap embedded year={event.year} event={event} events={events} unitTitle={unitTitle} onSelect={setEvent}/>
      {event.summary && <p>{event.summary}</p>}
      <Link href={atlasHref(noteId,undefined,event.id)}>전체 역사 지도에서 보기 →</Link>
    </div>
  </dialog>;
}

export function ComicPopups({noteId, unitTitle, events, sources, children}: {sources:StudySource[]; noteId:string; unitTitle:string; events:HistoryEvent[]; children:ReactNode}) {
  const [mapEvents,setMapEvents] = useState<HistoryEvent[]>([]);
  function openMap(ids:string[]) {
    const selected=ids.flatMap(id=>events.find(event=>event.id===id) ?? []);
    if(selected.length)setMapEvents(selected);
  }
  return <MapContext.Provider value={openMap}>
    {children}
    <SourceGallery mode="material" comicSources={sources}/>
    {!!mapEvents.length && <MapPopup events={mapEvents} noteId={noteId} unitTitle={unitTitle} close={()=>setMapEvents([])}/>}
  </MapContext.Provider>;
}

export function ComicMapButton({events, children}: {events:string[]; children:ReactNode}) {
  const openMap = useContext(MapContext);
  return <button type="button" aria-haspopup="dialog" onClick={()=>openMap(events)}>{children}</button>;
}

export function ComicInfoDialog({title, close, children}: {title:string; close:()=>void; children:ReactNode}) {
  const {dialog}=useLessonDialog();
  return <dialog ref={dialog} className={styles.infoDialog} aria-label={title}
    onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget)close();}}>
    <div className={styles.mapDialogHead}>
      <h2>{title}</h2>
      <button onClick={close} autoFocus aria-label={title+" 닫기"}>×</button>
    </div>
    <div className={styles.infoBody}>{children}</div>
  </dialog>;
}

export function ComicSourcesDialog({sources, close}: {sources:ComicSource[]; close:()=>void}) {
  return <ComicInfoDialog title="이 페이지의 실제 사료" close={close}>
    <div className={styles.sourceGrid}>
      {sources.map(source=><button key={source.key} onClick={()=>{close();openSourcePicture(source.key);}} aria-haspopup="dialog">
        <img src={source.src} alt=""/>
        <span><strong>{source.title}</strong><small>{source.caption}</small>{source.photo && <small>{source.photo.credit} · {source.photo.license}</small>}</span>
      </button>)}
    </div>
  </ComicInfoDialog>;
}
