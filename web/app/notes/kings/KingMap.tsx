"use client";

import { capitalStory, KINGS_NOTE, reigns } from "@/lib/king-study";
import { noteEvents } from "@/lib/atlas-navigation";
import { eventDate, type HistoryEvent } from "@/lib/history-events";
import styles from "./kings.module.css";

const events = noteEvents(KINGS_NOTE);

interface Props {
  current: HistoryEvent;
  select: (event: HistoryEvent) => void;
}

// Extra routes for the kings lesson live beside the shared atlas.
export default function KingMap({current, select}: Props) {
  const names = Object.keys(reigns).filter(name=>reigns[name].includes(current.id));
  const sameKings = events.filter(e => e.id !== current.id && names.some(name => reigns[name].includes(e.id)));
  return <div className={styles.kingRoutes}>
    <details open={capitalStory.some(s=>s.id===current.id)}>
      <summary>한강 유역과 수도 이동</summary>
      {capitalStory.map(step=>{
        const e=events.find(e=>e.id===step.id)!;
        return <button key={step.id} aria-pressed={current.id===e.id} onClick={()=>select(e)}>
          {eventDate(e)} · {step.title}
        </button>;
      })}
      <a href="https://contents.history.go.kr/data/pdf/eh/eh_r0100_0010.pdf#page=2" target="_blank" rel="noreferrer">우리역사넷 참고 자료 ↗</a>
    </details>
    {!!sameKings.length && <details>
      <summary>{names.join(" · ")}의 다른 사건</summary>
      {sameKings.map(e=><button key={e.id} onClick={()=>select(e)}>{eventDate(e)} · {e.title}</button>)}
    </details>}
  </div>;
}
