import Link from "next/link";
import { getCivilNoteIndex, getNoteTopicsIndex } from "@/lib/civil-notes";
import styles from "@/app/home.module.css";

const majors = [
  ["korean", "국어"], ["english", "영어"], ["admin-law", "행정법"], ["admin-pa", "행정학"],
];
const civil = new Set(["criminal-law","criminal-procedure","accounting","tax-law","corrections","social-welfare","education","international-law","customs-law","constitution"]);

export default function CivilNotesSection({directory = false}: {directory?: boolean}) {
  const notes = getCivilNoteIndex();
  const remaining = notes.filter(n => !majors.some(([slug]) => slug === n.slug));
  return <section className={styles.notes}>
    {directory ? <>
      <Link className={styles.back} href="/">← 기출노트 홈</Link>
      <h1>공무원 요약노트</h1>
      <p>일반행정 4과목의 핵심 개념을 빈칸으로 복습하고, 같은 단원에 나온 국가직 기출을 풀어보세요.</p>
    </> : null}
    <div className={styles.line}>
      <h2>{directory ? "9급 국가직 일반행정" : "공무원 요약노트"}</h2>
      <Link href={directory ? "/9급-국가직-일반행정" : "/civil-notes"}>{directory ? "기출문제" : "전체 과목"} →</Link>
    </div>
    <div className={styles.subjects}>
      {majors.map(([slug,subject],idx) => {
        const note = notes.find(n=>n.slug === slug);
        if (!note) return null;
        const topics = getNoteTopicsIndex(slug);
        const href = `/9급-국가직-일반행정/${subject}/notes`;
        return <article key={slug}>
          <Link href={href} className={styles.noteLink} prefetch={false}>
            <span aria-hidden="true">{["가","Aa","§","政"][idx]}</span>
            <strong>{note.subject}</strong>
            <small>{topics.length + Number(slug==="korean" || slug==="admin-law")}단원</small>
          </Link>
          {directory && <div className={styles.topics}>
            {topics.slice(0,3).map(t=><Link key={t.topicId} prefetch={false} href={href+"#topic-"+t.topicId}>{t.title.replace(/\s*출제\s*\d+회.*$/,"")}</Link>)}
            <Link className={styles.more} href={href} prefetch={false}>전체 단원 보기 →</Link>
          </div>}
        </article>;
      })}
    </div>
    {directory && [true,false].map(isCivil=><section key={String(isCivil)}>
      <h2 className={styles.line}>{isCivil ? "다른 공무원 과목" : "자격증 요약노트"}</h2>
      <div className={styles.subjects}>
        {remaining.filter(n=>civil.has(n.slug)===isCivil).map(n=><Link className={styles.noteLink} href={`/civil-notes/${n.slug}`} key={n.slug} prefetch={false}>
          <strong>{n.subject}</strong><small>{n.topics}단원</small>
        </Link>)}
      </div>
    </section>)}
  </section>;
}
