import Link from "next/link";
import styles from "./question-page.module.css";

export default function QuestionPageFrame({ children, prev, next, list, finish }: {
  children: React.ReactNode;
  prev?: string;
  next?: string;
  list: string;
  finish?: string;
}) {
  return <div className={styles.page}>
    {children}
    <nav aria-label="하단 문제 이동" className={styles.footer}>
      {prev ? <Link className={styles.previous} href={prev}>‹ 이전 문제</Link> : <span className={styles.disabled}>‹ 이전 문제</span>}
      <Link className={styles.rounds} href={list}>전체 회차</Link>
      <Link className={styles.next} href={next ?? finish ?? list}>{next?"다음 문제 ›":finish?"결과 보기 ›":"전체 회차 ›"}</Link>
    </nav>
  </div>;
}
