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
function Tally({index,t,travel}:{index:number;t:number;travel:number}){
  const stage=stages[index];
  const counters=mongolCounters(index,t,travel);
  const [a,b]=counters.map(c=>c.strength);
  const sides=stage.resistance?["여몽 연합군","삼별초"]:["고려","몽골"];
  const badge=stage.forces?"전선 병력 · 모의 · 명":stage.resistance?"삼별초 선단":stage.id==="blocks"?"대장도감":stage.id==="peace"?"태자 왕전":"고려 조정";
  return <section className={score.overlay+(stage.resistance?" "+styles.resistance:"")} aria-label="고려·몽골 전황 수치">
    <div className={score.tally+" "+styles.tally}>
      <b>{stage.date}</b>
      <span>{stage.chapter} · 음력</span>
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
  return <>
    <MapPlayer {...props} jumpRef={jump} title="고려·몽골 전쟁" years="1231 — 1273" stages={stages}
      duration={10600} transition={2300} transitionInOverview
      loadTerrain={loadTerrain} drawCampaign={drawCampaign}
      scoreboard={(t,travel)=><Tally index={index} t={t} travel={travel}/>}>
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
        <p className={atlas.eventDescription}>지도에 칠한 색은 병력이 활동한 대략적인 범위다. 성과 섬의 위치, 전선과 항로는 현대 지형에 맞춰 단순화했다.</p>
        <a className={atlas.reference} href={overview} target="_blank" rel="noreferrer">우리역사넷 · 몽골의 고려 침입 ↗</a>
        <p className={atlas.eventDescription}>지형 · Mapzen　하천 · Natural Earth</p>
      </div>
    </aside>
  </>;
}
