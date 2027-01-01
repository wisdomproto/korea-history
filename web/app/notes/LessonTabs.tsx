"use client";

import styles from "./kings/kings.module.css";

export const views = {
  memory:["핵심 암기","M12 2 9 9l-7 3 7 3 3 7 3-7 7-3-7-3Z"],
  summary:["전체 요약","M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"],
  board:["빈칸 도전","M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-4 0v4h4"],
  map:["역사 지도","M3 5 9 3l6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16M15 5v16"],
  sources:["관련 사료","M3 4h18v16H3zM3 17l5-5 4 4 4-6 5 6M10.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0"],
  practice:["기출 훈련","M9 5H4v16h16V5h-5M9 3h6v4H9ZM8 14l3 3 5-6"],
};
export type View = keyof typeof views;

// Old links opened the collection over a lesson. Keep their selected picture and event.
export function lessonView(params: Pick<URLSearchParams,"get">, fallback:View) {
  if (params.get("gallery")==="1" && !params.get("material")) return "sources";
  const value=params.get("view");
  return value && Object.hasOwn(views,value) ? value as View : fallback;
}

export default function LessonTabs({view,change}:{view:View;change:(v:View)=>void}) {
  return <nav data-study-tabs className={styles.tabs} aria-label="노트 학습 보기">
    {(Object.keys(views) as View[]).map(id=><button type="button" key={id} aria-pressed={view===id} onClick={()=>change(id)}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={views[id][1]}/></svg>
      {views[id][0]}
    </button>)}
  </nav>;
}
