"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Geography, SiteDialog } from "./Geography";
import { landmarksAt, type SiteKind, type MapSite } from "@/lib/atlas-landmarks";
import { studyRegions, type Snapshot } from "@/lib/study-regions";
import { createPortal } from "react-dom";
import type { HistoryEvent, HistoryPlace, HistoryTopic } from "@/lib/history-events";
import { eventDate, formatHistoryYear } from "@/lib/history-events";
import styles from "./atlas.module.css";
import { StrategyCity, StrategyToken } from "./StrategyMapSymbols";
import { MAP_WIDTH as W, MAP_HEIGHT as H, mapProject } from "@/lib/history-map";
import { capitalStory } from "@/lib/king-study";
import { eventById } from "@/lib/atlas-navigation";

export const TOPIC_COLORS: Record<HistoryTopic,string> = {"정치·제도":"#b3a5f0","전쟁·외교":"#f1aa7c","경제·사회":"#75d2bb","문화":"#f0ca73"};
type View={x:number;y:number;width:number;height:number};
const FULL:View={x:0,y:0,width:W,height:H};
const EAST_ASIA:View={x:0,y:235,width:W,height:1260};
const pos=(label:string,lon:number,lat:number)=>({label,lon,lat});
function bounded(v:View):View {return {...v,x:Math.min(W-v.width,Math.max(0,v.x)),y:Math.min(H-v.height,Math.max(0,v.y))};}
function centered(p:HistoryPlace,width=720):View {const [x,y]=mapProject(p); const height=width*.8; return bounded({x:x-width/2,y:y-height/2,width,height});}
function onMap(place: HistoryPlace) {
  const [x,y] = mapProject(place);
  return x >= 0 && y >= 0 && x <= W && y <= H;
}

function Locator({place}: {place: HistoryPlace}) {
  // Same equirectangular projection as locator-land.svg. Centre the crop on
  // the actual event, including sites just outside the East Asia raster.
  const x = place.lon + 180, y = 90 - place.lat;
  return <div className={styles.location}>
    <svg viewBox={`${x-36} ${y-18} 72 36`} role="img" aria-label={place.label + " 위치"}>
      {[-360,0,360].map(offset => <image key={offset} href="/history-map/locator-land.svg" x={offset} width="360" height="180"/>)}
      <circle cx={x} cy={y} r="2.1" fill="#ffd279" stroke="#16382f" strokeWidth=".8"/>
    </svg>
    {place.label}<small>지도 범위 밖 · Natural Earth</small>
  </div>;
}

function boundaryYear(year:number):number|null {
  if(year<1897)return null;
  if(year<1910)return 1900;if(year<1931)return 1920;
  if(year<1945)return 1938;if(year<1953)return 1945;if(year<1980)return 1960;return 2000;
}
const CITY_GROUPS: Record<string,HistoryPlace[]> = {
  삼국:[pos("국내성",126.19,41.13),pos("평양",125.75,39.03),pos("한성",127.12,37.53),pos("웅진",127.12,36.46),pos("사비",126.91,36.28),pos("금성",129.22,35.84),pos("금관가야",128.88,35.23)],
  남북국:[pos("금성",129.22,35.84),pos("상경 용천부",129.20,44.10),pos("평양",125.75,39.03),pos("청해진",126.74,34.35)],
  고려:[pos("개경",126.55,37.97),pos("서경",125.75,39.03),pos("강화",126.44,37.75),pos("귀주",125.18,39.97),pos("전주",127.15,35.82)],
  조선:[pos("한양",126.98,37.57),pos("평양",125.75,39.03),pos("의주",124.54,40.20),pos("전주",127.15,35.82),pos("부산",129.04,35.10),pos("제주",126.54,33.50),pos("나가사키",129.87,32.75),pos("베이징",116.40,39.90)],
  근현대:[pos("서울",126.98,37.57),pos("평양",125.75,39.03),pos("인천",126.63,37.47),pos("부산",129.04,35.10),pos("광주",126.85,35.15),pos("제주",126.54,33.50)],
};
function contextualCities(year:number){if(year< -57)return [];if(year<676)return CITY_GROUPS.삼국;if(year<926)return CITY_GROUPS.남북국;if(year<1392)return CITY_GROUPS.고려;if(year<1900)return CITY_GROUPS.조선;return CITY_GROUPS.근현대;}
const WAR_POINTS:[HistoryPlace,string,string][]=[
  [pos("일본군 · 한양",126.98,37.57),"#eb7857","진격"],[pos("일본군 · 평양",125.75,39.03),"#eb7857","진격"],
  [pos("선조 · 의주",124.54,40.20),"#ffe0a1","조정"],[pos("광해군 · 분조 활동",126.55,39.1),"#cbbdfc","분조"],
  [pos("곽재우 · 의령",128.26,35.32),"#91e6b7","의병"],[pos("고경명 · 담양",126.99,35.32),"#91e6b7","의병"],[pos("조헌 · 옥천",127.57,36.30),"#91e6b7","의병"],
];
const SEA_NAMES=[pos("서해",124.05,35.7),pos("동해",132.25,39.0),pos("대한해협",129.3,33.7),pos("발해만",120.9,38.7)];
function Movement({origin, target, scale}: {origin:HistoryPlace; target:HistoryPlace; scale:number}) {
  const [x,y] = mapProject(origin), [tx,ty] = mapProject(target);
  const length = Math.hypot(tx-x, ty-y) / scale;
  const angle = Math.atan2(ty-y,tx-x) * 180 / Math.PI;
  const end = length - 32;
  return <g pointerEvents="none" transform={`translate(${x} ${y}) scale(${scale})`}>
    {end > 36 && <g transform={`rotate(${angle})`}>
      <path d={`M0 0H${end-14}`} stroke="#582b16" strokeWidth="14" strokeLinecap="round"/>
      <path d={`M0 0H${end-14}`} className={styles.routeFlow} stroke="#ffc95a" strokeDasharray="21 10" strokeWidth="8"/>
      <path d={`M${end} 0l-33 -17 6 17 -6 17Z`} fill="#ffc95a" stroke="#582b16" strokeWidth="4"/>
    </g>}
    <circle r="12" fill="#fdf7e8" stroke="#562f1d" strokeWidth="5"/>
    <text y="-28" textAnchor="middle" fontSize="32" fontWeight="800" fill="#fffdea" stroke="#263b30" strokeWidth="9" paintOrder="stroke">{origin.label}</text>
  </g>;
}
interface Props {year:number;event?:HistoryEvent;events:HistoryEvent[];unitTitle:string;onSelect:(event:HistoryEvent)=>void;kingLesson?:boolean;lesson?:boolean}
export default function AtlasMap({year,event,events,unitTitle,onSelect,kingLesson}:Props){
  const [view,setView]=useState<View>(EAST_ASIA); const [snapshots,setSnapshots]=useState<Snapshot[]>([]); const [loadingBoundaries,setLoadingBoundaries]=useState(true); const [pinned,setPinned]=useState(false); const [borders,setBorders]=useState(true); const [cities,setCities]=useState(true); const [territory,setTerritory]=useState<string|null>(null); const [mapExpanded,setMapExpanded]=useState(false); const [mapMode,setMapMode]=useState<"terrain"|"flat">("terrain");
  const svg=useRef<SVGSVGElement>(null);const drag=useRef<{x:number;y:number;view:View}|null>(null);
  useEffect(()=>{let cancelled=false;fetch("/history-map/historical-boundaries.json").then(r=>{if(!r.ok)throw Error();return r.json();}).then((data:{snapshots:Snapshot[]})=>{if(!cancelled)setSnapshots(data.snapshots);}).catch(()=>{}).finally(()=>{if(!cancelled)setLoadingBoundaries(false);});try{const saved=localStorage.getItem("gcnote.history-map-style");if(saved==="terrain"||saved==="flat")setMapMode(saved);}catch{}return()=>{cancelled=true;};},[]);
  const [layers,setLayers]=useState({mountains:true,rivers:true,sites:true});
  const [category,setCategory]=useState<SiteKind|null>(null);
  const [matchedOnly,setMatchedOnly]=useState(false);
  const [catalog,setCatalog]=useState(false);
  const [picked,setPicked]=useState<MapSite[]>([]);
  const [size,setSize]=useState([640,420]);
  useEffect(()=>{
    const observer=new ResizeObserver(([r])=>setSize([r.contentRect.width,r.contentRect.height]));
    if(svg.current)observer.observe(svg.current);
    return ()=>observer.disconnect();
  },[mapExpanded]);
  useEffect(()=>{
    try {
      const prefs=JSON.parse(localStorage.getItem("gcnote.atlas.layers")||"{}");
      setLayers({mountains:prefs.mountains!==false,rivers:prefs.rivers!==false,sites:prefs.sites!==false});
    } catch {}
  },[]);
  function toggleLayer(key:keyof typeof layers){
    const next={...layers,[key]:!layers[key]};
    setLayers(next);
    try{localStorage.setItem("gcnote.atlas.layers",JSON.stringify(next));}catch{}
  }
  const diagram=useMemo(()=>studyRegions(year),[year]);
  const snapshot=diagram ?? snapshots.find(s=>s.year===boundaryYear(year));
  const origin = kingLesson ? eventById(capitalStory.find(step=>step.id===event?.id)?.from)?.place : undefined;
  const showBorders = borders;
  const war=event?.id==="imjin"||event?.id==="hansan";
  const site = event?.place;
  const visibleSite = site && onMap(site) ? site : undefined;
  useEffect(() => {
    setTerritory(null);
    setPicked([]);
    setCatalog(false);
    if (pinned) return;
    if(year>=698 && year<926 && (!visibleSite || onMap(visibleSite) && visibleSite.lat>=33)){
      setView({x:0,y:0,width:W,height:1470});
      return;
    }
    const battle = event && ["hansan","myeongnyang","noryang"].includes(event.id);
    if (origin && visibleSite) {
      const [x,y] = mapProject(origin), [tx,ty] = mapProject(visibleSite);
      const width = Math.max(350, Math.abs(x-tx)*3, Math.abs(y-ty)*3.6);
      setView(bounded({x:(x+tx-width)/2, y:(y+ty)/2-width*.4, width, height:width*.8}));
    } else setView(visibleSite && event?.id !== "imjin" ? centered(visibleSite, battle ? 420 : kingLesson ? 650 : 930) : EAST_ASIA);
  }, [year, event?.id, visibleSite, pinned, origin, kingLesson]);
  const flat = mapMode === "flat";
  const scale=view.width/W;
  const st=(n:number)=>n*scale;
  function zoom(factor:number,point?:[number,number]){setView(old=>{const width=Math.max(100,Math.min(W,old.width*factor)),height=width*old.height/old.width;const cx=point?.[0]??old.x+old.width/2,cy=point?.[1]??old.y+old.height/2;return bounded({x:cx-(cx-old.x)*width/old.width,y:cy-(cy-old.y)*height/old.height,width,height:Math.min(H,height)});});}
  useEffect(()=>{const el=svg.current;if(!el)return;const handler=(e:WheelEvent)=>{e.preventDefault();const matrix=el.getScreenCTM();if(!matrix)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());zoom(e.deltaY<0?.82:1.22,[p.x,p.y]);};el.addEventListener("wheel",handler,{passive:false});return()=>el.removeEventListener("wheel",handler);},[mapExpanded]);
  useEffect(()=>{if(!mapExpanded)return;const handler=(e:KeyboardEvent)=>{if(e.key==="Escape")setMapExpanded(false);};window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler);},[mapExpanded]);
  const nearby = (a:HistoryPlace,b:HistoryPlace,d:number) => {
    const [ax,ay] = mapProject(a), [bx,by] = mapProject(b);
    return Math.hypot(ax-bx,ay-by) < st(d);
  };
  const labelPosition = (label:[number,number]) => {
    const [x,y] = label;
    if (visibleSite) {
      const [sx,sy] = mapProject(visibleSite);
      if (Math.abs(x-sx)<st(90) && Math.abs(y-sy)<st(62)) {
        return [x,sy+st(60)];
      }
    }
    return label;
  };
  const context = contextualCities(year).filter(p=>!(p.label==="금관가야" && year>=532 || p.label==="상경 용천부" && year<756 || p.label==="청해진" && year<828)).filter(p => onMap(p) && !(diagram && showBorders && diagram.features.some(b=>{const [x,y]=labelPosition(b.label),[cx,cy]=mapProject(p);return Math.abs(x-cx-st(28))<st(64)&&Math.abs(y-cy+st(9))<st(27)})) && (!visibleSite || !nearby(p,visibleSite,55)) && (!origin || !nearby(p,origin,65)));
  const markers: HistoryEvent[] = [];
  for (const item of events.filter(e => e.place && e.id !== event?.id && Math.abs(e.year-year) <= 70)
    .sort((a,b) => Math.abs(a.year-year)-Math.abs(b.year-year))) {
    const place = item.place!;
    if (!onMap(place) || (visibleSite && nearby(visibleSite,place,55)) || (origin && nearby(origin,place,65))) continue;
    if (!markers.some(m => nearby(m.place!,place,34))) markers.push(item);
  }
  const unit=1/(view.width<W?Math.max:Math.min)(Math.max(size[0],1)/view.width,Math.max(size[1],1)/view.height);
  const frame={x:view.x+(view.width-size[0]*unit)/2,y:view.y+(view.height-size[1]*unit)/2,width:size[0]*unit,height:size[1]*unit};
  const blocked:[number,number,number,number][]=[
    [frame.x+136*unit,frame.y+34*unit,138*unit,40*unit],
    [frame.x+frame.width-30*unit,frame.y+92*unit,30*unit,95*unit],
    [frame.x+frame.width/2,frame.y+frame.height-20*unit,frame.width/2,23*unit]
  ];
  if(showBorders)for(const b of snapshot?.features??[]){
    const [x,y]=labelPosition(b.label);
    blocked.push([x,y-st(11),st(15*b.name.length),st(17)]);
  }
  if(cities)for(const p of context){
    const [x,y]=mapProject(p);
    blocked.push([x+st(24),y-st(9),st(40),st(20)]);
  }
  for(const p of [visibleSite,origin,...markers.map(m=>m.place),...(war?WAR_POINTS.map(p=>p[0]):[])]){
    if(!p)continue;
    const [x,y]=mapProject(p);
    blocked.push([x,y,st(19),st(19)]);
    if(p===visibleSite||p===origin||war)blocked.push([x,y+st(origin&&p===visibleSite?55:-38),st(15*p.label.length),st(18)]);
  }
  const allSites=useMemo(()=>landmarksAt(year),[year]);
  function changeMode(mode:"terrain"|"flat"){setMapMode(mode);try{localStorage.setItem("gcnote.history-map-style",mode);}catch{}}
  const visibleSites=useMemo(()=>allSites.filter(s=>(!category||s.kind===category)&&(!matchedOnly||s.evidence)),[allSites,category,matchedOnly]);
  function closeSites(){setPicked([]);setCatalog(false)}
  function focusSite(item:MapSite){
    setView(centered({lon:item.lon,lat:item.lat,label:item.name},155));
    closeSites();
  }
  const panel = <section className={`${styles.mapPanel} ${mapExpanded?styles.expandedMap:""}`} aria-label="역사 지도">
    <div className={styles.mapHeader}>
      <h2 aria-live="polite">{event ? eventDate(event) : formatHistoryYear(year)}
        <span title={event?.title ?? unitTitle}>{event?.title.split(" (")[0] ?? unitTitle}</span>
      </h2>
      <div className={styles.mapHeaderActions}>
        <div className={styles.mapMode}>
          <button onClick={()=>changeMode("terrain")} aria-pressed={!flat}>실제 지형</button>
          <button onClick={()=>changeMode("flat")} aria-pressed={flat}>2D 플랫</button>
        </div>
        <button onClick={()=>setPinned(p=>!p)} aria-pressed={pinned} title="사건을 바꿔도 현재 지도 위치와 배율을 유지합니다">{pinned?"고정 해제":"지도 고정"}</button>
        <button onClick={()=>setMapExpanded(p=>!p)} aria-label={mapExpanded?"큰 지도 닫기":"지도 크게 보기"}>{mapExpanded?"닫기":"⛶"}</button>
      </div>
    </div>
    <div className={`${styles.mapWrap} ${flat ? styles.strategyMapWrap : ""}`}>
      <svg ref={svg} className={styles.map} data-north-south={year>=698 && year<926} preserveAspectRatio={view.width < W ? "xMidYMid slice" : "xMidYMid meet"} viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`} aria-label="동아시아 역사 지도, 마우스 휠 확대와 드래그 이동" tabIndex={0}
        onPointerDown={e=>{if((e.target as Element).closest("[data-interactive]"))return;drag.current={x:e.clientX,y:e.clientY,view};e.currentTarget.setPointerCapture(e.pointerId);}}
        onPointerMove={e=>{const d=drag.current;if(!d||!svg.current)return;const r=svg.current.getBoundingClientRect();const s=(d.view.width<W?Math.max:Math.min)(r.width/d.view.width,r.height/d.view.height);setView(bounded({...d.view,x:d.view.x-(e.clientX-d.x)/s,y:d.view.y-(e.clientY-d.y)/s}));}}
        onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null} onDoubleClick={e=>{const m=svg.current?.getScreenCTM();if(m){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());zoom(.57,[p.x,p.y]);}}}
        onKeyDown={e=>{if(e.key==="+"||e.key==="=")zoom(.72);if(e.key==="-")zoom(1.4);}}>
        <defs><mask id="atlas-land-mask"><image href="/history-map/east-asia-land-mask.png" width={W} height={H}/></mask><pattern id="atlas-strategy-paper" width="31" height="29" patternUnits="userSpaceOnUse"><path d="M2 9l5 -2M19 22l4 -2M24 5l2 1" stroke="#554725" strokeWidth="1" opacity=".17"/><circle cx="14" cy="13" r="1" fill="#fff5d0" opacity=".45"/></pattern><filter id="atlas-label-shadow"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#112927" floodOpacity=".9"/></filter>{event?.routes?.map((r,i)=><marker key={i} id={`atlas-arrow-${i}`} markerWidth="5" markerHeight="5" refX="4.3" refY="2.5" orient="auto" markerUnits="strokeWidth"><path d="M0 0L5 2.5L0 5Z" fill={r.color}/></marker>)}</defs>
        <image href={mapMode==="terrain"?"/history-map/east-asia-relief.webp":"/history-map/east-asia-strategy.webp"} width={W} height={H}/>
        <g opacity={flat ? ".08" : ".16"} stroke="#dbe4dc" fill="none" strokeWidth={st(1)}>{[120,125,130,135].map(lon=>{const[x]=mapProject({lon,lat:40});return <path key={lon} d={`M${x} 0V${H}`}/>;})}{[35,40,45].map(lat=>{const[,y]=mapProject({lon:125,lat});return <path key={lat} d={`M0 ${y}H${W}`}/>;})}</g>
        {showBorders&&snapshot&&<g mask="url(#atlas-land-mask)">{snapshot.features.map(b=><g key={b.name} pointerEvents="none">
          <path d={b.d} fill={b.color} fillOpacity={territory===b.name ? .8 : territory ? .24 : flat ? .72 : .59} stroke={flat ? b.color : "#604530"} strokeOpacity={flat ? ".8" : ".9"} strokeWidth={st(flat ? 5 : 2.6)} strokeLinejoin="round" fillRule="evenodd" />
          {flat && <><path d={b.d} fill="url(#atlas-strategy-paper)" fillRule="evenodd" stroke="#f7e7b6" strokeOpacity=".85" strokeWidth={st(4.4)} strokeLinejoin="round"/><path d={b.d} fill="none" stroke={territory===b.name?"#fff0be":"#4c4737"} strokeWidth={st(2)} strokeLinejoin="round"/></>}
        </g>)}</g>}
        {flat&&<image href="/history-map/east-asia-strategy-coast.png" width={W} height={H} pointerEvents="none"/>}
        <Geography places={visibleSites} view={frame} unit={unit} blocked={blocked} {...layers} onPick={setPicked}/>
        {showBorders&&snapshot?.features.map(b=>{const[x,y]=labelPosition(b.label);return <g key={b.name} data-interactive="true" role="button" tabIndex={0} aria-label={`${b.name} 영역 강조`} onClick={()=>setTerritory(t=>t===b.name?null:b.name)} onKeyDown={e=>{if(e.key==="Enter"){setTerritory(t=>t===b.name?null:b.name);}}}><text x={x} y={y} textAnchor="middle" className={styles.countryLabel} fontSize={st(diagram ? (year>=936 ? 28 : year>=698 && year<926 ? 45 : 32) : b.name.length>10?23:47)} stroke={flat?"#f0dfad":"#26392c"} strokeWidth={st(flat?5:7)} paintOrder="stroke" fill={flat?(territory===b.name?"#674920":"#343d2e"):(territory===b.name?"#fff1a8":"#fff4d7")}>{b.name}</text></g>;})}
        {SEA_NAMES.map(p=>{const[x,y]=mapProject(p);return <text key={p.label} x={x} y={y} textAnchor="middle" className={styles.seaLabel} fontSize={st(flat?26:22)} fill={flat?"#c2e0dc":"#d6eeed"} opacity=".88">{p.label}</text>;})}
        {cities&&context.filter(p=>!war||!["한양","평양","의주","부산"].includes(p.label)).map(p=>{const[x,y]=mapProject(p);return <g key={p.label} pointerEvents="none">{flat?<StrategyCity x={x} y={y} size={st(1.05)} capital={["한양","개경","국내성","금성","상경 용천부","서울"].includes(p.label)}/>:<circle cx={x} cy={y} r={st(5.8)} fill="#202d24" stroke="#f4e6c3" strokeWidth={st(2)}/>}<text x={x+st(flat?18:12)} y={y-st(9)} fontSize={st(21)} fill="#26362f" stroke="#f4e7c5" strokeWidth={st(4)} paintOrder="stroke" fontWeight="700">{p.label}</text></g>;})}
        {event?.routes?.map((r,i)=>{const points=r.points.map(p=>mapProject(p).join(",")).join(" ");return <g key={r.label}><polyline points={points} stroke="#332b28" strokeOpacity=".5" strokeWidth={st(flat?15:11)} fill="none" strokeLinecap="round" strokeLinejoin="round"/><polyline points={points} stroke={r.color} strokeWidth={st(flat?9:7)} strokeDasharray={`${st(flat?24:18)} ${st(9)}`} className={styles.routeFlow} fill="none" markerEnd={`url(#atlas-arrow-${i})`} strokeLinecap="round" strokeLinejoin="round"/>{r.points.map((p,j)=>{if(j===0||j===r.points.length-1){const[x,y]=mapProject(p);return <circle key={j} cx={x} cy={y} r={st(6)} fill={r.color} stroke="#f8e8ce" strokeWidth={st(2)}/>;}return null;})}</g>;})}
        {war&&WAR_POINTS.map(([p,color,type],i)=>{const[x,y]=mapProject(p);const anchor=i===2||i===4||i===5?"end":"start";return <g key={p.label} pointerEvents="none"><circle cx={x} cy={y} r={st(17)} fill={color} opacity=".38"/>{flat?<StrategyToken x={x} y={y} size={st(.83)} color={color} kind={type as "진격"|"의병"|"조정"|"분조"}/>:<path d={`M${x-st(9)} ${y}L${x} ${y-st(10)}L${x+st(9)} ${y}L${x} ${y+st(10)}Z`} fill={color} stroke="#213b36" strokeWidth={st(3)}/>}<text x={x+(anchor==="end"?-st(17):st(17))} y={y-st(13)} textAnchor={anchor} fontSize={st(19)} fontWeight="900" fill="#fff5d8" stroke="#26332e" strokeWidth={st(5)} paintOrder="stroke">{p.label}</text><title>{type}</title></g>;})}
        {markers.map(e=>{const[x,y]=mapProject(e.place!);if(x<0||y<0||x>W||y>H)return null;return <g key={e.id} data-interactive="true" role="button" tabIndex={0} aria-label={`${eventDate(e)} ${e.title}`} onClick={()=>onSelect(e)} onKeyDown={ev=>{if(ev.key==="Enter")onSelect(e);}}><circle cx={x} cy={y} r={st(20)} fill="transparent"/>{flat?<StrategyToken x={x} y={y} size={st(.65)} color={TOPIC_COLORS[e.topic]} kind={e.topic}/>:<circle cx={x} cy={y} r={st(7)} fill={TOPIC_COLORS[e.topic]} stroke="#263c34" strokeWidth={st(2.5)}/>}<title>{eventDate(e) + " · " + e.title}</title></g>;})}
        {origin && visibleSite && <Movement origin={origin} target={visibleSite} scale={scale}/>}
        {event?.place&&(()=>{const[x,y]=mapProject(event.place);if(x<0||y<0||x>W||y>H)return null;return <g pointerEvents="none"><circle cx={x} cy={y} r={st(28)} fill="#f5c56f" opacity=".3" className={styles.mapPulse}/>{flat?<StrategyToken x={x} y={y} size={st(1.2)} color="#f5cb71" kind={["hansan","myeongnyang","noryang"].includes(event.id)?"해전":event.topic} active/>:<><circle cx={x} cy={y} r={st(15)} fill="#f5cb71" stroke="#24382e" strokeWidth={st(4)}/><circle cx={x} cy={y} r={st(5)} fill="#7a582e"/></>}<text x={x} y={y+st(origin ? 68 : -35)} textAnchor="middle" fontSize={st(kingLesson || year>=698 && year<926 ? 34 : 23)} fontWeight="900" fill="#fff1ce" stroke="#2d382c" strokeWidth={st(6)} paintOrder="stroke">{event.place.label}</text></g>;})()}
      </svg>
      {site && !visibleSite && <Locator place={site}/>}
      {event && !site && <div className={styles.location}>시대 지도<small>특정 장소 미지정</small></div>}
      <div className={styles.mapStamp}><span className={styles.liveDot}/>{!borders?"경계 숨김":diagram?.caption ?? (loadingBoundaries?"경계 자료 읽는 중":snapshot?formatHistoryYear(snapshot.year)+" 경계 자료":"경계 자료 미수록")}<small>{diagram ? "지형 기반 추정 경계" : "시기별 참고 지도"}</small></div>
      <div className={styles.mapTools}><button onClick={()=>zoom(.72)} aria-label="지도 확대">＋</button><button onClick={()=>zoom(1.4)} aria-label="지도 축소">−</button><button onClick={()=>setView(FULL)} aria-label="동아시아 전체 지도">⌂</button><button onClick={()=>visibleSite&&setView(centered(visibleSite))} disabled={!visibleSite} aria-label="선택 장소 확대">◎</button></div>
      <div className={styles.compass}><span>N</span><svg width="31" height="31" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2L20 16L16 30L12 16Z" fill="#f5e7bf" stroke="#433a27"/><path d="M2 16L16 12L30 16L16 20Z" fill="#b2b99b" stroke="#433a27"/><path d="M16 2L16 16L12 16Z" fill="#b9a072"/></svg></div>
      <div className={styles.mapLayers}><button aria-pressed={showBorders} onClick={()=>setBorders(b=>!b)}>경계</button><button aria-pressed={cities} onClick={()=>setCities(c=>!c)}>도시</button>{(["mountains","rivers","sites"] as const).map((key,i)=><button key={key} aria-pressed={layers[key]} onClick={()=>toggleLayer(key)}>{["산맥","강","유적"][i]}</button>)}</div>
      <div className={styles.mapAttribution}>Mapzen{layers.rivers && " · Natural Earth"}{!diagram && snapshot && " · Historical Basemaps"}</div>
    </div>
    <div className={styles.legend}>{layers.sites&&allSites.length>0&&<button className={styles.siteList} onClick={()=>setCatalog(true)} aria-haspopup="dialog">{category??"유적"} {visibleSites.length}곳 · 필터 ▾</button>}{layers.sites&&(category||matchedOnly)&&<button onClick={()=>{setCategory(null);setMatchedOnly(false)}}>필터 해제 ×</button>}{snapshot&&showBorders?snapshot.features.map(b=><button key={b.name} aria-pressed={territory===b.name} onClick={()=>setTerritory(t=>t===b.name?null:b.name)}><i style={{background:b.color}}/>{b.name}</button>):<span>{!borders?"경계 표시를 다시 켤 수 있습니다.":loadingBoundaries?"경계 자료를 불러오는 중입니다.":"이 연도의 검증된 경계 자료가 없습니다."}</span>}{origin&&<span>화살표는 이동 방향을 나타냅니다.</span>}{war&&<><span><i style={{background:"#eb7857"}}/>일본군 진격</span><span><i style={{background:"#91e6b7"}}/>의병 활동</span><span><i style={{background:"#ffe0a1"}}/>조정 피란</span></>}</div>
    {(catalog||!!picked.length) && <SiteDialog items={catalog?allSites:picked} year={year} close={closeSites} focus={focusSite} category={category} changeCategory={setCategory} matchedOnly={matchedOnly} setMatchedOnly={setMatchedOnly} catalog={catalog}/> }
  </section>;
  return mapExpanded ? createPortal(panel, document.body) : panel;
}

