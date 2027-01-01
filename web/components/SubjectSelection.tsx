import Link from "next/link";
import { HomeIcon } from "@/components/HomeIcons";
import { getAllExams } from "@/lib/data";
import { getNotesIndex } from "@/lib/notes";
import { getNoteForSubjectLabel, getNoteTopicsIndex } from "@/lib/civil-notes";
import { commonCivilFor } from "@/lib/common-civil";
import { archiveStem } from "@/lib/pool-stem";
import { poolFor } from "@/lib/pool-notes";
import { getAutoMeta } from "@/lib/civil-notes-auto";
import type { ExamTypeWithSubjects, ResolvedSubjectRef } from "@/lib/exam-types";
import subjectIndex from "@/lib/subject-card-index.json";
import styles from "./subject-selection.module.css";

type Counts = { questions:number; cards:number; drills:number };
type Section = { id:string; title:string } & Counts;
const index = subjectIndex as { common:Record<string,Counts>; pools:Record<string,Counts>; sections:Record<string,Section[]> };
const fmt = (value:number) => value.toLocaleString("ko-KR");

type Action = {
  label:string;
  detail?:string;
  icon:Parameters<typeof HomeIcon>[0]["name"];
  href?:string;
};

type Card = {
  title:string;
  icon:Parameters<typeof HomeIcon>[0]["name"];
  subtitle?:string;
  actions:Action[];
};

function SubjectTile({card}:{card:Card}) {
  return <article className={styles.card}>
    <div className={styles.cardHeading}>
      <span className={styles.icon}><HomeIcon name={card.icon}/></span>
      <div className={styles.cardTitle}>
        <h3>{card.title}</h3>
        {card.subtitle && <small>{card.subtitle}</small>}
      </div>
    </div>
    <div className={styles.actions}>
      {card.actions.map((action,i) => {
        const body=<><span className={styles.actionLabel}><HomeIcon name={action.icon}/>{action.label}</span><strong>{action.detail ?? (action.href ? "바로 보기" : "준비 중")}</strong></>;
        return action.href
          ? <Link href={action.href} prefetch={false} key={i} className={styles.action} data-primary={i===0} aria-label={card.title+" "+action.label+(action.detail ? " "+action.detail : "")}>{body}</Link>
          : <div key={i} className={styles.action} data-disabled="true">{body}</div>;
      })}
    </div>
  </article>;
}

async function makeSubject(exam:ExamTypeWithSubjects, ref:ResolvedSubjectRef, optional:boolean) {
  const {subject}=ref;
  const live=ref.status==="live";
  const base=exam.routes.main+"/"+encodeURIComponent(subject.slug);
  if(subject.id==="korean-history"){
    const count=getAllExams().reduce((sum,item)=>sum+item.questions.length,0);
    const notes=getNotesIndex();
    return {card:{
      title:subject.label,icon:"map",subtitle:"한능검 공통 학습",
      actions:[
        {label:"기출문제",detail:fmt(count)+"문항",icon:"quiz",href:"/exam"},
        {label:"요약노트",detail:fmt(notes.length)+"단원",icon:"book",href:"/notes"},
        {label:"빈칸 도전",icon:"pencil",href:notes[0]?"/notes/"+notes[0].id+"?view=board":undefined},
      ],
    } satisfies Card,sections:[] as Section[]};
  }
  const stem=archiveStem(exam.slug,subject.id,ref.stem??subject.questionPool?.stem);
  const pool=poolFor(stem);
  const manual=getNoteForSubjectLabel(subject.label);
  const common=exam.category==="civil"&&pool?commonCivilFor(stem):undefined;
  const shared=common?index.common[common.id]:undefined;
  // The exam's question count stays specific to this exam; shared note counts
  // are from the same deduplicated pool that the notebook displays.
  const source=stem?index.pools[stem]:undefined;
  const notes=common?shared?.cards:source?.cards??pool?.cards;
  const drills=common?shared?.drills:source?.drills;
  const sections=exam.category==="cert"&&stem&&pool?index.sections[stem]??[]:[];
  const noteUrl=base+"/notes";
  const summary=noteUrl+(sections.length?"?view=summary&section=all":"?view=summary");
  const blank=noteUrl+(sections.length?"?view=blank&section=all":"?view=blank");
  const auto=pool||manual||!stem?null:await getAutoMeta(stem);
  const hasNotes=!!pool||!!manual||!!auto?.topics;
  const card:Card={
    title:subject.label,icon:"book",subtitle:common?"공통 과목 통합 학습":optional&&exam.category==="civil"?"선택 과목":undefined,
    actions:[
      {label:"기출문제",icon:"quiz",detail:pool?fmt(pool.questions)+"문항":undefined,href:live?base+"/exam":undefined},
      {label:auto?.topics?"학습가이드":"요약노트",icon:"book",detail:notes!==undefined?fmt(notes)+"항목":manual?fmt(getNoteTopicsIndex(manual.slug).length)+"단원":auto?.topics?fmt(auto.topics)+"단원":undefined,href:hasNotes?summary:undefined},
      {label:"빈칸 도전",icon:"pencil",detail:drills!==undefined?fmt(drills)+"개":undefined,href:pool&&drills!==0?blank:undefined},
    ],
  };
  return {card,sections,noteUrl};
}

export default async function SubjectSelection({exam}:{exam:ExamTypeWithSubjects}) {
  const refs=[...exam.subjects.required.map(ref=>({ref,optional:false})),
    ...exam.subjects.selectable.filter(ref=>exam.slug!=="9급-국가직-일반행정"||["admin-law","admin-science"].includes(ref.subject.id)).map(ref=>({ref,optional:true}))];
  const unique=[...new Map(refs.map(item=>[item.ref.subject.id,item])).values()];
  if(!unique.length)return null;
  const cards=await Promise.all(unique.map(({ref,optional})=>makeSubject(exam,ref,optional)));
  const ordinary=cards.filter(({sections})=>!sections.length);
  const combined=cards.filter(({sections})=>sections.length);
  return <section id="exam-subjects" className={styles.panel}>
    <div className={styles.heading}>
      <div><h2>시험 과목</h2><p>과목별 기출문제와 요약노트, 빈칸 도전을 골라 학습하세요.</p></div>
      <span>{fmt(ordinary.length+combined.reduce((sum,item)=>sum+item.sections.length,0))}개 과목</span>
    </div>
    <div className={styles.mobileRecords}><Link href={exam.routes.main+"/wrong-answers"}><HomeIcon name="pencil"/> 전체 오답노트</Link><Link href={exam.routes.main+"/my-record"}><HomeIcon name="grid"/> 내 기록</Link></div>
    {!!ordinary.length && <div className={styles.grid}>{ordinary.map(({card})=><SubjectTile key={card.title} card={card}/>)}</div>}
    {combined.map(({card,sections,noteUrl})=><div key={card.title} className={styles.group}>
      <div className={styles.groupHeading}>
        <div><h3>{card.title}</h3><small>{sections.length}개 세부 과목 · {card.actions[0].detail ?? "보유 기출"}</small></div>
        <div className={styles.groupLinks}>
          {card.actions.filter(action=>action.href).map(action=><Link key={action.label} href={action.href!} prefetch={false}><HomeIcon name={action.icon}/>전체 {action.label}</Link>)}
        </div>
      </div>
      <div className={styles.grid}>{sections.map(section=>{
        const query=(view:string)=>noteUrl+"?section="+section.id+"&view="+view;
        return <SubjectTile key={section.id} card={{
          title:section.title,icon:"book",
          actions:[
            {label:"기출 훈련",icon:"quiz",detail:fmt(section.questions)+"문항",href:section.questions?query("quiz"):undefined},
            {label:"요약노트",icon:"book",detail:fmt(section.cards)+"항목",href:section.cards?query("summary"):undefined},
            {label:"빈칸 도전",icon:"pencil",detail:fmt(section.drills)+"개",href:section.drills?query("blank"):undefined},
          ],
        }}/>;
      })}</div>
    </div>)}
    {!!combined.length && <p className={styles.caption}>과목별 기출 훈련은 요약노트에서 해당 과목을 선택해 풀이합니다. 전체 기출문제는 회차별로 이용할 수 있습니다.</p>}
  </section>;
}
