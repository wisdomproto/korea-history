import { mapProject } from "./history-map";

import register from "./atlas-site-register.json";
import links from "./atlas-site-links.json";

export const siteKinds=["사찰","서원","비석","성곽·전적지","궁궐·관아","고분·왕릉","선사·생활","교육·근현대"] as const;
export type SiteKind=typeof siteKinds[number];
type Evidence={notes:string[];questions:{id:number;choices:number[];direct:boolean;scan:boolean}[];
  figure?:{id:number;title:string;box:string;src:string}};
const evidence:Record<string,Evidence>=links;
export interface Landmark {
  name:string; kind:SiteKind; start:number; lon:number; lat:number;
  date:string; place:string; info:string; article:string;
  image?:[note:string,key:string,event?:string];
}
// Coordinates mark the original site or complex, not necessarily the current object.
const originals:Landmark[] = [
  {name:"광개토왕릉비",kind:"비석",start:414,lon:126.215,lat:41.145,date:"414년 건립",place:"지안 · 국내성 동북쪽",info:"장수왕이 아버지 광개토왕의 업적을 기려 세웠다. 신라에 군사를 보낸 기록도 남아 있다.",article:"E0005058",image:["s1-04","plate-20"]},
  {name:"충주 고구려비",kind:"비석",start:480,lon:127.855,lat:37.028,date:"5세기 추정 · 연대 논쟁",place:"충주 · 중앙탑면",info:"고구려와 신라의 관계를 보여 주는 비석이다. 정확한 건립 연도는 밝혀지지 않아 노트의 대표 연도인 480년부터 표시한다.",article:"E0053885"},
  {name:"황룡사",kind:"사찰",start:553,lon:129.234,lat:35.838,date:"553년 착공",place:"경주 · 월성 동쪽",info:"진흥왕 때 궁궐을 지으려던 자리에 절을 짓기 시작했다.",article:"E0065126"},
  {name:"북한산 진흥왕 순수비",kind:"비석",start:555,lon:126.971,lat:37.629,date:"6세기 중반 추정",place:"서울 · 북한산 비봉",info:"신라의 한강 유역 진출을 보여 준다. 정확한 건립 연도에는 이견이 있어 노트의 대표 연도인 555년부터 표시한다.",article:"E0024796"},
  {name:"창녕 진흥왕 척경비",kind:"비석",start:561,lon:128.503,lat:35.541,date:"561년 건립",place:"창녕 · 교상리 일대",info:"신라가 가야 지역으로 세력을 넓힌 사실을 보여 준다. 비문에 왕을 수행한 사람들의 관등과 직책이 기록돼 있다.",article:"E0055364"},
  {name:"미륵사 석탑",kind:"사찰",start:639,lon:127.031,lat:36.012,date:"639년 사리 봉안",place:"익산 · 미륵사지",info:"서탑에서 나온 금제 사리봉영기에 백제 왕후가 사리를 봉안한 사실이 기록돼 있다. 이 연도는 절의 창건 연도와 구분한다.",article:"E0076920",image:["s1-12","plate-43"]},
  {name:"부석사",kind:"사찰",start:676,lon:128.688,lat:36.998,date:"676년 창건",place:"영주 · 봉황산",info:"의상이 창건한 화엄종 사찰이다. 고려 시대 주심포 건축인 무량수전으로도 알려져 있다.",article:"E0024299",image:["s2-11","plate-80"]},
  {name:"불국사",kind:"사찰",start:751,lon:129.332,lat:35.79,date:"751년 중창 시작 전승",place:"경주 · 토함산",info:"『삼국유사』는 경덕왕 때 김대성이 불국사를 지었다고 전한다. 대웅전 앞의 다보탑과 석가탑을 비교해 보자.",article:"E0024933",image:["s1-12","plate-47","seokguram"]},
  {name:"해인사",kind:"사찰",start:802,lon:128.098,lat:35.802,date:"802년 창건 전승",place:"합천 · 가야산",info:"신라 애장왕 때 순응과 이정이 세웠다고 전한다. 고려대장경판을 보관하는 장경판전으로 유명하다.",article:"E0000277",image:["s2-11","plate-84"]},
  {name:"백운동서원",kind:"서원",start:1543,lon:128.58,lat:36.926,date:"1543년 설립",place:"영주 · 순흥",info:"풍기 군수 주세붕이 안향을 기리기 위해 세운 서원이다.",article:"E0067203",image:["s3-07","heritage-sosu-seowon"]},
  {name:"남계서원",kind:"서원",start:1552,lon:127.777,lat:35.527,date:"1552년 설립",place:"함양 · 수동면",info:"정여창의 학문과 덕행을 기리기 위해 지역 유림이 세웠다.",article:"E0062183"},
  {name:"옥산서원",kind:"서원",start:1572,lon:129.16,lat:36.011,date:"1572년 설립",place:"경주 · 안강읍",info:"이언적을 기리기 위해 세운 서원이다. 인근 독락당과 함께 이언적의 자취를 볼 수 있다.",article:"E0038725"},
  {name:"도산서원",kind:"서원",start:1574,lon:128.843,lat:36.727,date:"1574년 설립",place:"안동 · 도산면",info:"이황이 제자를 가르치던 도산서당 뒤에 제자들이 서원을 세웠다.",article:"E0015686"},
  {name:"탕평비",kind:"비석",start:1742,lon:126.996,lat:37.584,date:"1742년 건립",place:"서울 · 성균관",info:"영조가 붕당의 폐단을 경계하고 탕평의 뜻을 유생에게 알리기 위해 세웠다.",article:"E0058858"}
];

const embedded: Record<string, Landmark["image"]> = {
  백두산정계비: ["s5-04","s5-04-1"],
  상하이임시정부청사: ["s6-04","s6-04-0"],
  상경용천부: ["s1-09","heritage-balhae-capital"],
  강화고인돌: ["s1-01","plate-8"],
  첨성대: ["s1-04","plate-21"],
  지산동고분군: ["s1-05","heritage-jisan-tombs"],
  감은사지: ["s1-07","plate-30"],
  쌍봉사: ["s1-12","plate-51"],
  월정사: ["s1-12","plate-52"],
  경천사지십층석탑: ["s1-12","plate-53"],
  관촉사: ["s1-13","plate-58"],
  경복궁: ["s3-01","plate-88"],
  독립문: ["s5-04","plate-120"],
  "국립5·18민주묘지": ["s7-11","plate-156"],
};
const normalize=(s:string)=>s.replace(/\s/g,"");
const sites=register.map(entry=>{
  const original=originals.find(o=>normalize(o.name)===entry.name);
  const image = original?.image ?? embedded[entry.name];
  const item:Landmark=original??{
    ...entry,kind:entry.kind as SiteKind,image,article:entry.ref.startsWith("E")?entry.ref.split("-")[0]:"",info:"",
    date:(entry.start<0?"기원전 "+(-entry.start):entry.start)+"년경부터 표시 · 학습용 기준"
  };
  return {...item,ref:entry.ref,aliases:entry.aliases,photos:entry.photos,evidence:evidence[entry.ref]};
});
export function landmarksAt(year:number) {
  return sites.filter(s=>s.start<=year).map(s=>{
    const item={...s,point:mapProject(s)};
    if(s.name==="백운동서원" && year>=1550) {
      item.name="소수서원";
      item.date+=" · 1550년 사액";
      item.info+=" 이황의 건의로 명종이 소수서원이라는 이름을 내렸다.";
    }
    if(s.name==="황룡사" && year>=645) {
      item.info+=" 선덕여왕 때인 645년에는 자장의 건의로 9층 목탑을 세웠다.";
      if(year>=1238){
        item.name="황룡사지";
        item.date+=" · 1238년 소실";
        item.info+=" 몽골 침입 때 불타 절터만 남았다.";
      }
    }
    if(s.name==="북한산 진흥왕 순수비" && year>=1972){
      item.name+=" 터";
      item.info+=" 1972년 원비를 옮겼다. 지도는 원래 자리이며 현재 원비는 국립중앙박물관에 있다.";
    }
    if(s.name==="덕수궁" && year<1907)item.name=year<1597?"정릉동 행궁":"경운궁";
    if(s.name==="경희궁" && year<1760)item.name="경덕궁";

    if(s.name==="영은문" && year>=1895)item.name="영은문 터";
    if(s.name==="조선총독부청사" && year>=1996)item.name="옛 조선총독부 청사 터";
    if(s.name==="경성역" && year>=1947)item.name="옛 서울역사";
    return item;
  });
}
export type MapSite=ReturnType<typeof landmarksAt>[number];
