"use client";

import { useEffect, type RefObject } from "react";
import { noteEvents } from "@/lib/atlas-navigation";
import type { Topic } from "@/lib/lesson-links";
import { comparable } from "@/lib/note-passages";
import styles from "./atlas/events.module.css";

export function revealPassage(row: HTMLElement) {
  if(row.closest("[hidden]"))return;
  for (let parent=row.parentElement; parent; parent=parent.parentElement) {
    if (parent instanceof HTMLDetailsElement) parent.open=true;
  }
  // Centering a row that is already visible can hide its source controls under the header.
  const {top,bottom}=row.getBoundingClientRect();
  if (top>=parseFloat(getComputedStyle(row).scrollMarginTop) && bottom<=window.innerHeight-12) return;
  row.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});
}

// Add one action per paragraph without altering the author's markup or printout.
export function usePassageLinks(
  article:RefObject<HTMLDivElement|null>, note:string, passages:Record<string,string>,
  active:boolean, selected:string|undefined, concept:string|undefined, open:(event:string)=>void, topics:Topic[],
) {
  useEffect(()=>{
    const root=article.current?.querySelector<HTMLElement>("[data-note-body]");
    if (!active || !root) return;
    const index=new Map<string,HTMLElement>();
    const rows=Array.from(root.querySelectorAll<HTMLElement>("tr,li,p,h2,h3,h4,h5,div.note"));
    for (const row of rows) {
      const key=comparable(row.textContent??"");
      if(key && !index.has(key)) index.set(key,row);
    }
    const ids=new Map<HTMLElement,string>();
    for(const e of noteEvents(note)) {
      const row=index.get(comparable(passages[e.id]??""));
      if(row && (!ids.has(row) || selected===e.id)) ids.set(row,e.id);
    }
    // A short first-column label, such as 갑자사화, can be more precise than
    // a long event title when the author separated its causes into other cells.
    const starts=new Map<string,HTMLElement>();
    const labels=new Map(topics.flatMap(t=>t.cards).map(c=>[comparable(c.answer),c.event]));
    for(const row of rows) {
      if(!(row instanceof HTMLTableRowElement) || !row.cells[0]?.matches("td")) continue;
      const label=comparable(row.cells[0].textContent??"");
      if(label && !starts.has(label)) starts.set(label,row);
      const event=labels.get(label);
      if(event && (!ids.has(row) || event===selected)) ids.set(row,event);
    }
    // Use document order so the main comparison table precedes the recap.
    let focus=selected ? rows.find(row=>ids.get(row)===selected) : undefined;
    if(concept) {
      const key=comparable(concept);
      focus=starts.get(key) ?? focus ?? rows.find(row=>comparable(row.textContent??"").startsWith(key)) ??
        rows.find(row=>comparable(row.textContent??"").includes(key));
      if(focus && selected && starts.get(key)===focus) ids.set(focus,selected);
    }
    const cleanup:(()=>void)[]=[];
    for(const [row,id] of ids) {
      const host=row.matches("tr")?row.querySelector("td:last-child"):row;
      if(!host || host.closest("button,a")) continue;
      const link=document.createElement("button");
      link.className=styles.passageLink;
      link.type="button";
      link.textContent="지도 ↗";
      link.dataset.mapEvent=id;
      link.title=noteEvents(note).find(e=>e.id===id)?.title+" 지도 보기";
      link.setAttribute("aria-label",link.title);
      link.onclick=()=>open(id);
      host.append(link);
      cleanup.push(()=>link.remove());
    }
    if(focus) {
      focus.classList.add(styles.selected);
      revealPassage(focus);
    }
    return ()=>{focus?.classList.remove(styles.selected);cleanup.forEach(fn=>fn());};
  },[active,article,note,passages,selected,concept,open,topics]);
}

export const references:Record<string,[string,string]> = {
  "n208-986":["우리역사넷 · 의창","https://contents.history.go.kr/front/nh/view.do?levelId=nh_015_0020_0030_0020_0010"],
  "n211-1200":["한국민족문화대백과사전 · 순천 송광사","https://encykorea.aks.ac.kr/Article/E0030662"],
  "n403-1593":["우리역사넷 · 삼수병","https://contents.history.go.kr/mobile/tg/view.do?levelId=tg_003_1840"],
  "n315-1623":["한국민족문화대백과사전 · 승정원","https://encykorea.aks.ac.kr/Article/E0032242"],
  "n602-1913":["우리역사넷 · 독립의군부","https://contents.history.go.kr/mobile/tg/view.do?levelId=tg_004_1630"],
};
