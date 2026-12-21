"use client";
import { useEffect, useMemo, useState } from "react";
import { formatHistoryYear, eventDate, type HistoryEvent, type HistoryPeriod } from "@/lib/history-events";
import { JOSEON_REIGNS, KOREA_BANDS, PERIOD_RANGES, type EraBand } from "@/lib/history-periods";
import type { AtlasPoint, AtlasUnit } from "@/lib/atlas-navigation";
import { TOPIC_COLORS } from "./AtlasMap";
import styles from "./atlas.module.css";

const ENTIRE:[number,number]=[-10000,2026];
function allocate(bands:EraBand[],start:number,end:number){const rows:EraBand[][]=[];for(const item of bands.filter(b=>b.end>=start&&b.start<=end).sort((a,b)=>a.start-b.start||b.end-a.end)){let row=rows.find(r=>r[r.length-1].end<=item.start);if(!row){row=[];rows.push(row);}row.push(item);}return rows.length?rows:[[]];}
function stepFor(span:number){return [1,2,5,10,20,25,50,100,200,500,1000,2000].find(n=>span/n<=8)??2000;}
function axisText(year:number){return year<0?`BC ${Math.abs(year)}`:`${year}`;}
interface Props {
  period: string;
  year: number;
  unit: AtlasUnit;
  event?: HistoryEvent;
  points: AtlasPoint[];
  topics: AtlasUnit[];
  onTopic: (unit: AtlasUnit) => void;
  onYear: (year: number, allNotes: boolean) => void;
  onPoint: (point: AtlasPoint) => void;
}
export default function TimelineBoard({period,year,unit,event,points,topics,onTopic,onYear:changeYear,onPoint}:Props){
  const initial=period==="전체"?ENTIRE:PERIOD_RANGES[period as HistoryPeriod]??ENTIRE;
  const [rangeOverride,setRangeOverride]=useState<{key:string;start:number;end:number}|null>(null);const [showKings,setShowKings]=useState(false);
  const [yearInput,setYearInput]=useState(String(year));
  useEffect(()=>{setYearInput(String(year));},[year]);
  const rangeKey=period;const rawRange=rangeOverride?.key===rangeKey?[rangeOverride.start,rangeOverride.end] as [number,number]:initial;
  const start=Math.min(rawRange[0],year),end=Math.max(rawRange[1],year);const span=end-start; const pct=(y:number)=>Math.max(0,Math.min(100,(y-start)/span*100));
  const ticks=useMemo(()=>{let step=stepFor(span);const t=[start];for(let y=Math.ceil(start/step)*step;y<end;y+=step){if(y!==0&&(y-start)/span>.062&&(end-y)/span>.062)t.push(y);}t.push(end);return t;},[start,end,span]);
  const kingsAvailable=(period==="전체"||period.startsWith("조선"))&&start<1910&&end>1392;
  const [allNotes, setAllNotes] = useState(false);
  const onYear=(value:number) => changeYear(value, allNotes);
  const groups = new Map<number, AtlasPoint[]>();
  for (const point of points) {
    if (point.year < start || point.year > end || (!allNotes && point.unit.id !== unit.id)) continue;
    const group = groups.get(point.year) ?? [];
    group.push(point);
    groups.set(point.year, group);
  }
  const current = (p: AtlasPoint) => p.unit.id === unit.id && p.event?.id === event?.id && p.year === year;
  // Put dates too close for individual hit targets in a single marker. The
  // buttons below the axis expose every event in the marker, including ties.
  const clusters: AtlasPoint[][] = [];
  for (const entries of groups.values()) {
    const last = clusters.at(-1);
    if (last && pct(entries[0].year) - pct(last[0].year) < 2.5) last.push(...entries);
    else clusters.push([...entries]);
  }
  const sameYear = clusters.find(items => items.some(p => p.year === year)) ?? [];
  const spanLabel = sameYear.length && sameYear[0].year !== sameYear.at(-1)?.year
    ? "인접 사건" : event?.dateLabel ?? formatHistoryYear(year);
  const pointName = (p: AtlasPoint) => p.unit.title + (p.event ? " · " + p.event.title.split(" (")[0] : "");
  const rows=[{name:"한국",bands:KOREA_BANDS},...(showKings&&kingsAvailable?[{name:"조선 국왕",bands:JOSEON_REIGNS}]:[])];
  const setRange=(a:number,b:number)=>{const nextStart=Math.max(-10000,Math.min(2025,a));const nextEnd=Math.min(2026,Math.max(nextStart+1,b));setRangeOverride({key:rangeKey,start:nextStart,end:nextEnd});if(year<nextStart||year>nextEnd)onYear(Math.round((nextStart+nextEnd)/2)||1);};
  function zoom(factor:number){const next=Math.max(10,Math.min(12026,Math.round(span*factor)));setRange(Math.max(-10000,Math.min(year-Math.floor(next/2),2026-next)),Math.min(2026,Math.max(year+Math.ceil(next/2),-10000+next)));}
  function selectBand(b:EraBand){const midpoint=Math.round((Math.max(start,b.start)+Math.min(end,b.end))/2);onYear(midpoint||1);}
  const [expanded, setExpanded] = useState(false);
  function commitYear() {
    const v=Number(yearInput);
    if (Number.isInteger(v) && v!==0 && v>=-10000 && v<=2026 && v!==year) onYear(v);
    else setYearInput(String(year));
  }
  return <section className={styles.timelineBoard} aria-label="가로 연대표">
    <div className={styles.yearControls}>
      <div className={styles.selectedYear}>
        <button disabled={year<=-10000} onClick={()=>onYear(year===1?-1:year-1)} aria-label="기준 연도 1년 전">‹</button>
        <label><input aria-label="기준 연도 직접 입력" type="number" min={-10000} max={2026}
          title="기원전은 음수로 입력하세요" value={yearInput} onChange={e=>setYearInput(e.target.value)}
          onBlur={commitYear} onKeyDown={e=>{if(e.key==="Enter")e.currentTarget.blur();}}/>년</label>
        <button disabled={year>=2026} onClick={()=>onYear(year===-1?1:year+1)} aria-label="기준 연도 1년 후">›</button>
      </div>
      <div className={styles.axisTrack}>
        {ticks.map((t,i)=><span key={t} className={i===0?styles.edgeStart:i===ticks.length-1?styles.edgeEnd:""}
          style={{left:`${pct(t)}%`}}>{axisText(t)}</span>)}
        <input aria-label="연표 기준 연도" aria-valuetext={formatHistoryYear(year)} type="range" min={start} max={end} step={1}
          value={year} onChange={e=>onYear(Number(e.target.value)||(year>0?-1:1))} className={styles.timeSlider}/>
      </div>
      <button className={styles.moreYears} aria-expanded={expanded} aria-controls="time-bands"
        onClick={()=>setExpanded(v=>!v)}>{expanded?"상세 연표 접기":"상세 연표 펼치기"}</button>
    </div>
    <div id="time-bands" hidden={!expanded}>
      <div className={styles.timelineHeader}>
        <div><span>{axisText(start)} – {axisText(end)}</span><div className={styles.timelineSummary}><button disabled={start<=-10000} onClick={()=>setRange(start-span,end-span)} aria-label="이전 연도 범위">←</button><button disabled={end>=2026} onClick={()=>setRange(start+span,end+span)} aria-label="다음 연도 범위">→</button></div></div>
        <div className={styles.timelineControls}>
          <button aria-pressed={allNotes} onClick={()=>setAllNotes(v=>!v)}>다른 노트 함께 보기</button>
          {kingsAvailable&&<button onClick={()=>setShowKings(v=>!v)} aria-pressed={showKings}>조선 왕실</button>}
          <button onClick={()=>zoom(1.6)} aria-label="연표 축소">−</button>
          <button onClick={()=>zoom(.62)} aria-label="연표 확대">＋</button>
          <button onClick={()=>setRangeOverride(null)}>시대 전체</button>
        </div>
      </div>
      <div className={styles.timelineScrollX}><div className={styles.timelineInner}>
        <div className={styles.axisRow}><span>연도</span><div className={styles.axisTrack}>
          {ticks.map((t,i)=><span key={t} className={i===0?styles.edgeStart:i===ticks.length-1?styles.edgeEnd:""}
            style={{left:`${pct(t)}%`}}>{axisText(t)}</span>)}
        </div></div>
      {rows.map(row=><div key={row.name} className={styles.lane}><div className={styles.laneName}>{row.name}</div><div className={styles.laneTrack}>{allocate(row.bands,start,end).map((line,i)=><div key={i} className={styles.bandLine}>{line.map(b=>{const left=pct(b.start),width=Math.max(.35,pct(b.end)-left);return <button key={b.name} title={`${b.name} ${axisText(b.start)}–${axisText(b.end)}`} aria-label={`${b.name} 기간 ${axisText(b.start)}부터 ${axisText(b.end)}까지`} onClick={()=>selectBand(b)} className={`${styles.band} ${year>=b.start&&year<b.end?styles.bandCurrent:""}`} style={{left:`${left}%`,width:`${width}%`,background:b.color}}>{width>=6&&b.name}</button>;})}</div>)}</div></div>)}
      <div className={styles.lane}>
        <div className={styles.laneName}>{allNotes ? "전체 사건" : "이 노트"}</div>
        <div className={styles.eventTrack}>
          {clusters.map((entries,i) => {
            const active = entries.find(current);
            const first = active ?? entries.find(p => p.unit.id === unit.id) ?? entries[0];
            const date = first.year;
            const label = (first.event ? eventDate(first.event) : formatHistoryYear(date)) + " " + pointName(first) +
              (entries.length > 1 ? " 외 " + (entries.length-1) + "건" : "");
            return <button key={date} onClick={() => onPoint(first)} title={label} aria-label={label}
              aria-pressed={!!active} className={styles.timePoint + (active ? " " + styles.timePointCurrent : "")}
              style={{left: pct(date) + "%", background: first.event ? TOPIC_COLORS[first.event.topic] : "#387763", top: i%2 ? 23 : 7}}>{entries.length > 1 && <span>{entries.length}</span>}</button>;
          })}
          <i className={styles.timeCursor} style={{left:pct(year) + "%"}}/>
        </div>
      </div>
      <i className={styles.globalCursor} style={{left:`calc(${pct(year)}% + ${92-pct(year)*1.06}px)`}}/>
    </div></div>
    {topics.length > 0 && <div className={styles.sameYear} aria-label="시대별 주제 노트">
      <strong>시대 주제</strong>
      {topics.map(n => <button key={n.id} aria-pressed={n.id===unit.id}
        onClick={() => onTopic(n)}>{n.title}</button>)}
    </div>}
    {sameYear.length > 1 && <div className={styles.sameYear} aria-label="선택한 구간의 노트와 사건">
      <strong>{spanLabel}</strong>
      {sameYear.map(p => <button key={p.unit.id + "-" + p.event?.id} aria-pressed={current(p)}
        onClick={() => onPoint(p)}>{p.event && eventDate(p.event) + " · "}{allNotes ? pointName(p) : p.event?.title ?? p.unit.title}</button>)}
    </div>}
    {showKings&&kingsAvailable&&<div className={styles.kingRoster}>{JOSEON_REIGNS.filter(k=>k.end>=start&&k.start<=end).map(k=><button key={k.name} onClick={()=>selectBand(k)} aria-pressed={year>=k.start&&year<k.end}><b>{k.name}</b><small>{k.start}–{k.end}</small></button>)}</div>}
    </div>
  </section>;
}
