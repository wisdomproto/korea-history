"use client";
import Link from "next/link";
import { RecordHeader, RecordMetrics, RecordEmpty, recordStyles as styles } from "./StudyRecordUI";
import ShareButtons from "./ShareButtons";
import AdSlot from "./AdSlot";
import PdfPromo from "./PdfPromo";

export type ResultStats = { total:number; correct:number; wrong:number; wrongByEra:Record<string,number> };
export default function ResultCards({title,eyebrow,stats,questionTotal,firstHref,listHref,wrongHref,recordHref,history}:{title:string;eyebrow:string;stats:ResultStats|null;questionTotal:number;firstHref:string;listHref:string;wrongHref:string;recordHref:string;history?:boolean}) {
  const percentage=stats?.total?Math.round(stats.correct/stats.total*100):0;
  const incomplete=!!stats && stats.total<questionTotal;
  return <div className={styles.page}>
    <RecordHeader title={title} eyebrow={eyebrow} subtitle={stats?.total?`${stats.total}문항 채점 완료 · ${Math.max(0,questionTotal-stats.total)}문항 미풀이`:"풀이한 문항의 결과를 확인하세요."} action={{label:"전체 회차",href:listHref}}/>
    {!stats?<p className={styles.subtle}>결과 불러오는 중…</p>:!stats.total?<RecordEmpty title="아직 채점한 문항이 없어요" description="기출문제를 풀고 정답을 확인하면 결과가 표시됩니다." href={firstHref}/>:<>
      <RecordMetrics items={[{label:"풀이한 문항",value:`${stats.total} / ${questionTotal}`},{label:"정답",value:stats.correct,tone:"correct"},{label:"오답",value:stats.wrong,tone:"wrong"},{label:"미풀이",value:Math.max(0,questionTotal-stats.total)}]}/>
      <section className={styles.panel}><div className={styles.scoreRow}><div><h2>정답률</h2><p className={styles.subtle}>{incomplete?"현재 채점한 문항 기준":"전체 회차 풀이 완료"}</p></div><strong className={styles.score}>{percentage}%</strong></div><div className={styles.bar}><span style={{width:percentage+"%"}}/></div></section>
      {history&&stats.wrong>0&&Object.keys(stats.wrongByEra).length>0&&<section className={styles.panel}><h2>시대별 오답 분포</h2><div className="space-y-3">{Object.entries(stats.wrongByEra).sort((a,b)=>b[1]-a[1]).map(([era,count])=><div key={era}><div className="flex justify-between text-sm font-bold mb-1"><span>{era}</span><span className="text-rose-700">{count}문항</span></div><div className={styles.bar}><span style={{width:`${count/stats.wrong*100}%`,background:"#b33450"}}/></div></div>)}</div></section>}
      <div className={styles.actions}>{stats.wrong>0&&<Link className={styles.primary} href={wrongHref}>오답 복습</Link>}<Link className={styles.secondary} href={firstHref}>다시 풀기</Link><Link className={styles.secondary} href={recordHref}>내 기록</Link></div>
      <div className="flex justify-center"><ShareButtons title={`${title} · 정답률 ${percentage}%`} description={`${stats.total}문항 중 ${stats.correct}문항 정답 | 기출노트`} buttonText="나도 풀어보기"/></div>
    </>}
    <AdSlot size="rectangle" slot={process.env.NEXT_PUBLIC_AD_SLOT_RESULT}/><PdfPromo/>
  </div>;
}
