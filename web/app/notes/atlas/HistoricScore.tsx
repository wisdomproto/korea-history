import {recordedLosses,reports,type Conflict} from "./historic-losses";
import css from "./historic-score.module.css";

const siege=["약 13,000명","약 12만 명","조선 · 남한산성 수비군","청 · 원정군 전체"] as const;
export const byungjaForces=[
  siege,siege,siege,
  ["수천 명 추정","약 3,000명","조선 · 경상도 근왕군","청 · 공격 부대"],
  ["2,000명","5,000명","조선 · 광교산 선봉","청 · 공격 주력"],
  ["약 1,000명","약 3만 명","조선 · 강화도 수비군","청 · 강화도 공격군"],
  siege,
] as const;

type Props={war:Conflict;index:number;progress:number;forces:readonly [string,string,string,string]};
const fmt=new Intl.NumberFormat("ko-KR");
export function HistoricScore({war,index,progress,forces}:Props){
  const totals=recordedLosses(war,index,progress);
  const names=war==="imjin"?["조선·명","일본군"]:["조선군","청군"];
  return <div className={css.overlay} role="group" aria-label="양측 전력과 누적 사상자">
    <div className={css.losses}>
      <b>누적 사상자 <small>일부 기록 · 명</small></b>
      {[1,0].map(i=><div key={i}><span>{names[i]}</span><strong>{totals[i]?fmt.format(totals[i]):"—"}</strong></div>)}
    </div>
    <div className={css.forces}>
      {[0,1].map(i=><div key={i}><span>{forces[i+2]}</span><strong>{forces[i]}</strong></div>)}
    </div>
  </div>;
}

export function LossNotes({war}:{war:Conflict}){
  return <details className={css.notes}>
    <summary>누적 사상자 집계 범위와 출처</summary>
    <p>아래 기록만 장면 순서로 합산한 값입니다. 전쟁 전체 피해는 알 수 없습니다. 일부 전투는 이름이 확인된 전사자만 포함하며, 숫자가 그대로이거나 ‘—’인 경우에도 피해가 있었을 수 있습니다. 함선 손실과 포로는 제외했습니다.</p>
    {reports[war].map(([,b,r,note,href])=><a key={note} href={href} target="_blank" rel="noreferrer">{note} · {b?"조선 +"+fmt.format(b):""} {r?(war==="imjin"?"일본":"청")+" +"+fmt.format(r):""} ↗</a>)}
    {war==="byungja"&&<>
      <p>개전·포위·항복 장면은 남한산성 수비 규모와 청 원정군 전체를 참고로 표시합니다. 쌍령의 양측 병력은 추정치입니다. 병력은 편성 규모로, 누적 피해를 차감하지 않습니다.</p>
      <a href="https://encykorea.aks.ac.kr/Article/E0023151" target="_blank" rel="noreferrer">한국민족문화대백과사전 · 병자호란 ↗</a>
      <a href="https://memory.library.kr/files/original/7a236c06490cd2311f1e456cc81a88a8.pdf#page=124" target="_blank" rel="noreferrer">경기도메모리 · 쌍령 전투 병력 추정 ↗</a>
      <a href="https://ebook.incheon.go.kr/e-book/access/ecatalogt.jsp?Dir=618&callmode=normal&catimage=&eclang=ko&start=86&um=s" target="_blank" rel="noreferrer">인천광역시사 · 강화도 방어 병력 ↗</a>
    </>}
  </details>;
}
