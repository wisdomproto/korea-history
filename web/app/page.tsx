import drivingBank from "@/lib/driving-bank.json";
import { NotebookBuddy } from "@/components/HomeIcons";
import ExamArt from "@/components/ExamArt";
import styles from "./home.module.css";
import { Metadata } from "next";
import Link from "next/link";
import LaunchNotice from "@/components/LaunchNotice";
import { getAllExamTypes } from "@/lib/exam-types";
import { contentOverview, fmt } from "@/lib/home-content";
import { HistorySection, CivilSection, CertificateSection, DrivingSection } from "@/components/HomeCategorySections";

const title = "기출노트 — 한능검 기출문제 무료 풀이와 요약노트 | 9급 공무원·자격증";
const description = "한능검, 9급 공무원, 자격증 기출문제와 요약노트, 무료 운전면허 필기 모의고사. 기출 훈련, 선지별 해설, 빈칸 도전, 역사 지도와 사료를 한곳에서 만나세요.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ["기출노트","한능검 기출문제","한능검 요약노트","9급 공무원 기출문제","자격증 기출"],
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "기출노트", type: "website" },
};

export default function HomePage() {
  const content=contentOverview();
  return (
    <>
      <LaunchNotice />
      <div className={styles.hub}>
        <div className={styles.overview}>
          <div className={styles.intro}>
            <div>
              <h1>시험공부, <span>기출노트</span>에서 시작하세요.</h1>
              <p>기출로 실전 감각을 익히고, 요약노트와 빈칸 도전으로 합격을 준비하세요.</p>
            </div>
            <NotebookBuddy/>
          </div>
          <div className={styles.overviewStats}>
            <div><strong>{fmt(content.totalExams)}</strong><span>등록 시험</span></div>
            <div><strong>{fmt(content.totalQuestions)}</strong><span>보유 기출문항</span></div>
            <div><strong>{Math.floor(content.totalCards/100000)*10}만+</strong><span>요약 학습 항목</span></div>
          </div>
          <p className={styles.countNote}>기출문항은 시험별 문제은행 합계 기준이며, 중복 문항이 포함될 수 있습니다.</p>
        </div>

        <div className={styles.categoryCards}>
          <section className={styles.historyCard}>
            <div className={styles.categoryArt}><ExamArt history/></div>
            <h2>한능검</h2>
            <p>한 권처럼 정리된 한국사</p>
            <strong>{fmt(content.historyQuestions)}<small> 문항</small></strong>
            <span className={styles.cardHint}>{content.historyNotes}개 단원 · 역사 지도 · 사료</span>
            <Link href="/한능검" className={styles.categoryButton}>한능검 둘러보기 <span>→</span></Link>
          </section>
          <section className={styles.civilCard}>
            <div className={styles.categoryArt}><ExamArt/></div>
            <h2>9급 공무원</h2>
            <p>직렬별 기출과 통합 요약노트</p>
            <strong>{fmt(content.civil.questions)}<small> 문항</small></strong>
            <span className={styles.cardHint}>공무원 전체 · {fmt(content.civil.drills)}개 빈칸</span>
            <Link href="/9급-공무원" className={styles.categoryButton}>공무원 시험 선택 <span>→</span></Link>
          </section>
          <section className={styles.certCard}>
            <div className={styles.categoryArt}><NotebookBuddy theme="cert"/></div>
            <h2>자격증</h2>
            <p>준비하는 시험을 한곳에서</p>
            <strong>{fmt(content.cert.entries.length)}<small> 개 시험</small></strong>
            <span className={styles.cardHint}>{fmt(content.cert.questions)}개 기출문항</span>
            <Link href="/certificates" className={styles.categoryButton}>자격증 시험 선택 <span>→</span></Link>
          </section>
          <section className={styles.drivingCard}>
            <div className={`${styles.categoryArt} ${styles.drivingArt}`} aria-hidden="true">🚘</div>
            <h2>운전면허</h2>
            <p>필기시험 실전 연습</p>
            <strong>{fmt(drivingBank.questionCount)}<small> 문항</small></strong>
            <span className={styles.cardHint}>공식 문제은행 · 전 기능 무료</span>
            <Link href="/운전면허" className={styles.categoryButton}>운전면허 공부하기 <span>→</span></Link>
          </section>
        </div>

        <DrivingSection/>
        <HistorySection content={content}/>
        <CivilSection content={content}/>
        <CertificateSection content={content}/>
        <div id="other-exams" className={styles.extraExams}>
          <details><summary>기타 시험 둘러보기</summary>
          <div>{getAllExamTypes().filter(exam=>exam.status==="live" && exam.category!=="civil" && exam.category!=="cert" && !exam.parentExamId && !decodeURIComponent(exam.routes.main).startsWith('/운전면허')).map(exam=><Link key={exam.id} prefetch={false} href={exam.routes.main}>{exam.shortLabel} →</Link>)}</div></details>
        </div>
      </div>
    </>
  );
}
