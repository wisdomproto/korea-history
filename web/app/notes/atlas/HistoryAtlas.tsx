"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { HISTORY_PERIODS, formatHistoryYear, eventDate, type HistoryEvent, type HistoryPeriod } from "@/lib/history-events";
import { KOREA_BANDS, PERIOD_RANGES, rulerAt } from "@/lib/history-periods";
import { useRouter, useSearchParams } from "next/navigation";
import { LAST_ATLAS, atlasPoints, nearestPoint, noteEvents, noteHref, noteTarget, resolveAtlas, withExamReturn, type AtlasUnit } from "@/lib/atlas-navigation";
import AtlasMap from "./AtlasMap";
import {battles,CampaignTime,CampaignDetail} from "./Campaign";
import CampaignFilm from "./CampaignFilm";
import ByungjaFilm from "./ByungjaFilm";
import KoreanWarFilm from "./KoreanWarFilm";
import KhitanFilm from "./KhitanFilm";
import {stages as khitanStages, khitanSceneFor} from "./khitan-stages";
import MongolFilm from "./MongolFilm";
import {stages as mongolStages, mongolSceneFor} from "./mongol-stages";
import {stages as warStages} from "./korean-war-stages";
import {stages as byungjaStages} from "./byungja-stages";
import EventNavigator from "./EventNavigator";
import LessonHeader from "../LessonHeader";
import type { View } from "../LessonTabs";
import KingMap from "../kings/KingMap";
import { references } from "../NoteTimeline";
import { comparable } from "@/lib/note-passages";
import TimelineBoard from "./TimelineBoard";
import styles from "./atlas.module.css";
import { KINGS_NOTE, capitalStory } from "@/lib/king-study";

const activeBands=(year:number)=>KOREA_BANDS.filter(b=>year>=b.start&&year<b.end).map(b=>b.name);

interface Props {
  units: AtlasUnit[];
  returnTo?: string;
}

function pointsForSearch(units: AtlasUnit[], selected: AtlasUnit, search: string, seen: Set<string>) {
  return [selected, ...units.filter(n => n !== selected)].flatMap(n => noteEvents(n.id).flatMap(e => {
    if (seen.has(e.id)) return [];
    seen.add(e.id);
    const title = comparable(e.title);
    const score = title === search ? 4 : title.includes(search) ? 3 :
      comparable(eventDate(e)).includes(search) ? 2 :
      [e.place?.label ?? "", ...e.keywords].some(t => comparable(t).includes(search)) ? 1 : 0;
    return score ? [{n,e,score}] : [];
  })).sort((a,b) => b.score - a.score || a.e.year - b.e.year);
}

export default function HistoryAtlas({units, returnTo}: Props) {
  const params = useSearchParams();
  const router = useRouter();
  const [byYear, setByYear] = useState(false);
  const [film, setFilm] = useState(true);
  const { unit, event, year, period } = resolveAtlas(units, params);
  const sourceId = Number(params.get("source"));
  const [query, setQuery] = useState("");
  const events = noteEvents(unit.id);
  const passage = event && unit.passages?.[event.id]?.replace(/(?:\s*·\s*-)+\s*$/, "");
  const isKings = unit.id === KINGS_NOTE;
  const details = (isKings && capitalStory.find(step => step.id === event?.id)?.text) || event?.summary || passage;
  const noteUrl = withExamReturn(noteHref(unit.id, event, year), params);
  const current = event?.year === year ? event : undefined;
  const start=battles.findIndex(b=>b.anchor===current?.id);
  const requested=Number(params.get("battle"))-1;
  const mongolScene=mongolSceneFor(current?.id,requested);
  const isMongol=mongolScene>=0&&params.get("battle")!=="off";
  function moveMongol(n:number){
    const scene=mongolStages[n];
    const event=scene.events.find(id=>id===current?.id)??scene.events[0];
    const note=events.some(e=>e.id===event)?unit.id:"s2-06";
    update({note,event,year:noteTarget(note,event).year,period:"고려",battle:n+1,phase:null,source:null});
  }
  const khitanScene=khitanSceneFor(current?.id,requested);
  const isKhitan=khitanScene>=0&&params.get("battle")!=="off"&&(unit.id==="s2-03"||requested>=0);
  function moveKhitan(n:number){
    const event=khitanStages[n].event;
    update({note:"s2-03",event,year:noteTarget("s2-03",event).year,period:"고려",battle:n+1,phase:null,source:null});
  }
  const isByungja=current?.id==="byungja"&&params.get("battle")!=="off";
  const warIndex=warStages.findIndex(s=>s.events.includes(current?.id??""));
  const isWar=warIndex>=0&&params.get("battle")!=="off"&&(unit.id==="s7-06"||requested>=0);
  function moveWar(n:number){
    const event=warStages[n].events[0];
    update({note:"s7-06",event,year:noteTarget("s7-06",event).year,period:"현대",battle:n+1,phase:null,source:null});
  }
  function moveByungja(n:number){
    update({note:"s3-09",event:"byungja",year:1636,period:"조선 후기",battle:n+1,phase:null,source:null});
  }
  const index=battles[requested]&&battles[requested].anchor===current?.id?requested:start;
  const battle=params.get("battle")==="off"?undefined:battles[index];
  const phase=battle?.tactic&&["1","2"].includes(params.get("phase")??"")?Number(params.get("phase")):0;
  function move(n:number){
    const b=battles[n];
    update({note:"s3-08",event:b.anchor,year:b.anchor==="pyongyang-recovery"?1593:b.year,
      period:"조선 전기",battle:n+1,phase:null,source:null});
  }
  const warScene=warStages[requested]?requested:warIndex;
  const byungjaScene=byungjaStages[requested]?requested:0;
  function showTimeline(){
    const scene=isMongol?mongolScene:isKhitan?khitanScene:isWar?warScene:isByungja?byungjaScene:index;
    update({battle:"off",resumeBattle:scene+1,phase:null});
  }
  // Several scenes share one event, so the event ID alone cannot restore them.
  const saved=Number(params.get("resumeBattle"))-1;
  // Events after the armistice still belong with the final scene.
  const nearbyWar=warIndex>=0?warIndex:year>=1951?warStages.length-1:0;
  const campaign=mongolScene>=0||unit.id==="s2-06"
    ? {name:"고려·몽골 전쟁",scenes:mongolStages,open:moveMongol,scene:Math.max(0,mongolSceneFor(current?.id,saved))}
    : khitanScene>=0||unit.id==="s2-03"
    ? {name:"고려·거란 전쟁",scenes:khitanStages,open:moveKhitan,scene:Math.max(0,khitanSceneFor(current?.id,saved))}
    : warIndex>=0||unit.id==="s7-06"
    ? {name:"6·25 전쟁",scenes:warStages,open:moveWar,scene:warStages[saved]?.events.includes(current?.id??"")?saved:nearbyWar}
    : current?.id==="byungja"||unit.id==="s3-09"
    ? {name:"병자호란",scenes:byungjaStages,open:moveByungja,scene:byungjaStages[saved]?saved:0}
    : start>=0||unit.id==="s3-08"
    ? {name:"임진왜란",scenes:battles,open:move,scene:battles[saved]&&battles[saved].anchor===current?.id?saved:Math.max(0,start)}
    : null;
  const reference = current && references[current.id];
  function switchView(view:View) {
    if (view === "map") return;
    const url = new URL(noteUrl, window.location.origin);
    url.searchParams.set("view",view);
    if (view === "practice" && sourceId) url.searchParams.set("atlasSource",String(sourceId));
    router.push(url.pathname + url.search);
  }
  const ruler = rulerAt(year);
  const korea = activeBands(year);
  const inPeriod = (n: AtlasUnit) => period === "전체" || n.period === period || noteEvents(n.id).some(e => e.period === period);
  const search = comparable(query);
  const matches = (e: HistoryEvent) => comparable(e.title).includes(search) ||
    comparable(eventDate(e)).includes(search) || comparable(e.place?.label ?? "").includes(search);
  const filtered = units.filter(n => !search ? inPeriod(n) :
    comparable(n.title).includes(search) || n.keywords.some(k => comparable(k).includes(search)) ||
    noteEvents(n.id).some(e => matches(e) || e.keywords.some(k => comparable(k).includes(search))));
  const results = useMemo(() => {
    if (!search) return [];
    const seen = new Set<string>();
    return pointsForSearch(units, unit, search, seen);
  }, [search, units, unit]);
  const points = useMemo(() => atlasPoints(units), [units]);
  const timeline = points.filter(p => period === "전체" || p.period === period);

  useEffect(() => {
    // Bare atlas links can resume a unit. Explicit note, period or event links always win.
    try {
      if (params.size === 0) {
        const previous = sessionStorage.getItem(LAST_ATLAS);
        if (previous?.startsWith("/notes/atlas?")) {
          window.history.replaceState(null, "", previous);
          return;
        }
      }
      const url = new URL(window.location.href);
      url.searchParams.set("note", unit.id);
      if (event) url.searchParams.set("event", event.id);
      else url.searchParams.delete("event");
      url.searchParams.set("year", String(year));
      url.searchParams.set("period", period);
      for (const key of ["tab","gallery","picture","solve","zoom","drill","material","quiz","compare","enlarge","pair"]) url.searchParams.delete(key);
      if (url.href !== window.location.href) window.history.replaceState(null, "", url);
      const last = new URL(url);
      for (const key of [...last.searchParams.keys()]) {
        if (!["note","event","period","year"].includes(key)) last.searchParams.delete(key);
      }
      sessionStorage.setItem(LAST_ATLAS, last.pathname + last.search);
    } catch {}
  }, [unit, event, period, year, params]);

  function update(data: Record<string, string | number | null>) {
    const url = new URL(window.location.href);
    if ("battle" in data && !("resumeBattle" in data)) url.searchParams.delete("resumeBattle");
    for (const [key, value] of Object.entries(data)) {
      if (value === null) url.searchParams.delete(key);
      else url.searchParams.set(key, String(value));
    }
    window.history.replaceState(null, "", url);
  }

  useEffect(() => { setQuery("");  }, [unit.id]);

  function selectUnit(n: AtlasUnit, child?: HistoryEvent, filter?: string, focus?: number) {
    const target = noteTarget(n.id, child?.id);
    update({ note: n.id, event: target.event?.id ?? null, year: focus ?? target.year,
      period: filter === "전체" ? "전체" : target.period, source: null,battle:params.get("battle")==="off"?"off":null,phase:null });
  }
  function selectEvent(item: HistoryEvent, focus?: number) {
    const parent = item.notes.includes(unit.id) ? unit : units.find(n => n.id === item.notes[0]);
    if (parent) selectUnit(parent, item, period, focus);
  }
  function choosePeriod(value: string) {
    setQuery("");
    if (value === "전체") { update({ period: value }); return; }
    if (noteTarget(unit.id, event?.id).period === value) { update({ period: value }); return; }
    const sibling = events.find(e => e.period === value);
    if (sibling) { selectUnit(unit, sibling); return; }
    const first = units.find(n => n.period === value);
    if (first) selectUnit(first);
  }
  function chooseYear(value: number, allNotes = false) {
    const y = Math.max(-10000, Math.min(2026, value || 1));
    const range = PERIOD_RANGES[period as HistoryPeriod];
    const outside = range && (y < range[0] || y > range[1]);
    const next = nearestPoint(allNotes || outside ? points : points.filter(p=>p.unit === unit), y, unit.id);
    if (next && (outside || next.year === y || (allNotes && period === "전체"))) {
       setQuery("");
      const child = next.unit.id === unit.id && event?.year === y ? event : next.event;
      selectUnit(next.unit, child, period, y);
    } else {
      update({ year: y, source:null });
    }
  }
  const chooseResult = (n: AtlasUnit) => {
    const children = noteEvents(n.id);
    const matched = search && (children.find(matches) ?? children.find(e => e.keywords.some(t => comparable(t).includes(search))));
    const inFilter = (e: HistoryEvent) => (period === "전체" || e.period === period);
    const preferred = noteTarget(n.id).event;
    selectUnit(n, matched || (preferred && inFilter(preferred) ? preferred : children.find(inFilter)), period);
    setQuery("");
  };
  function chooseHit(hit: typeof results[number]) {
    setQuery("");  selectUnit(hit.n, hit.e);
  }
  return <div className={styles.shell}>
    <LessonHeader id={unit.id} view="map" change={switchView}>
      {returnTo && <Link className={styles.back} href={returnTo}>← 풀던 문제로</Link>}
    </LessonHeader>
    <div className={styles.workspace}>
      {isMongol||isKhitan||isByungja||isWar?null:battle?(film?null:<>
        <button className={styles.returnEvent} onClick={()=>setFilm(true)}>▶ 전황 애니메이션 보기</button>
        <CampaignTime index={index} move={move} phase={phase} setPhase={n=>update({phase:n})} exit={showTimeline}/>
      </>):<>
      <div id="historical-timeline" className={styles.timelineSection} data-expanded={byYear}>
        {campaign&&<button type="button" className={styles.resumeCampaign} onClick={()=>{
          setFilm(true);
          campaign.open(campaign.scene);
          document.getElementById("historical-timeline")?.parentElement?.scrollIntoView({block:"start"});
        }}>
          <strong>▶ {campaign.name} 전황 {params.get("battle")==="off"?"돌아가기":"보기"}</strong>
          <span>{campaign.scene+1}/{campaign.scenes.length} · {campaign.scenes[campaign.scene].title}</span>
        </button>}
        <EventNavigator events={events} current={current} year={year} onSelect={selectEvent} compact={byYear}
          tools={<div className={styles.timelineTools}>
            <select value={period} aria-label="시대 선택" onChange={e=>choosePeriod(e.target.value)}>
              {["전체",...HISTORY_PERIODS].map(p=><option key={p} value={p}>{p==="전체"?"시대 전체":p}</option>)}
            </select>
            <button aria-expanded={byYear} aria-controls="year-controls" onClick={()=>setByYear(!byYear)}>
              {byYear?"사건별 보기":"연도별 보기"}
            </button>
            <div className={styles.noteSearch}>
              <label className={styles.search}><span>⌕</span><input value={query} onChange={e => { setQuery(e.target.value);  }}
                onKeyDown={e => { if(e.key==="Enter" && results[0]) chooseHit(results[0]); else if(e.key==="Enter" && filtered[0]) chooseResult(filtered[0]); if(e.key==="Escape") setQuery(""); }}
                placeholder="노트·사건·연도 검색" aria-label="노트·사건 검색" /></label>
              {search && <div className={styles.matches}>
                {results.map(hit => <button key={hit.e.id} onClick={() => chooseHit(hit)}>
                  <small>{eventDate(hit.e)}</small>{hit.e.title} · {hit.n.title}</button>)}
                {filtered.map(n => <button key={n.id} onClick={() => chooseResult(n)}><small>노트</small>{n.title}</button>)}
                {!results.length && !filtered.length && <p>일치하는 노트나 사건이 없습니다.</p>}
              </div>}
            </div>
          </div>}/>
        <div id="year-controls" hidden={!byYear}>
          <TimelineBoard period={period} year={year} event={current} unit={unit} points={timeline}
            topics={filtered.filter(n => !n.dated && n.period === (period === "전체" ? unit.period : period))}
            onTopic={chooseResult} onYear={chooseYear} onPoint={p => selectUnit(p.unit, p.event, period)}/>
        </div>
      </div>
      </>}
      <div className={styles.workbench}>
        {isMongol?<MongolFilm index={mongolScene} move={moveMongol} exit={showTimeline}/>:
        isKhitan?<KhitanFilm index={khitanScene} move={moveKhitan} exit={showTimeline}/>:
        isWar?<KoreanWarFilm index={warScene} move={moveWar} exit={showTimeline}/>:
        isByungja?<ByungjaFilm index={byungjaScene} move={moveByungja} exit={showTimeline}/>:<>
        {battle&&film?<CampaignFilm index={index} move={move} exit={showTimeline} openDetail={()=>setFilm(false)}/>:<AtlasMap year={battle?.year??year} battle={battle} phase={phase} event={current} events={events}
          unitTitle={unit.title} onSelect={selectEvent} kingLesson={isKings}/>}
        {battle?<CampaignDetail battle={battle} phase={phase} film={film} setPhase={n=>{setFilm(false);update({phase:n})}}/>:<aside className={styles.detail} aria-label="사건 설명">
          <div className={styles.detailTop}><div className={styles.yearLabel}>
            <span>{event && year === event.year ? "사건 시기" : "지도 기준 연도"}</span><strong>{event && year === event.year ? eventDate(event) : formatHistoryYear(year)}</strong>
          </div><div className={styles.eraContext}><span>{korea.join(" · ")||unit.period}</span>{ruler&&<b>{ruler.name} 재위</b>}</div></div>
          <div className={styles.detailContent} key={unit.id + (event?.id ?? "")}>
              {event && !current && <button className={styles.returnEvent} onClick={()=>selectEvent(event)}>
                {formatHistoryYear(year)} 지도에서 {eventDate(event)} 사건으로 돌아가기
              </button>}
              <div className={styles.eventTitle}>
                <h2>{event?.title.split(" (")[0] ?? unit.title}</h2>
                {event?.place && <p>⌖ {event.place.label}</p>}
              </div>
              {details && <p className={styles.eventDescription}>{details}</p>}
              {unit.summary && !details && <p className={styles.eventDescription}>{unit.summary}</p>}
              {event && !event.place && <p className={styles.topicInfo}>특정 장소가 없는 주제라서 당시의 지역 지도를 보여 줍니다.</p>}
              {passage && passage!==details && <details className={styles.excerpt}><summary>요약노트 본문</summary><p>{passage}</p></details>}
              <div className={styles.keywordRow}>{(event?.keywords ?? unit.keywords).filter(k=>k!==event?.title).slice(0,5).map(k=><span key={k}>{k}</span>)}</div>
              {reference && <a className={styles.reference} href={reference[1]} target="_blank" rel="noreferrer">{reference[0]} ↗</a>}
              {isKings && event && <KingMap current={event} select={selectEvent}/>}
          </div>
        </aside>}
        </>}
      </div>
    </div>
    <p className={styles.source}>삼국·발해·고려·조선 경계는 현대 고도와 하천을 참고한 추정도입니다. 갈색 점선은 산맥, 파란 선은 강의 대략적인 위치입니다. 유적 표식을 누르면 설명과 관련 사료를 볼 수 있습니다. <a href="https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/" target="_blank" rel="noreferrer">Natural Earth</a> · <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noreferrer">Historical Basemaps</a> · <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">Mapzen Terrain Tiles</a> · <a href="https://contents.history.go.kr/front/ta/view.do?levelId=ta_m71_0040_0010_0030_0020" target="_blank" rel="noreferrer">국사편찬위원회</a></p>
  </div>;
}


