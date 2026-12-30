"use client";

import {useEffect, useRef, useState} from "react";
import {places} from "../../../public/imjin/scenes";
import {mapProject, MAP_WIDTH, MAP_HEIGHT} from "@/lib/history-map";
import {studyRegions} from "@/lib/study-regions";
import tacticalWater from "@/lib/imjin-tactical-water.json";
import tacticalCoast from "@/lib/imjin-tactical-coast.json";
import {coastWindows, COAST_URL, COAST_Y_SCALE} from "@/lib/atlas-coast";
import {battles} from "./Campaign";
import {BattleControls, BattleOverlay, hasBattleScene} from "./BattleScene";
import CampaignStrength,{ImjinScore} from "./CampaignStrength";
import css from "./campaign-film.module.css";

type XY = [number, number];
type Side = "R" | "B" | "G";
const colors: Record<string, string> = {R: "#e76853", B: "#237fbc", G: "#e6b64b"};
const project = (name: string): XY => {
  const [lon, lat] = places[name as keyof typeof places];
  return mapProject({lon, lat});
};
const points = (names: string) => names.split(" ").map(project);
const path = (p: XY[]) => "M" + p.map(xy => xy.join(",")).join("L");
const provinces = studyRegions(1592)?.features ?? [];
// Schematic envelopes of Japanese advances and areas of military control.
// The vertices follow the same clockwise order in each period so the front
// can expand and recede. They are approximate historical teaching boundaries.
const territory = (outline: XY[]) => outline.map(([lon,lat]) => mapProject({lon,lat}));
const landing = territory([
  [129.7,34.8],[129.25,34.8],[128.95,34.85],[128.83,35.02],
  [128.84,35.18],[128.91,35.31],[129.02,35.38],[129.13,35.4],
  [129.23,35.36],[129.3,35.29],[129.38,35.22],[129.45,35.13],
  [129.52,35.05],[129.6,34.95],
]);
const inland = territory([
  [130.1,34.6],[129.0,34.45],[128.12,34.6],[128.02,35.25],
  [127.82,35.9],[127.76,36.36],[127.62,36.7],[127.65,37.13],
  [128.03,37.2],[128.45,36.93],[128.8,36.8],[129.31,36.54],
  [129.75,36.15],[130.15,35.4],
]);
const peak = territory([
  [130.1,34.5],[129.1,34.35],[127.92,34.55],[127.84,35.32],
  [127.69,35.93],[127.23,36.68],[126.29,37.47],[125.42,38.55],
  [125.32,39.3],[125.96,39.48],[126.95,39.4],[127.64,40.28],
  [129.28,40.15],[130.3,37.35],
]);
const capital = territory([
  [130.1,34.5],[129.1,34.35],[127.92,34.55],[127.84,35.32],
  [127.69,35.93],[127.23,36.68],[126.32,37.32],[126.48,37.73],
  [126.9,37.94],[127.45,37.78],[128.0,37.56],[128.6,37.33],
  [129.7,37.05],[130.3,35.7],
]);
const coastal = territory([
  [130.15,34.4],[129.3,34.15],[127.45,34.25],[127.35,34.67],
  [127.56,34.98],[127.95,35.02],[128.38,35.23],[128.75,35.36],
  [129.04,35.58],[129.35,35.73],[129.58,35.75],[129.78,35.55],
  [130.04,35.3],[130.25,34.8],
]);
const reinvasion = territory([
  [130.1,34.45],[129.0,34.25],[127.08,34.25],[126.55,34.75],
  [126.73,35.36],[126.88,35.97],[126.79,36.42],[126.98,36.85],
  [127.29,36.95],[127.91,36.6],[128.49,36.51],[129.18,36.21],
  [129.8,35.98],[130.22,35.17],
]);
const withdrawn = coastal.map(() => project("부산진"));
const reached = [landing, inland, peak, peak, peak, peak, peak, capital, capital, coastal, reinvasion, coastal, coastal];
function territoryAt(from: XY[], to: XY[], t: number): XY[] {
  return from.map(([x,y],i) => [x+(to[i][0]-x)*t, y+(to[i][1]-y)*t]);
}
// The inland edge of each occupation envelope supplies the illustrative front.
// Formations move with the interpolated edge, on opposite sides of it.
function frontFormations(outline: XY[], unit: number) {
  const edge = outline.slice(3, 12);
  const segments = edge.slice(1).map((end,i) => {
    const start=edge[i], dx=end[0]-start[0], dy=end[1]-start[1];
    return {start,dx,dy,length:Math.hypot(dx,dy)};
  }).filter(segment=>segment.length>0.1);
  const length=segments.reduce((sum,segment)=>sum+segment.length,0);
  if(length<1) return [];
  const count=Math.min(38,Math.max(2,Math.floor(length/(unit*32))));
  const result:{japan:XY; joseon:XY; reserve:boolean}[]=[];
  for(let i=0;i<count;i++){
    let distance=length*(i+.5)/count;
    for(const segment of segments){
      if(distance>segment.length){distance-=segment.length;continue;}
      const {start,dx,dy,length}=segment, t=distance/length;
      const x=start[0]+dx*t,y=start[1]+dy*t;
      const nx=-dy/length,ny=dx/length;
      const gap=unit*(i%2===0?20:27);
      result.push({japan:[x+nx*gap,y+ny*gap],joseon:[x-nx*gap,y-ny*gap],reserve:i%3===0});
      if(i%3===0) result.push({japan:[x+nx*gap*2.1,y+ny*gap*2.1],joseon:[x-nx*gap*2.1,y-ny*gap*2.1],reserve:true});
      break;
    }
  }
  return result;
}
const stations: string[][] = [
  ["부산진", "동래성"], ["부산진", "상주", "충주"],
  ["부산진", "충주", "한양", "평양", "함흥"],
  ["부산진", "한양", "평양", "함흥"], ["부산진", "한양", "평양", "함흥"],
  ["부산진", "한양", "평양", "함흥"], ["부산진", "한양", "평양"],
  ["부산진", "충주", "한양"], ["부산진", "충주", "한양"],
  ["부산진", "울산", "사천", "순천왜성"],
  ["부산진", "남원", "직산"], ["부산진", "울산", "사천", "순천왜성"],
  ["부산진", "사천", "순천왜성"],
];
const stage = ["침략 시작", "북상", "수도 함락과 피란", "의병 항전", "수군 반격", "해상 주도권", "진주성 방어", "조명 연합군 반격", "한양 수복의 길", "강화 교섭과 대치", "정유재란", "수군 재건", "철수와 종전"];
type Force = {name:string; side:Side; locations:string; naval?:boolean; role:string; detail:string};
// Positions and unit symbols illustrate the major formations and movements
// described in the campaign scenes. They do not encode troop or ship counts.
const forces: Force[][] = [
  [{name:"고니시 유키나가",side:"R",locations:"대마도 부산앞 부산진",naval:true,role:"일본 선봉",detail:"일본군을 이끌고 부산진에 상륙했다."},
   {name:"정발",side:"B",locations:"부산진",role:"부산진 수비",detail:"부산진에서 침략군에 맞서다 전사했다."},
   {name:"송상현",side:"B",locations:"동래성",role:"동래성 수비",detail:"동래성을 지키며 끝까지 항전했다."}],
  [{name:"고니시 유키나가",side:"R",locations:"상주 문경 충주",role:"일본군 북상",detail:"경상도 내륙을 돌파하여 한양 방면으로 진격했다."},
   {name:"신립",side:"B",locations:"충주",role:"조선 기병",detail:"탄금대에서 일본군과 싸웠으나 패했다."}],
  [{name:"고니시 유키나가",side:"R",locations:"한양 개성 평양",role:"평안도 방면",detail:"한양을 함락한 뒤 평양까지 북상했다."},
   {name:"가토 기요마사",side:"R",locations:"한양 철령 함흥",role:"함경도 방면",detail:"일본군을 이끌고 함경도 방면으로 진격했다."},
   {name:"선조",side:"G",locations:"한양 개성 평양 의주",role:"조정 피란",detail:"의주로 피란하는 동안 광해군의 분조가 항전을 독려했다."},
   {name:"이순신",side:"B",locations:"여수 남해앞",naval:true,role:"남해 수군",detail:"육지에서 일본군이 북상하는 동안 남해에서 수군의 반격을 준비했다."}],
  [{name:"곽재우",side:"B",locations:"의령",role:"경상도 의병",detail:"남강·낙동강 주변에서 일본군의 길목을 막았다."},
   {name:"고경명·조헌",side:"B",locations:"광주 금산",role:"호남·충청 의병",detail:"서로 다른 시기에 금산에서 항전했다."},
   {name:"일본군",side:"R",locations:"상주 문경",role:"후방 보급",detail:"의병의 항전이 일본군의 보급과 내륙 이동을 위협했다."}],
  [{name:"이순신·원균",side:"B",locations:"여수 남해앞 거제남 옥포앞",naval:true,role:"조선 연합 수군",detail:"양측 수군이 합류해 옥포의 일본 함선을 공격했다."},
   {name:"일본 함대",side:"R",locations:"옥포",naval:true,role:"옥포 정박",detail:"옥포에 정박했던 일본 함선들이 공격을 받았다."}],
  [{name:"이순신",side:"B",locations:"남해앞 한산도",naval:true,role:"학익진",detail:"적선을 넓은 바다로 유인해 학익진으로 포격했다."},
   {name:"와키자카 야스하루",side:"R",locations:"견내량 한산도",naval:true,role:"일본 수군",detail:"조선 수군을 추격하다 한산도 앞바다에서 격파당했다."}],
  [{name:"김시민",side:"B",locations:"진주성",role:"진주성 수비",detail:"군민과 함께 성을 사수하고 일본군의 공격을 막았다."},
   {name:"일본군",side:"R",locations:"창원 진주성",role:"성 공격",detail:"전라도로 진출할 요충지였던 진주성을 공격했다."},
   {name:"의병",side:"B",locations:"의령 진주성",role:"성 밖 지원",detail:"성 밖에서 일본군에 맞서 수비군을 도왔다."}],
  [{name:"이여송",side:"B",locations:"의주 평양",role:"조명 연합군",detail:"명군과 조선군의 반격으로 평양성을 탈환했다."},
   {name:"고니시 유키나가",side:"R",locations:"평양 개성 한양",role:"일본군 후퇴",detail:"평양성 전투 뒤 남쪽으로 철수했다."}],
  [{name:"권율",side:"B",locations:"행주산성",role:"행주 방어",detail:"지형과 화포를 활용해 거듭된 일본군의 공격을 막았다."},
   {name:"일본군",side:"R",locations:"한양 행주산성",role:"산성 공격",detail:"행주산성을 공격했으나 패하고 이후 한양에서 물러났다."}],
  [{name:"일본군",side:"R",locations:"한양 충주 문경 상주 밀양 부산진",role:"남해안 철수",detail:"남해안 왜성을 거점으로 대치를 이어갔다."},
   {name:"조선 관군",side:"B",locations:"진주성",role:"진주성 방어",detail:"두 번째 진주성 공격에 맞섰으나 성이 함락됐다."},
   {name:"이순신",side:"B",locations:"여수 남해앞",naval:true,role:"남해 방어",detail:"조선 수군은 남해에서 일본 수군에 맞섰다."}],
  [{name:"원균",side:"B",locations:"칠천량",naval:true,role:"조선 수군",detail:"칠천량 해전에서 조선 수군이 큰 피해를 입었다."},
   {name:"일본군",side:"R",locations:"부산진 남원 전주 직산",role:"재침·북상",detail:"남원성을 함락한 뒤 호남을 거쳐 북상했다."},
   {name:"명군",side:"B",locations:"직산",role:"북상 저지",detail:"직산에서 북상하는 일본군과 맞섰다."}],
  [{name:"이순신",side:"B",locations:"명량",naval:true,role:"13척의 반격",detail:"울돌목의 좁은 물길을 이용해 일본 수군을 격퇴했다."},
   {name:"일본 함대",side:"R",locations:"남해앞 명량",naval:true,role:"해협 진입",detail:"좁은 해협에서 조선 수군의 반격을 받았다."}],
  [{name:"이순신·진린",side:"B",locations:"여수 노량",naval:true,role:"조명 연합 수군",detail:"철수하던 일본 함대와 격돌했고 이순신이 전사했다."},
   {name:"일본 함대",side:"R",locations:"사천 노량 부산앞 대마도",naval:true,role:"구원·철수",detail:"순천의 일본군을 구하려 접근한 뒤 철수했다."}],
];
const extraRoutes: Record<number, {side: Side; points: XY[]}[]> = {
  5: [{side: "B", points: points("여수 남해앞 한산도")}],
  11: [{side: "B", points: points("여수 남해앞 명량")}],
  12: [{side: "B", points: points("여수 노량")}, {side: "R", points: points("노량 부산앞 대마도")}],
};
const battlesWithRoutes = battles.map((battle, i) => ({...battle, routes: [...battle.routes, ...(extraRoutes[i] ?? [])]}));
const overview = {x: 385, y: 645, width: 850, height: 850};
type Camera = typeof overview;
const tacticalSpecs:Record<number,{width:number;center?:XY}>={
  // Frame the complete formation and retreat paths within the local shoreline.
  0:{width:8,center:[129.04137,35.14522]},
  1:{width:7.5,center:[127.918,36.9883]},
  3:{width:13},
  4:{width:2,center:[128.73025,34.89721]},
  5:{width:3.6,center:[128.45,34.83289]},
  6:{width:5,center:[128.0795,35.19668]},
  7:{width:2.75,center:[125.7425,39.01976]},
  8:{width:4.2,center:[126.83144,37.60806]},
  9:{width:5,center:[128.0795,35.19668]},
  10:{width:2,center:[128.64,34.97218]},
  11:{width:1.3,center:[126.3098,34.5673]},
  12:{width:1.5,center:[127.85863,34.93713]},
};
const tacticalRivers:Partial<Record<number,keyof typeof tacticalWater>>={1:"chungju",6:"jinju",7:"pyongyang",8:"haengju",9:"jinju"};
const tacticalCoasts:Partial<Record<number,keyof typeof tacticalCoast>>={0:"busan",4:"okpo",5:"hansan",10:"chilcheon",11:"myeongnyang",12:"noryang"};
function tacticalCamera(index:number):Camera{
  const spec=tacticalSpecs[index];
  if(!spec)return overview;
  const [x,y]=spec.center?mapProject({lon:spec.center[0],lat:spec.center[1]}):project(battles[index].focus);
  const width=spec.width,height=width*430/760;
  return {x:x-width/2,y:y-height/2,width,height};
}
function cameraAt(index: number): Camera {
  const b = battlesWithRoutes[index];
  const all = [...b.labels.map(l => l.xy), ...b.routes.flatMap(r => r.points)];
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const routeSize = Math.max(180, (maxX - minX) * 1.35, (maxY - minY) * 1.35);
  const size = Math.min(hasBattleScene(index)?340:460,routeSize);
  const [cx,cy] = routeSize>size&&hasBattleScene(index)?project(b.focus):[(minX+maxX)/2,(minY+maxY)/2];
  return {x: Math.max(0, Math.min(MAP_WIDTH - size, cx-size/2)), y: Math.max(0, Math.min(MAP_HEIGHT - size, cy-size/2)), width: size, height: size};
}
function easeCamera(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t*t*(3-2*t);
}

function interpolateCamera(from: Camera, to: Camera, t: number): Camera {
  const ease = easeCamera(t);
  const width = from.width * Math.pow(to.width/from.width, ease);
  const height = from.height * Math.pow(to.height/from.height, ease);
  const x = from.x + from.width/2 + (to.x + to.width/2 - from.x - from.width/2)*ease;
  const y = from.y + from.height/2 + (to.y + to.height/2 - from.y - from.height/2)*ease;
  return {x:x-width/2, y:y-height/2, width, height};
}

function regionalTransition(from: Camera, to: Camera) {
  const distance = Math.hypot(to.x+to.width/2-from.x-from.width/2, to.y+to.height/2-from.y-from.height/2);
  const size = Math.max(180, Math.min(340, distance*1.4));
  const region = (view: Camera) => ({
    x:view.x+(view.width-size)/2, y:view.y+(view.height-size)/2, width:size, height:size,
  });
  const departure = from.width<100 ? region(from) : from;
  const arrival = to.width<100 ? region(to) : to;
  return (t: number) => {
    if (t<.28) return interpolateCamera(from, departure, t/.28);
    if (t<.70) return interpolateCamera(departure, arrival, (t-.28)/.42);
    return interpolateCamera(arrival, to, (t-.70)/.30);
  };
}

function along(p: XY[], fraction: number): XY {
  const lengths = p.slice(1).map((xy, i) => Math.hypot(xy[0] - p[i][0], xy[1] - p[i][1]));
  let distance = lengths.reduce((a, b) => a + b, 0) * Math.max(0, Math.min(1, fraction));
  for (let i = 0; i < lengths.length; i++) {
    if (distance <= lengths[i] && lengths[i] > 0) {
      const t = distance / lengths[i];
      return [p[i][0] + (p[i+1][0] - p[i][0]) * t, p[i][1] + (p[i+1][1] - p[i][1]) * t];
    }
    distance -= lengths[i];
  }
  return p[p.length - 1];
}
function Unit({xy, side, naval, scale, station=false}: {xy: XY; side: Side; naval: boolean; scale: number; station?:boolean}) {
  const faction=side==="R"?"japan":"joseon";
  const asset=side==="G"?"royal-banner":`${faction}-${naval?"warship":"infantry"}`;
  const size=40*scale;
  return <g opacity={station?.79:1}>
    <rect x={xy[0]-size*.42} y={xy[1]-size*.40} width={size*.84} height={size*.80} rx={size*.17}
      fill={side==="R"?"#ffdac7":side==="B"?"#d5f1ff":"#fff1b7"} stroke={colors[side]} strokeWidth={scale*2}/>
    <image href={`/imjin/icons/${asset}.webp`} x={xy[0]-size/2} y={xy[1]-size/2} width={size} height={size}/>
  </g>;
}

export default function CampaignFilm({index, move, exit, openDetail}: {index: number; move: (n: number) => void; exit: () => void; openDetail: () => void}) {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [wide, setWide] = useState(false);
  const [progress, setProgress] = useState(1);
  const [completed, setCompleted] = useState(false);
  const [sceneMode,setSceneMode] = useState<"auto"|"map"|"battle">("auto");
  const [battleOnly,setBattleOnly] = useState(false);
  const [coastFor, setCoastFor] = useState<ReturnType<typeof coastWindows>>();
  const [camera, setCamera] = useState(()=>hasBattleScene(index)?tacticalCamera(index):cameraAt(index));
  const [arrival,setArrival] = useState({index,travel:1});
  // New scene props can arrive one render before the camera and battle reset.
  const travel=arrival.index===index?arrival.travel:0;
  const traveling=travel<1;
  const inTransit = useRef(false);
  const playback = useRef({playing,speed});
  useEffect(()=>{playback.current={playing,speed};},[playing,speed]);
  const [occupied, setOccupied] = useState(() => reached[index]);
  const occupiedRef = useRef(occupied);
  const current = useRef(camera);
  const elapsed = useRef(0);
  const lastIndex = useRef(index);
  const moveRef = useRef(move);
  useEffect(() => {moveRef.current = move;}, [move]);
  const b = battlesWithRoutes[index];
  const units = camera.width / 650;
  const done = index === battles.length - 1 && completed;
  const combat=hasBattleScene(index);
  const showBattle=combat&&sceneMode!=="map"&&(!done||sceneMode==="battle");
  const preview=!done&&!battleOnly&&!playing&&progress===1;
  const battleProgress=done?1:preview?.62:progress;
  const local=tacticalCamera(index);
  const nearLocal=combat&&camera.width<local.width*2&&Math.hypot(camera.x+camera.width/2-local.x-local.width/2,camera.y+camera.height/2-local.y-local.height/2)<local.width*2;
  const zoomFraction=nearLocal?Math.max(0,Math.min(1,2-camera.width/local.width)):0;
  const strategyOpacity=Math.min(1-zoomFraction,Math.max(0,Math.min(1,(camera.width-20)/90)));
  const tacticalScale=local.width/760;
  const waterKey=tacticalRivers[index];
  const localWater=waterKey?tacticalWater[waterKey]:undefined;
  const coastKey=tacticalCoasts[index];
  const localCoast=coastKey?tacticalCoast[coastKey]:undefined;
  const shore=coastFor?.(nearLocal?local.x-30:0,nearLocal?local.y-30:0,nearLocal?local.width+60:MAP_WIDTH,nearLocal?local.height+60:MAP_HEIGHT);
  const front = frontFormations(occupied,units);
  useEffect(() => {
    const controller = new AbortController();
    fetch(COAST_URL, {signal: controller.signal})
      .then(r => {if (!r.ok) throw Error(); return r.arrayBuffer();})
      .then(data => {if (!controller.signal.aborted) setCoastFor(()=>coastWindows(new Uint8Array(data),COAST_Y_SCALE));})
      .catch(() => {});
    return () => controller.abort();
  }, []);
  useEffect(() => {
    const goal = showBattle ? tacticalCamera(index) : wide ? overview : cameraAt(index);
    const from = current.current;
    const changingBattle = lastIndex.current !== index;
    const followRoute = changingBattle && !wide && sceneMode !== "map";
    const route = regionalTransition(from,goal);
    const fromArea = occupiedRef.current;
    const toArea = done ? withdrawn : reached[index];
    const automatic = changingBattle && playback.current.playing;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = automatic ? 4000 : followRoute ? 2600 : 1200;
    let previous = performance.now();
    let time = 0;
    let id: number;
    inTransit.current = (followRoute || automatic) && !reduced;
    setArrival({index,travel:inTransit.current?0:1});

    const tick = (now: number) => {
      const {playing,speed} = playback.current;
      if (!automatic || playing) time += Math.min(100,now-previous)*(automatic ? speed : 1);
      previous = now;
      const t = reduced ? 1 : Math.min(1,time/duration);
      const next = followRoute ? route(t) : interpolateCamera(from,goal,t);
      current.current = next;
      setCamera(next);
      if (inTransit.current) setArrival({index,travel:t});
      // Move the front while the regional map is visible.
      const areaProgress = followRoute ? (t-.22)/.5 : t;
      const area = territoryAt(fromArea,toArea,easeCamera(areaProgress));
      occupiedRef.current = area;
      setOccupied(area);
      if (t<1) id = requestAnimationFrame(tick);
      else {
        inTransit.current = false;
      }
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [index, wide, showBattle, done]);
  useEffect(() => {
    if (lastIndex.current !== index) {
      lastIndex.current = index;
      elapsed.current = 0;
      if(sceneMode==="battle")setSceneMode("auto");
      if(sceneMode!=="map")setWide(false);
      setBattleOnly(false);
      setProgress(playing ? 0 : 1);
    }
    if (!playing) return;
    let previous = performance.now();
    let id: number;
    const duration = combat ? 8500 : 4600;
    const tick = (now: number) => {
      if (inTransit.current) {
        previous = now;
        id = requestAnimationFrame(tick);
        return;
      }
      elapsed.current += Math.min(100, now - previous) * speed;
      previous = now;
      const value = Math.min(1, elapsed.current / duration);
      setProgress(value);
      if (value < 1) id = requestAnimationFrame(tick);
      else if (battleOnly) {setPlaying(false);}
      else if (index === battles.length - 1) {setCompleted(true); setPlaying(false);}
      else moveRef.current(index + 1);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [index, playing, speed, battleOnly, combat]);
  function jump(n: number) {
    setPlaying(false); setCompleted(false); setBattleOnly(false); if(sceneMode!=="map"){setSceneMode("auto");setWide(false);} elapsed.current = 0; setProgress(1); move(n);
  }
  function toggle() {
    if (playing) {setPlaying(false); return;}
    if (done) {setCompleted(false); setBattleOnly(false); if(sceneMode!=="map"){setSceneMode("auto");setWide(false);} elapsed.current = 0; setProgress(0); move(0);}
    else if (progress >= 1) {setBattleOnly(false); if(sceneMode!=="map"){setSceneMode("auto");setWide(false);} elapsed.current = 0; setProgress(0);}
    setPlaying(true);
  }
  function replayBattle(){
    elapsed.current=0;setProgress(0);setCompleted(false);setSceneMode("battle");setWide(false);setBattleOnly(true);setPlaying(true);
  }
  function seekBattle(phase:number){
    const fraction=[.12,.5,1][phase];
    elapsed.current=fraction*8500;setProgress(fraction);setCompleted(false);setSceneMode("battle");setWide(false);setBattleOnly(true);setPlaying(false);
  }
  const visiblePlaces = [...new Set([b.focus, ...b.labels.map(l => l.name), "한양", "평양", "부산진", "의주"])];
  const labelBoxes: {x:number; y:number; width:number; height:number}[] = [];
  const activeForces = forces[index].map((force, i) => {
    const route = points(force.locations);
    const fraction = playing || progress < 1 ? .12 + progress*.88 : 1;
    const xy = along(route, fraction);
    const offset = force.side === "R" ? 18 : -18;
    return {...force, xy: [xy[0]+offset*units, xy[1]+(i%2?8:-8)*units] as XY};
  });
  return <section className={css.film} aria-label="임진왜란 전황 애니메이션">
    <header className={css.header}>
      <div><small>1592 — 1598</small><h2>임진왜란</h2></div>
      <div className={css.actions}>{combat&&<button onClick={()=>{setSceneMode(showBattle?"map":"battle");setWide(false);}}>{showBattle?"지역 전황":"전투 장면"}</button>}<button onClick={openDetail}>상세 지도</button><button onClick={exit}>연대표</button></div>
    </header>
    <div className={css.transport}>
      <div className={css.buttons}>
        <button onClick={()=>jump(index-1)} disabled={!index} aria-label="이전 전황">‹</button>
        <button className={css.play} onClick={toggle}>{playing?"Ⅱ 일시정지":done?"↻ 다시 재생":"▶ 전황 재생"}</button>
        <button onClick={()=>jump(index+1)} disabled={index===battles.length-1} aria-label="다음 전황">›</button>
        <select aria-label="재생 속도" value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option></select>
      </div>
      <div className={css.progress}><input type="range" min="0" max={battles.length-1} step="1" value={index} aria-label="전황 시점" aria-valuetext={`${b.date} ${b.title}`} onChange={e=>jump(Number(e.target.value))}/><span>{index+1} / {battles.length}</span></div>
    </div>
    <div className={css.scene}>
      {traveling?<div className={css.battlePhase}><span>지역 전황</span><strong>{b.focus} 방면으로 이동 중</strong></div>:showBattle?<BattleControls index={index} progress={battleProgress} onReplay={replayBattle} onPhase={seekBattle}/>:combat&&<div className={css.battlePhase}><span>전황 지도</span><strong>{b.focus} 전투 지역</strong><button onClick={()=>{setSceneMode("battle");setWide(false);}}>전투 지역 확대 ↗</button></div>}
      <div className={css.liveMap}>
      <svg className={css.map} viewBox={`${camera.x} ${camera.y} ${camera.width} ${camera.height}`} role="img" aria-label={`${b.date} ${b.title} ${showBattle&&!traveling?"실제 지형 확대 및 전투 배치":"전황 개략도"}`}>
        <defs>
          <mask id="film-land"><image href="/history-map/east-asia-land-mask.png" width={MAP_WIDTH} height={MAP_HEIGHT}/></mask>
          {shore&&<clipPath id="film-shore"><path d={shore} clipRule="evenodd"/></clipPath>}
          {shore&&strategyOpacity>0&&<clipPath id="film-sea"><path d={`M0 0H${MAP_WIDTH}V${MAP_HEIGHT}H0Z${shore}`} clipRule="evenodd"/></clipPath>}
          <clipPath id="film-joseon">{provinces.map(p=><path key={p.name} d={p.d}/>)}</clipPath>
          <pattern id="film-hatching" patternUnits="userSpaceOnUse" width="11" height="11"><path d="M-3 3L3 -3M0 11L11 0M8 14L14 8" stroke="#a83d33" strokeWidth="1" opacity=".24"/></pattern>
        </defs>
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#8bb9cd"/>
        <image href="/history-map/hd/waves.svg" width={MAP_WIDTH} height={MAP_HEIGHT} opacity={.7*(1-zoomFraction)}/>
        <g clipPath={shore?"url(#film-shore)":undefined} mask={shore?undefined:"url(#film-land)"}>
          <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#e7dfbd"/>
          {provinces.map(p => <path key={p.name} d={p.d} fill="#b9d5c7" stroke="#769e97" strokeWidth={Math.min(1,units)} strokeOpacity=".45"/>)}
          <image href="/history-map/hd/hills.svg" width={MAP_WIDTH} height={MAP_HEIGHT} opacity={.42*(1-zoomFraction)}/>
          <g opacity={strategyOpacity}>
            <path d={path(occupied)+"Z"} fill="#ef9274" fillOpacity=".9" stroke="#a74f3d" strokeWidth="2.4" strokeLinejoin="round"/>
            <path d={path(occupied)+"Z"} fill="url(#film-hatching)"/>
          </g>
          {nearLocal&&localWater&&<g opacity={zoomFraction}>
            <path d={localWater.rivers} fill="none" stroke="#81adc0" strokeWidth={tacticalScale*3} strokeLinecap="round" strokeLinejoin="round"/>
            <path d={localWater.water} fill="#8bb9cd" fillRule="evenodd" stroke="#6b9baa" strokeWidth={tacticalScale*1.2}/>
          </g>}
        </g>
        {shore&&<path d={shore} fill="none" stroke="#517d86" strokeWidth={Math.min(1.5,units*2)} strokeLinejoin="round"/>}
        {nearLocal&&localCoast&&<g opacity={zoomFraction}>
          <rect x={localCoast.bounds[0]} y={localCoast.bounds[1]} width={localCoast.bounds[2]} height={localCoast.bounds[3]} fill="#8bb9cd"/>
          <path d={localCoast.land} fill="#b9d5c7" fillRule="evenodd" stroke="#517d86" strokeWidth={tacticalScale*1.5} strokeLinejoin="round"/>
        </g>}
        <g opacity={strategyOpacity}>
        <g clipPath={shore?"url(#film-shore)":undefined} mask={shore?undefined:"url(#film-land)"}>
          {stations[index].map(name => !done && <Unit key={name} xy={project(name)} side="R" naval={false} scale={units*.60} station/>)}
        </g>
        {b.routes.map(({side, points: route}, i) => <g key={`${index}-${i}`}>
          <path d={path(route)} fill="none" stroke="#fff4d6" strokeWidth={units*5} strokeLinecap="round" opacity=".7"/>
          <path d={path(route)} fill="none" stroke={colors[side]} strokeWidth={units*2.8} strokeDasharray={`${units*9} ${units*6}`} strokeLinecap="round"/>
        </g>)}
        {!done&&<g clipPath="url(#film-joseon)">
          <g clipPath={shore?"url(#film-shore)":undefined} mask={shore?undefined:"url(#film-land)"}>
            {front.map(({japan,joseon,reserve},i)=><g key={i}>
              <Unit xy={japan} side="R" naval={false} scale={units*(reserve?.71:.86)}/>
              <Unit xy={joseon} side="B" naval={false} scale={units*(reserve?.71:.86)}/>
            </g>)}
          </g>
        </g>}
        {!done && activeForces.map(({name, side, xy:[x,y], naval}) => {
          const color = colors[side];
          const symbolOffsets = side === "G" ? [[0,0]] : naval?[[0,0],[-30,14],[30,14],[-20,36],[20,36]]:[[0,0],[-23,18],[23,18]];
          return <g key={name} clipPath={shore?(naval?"url(#film-sea)":"url(#film-shore)"):undefined}>
            <circle cx={x} cy={y} r={units*24} fill={color} opacity=".14"/>
            {symbolOffsets.map(([dx,dy],n) => <Unit key={n} xy={[x+dx*units,y+dy*units]} side={side} naval={!!naval} scale={units*(n===0?1.28:.94)}/>)}
          </g>;
        })}
        {visiblePlaces.map(name => {
          const [x,y] = project(name), focus = name === b.focus;
          const font = units*(focus ? 22 : 17), width = name.length*font;
          if (x < camera.x+width*.65 || x > camera.x+camera.width-width*.65 || y < camera.y+units*20 || y > camera.y+camera.height-units*40) return null;
          const offset = [-22, 30, -48, 57].find(dy => !labelBoxes.some(box => Math.abs(box.x-x)<(box.width+width)/2+units*8 && Math.abs(box.y-y-dy*units)<units*23));
          if (offset === undefined) return null;
          const labelY = y + offset*units;
          labelBoxes.push({x,y:labelY,width,height:font});
          return <g key={name}>
            {focus && <circle cx={x} cy={y} r={units*16} className={css.pulse} fill="none" stroke="#ffdb95" strokeWidth={units*2}/>}
            {name.endsWith("성")?<image href="/imjin/icons/fortress.webp" x={x-units*14} y={y-units*14} width={units*28} height={units*28}/>:<circle cx={x} cy={y} r={units*(focus?5:3)} fill={focus?"#ffe0a1":"#254b57"} stroke="#fff5db" strokeWidth={units*1.5}/>}
            <text x={x} y={labelY} fontSize={font} textAnchor="middle" fontWeight={focus?900:750} paintOrder="stroke" stroke="#fff7df" strokeWidth={units*4} strokeLinejoin="round" fill={focus?"#923f32":"#24454a"}>{name}</text>
          </g>;
        })}
        {!done && activeForces.map(({name, side, xy:[x,y], role}) => {
          const color = colors[side];
          const width = Math.max(name.length*21,role.length*13)*units + units*16;
          const prefer = side === "R" ? 1 : -1;
          const candidates = [-26,38,-75,87,-130,142].flatMap(dy=>[[prefer*(width/2+31*units),dy*units],[-prefer*(width/2+31*units),dy*units],[0,dy*units]]);
          const boxX = (dx:number) => Math.max(camera.x+width/2+units*12, Math.min(camera.x+camera.width-width/2-units*12,x+dx));
          const boxY = (dy:number) => Math.max(camera.y+units*30, Math.min(camera.y+camera.height-units*32,y+dy));
          const label = candidates.find(([dx,dy])=>{
            const bx=boxX(dx), by=boxY(dy);
            return !labelBoxes.some(box=>Math.abs(box.x-bx)<(box.width+width)/2+units*6&&Math.abs(box.y-by)<(box.height+units*44)/2+units*5)
              && !activeForces.some(force=>Math.abs(force.xy[0]-bx)<width/2+units*28&&Math.abs(force.xy[1]-by)<units*45);
          })??candidates[0];
          const lx=boxX(label[0]), ly=boxY(label[1]);
          labelBoxes.push({x:lx,y:ly,width,height:units*44});
          return <g key={name}>
            <path d={`M${x} ${y}L${lx} ${ly}`} stroke={color} strokeWidth={units*1.8} fill="none"/>
            {x>camera.x&&x<camera.x+camera.width&&y>camera.y&&y<camera.y+camera.height&&<g transform={`translate(${lx} ${ly})`}>
              <rect x={-width/2} y={-units*23} width={width} height={units*44} rx={units*6} fill="#fff6dc" stroke={color} strokeWidth={units*2.2}/>
              <rect x={-width/2} y={-units*23} width={units*4} height={units*44} rx={units*2} fill={color}/>
              <text y={-units*3} textAnchor="middle" fontSize={units*21} fontWeight="900" fill="#253b42">{name}</text>
              <text y={units*13} textAnchor="middle" fontSize={units*13} fontWeight="700" fill={side==="R"?"#a84938":side==="B"?"#216a9c":"#916c25"}>{role}</text>
            </g>}
          </g>;
        })}
        </g>
        {zoomFraction>0&&<g opacity={zoomFraction}>
          {index!==1&&b.labels.map(({name,xy:[x,y]})=>x>local.x&&x<local.x+local.width&&y>local.y&&y<local.y+local.height&&<g key={name}>
            <circle cx={x} cy={y} r={tacticalScale*3.5} fill="#234a55" stroke="#fff6d7" strokeWidth={tacticalScale*2}/>
            <text x={x} y={y+tacticalScale*16} textAnchor="middle" fontSize={tacticalScale*17} fontWeight="850" fill="#24454a" stroke="#fffae7" strokeWidth={tacticalScale*3} paintOrder="stroke">{name}</text>
          </g>)}
          <g transform={`translate(${local.x} ${local.y}) scale(${tacticalScale})`}><BattleOverlay index={index} progress={battleProgress}/></g>
        </g>}
      </svg>
      <ImjinScore index={index} progress={preview?0:battleProgress} travel={travel}/>
      </div>
      <div className={css.sceneTop}>
        <span className={css.date}>{b.date} <small>음력·기간</small></span>
        <div className={css.sides}><span><i style={{background:colors.B}}/>조선·명</span><span><i style={{background:colors.R}}/>일본군 장악 범위(추정)</span><span><i style={{background:colors.G}}/>피란</span></div>
      </div>
      <button className={css.zoom} onClick={()=>{if(showBattle){setSceneMode("map");setWide(true);}else if(combat&&wide){setSceneMode("battle");setWide(false);}else {setSceneMode("map");setWide(v=>!v);}}} aria-pressed={wide}>{showBattle?"전체 전황":wide?combat?"전투 확대":"지역 전황":"전체 전황"}</button>
      <div className={css.caption}><span>{stage[index]}</span><h3>{done?"노량 해전과 전쟁 종결":b.title}</h3><p>{b.summary.replace(/\n/g," ")}</p></div>
      <div className={css.attribution}>Mapzen{showBattle&&(localWater||localCoast)&&<> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap 기여자</a></>} · {showBattle?"현대 지형 위 전투 배치 개략도":"전황 추정 영역"}</div>
    </div>
    <CampaignStrength index={index} progress={battleProgress}/>
    <div className={css.commanders} aria-label="주요 장수와 전투 부대">
      {forces[index].map(force=><article key={force.name} style={{borderLeftColor:colors[force.side]}}>
        <small>{force.side==="R"?"일본군":force.side==="B"?"조선·명군":"조선 조정"} · {force.role}</small>
        <strong>{force.name}</strong><p>{force.detail}</p>
      </article>)}
    </div>
    <div className={css.controls}>
      <label className={css.select}><span>전투 선택</span><select value={index} onChange={e=>jump(Number(e.target.value))}>{battles.map((item,i)=><option key={item.title} value={i}>{item.date} · {item.title}</option>)}</select></label>
      <div className={css.disclaimer}>색칠된 영역과 부대 배치는 진출·장악 범위 및 주요 부대를 추정한 학습용 전황도입니다. 부대 표식의 수는 병력이나 함선 수를 뜻하지 않습니다. <a href="https://contents.history.go.kr/data/pdf/eh/eh_n0440_0010.pdf#page=2" target="_blank" rel="noreferrer">임진왜란 초기 전황</a> · <a href="https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_30&levelId=kc_i305500" target="_blank" rel="noreferrer">정유재란</a></div>
    </div>
  </section>;
}
