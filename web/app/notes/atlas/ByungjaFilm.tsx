"use client";

import {HistoricScore,LossNotes,byungjaForces} from "./HistoricScore";
import MapPlayer,{type PlayerProps} from "./MapPlayer";
import CampaignMapKey from "./CampaignMapKey";
import {drawCampaign,loadTerrain} from "./byungja-map";
import {stages} from "./byungja-stages";
import css from "./campaign-film.module.css";
import atlas from "./atlas.module.css";

const history="https://contents.history.go.kr/front/kc/printViewPopup.do?levelId=kc_i302800";
const encyclopedia="https://encykorea.aks.ac.kr/Article/E0023151";

export default function ByungjaFilm(props:PlayerProps){
  const {index}=props;
  const stage=stages[index];
  return <>
    <MapPlayer {...props} title="병자호란" years="1636 — 1637" stages={stages} lunar
      transitionInOverview="includeSteps" mapKey={<CampaignMapKey enemy="청"/>}
      scoreboard={(progress,travel)=><HistoricScore war="byungja" index={index} progress={progress} travel={travel} forces={byungjaForces[index]}/>}
      loadTerrain={loadTerrain} drawCampaign={drawCampaign}
      legend={<><span><i style={{background:"#185e9b"}}/>조선군</span><span><i style={{background:"#ae3929"}}/>청군</span><span><i style={{background:"#b57a12"}}/>왕실</span></>}>
      <LossNotes war="byungja" index={index}/>
      <div className={css.commanders}>
        {[stage.joseon,stage.qing].map(([name,role],i)=><article key={name} style={{borderLeftColor:i?"#ae3929":"#185e9b"}}><small>{i?"청":"조선"}</small><strong>{name}</strong><p>{role}</p></article>)}
      </div>
    </MapPlayer>
    <aside className={atlas.detail} aria-label="병자호란 전황 해설">
      <div className={atlas.detailTop}><div className={atlas.yearLabel}><span>조선 후기 · 인조</span><strong>{stage.date}</strong></div></div>
      <div className={atlas.detailContent}>
        <div className={atlas.eventTitle}><h2>{stage.title}</h2></div>
        <p className={atlas.eventDescription}>{stage.detail}</p>
        <p className={atlas.eventDescription}>청군이 지나온 지역은 사선으로 남고 현재 전선은 붉게 표시됩니다. 육상 침입 범위는 행군과 교전 경로를 바탕으로 단순화했습니다. 미니맵의 금색 테두리는 현재 보고 있는 지역입니다.</p>
        <div className={atlas.keywordRow}>{["정묘호란 · 형제 관계","병자호란 · 군신 관계"].map(tag=><span key={tag}>{tag}</span>)}</div>
        <p className={atlas.eventDescription}>청의 원정군은 약 12만 명으로 전해집니다. 남한산성 안의 조선 수비군은 약 1만 3천 명이었습니다.</p>
        <a className={atlas.reference} href={history} target="_blank" rel="noreferrer">우리역사넷 · 병자호란 ↗</a>
        <a className={atlas.reference} href={encyclopedia} target="_blank" rel="noreferrer">한국민족문화대백과사전 · 병자호란 ↗</a>
        {index===3&&<a className={atlas.reference} href="https://encykorea.aks.ac.kr/Article/E0034115" target="_blank" rel="noreferrer">쌍령전투 ↗</a>}
      </div>
    </aside>
  </>;
}
