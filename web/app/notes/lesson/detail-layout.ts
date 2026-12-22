import type {Page,Topic} from "./board-pages";
import {planFor,words} from "./diagram-plan";
import {pathsFor} from "./opening-paths";

// The summary parser may split one table every few rows. Keep its step
// indices and blank IDs, but draw a single diagram under one set of axes.
export function drawingBlocks(topic:Topic){
  const result:Topic["blocks"]=[];
  for(const block of topic.blocks){
    const last=result.at(-1)?.page, next=block.page;
    const category=(page:Page)=>page.rows.some(r=>r.flat().some(p=>p.image))?"image":
      page.rows.every(r=>r.length===1)?"prose":"table";
    if(last&&!last.parallel&&!next.parallel&&category(last)===category(next)&&
       last.columns.length===next.columns.length&&last.columns.every((c,i)=>c===next.columns[i])){
      last.rows.push(...next.rows);
    }else result.push({...block,page:{...next,rows:[...next.rows]}});
  }
  return result;
}

export function detailLayout(page:Page){
  const {title,columns:c,rows}=page;
  const first=c[0]??"",second=c[1]??"",labels=c.join(" ");
  const kind=planFor(page).kind;
  if(page.parallel||["parties","family","crown","split"].includes(kind))return "custom";
  if(kind==="image")return "gallery";
  if(kind==="story"){
    if(rows.some(([cell])=>cell.some(p=>p.group)||/^[①-⑳]/.test(words(cell))))return "sections";
    if(/재위|왕건|정부|박은식|신채호|정인보/.test(title)&&rows.length>2)return "portrait";
    if(/항쟁|항전|운동의 전개|전투|전쟁|과정|사건|정변|성립|천도|성장|붕괴|통일|멸망|침입|변화/.test(title)||
        rows.filter(([cell])=>/^(?:기원전 )?\d{3,4}/.test(words(cell))).length>=2)return "sequence";
    return rows.length<3?"signal":"branches";
  }
  if(/키워드/.test(title)||second==="키워드"||first==="키워드")return "recall";
  if(first==="왕")return "reigns";
  if(/석탑명|대표 불상|묘제|대표 작품/.test(labels)||first==="유물")return "objects";
  if(/전투명|교전국|사화|전술|참가국/.test(labels))return "battle";
  if(first==="구분"&&!/^(주요|내용|설명|시기|특징|키워드|학교명|주도|인물|역할|구성)/.test(second)&&c.length>=3||
    !first&&/예송/.test(second))return "compare";
  if(/^(신분|계층|단위|골품|관등)/.test(first))return "levels";
  if(/^(사절단|대상국|지역)/.test(first))return "places";
  if(/^(좌평|기관|부대|구성|명칭|과거 종류|교육 기관)/.test(first))return "offices";
  if(/^(학자|인물|승려|종교|정당명|세력|장르|국가)/.test(first))return "profiles";
  if(c.some(x=>/^(연대|연도|시기|시대|시점|연월|일시|날짜|차수|발행 시기|설립 시기|순번)/.test(x)))return "sequence";
  if(c.some(x=>/결과|의미|의의|영향|특징|기능/.test(x))&&c.length>=3)return "process";
  return rows.length<=4?"branches":"ledger";
}

const routes:[RegExp,string[][]][]=[
  [/고조선의 발전/,[["왕위 세습","관직 설치","연과의 대립"]]],
  [/대대로의 특수성/,[["귀족 회의","대대로 선출","국정 운영"]]],
  [/발해의 멸망|^💀 멸망/,[["거란 침입","926년 멸망","대광현 등 고려 귀순"]]],
  [/수공업 및 상업/,[["관청 수공업","관청의 수요"],["민간 수공업","시장 유통"]]],
  [/붕당 정치의 형성/,[["사림 집권","이조 전랑 문제","동인과 서인"]]],
  [/성리학의 변화/,[["강화학파","양명학"],["현실 문제","실학"]]],
  [/러일전쟁 \(/,[["1904 전쟁 발발","한일 의정서","제1차 한일 협약"]]],
  [/박근혜 정부/,[["한·중 FTA","2014 협상 타결","2015 정식 서명"]]],
  [/문재인 정부/,[["2018 판문점","남북 정상 회담","판문점 선언"]]],
  [/태조 왕건 \(재위/,[["호족","사심관·기인"],["북진","서경 중시"],["후대 국왕","훈요 10조"]]],
  [/광종 \(재위/,[["노비안검법","호족 기반 약화"],["과거제","새 관료 등용"]]],
  [/공민왕 \(재위/,[["반원","쌍성총관부 수복"],["권문세족 견제","전민변정도감"]]],
  [/사료 읽기 · 갑신/,[["급진 개화파","우정총국","개혁 정강"]]],
  [/사료 읽기 · 군국/,[["군국기무처","제1차 갑오개혁","과거제·신분제 폐지"]]],
  [/사료 읽기 · 동의/,[["허준","동의보감","광해군 때 완성"]]],
];
export function detailRoutes(id:string,ordinal:number,title:string){
  return routes.find(([pattern])=>pattern.test(title))?.[1]??
    pathsFor(id,ordinal,title)??(/연결해서|^문화, 성리학|^개화정책과|^🌾 동학/.test(title)?pathsFor(id,1,title):undefined);
}
