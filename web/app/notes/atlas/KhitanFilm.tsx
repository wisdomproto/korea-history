"use client";

import {useRef} from "react";
import MapPlayer, {type PlayerProps} from "./MapPlayer";
import CampaignMapKey from "./CampaignMapKey";
import {drawCampaign, loadTerrain} from "./khitan-map";
import {khitanCounters, overview, stages} from "./khitan-stages";
import css from "./campaign-film.module.css";
import atlas from "./atlas.module.css";
import score from "./war-numbers.module.css";
import styles from "./goryeo.module.css";

const figures = [
  "1차 침입 때 거란은 80만 대군이라고 내세웠습니다. 양측의 실제 병력은 분명하지 않아 병력 비교 막대를 생략했습니다.",
  "2차 침입 기록에는 강조가 이끈 고려군 30만과 거란 성종의 원정군 40만이 등장합니다. 흥화진 한 곳에 모인 수비대와 공격대의 규모는 이보다 작았습니다.",
  "3차 침입 때 고려군은 20만 8,300명, 거란군은 10만 명으로 전합니다. 흥화진의 복병 1만 2천 명과 개경에 보낸 1만 명은 고려군에 포함됩니다."
];
const number = new Intl.NumberFormat("ko-KR");

function Tally({index,t,previous,travel}:{index:number;t:number;previous:number;travel:number}) {
  const stage=stages[index];
  const prior=stages[previous];
  const between=travel<1&&previous+1===index&&prior.invasion!==stage.invasion;
  const counters=khitanCounters(index,t);
  const [blue,red]=counters.map(c=>c.strength);
  return <section className={score.overlay} aria-label="고려·거란 전황 수치">
    <div className={score.tally+" "+styles.tally}>
      <b className={styles.date}>{between?parseInt(prior.date)+" → "+parseInt(stage.date)+"년":stage.date}</b>
      <span>{between?prior.invasion+"차 철수 → "+stage.invasion+"차 침입":"제"+stage.invasion+"차 침입 · 음력"}</span>
      <h3>누적 사상자 · 모의</h3>
      {[1,0].map(i=><div key={i}>
        <span>{i?"거란":"고려"}</span>
        <strong>{number.format(counters[i].loss)}</strong>
        <span className="sr-only">병력 {counters[i].strength?.toLocaleString("ko-KR")??"미상"}</span>
      </div>)}
    </div>
    <div className={score.badge}>{blue?"전선 병력 · 모의 · 명":"양측 실병력 미상"}</div>
    {blue&&red&&<div className={score.balance} aria-hidden="true"><div style={{width:100*blue/(blue+red)+"%"}}/></div>}
  </section>;
}

export default function KhitanFilm(props:PlayerProps) {
  const {index}=props, stage=stages[index];
  const jump=useRef<(n:number)=>void>(null);
  const bothGoryeo=stage.id==="rescue"||stage.id==="guiju";
  return <>
    <MapPlayer {...props} jumpRef={jump} title="고려·거란 전쟁" years="993 — 1019" stages={stages}
      duration={10000} transition={2200} transitionInOverview="includeSteps"
      loadTerrain={loadTerrain} drawCampaign={drawCampaign}
      mapKey={<CampaignMapKey enemy="거란"/>}
      scoreboard={(t,travel,previous)=><Tally index={index} t={t} travel={travel} previous={previous}/>}>
      <section className={score.panel} aria-label="병력 자료">
        <details>
          <summary>기록에 나온 병력과 모의 수치 구분</summary>
          <p>{figures[stage.invasion-1]}</p>
          <p>각 차수의 시작 병력은 문헌에 전하는 수입니다. 그 뒤의 병력은 증원·분산·포로·이탈을 반영해 연출한 값입니다. 누적 사상자는 세 차례의 군인 피해를 합산하는 학습용 모의 수치로, 실제 통계로 사용할 수 없습니다.</p>
          <a href={overview} target="_blank" rel="noreferrer">우리역사넷 · 고려와 거란의 전쟁 ↗</a>
          <a href={stage.reference[1]} target="_blank" rel="noreferrer">{stage.reference[0]} ↗</a>
        </details>
      </section>
      <div className={css.commanders}>
        {stage.people.map(([name,role],i)=><article key={name} style={{borderLeftColor:i&&!bothGoryeo?"#aa4333":"#185e9b"}}>
          <small>{i&&!bothGoryeo?"거란":"고려"}</small><strong>{name}</strong><p>{role}</p>
        </article>)}
      </div>
    </MapPlayer>
    <aside className={atlas.detail} aria-label="고려·거란 전쟁 해설">
      <div className={atlas.detailTop}><div className={atlas.yearLabel}>
        <span>고려 {stage.invasion===1?"성종":"현종"} · 제{stage.invasion}차 침입</span>
        <strong>{stage.date}</strong>
      </div></div>
      <div className={atlas.detailContent} style={{maxHeight:"none"}}>
        <div className={atlas.eventTitle}><h2>{stage.title}</h2></div>
        <p className={atlas.eventDescription}>{stage.detail}</p>
        <div className={atlas.keywordRow}><span>{stage.key}</span></div>
        <nav className={styles.chapters} aria-label="전황 순서">
          {stages.map((s,i)=><button key={s.id} aria-current={i===index?"step":undefined} onClick={()=>jump.current?.(i)}>
            <span>{s.invasion}차</span>{s.title}
          </button>)}
        </nav>
        <p className={atlas.eventDescription}>붉은색은 거란군의 현재 전선입니다. 거란군이 물러나도 침입을 겪은 지역에는 사선이 남습니다. 범위는 진격 경로를 따라 단순화했으며 성마다 실제 지배 상황은 달랐습니다.</p>
        <p className={atlas.eventDescription}>작은 지도의 금색 테두리가 현재 보고 있는 지역입니다. 전체 전황을 누르면 압록강에서 개경까지 한눈에 볼 수 있습니다.</p>
        <p className={atlas.eventDescription}>{figures[stage.invasion-1]}</p>
        <a className={atlas.reference} href={stage.reference[1]} target="_blank" rel="noreferrer">{stage.reference[0]} ↗</a>
        <br/><a className={atlas.reference} href={overview} target="_blank" rel="noreferrer">우리역사넷 · 전쟁의 배경과 전개 ↗</a>
        <p className={atlas.eventDescription}>지형 · Mapzen　하천 · Natural Earth</p>
      </div>
    </aside>
  </>;
}
