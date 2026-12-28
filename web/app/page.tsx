import PdfPromo from "@/components/PdfPromo";
import { HomeIcon, NotebookBuddy } from "@/components/HomeIcons";
import ExamArt from "@/components/ExamArt";
import styles from "./home.module.css";
import { Metadata } from "next";
import Link from "next/link";
import RecentHistory from "@/components/RecentHistory";
import LaunchNotice from "@/components/LaunchNotice";
import MultiExamStrip from "@/components/MultiExamStrip";
import NationalPractice from "@/components/NationalPractice";
import OtherExamsSection from "@/components/OtherExamsSection";
import CivilNotesSection from "@/components/CivilNotesSection";

const title = "기출노트 — 한능검 기출문제 무료 풀이와 요약노트 | 9급 공무원·자격증";
const description = "한능검 기출문제와 시대별 요약노트, 국가직 9급 과목별 기출과 선지별 해설을 한곳에서 만나세요. 풀고 틀린 문제는 오답노트로 복습하세요.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ["기출노트","한능검 기출문제","한능검 요약노트","9급 공무원 기출문제","자격증 기출"],
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "기출노트", type: "website" },
};

export default function HomePage() {
  return (
    <>
      <LaunchNotice />
      <div className={styles.hub}>
        <div className={styles.welcome}>
          <NotebookBuddy />
          <h1>오늘도 <span>기출노트</span>로 한 걸음 더.</h1>
          <p>기출문제를 풀고, 헷갈린 개념은 요약노트와 해설로 확인하세요.</p>
        </div>
        <div className={styles.covers}>
          <section>
            <ExamArt history />
            <small>한국사능력검정시험 · 심화</small>
            <h2><Link href="/한능검">한능검 <span>→</span></Link></h2>
            <p>시대별 요약부터 역사 지도까지</p>
            <div>
              <Link href="/exam"><HomeIcon name="quiz"/>회차별 기출</Link>
              <Link href="/notes"><HomeIcon name="note"/>요약노트</Link>
              <Link href="/notes/atlas"><HomeIcon name="map"/>역사 지도</Link>
              <Link href="/study/image-quiz"><HomeIcon name="play"/>사료 이미지 퀴즈</Link>
            </div>
          </section>
          <section>
            <ExamArt />
            <small>국가공무원 공개경쟁채용</small>
            <h2><Link href="/9급-국가직-일반행정">9급 국가직 <span>→</span></Link></h2>
            <p>일반행정 4과목 기출과 선지별 해설</p>
            <div>
              <Link href="/9급-국가직-일반행정"><HomeIcon name="pencil"/>일반행정 기출</Link>
              <Link href="/civil-notes"><HomeIcon name="book"/>공무원 노트</Link>
              <Link href="/9급-국가직"><HomeIcon name="grid"/>다른 직렬</Link>
            </div>
          </section>
        </div>
        <PdfPromo className="mt-6" />
        <RecentHistory />
        <div className={styles.practice}><NationalPractice /></div>
        <CivilNotesSection />
      </div>
      <MultiExamStrip />
      <OtherExamsSection currentExamId="korean-history" />
    </>
  );
}
