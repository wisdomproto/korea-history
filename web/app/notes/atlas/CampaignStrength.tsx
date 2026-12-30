import {HistoricScore,LossNotes} from "./HistoricScore";
import css from "./campaign-film.module.css";
import {campaignLosses, lossProgress, remainingStrength} from "./campaign-losses";

type Strength = {value:string;scope:string};
type RecordInfo = {title:string;blue:Strength;red:Strength;note:string;sources:{name:string;url:string}[]};
const encyclopedia = (id:string,name:string)=>({name,url:`https://encykorea.aks.ac.kr/Article/${id}`});
const history = {name:"한국민족문화대백과사전 · 임진왜란",url:"https://encykorea.aks.ac.kr/Article/E0047674"};

// These are the reported participating forces, dispatch totals or specific
// local contingents. Scope is mandatory when the figures are not comparable.
const records: Record<number,RecordInfo> = {
  0:{title:"부산진 전투",blue:{value:"약 1,000명",scope:"부산진성 수비 병력"},red:{value:"18,700명",scope:"고니시 선봉 제1군"},note:"부산진성의 수비 병력과 일본의 첫 상륙 부대 규모를 비교한 수치입니다. 동래성 병력은 포함하지 않았습니다.",sources:[{name:"부산시보",url:"https://www.busan.go.kr/news/totalnews01/view?curPage=6&dataNo=60650"},history]},
  1:{title:"탄금대·충주 전투",blue:{value:"8,000여 명",scope:"신립군 집결 병력"},red:{value:"18,700명",scope:"고니시 제1군 출정 규모"},note:"일본군 수치는 제1군의 최초 편제 인원입니다. 충주에서의 실제 교전 인원과는 차이가 있을 수 있습니다.",sources:[history,{name:"실록위키 · 충주지패",url:"https://dh.aks.ac.kr/sillokwiki/index.php/%EC%B6%A9%EC%A3%BC%EC%A7%80%ED%8C%A8%28%E5%BF%A0%E5%B7%9E%E4%B9%8B%E6%95%97%29"}]},
  2:{title:"북상과 평양성 함락",blue:{value:"3,000~4,000명",scope:"평양성 군민 · 민간인 포함"},red:{value:"41,500명",scope:"일본 제1·2군 최초 편제"},note:"평양성에 남아 있던 군사와 백성의 합계와, 고니시 제1군 18,700명·가토 제2군 22,800명의 출정 당시 규모입니다. 전선 전체 병력의 직접 비교는 아닙니다.",sources:[encyclopedia("E0060006","한국민족문화대백과사전 · 평양전투"),{name:"동북아역사재단",url:"https://contents.nahf.or.kr/item/level.do?levelId=edeah.d_0004_0010_0040_0020"}]},
  3:{title:"제2차 금산 전투",blue:{value:"약 1,500명",scope:"조헌 의병 700여 · 영규 승군 800명"},red:{value:"미확인",scope:"금산 일본군 실제 투입 병력"},note:"조헌 및 영규가 함께 싸운 제2차 금산 전투의 규모입니다. 다른 의병 부대까지 합산하지 않았습니다.",sources:[encyclopedia("E0007820","한국민족문화대백과사전 · 금산전투"),encyclopedia("E0024921","한국민족문화대백과사전 · 불교")]},
  4:{title:"옥포 해전",blue:{value:"28척",scope:"판옥선 · 전체 출전 선단 91척"},red:{value:"30여 척",scope:"옥포에 있던 일본 함선"},note:"조선 수군의 전체 91척에는 판옥선 28척, 협선 17척, 포작선 46척이 포함됩니다. 일본 수군은 옥포 해역에 있던 함선 규모입니다.",sources:[{name:"우리역사넷 · 해전과 수군 활동",url:"https://contents.history.go.kr/front/nh/view.do?levelId=nh_029_0020_0050_0020"},encyclopedia("E0038825","한국민족문화대백과사전 · 옥포해전")]},
  5:{title:"한산도 대첩",blue:{value:"55척",scope:"조선 삼도 연합 수군의 전선"},red:{value:"73척",scope:"와키자카 함대의 선박"},note:"조선 수군 전선의 총수와 일본 수군 대선 36척·중선 24척·소선 13척을 합한 수치입니다.",sources:[encyclopedia("E0061676","한국민족문화대백과사전 · 한산도대첩")]},
  6:{title:"제1차 진주성 전투",blue:{value:"3,800여 명",scope:"성내 수비군 · 외부 지원군 4~5천 명"},red:{value:"약 2~3만 명",scope:"진주성을 공격한 일본군"},note:"성 안의 병력과 외곽 지원군을 구별한 국립진주박물관 전시 자료의 수치입니다.",sources:[{name:"국립진주박물관 · 진주성전투 특별전",url:"https://jinju.museum.go.kr/kor/html/sub02/0202.html?mng_no=40&mode=V"}]},
  7:{title:"평양성 탈환",blue:{value:"약 48,000명",scope:"명군 4만 + 조선군 8천"},red:{value:"약 15,000명",scope:"평양성의 일본군"},note:"국사편찬위원회 『신편 한국사』의 제4차 평양성 전투 수치입니다. 명군의 출병 인원과 실전 인원에 관한 다른 기록도 있습니다.",sources:[{name:"우리역사넷 · 조·명군의 반격",url:"https://contents.history.go.kr/front/nh/print.do?levelId=nh_029_0020_0020_0050_0020&whereStr="}]},
  8:{title:"행주 대첩",blue:{value:"2,300명",scope:"행주산성 수비군 · 행주대첩비 기록"},red:{value:"약 30,000명",scope:"행주산성 공격 병력"},note:"국가유산진흥원 해설과 행주대첩비 기록을 기준으로 표시합니다.",sources:[{name:"국가유산진흥원 · 고양 행주산성",url:"https://uci.k-heritage.tv/resolver/I801%3A1501001-001-V00364"},encyclopedia("E0007022","한국민족문화대백과사전 · 권율")]},
  9:{title:"제2차 진주성 전투",blue:{value:"5,000여 명",scope:"진주성 수비 병력"},red:{value:"약 10만 명",scope:"진주성 공격 병력"},note:"국립진주박물관의 2021년 설명 기준입니다. 연구에 따라 조선군 4천~5,800여 명, 일본군 9만 3천여 명으로 추정되기도 합니다. 성내 피란민은 병력에 포함하지 않았습니다.",sources:[{name:"국립진주박물관 · 제2차 진주성전투",url:"https://jinju.museum.go.kr/convert/preview/1623117712614/index.html"},{name:"군사사 연구 · 제2차 진주성 전투",url:"https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002751595"}]},
  10:{title:"칠천량 해전",blue:{value:"160여 척",scope:"원균의 삼도 수군 출전 시점"},red:{value:"약 600척",scope:"7월 초 부산 입항 선단 보고"},note:"일본군의 칠천량 해전 직접 투입 함선 수는 불확실합니다. 부산에 입항한 선단과 조선군 출전 당시 함선이므로 실제 교전 함선과 동일하지 않습니다.",sources:[encyclopedia("E0058551","한국민족문화대백과사전 · 칠천량해전"),{name:"국사편찬위원회 · 한국사 총설 DB",url:"https://db.history.go.kr/common/front.do?elName=commentary&elType=%EC%97%B0%ED%91%9C%ED%95%B4%EC%84%A4&era=diachronic&frontTitle=%EC%97%B0%ED%91%9C%ED%95%B4%EC%84%A4&levelId=ch_012"},{name:"한국민족문화대백과사전 · 정유재란",url:"https://encykorea.aks.ac.kr/Article/E0050692"}]},
  11:{title:"명량 대첩",blue:{value:"13척",scope:"조선 수군 전선"},red:{value:"133척",scope:"일본 함대의 공격 전선"},note:"국가기록원의 『조선왕조실록』 해설 기준입니다. 조선 수군의 전선 12척이라는 기록도 있으며 초탐선 32척은 전선 수에 포함하지 않았습니다.",sources:[{name:"국가기록원 · 조선의 대외관계 변화",url:"https://theme.archives.go.kr/next/sillok/sub3_2.do"},encyclopedia("E0044900","한국민족문화대백과사전 · 이순신")]},
  12:{title:"노량 해전",blue:{value:"약 370척",scope:"조선 판옥선 70여 + 명 병선 300여"},red:{value:"500여 척",scope:"일본 구원 함대"},note:"조명 연합군 수치는 2023년 군사사 연구의 추정치로 판옥선과 명나라 병선을 합산했습니다. 조선 수군 보조선 등의 총수와는 구별됩니다.",sources:[{name:"군사(2023) · 노량해전의 조명연합수군 규모",url:"https://journal.kci.go.kr/imhc/archive/articlePdf?artiId=ART002939312#page=30"},{name:"국립중앙도서관 · 노량해전",url:"https://www.nl.go.kr/NL/contents/N20103000000.do?schIdSub=CO0000004149&schM=contView"}]},
};

function forceValue(index:number,side:"B"|"R",strength:Strength,progress:number){
  const loss=campaignLosses[index]?.[side];
  if(!loss||!lossProgress(progress))return strength.value;
  if(progress>=1&&loss.finalLabel)return loss.finalLabel;
  return (loss.approximate?"약 ":"")+remainingStrength(loss,progress).toLocaleString("ko-KR")+loss.unit;
}

export function ImjinScore({index,progress,travel}:{index:number;progress:number;travel:number}){
  const {blue,red}=records[index];
  const ally=index===7||index===12?"조명 연합군":index===2?"평양 군민":index===4?"조선 판옥선":"조선군";
  const enemy=index===10?"일본 입항 선단":index===1||index===2?"일본 출정 병력":"일본군";
  return <HistoricScore war="imjin" index={index} progress={progress} travel={travel} forces={[
    forceValue(index,"B",blue,progress),forceValue(index,"R",red,progress),ally,enemy,
  ]}/>;
}

function StrengthCard({index,side,strength,progress}:{index:number;side:"B"|"R";strength:Strength;progress:number}){
  const loss=campaignLosses[index]?.[side];
  const fraction=lossProgress(progress);
  const changing=!!loss&&fraction>0;
  const value=forceValue(index,side,strength,progress);
  const retained=loss?100*(1-(1-loss.remaining/loss.initial)*fraction):100;
  return <article className={side==="B"?css.blueStrength:css.redStrength}>
    <span>{side==="R"?"일본군":index===7||index===12?"조명 연합군":"조선군"}</span><strong>{value}</strong>
    <small>{changing?`전투 전 ${strength.value} · 기록상 전력 변화`:strength.scope}</small>
    <div className={css.lossTrack} aria-hidden="true"><div style={{width:`${retained}%`}}/></div>
    <small className={css.lossNote}>{loss?(changing?loss.summary:"전투 피해 기록 있음"):"전체 피해 수치 미확인"}</small>
  </article>;
}

export default function CampaignStrength({index,progress}:{index:number;progress:number}){
  const record=records[index];
  return <section className={css.strength} aria-label={`${record.title} 양측 전력 규모`}>
    <details className={css.strengthSource} key={index}>
      <summary><span>{record.title} · 병력과 함선</span><span>수치 근거 ▾</span></summary>
      <div className={css.strengthCards}>
      <StrengthCard index={index} side="B" strength={record.blue} progress={progress}/>
      <StrengthCard index={index} side="R" strength={record.red} progress={progress}/>
    </div>

      <p>{record.note} 전투 중 숫자와 부대 아이콘의 변화는 전후 기록을 시간에 배분한 개략 연출입니다. 잔여 수치는 알려진 피해 또는 퇴각 기록을 반영한 것으로 실제 생존·전투 가능 규모는 다를 수 있습니다.{[0,7,9].includes(index)&&" 성벽 붕괴와 화재는 함락을 표현한 학습용 시각 연출입니다."}</p>
      <div>{[...record.sources,...(index===8?[encyclopedia("E0062859","한국민족문화대백과사전 · 행주대첩")]:[])].map(source=><a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.name} ↗</a>)}</div>
    </details>
    <LossNotes war="imjin" index={index}/>
  </section>;
}
