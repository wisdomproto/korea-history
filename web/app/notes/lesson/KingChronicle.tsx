import {platesFor,plateFor} from "./history-plates";
import {evidence} from "./board-evidence";
import {useState} from "react";
import {countries,reigns} from "@/lib/king-study";
import PassageViewer from "@/components/PassageViewer";
import type {Page} from "./board-pages";
import s from "./chronicle.module.css";

type Entry=[name:string,clue:string];
type Era={
  period:string; theme:string; event:string;
  cells:[Entry[],Entry[],Entry[]];
  link:[string,string,string,string];
};
const eras:Era[]=[
  {period:"건국~3세기",theme:"왕권과 법",event:"n104-194",cells:[
    [["태조왕","옥저 복속 · 정복 활동"],["고국천왕","진대법 시행(194) · 5부 정비"]],
    [["온조왕","기원전 18년 위례성에 건국"],["고이왕","관등과 관복의 색을 정비"]],
    [["사로국","진한의 소국에서 성장"],["왕호","거서간 → 차차웅 → 이사금"]]],
    link:["제도","고구려 · 진대법","↔","백제 · 관등과 복색"]},
  {period:"4세기",theme:"백제의 성장",event:"n104-371",cells:[
    [["고국원왕","평양성 전투에서 전사"],["소수림왕","불교·태학(372), 율령(373)"]],
    [["근초고왕","마한 방면 진출 · 고흥의 『서기』"],["침류왕","동진의 마라난타 · 불교 수용(384)"]],
    [["내물왕","김씨 왕위 세습 · 마립간"],["왜의 침입","고구려에 구원 요청"]]],
    link:["371","고구려 고국원왕 전사","←","백제 근초고왕의 평양성 공격"]},
  {period:"5세기",theme:"고구려의 남진",event:"n104-475",cells:[
    [["광개토대왕","영락 · 요동 진출 · 신라 구원(400)"],["장수왕","평양 천도(427) · 한성 함락(475)"]],
    [["개로왕","한성이 함락되며 전사"],["문주왕","웅진(공주)으로 천도"]],
    [["눌지왕","백제 비유왕과 나제 동맹(433)"],["동맹의 목적","고구려의 남진에 공동 대응"]]],
    link:["475","장수왕의 한성 공격","→","개로왕 전사 → 문주왕의 웅진 천도"]},
  {period:"6세기",theme:"한강 쟁탈",event:"silla-hangang",cells:[
    [["남진의 한계","나제 동맹군에 한강 유역 상실(551)"],["영양왕","온달의 아차산성 전투 · 수와 대립"]],
    [["무령왕","22담로에 왕족 파견 · 양과 교류"],["성왕","사비 천도(538) · 국호 남부여"],["관산성 전투","신라와 싸우다 성왕 전사(554)"]],
    [["지증왕","국호 신라 · 우산국 복속(512)"],["법흥왕","불교 공인 · 금관가야 병합(532)"],["진흥왕","한강 하류 확보 · 순수비 · 대가야 병합"]]],
    link:["551~554","백제와 신라가 한강 유역 회복","→","신라의 하류 차지 → 나제 동맹 결렬"]},
  {period:"7세기 전반",theme:"수·당의 침입",event:"n104-648",cells:[
    [["영양왕","을지문덕 · 수에 맞선 살수 대첩(612)"],["영류왕","천리장성 축조 시작"],["보장왕","연개소문 집권 · 당에 맞서 안시성 방어(645)"]],
    [["무왕","익산 미륵사 창건"],["의자왕","신라 대야성 함락(642)"]],
    [["선덕여왕","첨성대 · 분황사 · 황룡사 9층 목탑"],["진덕여왕","김춘추의 나당 동맹 체결(648)"]]],
    link:["642~648","백제의 대야성 함락","→","신라의 외교 전환 → 당과 연합"]},
  {period:"7세기 후반",theme:"멸망과 통일",event:"n107-675",cells:[
    [["보장왕","평양성 함락 · 고구려 멸망(668)"],["부흥 운동","검모잠·고연무 등 → 안승 추대"]],
    [["의자왕","황산벌에서 계백 패배 · 사비 함락(660)"],["부흥 운동","복신·도침 등 → 부여풍 추대"]],
    [["무열왕","김춘추 · 나당 연합군의 백제 공격"],["문무왕","고구려 멸망 뒤 당과 전쟁 · 삼국 통일"]]],
    link:["660~676","백제 멸망 → 고구려 멸망","→","매소성(675) → 기벌포(676)"]},
];
export const chronicleSteps=eras.map(e=>[e.period,e.theme,e.event] as const);
export const chronicleAnswers=Array.from(new Set(eras.flatMap(e=>e.cells.flat().map(([name])=>name).filter(name=>Object.hasOwn(reigns,name)))));
type Props={pages:Page[];index:number;quiz:boolean;locked:(i:number)=>boolean;shown:number[];toggle:(n:number,target:Element)=>void;map:(event:string)=>void};

export function KingChronicle({pages,index,quiz,locked,shown,toggle,map}:Props){
  return <article className={s.page}>
    <div className={s.title}><h3>삼국의 성장과 한강 유역의 주인</h3><span>백제 <b>4세기</b> → 고구려 <b>5세기</b> → 신라 <b>6세기</b></span></div>
    <div className={s.matrix}>
      <div className={s.head}><span>시기</span>{countries.map(c=><strong key={c}>{c}</strong>)}</div>
      {eras.slice(0,index+1).map(({period,theme,cells,event,link},j)=>
        <section data-map-event={event} key={period} data-step={j+1} className={s.row}>
          <h4>{period}<small>{theme}</small></h4>
          {cells.map((entries,k)=><div key={k} className={s.country} data-name={countries[k]}>
            {entries.map(([name,clue])=>{
              const n=chronicleAnswers.indexOf(name),revealed=shown.includes(n);
              return <p key={name}>
                {quiz&&n>=0&&!locked(n)?<button className={s.blank} data-slot={n} data-glint={n%7} aria-pressed={revealed} onClick={e=>toggle(n,e.currentTarget)}
                  aria-label={revealed?name+" 다시 가리기":(n+1)+"번 정답 보기"}>{revealed?name:n+1}</button>:<strong>{name}</strong>}
                {clue.split(/(\(\d+\)|\d+담로|진대법|영락|나제 동맹|평양 천도|사비 천도|한강 하류|살수 대첩|나당 동맹|불교 공인)/).map((v,i)=>i%2?<mark key={i}>{v}</mark>:v)}
              </p>;
            })}
          </div>)}
          {!quiz&&<button className={s.link} onClick={()=>map(event)}><b>{link[0]}</b><span>{link[1]}</span><em>{link[2]}</em><span>{link[3]}</span><small>지도 ↗</small></button>}
        </section>)}
    </div>
    {index===eras.length-1&&!quiz&&<NotePlates pages={pages} id="s1-04"/>}
  </article>;
}

export const plates:Record<string,Record<string,string>>={
 "s1-04":{"광개토대왕릉비":"장수왕이 세운 비 · 신라 구원 기록","첨성대":"경주 · 선덕여왕 때의 천문 관측 시설","백제·고구려 부흥운동 지도":"부여풍과 안승의 부흥 운동 비교","고령 지산동 고분군":"대가야 · 고령의 돌덧널무덤","가야 연맹 지도":"김해 금관가야에서 고령 대가야로"},
 "s1-01":{"빗살무늬 토기":"신석기 · 뾰족한 바닥과 빗금","강화 고인돌":"청동기 · 지배층의 등장","널무덤":"철기 · 나무로 만든 널","독무덤 유물":"철기 · 항아리를 관으로 사용"},
 "s1-11":{"고구려 고분벽화":"굴식 돌방무덤 · 벽에서 읽는 생활과 신앙","신라 금관":"신라 · 돌무지덧널무덤의 껴묻거리"},
 "s1-12":{"익산 미륵사지 석탑":"백제 · 돌로 만든 목조 건축의 기둥","발해 석등":"발해 · 연꽃무늬와 팔각 화사석","무구정광대다라니경":"통일 신라 · 불국사 석가탑에서 발견","화순 쌍봉사 철감선사 승탑":"신라 말 · 승려의 사리를 모신 팔각 탑","평창 월정사 8각9층석탑":"고려 · 팔각 몸돌을 아홉 층으로","경천사지 10층석탑":"고려 · 대리석과 원의 영향"},
 "s1-13":{"금동연가7년명 여래입상":"고구려 · 광배 뒷면의 연가 7년 명문","부석사 소조 아미타여래좌상":"고려 · 영주에서 흙으로 빚은 소조불","석조 미륵보살입상":"고려 · 논산 관촉사, 큰 머리와 보관"},
};
export function NotePlates({id,pages}:{id:string;pages:Page[]}){
  const [active,setActive]=useState<{src:string;label:string}>();
  const pdf=platesFor(id);
  const items=evidence(id).filter(item=>!plateFor(id,item.name));
  for(const p of pages.flatMap(page=>page.rows.flat(2))){
    if(!p.image||!p.text||plateFor(id,p.text)||items.some(item=>item.src===p.image||item.name===p.text))continue;
    items.push({name:p.text,text:plates[id]?.[p.text]??"",src:p.image,label:"요약노트",source:undefined});
  }
  if(!items.length&&!pdf.length)return null;
  // Sort mixed note/exam sources together, keeping contemporaries adjacent.
  const eras=["구석기","신석기","청동기","철기","삼국","고구려","백제","신라","통일 신라","발해","신라 말","고려","조선"];
  function era(text:string){
    const rank=eras.findIndex(e=>text.split(" · ")[0]===e);
    return rank<0?eras.length:rank;
  }
  if(["s1-01","s1-12","s1-13"].includes(id))items.sort((a,b)=>era(a.text)-era(b.text));
  return <section className={s.plates}>
    <h4>사진으로 구별하기 <small>사진을 눌러 확대</small></h4>
    <div>
      {pdf.map(({index,name,text,src,author,license,url,terms,exam})=><figure key={index}>
        <button onClick={()=>setActive({src,label:name})}>
          <img loading="lazy" decoding="async" src={src} alt={name}/>
          <strong>{name}</strong>{text&&<span>{text}</span>}
        </button>
        <figcaption>{exam&&<b>{exam} · </b>}{url?<a href={url} target="_blank" rel="noreferrer">{author}</a>:author}
          {" · "}{terms?<a href={terms} target="_blank" rel="noreferrer">{license}</a>:license}{url&&" · 웹용 변환"}</figcaption>
      </figure>)}
      {items.map(({name,text,src,label,source})=><figure key={name}>
        <button onClick={()=>setActive({src,label:name})}>
          <img src={src} loading="lazy" alt={name}/><strong>{name}</strong>{text&&<span>{text}</span>}
        </button>
        <figcaption>{source?<><a href={"https://commons.wikimedia.org/wiki/File:"+source[0]} target="_blank" rel="noreferrer">{label}</a>
          {" · "}<a href={"https://creativecommons.org/licenses/by-sa/"+source[2]+"/"} target="_blank" rel="noreferrer">CC BY-SA {source[2]}</a> · 축소</>:label}</figcaption>
      </figure>)}
    </div>
    {active&&<PassageViewer dialogOnly src={active.src} label={active.label} onClose={()=>setActive(undefined)}/>}
  </section>;
}
