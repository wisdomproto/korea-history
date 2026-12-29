import {warCounters} from "./war-counters";
import styles from "./war-numbers.module.css";

type Side = [name:string,strength:string,category:string,losses:string];
type RecordSet = {
  scope:string; blue:Side; red:Side; note:string; article:string;
  extra?:[string,string];
};
const wiki="https://en.wikipedia.org/wiki/";
const records:RecordSet[]=[
  {
    scope:"개전 전날 지상군 · 옹진 전투 피해",
    blue:["국군","96,140","옹진 전사","326"],
    red:["북한군","196,680","옹진 전사 추정","581"],
    note:"병력은 6월 24일 남북 지상군 전체다. 전사자는 옹진 반도 전투에 한정하며 한국 측은 배속 부대와 경찰을 포함한다. 북한군 피해는 한국 측 발표다.",
    article:"Battle_of_Ongjin",extra:["통일연구원 표 II-1","https://repo.kinu.or.kr/bitstream/2015.oak/12882/1/%5B연구총서 21-27%5D 한반도 군비경쟁과 평화정착_최종.pdf#page=48"],
  },
  {
    scope:"낙동강 방어선 병력 · 다부동 전투 피해",
    blue:["국군·유엔군","141,808","미 제1기병사단 사상","약 2,600"],
    red:["북한군","98,000","제3사단 손실","약 5,000"],
    note:"병력은 부산 교두보 방어전 기준이다. 피해는 9월 다부동 전투의 일부 부대만 집계했다. 미군 전사 약 600명과 부상 약 2,000명, 북한군은 전사·포로·탈영을 포함한다.",
    article:"Battle_of_Tabu-dong",extra:["낙동강 방어선 병력",wiki+"Battle_of_Pusan_Perimeter"],
  },
  {
    scope:"인천 상륙 작전 · 보병 병력",
    blue:["상륙군","약 40,000","전사·부상","1,033"],
    red:["북한군","약 6,500","전사","1,350"],
    note:"상륙군 전사 224명과 부상 809명의 합계다. 북한군은 전사자만 제시했다. 상륙 함대는 약 260척으로 집계된다.",
    article:"Battle_of_Inchon",
  },
  {
    scope:"평양 북쪽 영유 전투 · 10월 21~22일",
    blue:["유엔군","약 3,000","전사","49"],
    red:["북한군","약 2,500","전사 추정","1,075"],
    note:"평양 진입 직후 영유에서 벌어진 전투만 집계했다. 북한군 포로 1,200명 이상은 전사자 수에서 제외했다.",
    article:"Battle_of_Yongju",
  },
  {
    scope:"장진호 전투 · 11~12월",
    blue:["유엔군","약 30,000","전사·부상","5,611"],
    red:["중국군","약 120,000","전사·부상","21,366"],
    note:"미국 측 집계는 전사 1,029명과 부상 4,582명, 중국 측 집계는 전사 7,304명과 부상 14,062명이다. 실종과 동상 등 비전투 피해는 제외했다.",
    article:"Battle_of_Chosin_Reservoir",
  },
  {
    scope:"서울 철수 전후 · 일부 부대 집계",
    blue:["미군 중심","136,525","미 24·25사단 피해","481"],
    red:["중국군·북한군","약 170,000","전투 피해 추정","약 8,500"],
    note:"왼쪽 병력은 카투사와 별도 집계된 영국·호주군, 국군을 제외한다. 피해는 1월 1~15일 미군 두 사단에 한정한다. 오른쪽은 중국군 약 5,800명과 북한군 약 2,700명의 전투 피해다. 양측 집계 범위가 다르다.",
    article:"Third_Battle_of_Seoul",
  },
  {
    scope:"지평리 전투 · 1951년 2월",
    blue:["유엔군","4,500","전사·부상","301"],
    red:["중국군","약 25,000","전사·부상 추정","약 5,000"],
    note:"미국 측 기록 기준으로 유엔군 전사 51명과 부상 250명, 중국군 전사 약 2,000명과 부상 약 3,000명이다. 실종자와 포로는 제외했다.",
    article:"Battle_of_Chipyong-ni",
  },
  {
    scope:"정전 직전 금성 전투 · 1953년 7월",
    blue:["국군·미군","약 187,000","국군 전사·부상","10,237"],
    red:["중국군","약 240,000","전사·부상","21,578"],
    note:"병력은 전투 병력 기준이다. 국군 전사 2,689명과 부상 7,548명, 중국 측 집계 전사 9,187명과 부상 12,391명이다. 미군 전사 305명과 국군 실종 4,136명은 왼쪽 피해 수에 포함하지 않았다.",
    article:"Battle_of_Kumsong",
  },
];

const archive="https://theme.archives.go.kr/next/625/more/statistics.do";
const forces="https://repo.kinu.or.kr/bitstream/2015.oak/12882/1/%5B연구총서 21-27%5D 한반도 군비경쟁과 평화정착_최종.pdf#page=51";

const integer=new Intl.NumberFormat("ko-KR");
export function WarNumbers({index,progress}:{index:number;progress:number}){
  const row=records[index];
  const counters=warCounters(index,progress);
  const names=[index===0?"국군":"국군·유엔군",index<4?"북한군":"북한군·중국군"];
  return <section className={styles.panel} aria-label="병력과 인명 피해">
    <div className={styles.scope}><strong>전황 시뮬레이션 · 모의 수치</strong><span>단위 · 명</span></div>
    <div className={styles.pair}>
      {counters.map(({strength,loss,direction},i)=>
        <div className={styles.side} key={i}>
          <span>{names[i]} 병력</span>
          <b><small aria-hidden="true">{direction>0?"▲":direction<0?"▼":""}</small>{integer.format(strength)}</b>
          <span>누적 사상자</span><strong>{integer.format(loss)}</strong>
        </div>)}
    </div>
    <div className={styles.balance} aria-hidden="true"><div style={{width:counters[0].fraction*100+"%"}}/></div>
    <details><summary>모의 수치 계산 방식과 실제 병력 기록</summary>
      <p>현재 병력은 증원과 후퇴를 반영한 연출용 숫자다. 아래 표는 외국군을 제외한 남북 병력 기록이다. 두 자료는 범위가 다르다.</p>
      <p>누적 사상자는 사망과 부상을 합쳐 전투 흐름에 따라 배분했다. 실종·포로와 민간인은 제외했다. 시점별 수치는 실제 집계가 아니다.</p>
      <p>정전 기준으로 국군·유엔군은 733,423명, 북한군·중국군은 약 866,000명으로 설정했다. 후자는 북한군 사망·부상 합산 추정치 522,000명과 중국군 전투 사망·부상 추정치 344,000명을 더한 값이다.</p>
      <a href={archive} target="_blank" rel="noreferrer">국가기록원 · 인명 피해 통계 ↗</a>
      <table>
        <thead><tr><th>기준일</th><th>국군</th><th>북한군</th></tr></thead>
        <tbody>
          <tr><th>개전 무렵</th><td>약 10만</td><td>약 20만</td></tr>
          <tr><th>1951년 말</th><td>28.2만</td><td>22.5만</td></tr>
          <tr><th>1952. 11. 1</th><td>46.3만</td><td>19만</td></tr>
          <tr><th>1953. 3. 30</th><td>53.7만</td><td>26만</td></tr>
          <tr><th>1953. 7. 31</th><td>59.1만</td><td>26~27.5만</td></tr>
        </tbody>
      </table>
      <p>단위는 명이다. 1951년 말 국군은 11월 1일, 북한군은 12월 31일 기준이다. 정전 무렵 수치는 협정 체결 나흘 뒤의 집계다.</p>
      <a href={forces} target="_blank" rel="noreferrer">통일연구원 · 남북한 총병력 변화 추이 표 Ⅱ-2 ↗</a>
    </details>
    <details key={index}><summary>별도 전투 통계 · {row.scope}</summary>
      <p>아래 숫자는 일부 전투와 부대의 기록이다. 양측의 집계 범위가 다를 수 있으며 전쟁 전체 피해에 더하지 않는다.</p>
      <div className={styles.pair}>
        {[row.blue,row.red].map(([name,count,kind,loss])=>
          <div className={styles.side} key={name}>
            <span>{name} 병력</span><b>{count}</b>
            <span>{kind}</span><strong>{loss}</strong>
          </div>)}
      </div>
      <p>{row.note}</p>
      <a href={wiki+row.article} target="_blank" rel="noreferrer">영문 위키백과 · 전투 통계와 참고 문헌 ↗</a>
      {row.extra&&<a href={row.extra[1]} target="_blank" rel="noreferrer">{row.extra[0]} ↗</a>}
    </details>
  </section>;
}

export function WarTotals(){
  return <details className={styles.total}>
    <summary>군별 피해와 집계 기준 · 국가기록원</summary>
    <table><thead><tr><th>구분</th><th>사망</th><th>부상</th></tr></thead>
      <tbody>
        <tr><th>국군</th><td>138,418</td><td>450,742</td></tr>
        <tr><th>유엔군</th><td>40,803</td><td>103,460</td></tr>
        <tr><th>북한군</th><td colSpan={2}>사망·부상 합계 약 522,000</td></tr>
        <tr><th>중국군</th><td>135,600</td><td>208,400</td></tr>
      </tbody>
    </table>
    <p>국군·유엔군 사망·부상 733,423명에 실종·포로 42,607명을 포함한 인명 피해는 총 776,030명이다. 이 집계는 민간인을 포함하지 않는다. 북한군은 국가기록원에 실린 미군 자료의 사망·부상 합계 추정치를 사용했다. 중국군은 한국 측이 추정한 전투 손실만 반영했다.</p>
    <a href={archive} target="_blank" rel="noreferrer">국가기록원 · 6·25 전쟁 통계 ↗</a>
  </details>;
}
