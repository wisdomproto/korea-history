import {memo} from "react";
import {estimatedLosses,lossPlan,reports,type Conflict} from "./historic-losses";
import css from "./historic-score.module.css";

const siege=["약 13,000명","약 12만 명","조선 · 남한산성 수비군","청 · 원정군 전체"] as const;
export const byungjaForces=[
  siege,siege,siege,
  ["수천 명 추정","약 3,000명","조선 · 경상도 근왕군","청 · 공격 부대"],
  ["2,000명","5,000명","조선 · 광교산 선봉","청 · 공격 주력"],
  ["약 1,000명","약 3만 명","조선 · 강화도 수비군","청 · 강화도 공격군"],
  siege,
] as const;

type Props={war:Conflict;index:number;progress:number;travel:number;forces:readonly [string,string,string,string]};
const fmt=new Intl.NumberFormat("ko-KR");
const sides={imjin:["조선·명","일본군"],byungja:["조선군","청군"]};
export function HistoricScore({war,index,progress,travel,forces}:Props){
  const totals=estimatedLosses(war,index,progress,travel);
  const names=sides[war];
  return <div className={css.overlay} role="group" aria-label="양측 전력과 누적 사상자">
    <div className={css.losses}>
      <b>누적 사상자 <small>모의 · 명</small></b>
      {[1,0].map(i=><div key={i}><span>{names[i]}</span><strong>{fmt.format(totals[i])}</strong></div>)}
      {travel<1&&index>0&&<span className={css.otherFront}>
        {war==="imjin"&&index===12?"울산·사천·순천 포함":war==="byungja"&&index===6?"항복 전 김화 전투":"다른 전선 피해 포함"}
      </span>}
    </div>
    <div className={css.forces}>
      {[0,1].map(i=><div key={i}><span>{forces[i+2]}</span><strong>{forces[i]}</strong></div>)}
    </div>
  </div>;
}

export const LossNotes=memo(function LossNotes({war,index}:{war:Conflict;index:number}){
  return <details className={css.notes}>
    <summary>누적 사상자 모의 계산과 참고 기록</summary>
    <p>지도 왼쪽 위에는 여러 전선의 군인 사망·부상을 장면 순서로 누적한 모의 수치를 표시합니다. 아래에는 해당 장면의 병력이나 함선 수를 표시합니다. 포로와 민간인은 제외했고, 함선 손실을 인원으로 환산하지 않았습니다.</p>
    {war==="imjin"?<>
      <p>최호균의 연구에서 임진왜란과 정유재란의 군별 손실 규모를 참고했습니다. 병력 손실과 사상자의 집계 범위가 달라 시기별 합계를 대략적으로 맞추고 장면별로 나눴습니다. 명량에서 노량으로 이동할 때는 그 사이 육상 전투의 피해도 반영합니다.</p>
      <a href="https://db.history.go.kr/download.do?fileName=kn_089_0020.pdf&levelId=kn_089_0020#page=10" target="_blank" rel="noreferrer">국사편찬위원회 · 임진·정유왜란기 인명 피해에 대한 계량적 연구, 표 6·7 ↗</a>
      <a href="https://www.korea.kr/news/policyNewsView.do?newsId=65055087" target="_blank" rel="noreferrer">정책브리핑 · 명량 해전 피해 추정 ↗</a>
    </>:<>
      <p>전쟁 전체의 사상자 통계가 부족해 근왕군 규모와 전투 결과를 바탕으로 장면별 피해를 설정했습니다. 삼전도로 이동할 때 김화 전투까지 반영하고 항복 장면에서는 집계를 멈춥니다.</p>
      <a href="https://contents.history.go.kr/data/pdf/nh/nh_029_0030.pdf#page=74" target="_blank" rel="noreferrer">우리역사넷 · 신편 한국사 29권, 각 도 근왕군의 활동 ↗</a>
    </>}
    <table>
      <caption>구간별 모의 사상자 증가분(명) · {sides[war].join(" / ")}</caption>
      <thead><tr><th>전황</th><th>장면 사이</th><th>장면 안</th></tr></thead>
      <tbody>{lossPlan[war].map(({label,between,action},i)=><tr key={label} aria-current={index===i?"step":undefined}>
        <th scope="row">{label}</th>
        {[between,action].map(([blue,red],j)=><td key={j}><span>{fmt.format(blue)}</span> / <span>{fmt.format(red)}</span></td>)}
      </tr>)}</tbody>
    </table>
    <p>아래는 일부 전투의 기록과 추정치입니다. 위 모의 누계에 중복해서 더하지 않습니다.</p>
    {reports[war].map(([, , ,note,href])=><a key={note} href={href} target="_blank" rel="noreferrer">{note} ↗</a>)}
    {war==="byungja"&&<>
      <p>개전·포위·항복 장면은 남한산성 수비 규모와 청 원정군 전체를 참고로 표시합니다. 쌍령의 양측 병력은 추정치입니다. 병력은 편성 규모로, 누적 피해를 차감하지 않습니다.</p>
      <a href="https://encykorea.aks.ac.kr/Article/E0023151" target="_blank" rel="noreferrer">한국민족문화대백과사전 · 병자호란 ↗</a>
      <a href="https://memory.library.kr/files/original/7a236c06490cd2311f1e456cc81a88a8.pdf#page=124" target="_blank" rel="noreferrer">경기도메모리 · 쌍령 전투 병력 추정 ↗</a>
      <a href="https://ebook.incheon.go.kr/e-book/access/ecatalogt.jsp?Dir=618&callmode=normal&catimage=&eclang=ko&start=86&um=s" target="_blank" rel="noreferrer">인천광역시사 · 강화도 방어 병력 ↗</a>
    </>}
  </details>;
});
