"use client";

import {Fragment,useRef} from "react";
import MapPlayer,{type PlayerProps} from "./MapPlayer";
import {drawCampaign,loadTerrain} from "./mongol-map";
import {mongolCounters,overview,stages} from "./mongol-stages";
import css from "./campaign-film.module.css";
import atlas from "./atlas.module.css";
import score from "./war-numbers.module.css";
import styles from "./goryeo.module.css";

const num=new Intl.NumberFormat("ko-KR");
function Tally({index,t,travel,previous}:{index:number;t:number;travel:number;previous:number}){
  const stage=stages[index];
  const from=stages[previous];
  const between=travel<1&&previous+1===index;
  const firstYear=from.date.match(/\d{4}/g)?.at(-1),nextYear=stage.date.slice(0,4);
  const date=between&&firstYear!==nextYear?firstYear+" → "+nextYear+"년":stage.date;
  const chapter=between&&from.chapter!==stage.chapter?from.chapter+" → "+stage.chapter:stage.chapter+" · 음력";
  const counters=mongolCounters(index,t,travel);
  const [a,b]=counters.map(c=>c.strength);
  const sides=stage.resistance?["여몽 연합군","삼별초"]:["고려","몽골"];
  const badge=stage.forces?"전선 병력 · 모의 · 명":stage.resistance?"삼별초 선단":stage.id==="blocks"?"대장도감":stage.id==="peace"?"태자 왕전":"고려 조정";
  return <section className={score.overlay+(stage.resistance?" "+styles.resistance:"")} aria-label="고려·몽골 전황 수치">
    <div className={score.tally+" "+styles.tally}>
      <b>{date}</b>
      <span>{chapter}</span>
      <h3>누적 군인 사상자 · 모의</h3>
      {[1,0].map(i=><div key={i}>
        <span>{sides[i]}</span>
        <strong>{num.format(counters[i].loss)}</strong>
        {counters[i].strength!==undefined&&<span className="sr-only">병력 {num.format(counters[i].strength)}명</span>}
      </div>)}
    </div>
    <div className={score.badge}>{badge}</div>
    {a!==undefined&&b!==undefined&&<div className={score.balance+" "+styles.bar} aria-hidden="true"><div style={{width:100*a/(a+b)+"%"}}/></div>}
  </section>;
}

export default function MongolFilm(props:PlayerProps){
  const {index}=props,stage=stages[index];
  const jump=useRef<(n:number)=>void>(null);
  const divided=stage.id==="peace"||stage.id==="restore"||stage.resistance;
  return <>
    <MapPlayer {...props} jumpRef={jump} title="고려·몽골 전쟁" years="1231 — 1273" stages={stages}
      duration={10600} transition={2300} transitionInOverview="includeSteps"
      loadTerrain={loadTerrain} drawCampaign={drawCampaign}
      mapKey={<div className={styles.key} aria-label="전황 지도 범례">
        <span><i className={stage.resistance?styles.rebels:styles.front}/>{stage.resistance?"삼별초 거점":"몽골군 전선"}</span>
        <span><i className={styles.visited}/>누적 침입 지역</span>
        {divided?<span><i className={styles.controlled}/>{stage.resistance?"몽골·원 직할지":"몽골 직할지"}</span>:<span><i className={styles.home}/>고려</span>}
      </div>}
      scoreboard={(t,travel,previous)=><Tally index={index} t={t} travel={travel} previous={previous}/>}>
      <section className={score.panel} aria-label="병력과 사상자 자료">
        <details>
          <summary>기록과 모의 수치 구분 · {stage.chapter}</summary>
          <p>{stage.record}</p>
          <p>지도 위 병력은 장면별로 동원·분산·철수·포로를 가정한 수치다. 누적 사상자는 교전의 강도에 맞춰 연출한 학습용 모의값이다. 민간인과 포로는 사상자에 더하지 않았다. 삼별초 항쟁에서는 대치하는 양측이 달라져 집계도 새로 시작한다.</p>
          <a href={stage.source[1]} target="_blank" rel="noreferrer">{stage.source[0]} ↗</a>
        </details>
      </section>
      <div className={css.commanders}>
        {stage.people.map(([name,role])=><article key={name} style={{borderLeftColor:"#426c7a"}}>
          <small>주요 인물</small><strong>{name}</strong><p>{role}</p>
        </article>)}
      </div>
    </MapPlayer>
    <aside className={atlas.detail} aria-label="고려·몽골 전쟁 해설">
      <div className={atlas.detailTop}><div className={atlas.yearLabel}>
        <span>고려 · {stage.chapter}</span><strong>{stage.date}</strong>
      </div></div>
      <div className={atlas.detailContent} style={{maxHeight:"none"}}>
        <div className={atlas.eventTitle}><h2>{stage.title}</h2></div>
        <p className={atlas.eventDescription}>{stage.detail}</p>
        <div className={atlas.keywordRow}><span>{stage.key}</span></div>
        <div className={styles.record}>
          <strong>{stage.resistance?"푸른색 여몽 연합군 · 금색 삼별초":"푸른색 고려군 · 붉은색 몽골군"}</strong>
          {stage.record}
        </div>
        <a className={atlas.reference} href={stage.source[1]} target="_blank" rel="noreferrer">{stage.source[0]} ↗</a>
        <nav className={styles.chapters} aria-label="전황 순서">
          {stages.map((s,i)=><Fragment key={s.id}>
            {(i===0||s.resistance!==stages[i-1].resistance)&&<h3 className={styles.group}>{s.resistance?"후속 항쟁 · 삼별초":"여섯 차례의 침입과 개경 환도"}</h3>}
            <button className={styles.compact} aria-current={i===index?"step":undefined} onClick={()=>jump.current?.(i)}>
              <span>{s.date.slice(0,4)}</span>{s.title}
            </button>
          </Fragment>)}
        </nav>
        <p className={atlas.eventDescription}>몽골군이 물러난 뒤에도 침입을 겪은 곳에 사선이 남는다. 전선과 침입 범위는 주요 전투와 진격 경로를 바탕으로 단순화했다. 작은 지도의 금색 테두리는 지금 보고 있는 지역이다.</p>
        {divided&&<p className={atlas.eventDescription}>자주색은 몽골이 직접 다스린 지역의 대략적인 범위다. 1258년 화주에 쌍성총관부가 설치됐다.{stage.id!=="peace"&&" 1270년에는 서경에 동녕부가 들어섰다."}{stage.id==="jeju"&&" 삼별초 항쟁이 끝난 뒤 원은 제주도도 직접 다스렸다."}</p>}
        {stage.source[1]!==overview&&<a className={atlas.reference} href={overview} target="_blank" rel="noreferrer">우리역사넷 · 몽골의 고려 침입 ↗</a>}
        {stage.id==="jeju"&&<a className={atlas.reference} href="https://contents.history.go.kr/front/hm/view.do?levelId=hm_065_0050" target="_blank" rel="noreferrer">우리역사넷 · 원의 제주 지배 ↗</a>}
        <p className={atlas.eventDescription}>지형 · Mapzen　하천 · Natural Earth</p>
      </div>
    </aside>
  </>;
}
