import Link from "next/link";
import { getAllExams } from "@/lib/data";
import { HomeIcon } from "./HomeIcons";
import styles from "@/app/home.module.css";

export default function RecentHistory() {
  return <section>
    <div className={styles.line}>
      <h2>최근 한능검 기출문제</h2>
      <Link href="/exam">전체 회차 →</Link>
    </div>
    <div className={styles.rounds}>
      {getAllExams().slice(0,5).map(({exam,questions},i) =>
        <Link key={exam.examNumber} href={`/exam/${exam.examNumber}/1`} aria-label={`한능검 ${exam.examNumber}회 ${questions.length}문항 풀기`}>
          <i aria-hidden="true"/><HomeIcon name="play"/>
          <b>{exam.examNumber}회</b>{!i && <small>최신</small>}
          <span>{exam.examDate?.endsWith("-01-01") ? `${exam.examDate.slice(0,4)}년 · ${questions.length}문항` : exam.examDate?.replaceAll("-",". ")}</span>
        </Link>)}
    </div>
  </section>;
}
