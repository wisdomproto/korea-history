import PdfPromo from "@/components/PdfPromo";
import { HomeIcon, NotebookBuddy } from "@/components/HomeIcons";
import ExamArt from "@/components/ExamArt";
import styles from "./home.module.css";
import { Metadata } from "next";
import Link from "next/link";
import RecentHistory from "@/components/RecentHistory";
import LaunchNotice from "@/components/LaunchNotice";
import CivilNotesSection from "@/components/CivilNotesSection";
import HomeExamPicker, { type HomeExamEntry } from "@/components/HomeExamPicker";
import { getAllExamTypes, getAllSubjects, getCategoryById, type ExamType } from "@/lib/exam-types";
import { archiveStem } from "@/lib/pool-stem";
import poolIndex from "@/lib/pool-index.json";
import { getAllExams } from "@/lib/data";
import { getNotesIndex } from "@/lib/notes";
import { HISTORY_EVENTS } from "@/lib/history-events";
import sites from "@/lib/atlas-site-register.json";

const title = "기출노트 — 한능검 기출문제 무료 풀이와 요약노트 | 9급 공무원·자격증";
const description = "한능검, 9급 공무원, 자격증 기출문제와 요약노트. 기출 훈련, 선지별 해설, 빈칸 도전, 역사 지도와 사료를 한곳에서 만나세요.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ["기출노트","한능검 기출문제","한능검 요약노트","9급 공무원 기출문제","자격증 기출"],
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "기출노트", type: "website" },
};

const fmt = (value: number) => value.toLocaleString("ko-KR");
const poolMeta = poolIndex as Record<string,{questions:number;cards:number;drills?:number}>;
const preferred = [
  "9급-국가직-일반행정","9급-지방직-일반행정","9급-국가직-세무","9급-국가직-교정","9급-국가직-검찰사무",
  "9급-지방직-사회복지","경찰공무원","소방공무원","컴퓨터활용능력-1급","컴퓨터활용능력-2급","산업안전기사",
  "공인중개사","정보처리기사","전기기사","전산회계","한식조리기능사"
];

function contentOverview() {
  const exams = getAllExamTypes().filter(exam => exam.status === "live");
  const subjects = new Map(getAllSubjects().map(subject => [subject.id,subject]));
  function stems(exam: ExamType) {
    return [...new Set([...exam.subjects.required,...exam.subjects.selectable ?? []]
      .map(ref => archiveStem(exam.slug,ref.subjectId,ref.stem ?? subjects.get(ref.subjectId)?.questionPool?.stem))
      .filter((stem): stem is string => !!stem && !!poolMeta[stem]))];
  }
  const civil = exams.filter(exam => exam.category === "civil" && exam.id !== "korean-history");
  const cert = exams.filter(exam => exam.category === "cert");
  const summarize = (list: ExamType[]) => {
    const pools = [...new Set(list.flatMap(stems))].map(stem => poolMeta[stem]);
    return {questions:pools.reduce((sum,pool) => sum+pool.questions,0),cards:pools.reduce((sum,pool) => sum+pool.cards,0),drills:pools.reduce((sum,pool) => sum+(pool.drills ?? 0),0)};
  };
  const categories = getCategoryById("cert")?.subcategories ?? [];
  function entry(exam: ExamType): HomeExamEntry {
    const rank = preferred.indexOf(exam.slug);
    const group = exam.category === "cert" ? categories.find(category => category.id === exam.subcategory)?.label ?? "기타 자격증"
      : exam.slug.startsWith("9급-지방직-서울시") ? "서울시 9급"
      : exam.slug.startsWith("9급-국가직") ? "국가직 9급"
      : exam.slug.startsWith("9급-지방직") ? "지방직 9급"
      : exam.slug.startsWith("7급") ? "7급 · PSAT" : "경찰·소방·기타 공무원";
    return {name:exam.label,shortLabel:exam.shortLabel,href:exam.routes.main,group,icon:exam.icon,
      questions:summarize([exam]).questions,priority:rank >= 0 ? 1000-rank : (exam.popularityScore ?? 0)};
  }
  const history = getAllExams();
  const historyQuestions = history.reduce((sum,exam) => sum+exam.questions.length,0);
  return {
    totalExams:exams.length, totalQuestions:Object.values(poolMeta).reduce((sum,pool)=>sum+pool.questions,0)+historyQuestions,
    historyQuestions,historyRounds:history.length,historyNotes:getNotesIndex().length,
    totalCards:Object.values(poolMeta).reduce((sum,pool)=>sum+pool.cards,0),
    civil:{...summarize(civil),entries:civil.map(entry)},
    cert:{...summarize(cert),entries:cert.map(entry)},
  };
}

function Feature({href,icon,title,description}: {href:string;icon:Parameters<typeof HomeIcon>[0]["name"];title:string;description:string}) {
  return <Link href={href} className={styles.feature} prefetch={false}><span><HomeIcon name={icon}/></span><div><b>{title}</b><small>{description}</small></div><span aria-hidden>›</span></Link>;
}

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
            <Link href="#history" className={styles.categoryButton}>한능검 둘러보기 <span>↓</span></Link>
          </section>
          <section className={styles.civilCard}>
            <div className={styles.categoryArt}><ExamArt/></div>
            <h2>9급 공무원</h2>
            <p>직렬별 기출과 통합 요약노트</p>
            <strong>{fmt(content.civil.questions)}<small> 문항</small></strong>
            <span className={styles.cardHint}>공무원 전체 · {fmt(content.civil.drills)}개 빈칸</span>
            <Link href="#civil" className={styles.categoryButton}>공무원 시험 선택 <span>↓</span></Link>
          </section>
          <section className={styles.certCard}>
            <div className={styles.categoryArt}><NotebookBuddy theme="cert"/></div>
            <h2>자격증</h2>
            <p>준비하는 시험을 한곳에서</p>
            <strong>{fmt(content.cert.entries.length)}<small> 개 시험</small></strong>
            <span className={styles.cardHint}>{fmt(content.cert.questions)}개 기출문항</span>
            <Link href="#cert" className={styles.categoryButton}>자격증 시험 선택 <span>↓</span></Link>
          </section>
        </div>

        <section id="history" className={`${styles.detailSection} ${styles.historySection}`}>
          <div className={styles.sectionHeading}><div><h2><span className={styles.sectionIcon}><HomeIcon name="map"/></span>한능검</h2><p>시대별 흐름을 이해하고 기출로 실력을 확인하세요.</p></div><Link href="/한능검" className={styles.sectionLink}>한능검 홈 →</Link></div>
          <div className={styles.sectionMetrics}>
            <span><b>{content.historyRounds}회</b> 심화 기출</span><span><b>{content.historyNotes}개</b> 요약 단원</span><span><b>{fmt(HISTORY_EVENTS.length)}개</b> 역사 사건</span><span><b>{sites.length}곳</b> 유적</span>
          </div>
          <div className={styles.featureGrid}>
            <Feature href="/exam" icon="quiz" title="기출문제" description="회차별 풀이와 해설"/>
            <Feature href="/notes" icon="note" title="요약노트 · 빈칸 도전" description="단원별 정리와 암기"/>
            <Feature href="/notes/atlas" icon="map" title="역사 지도" description="연대표와 전황 애니메이션"/>
            <Feature href="/study/image-quiz" icon="play" title="사료 이미지 퀴즈" description="유물·유적을 보며 복습"/>
          </div>
          <RecentHistory />
          <PdfPromo className="mt-6"/>
        </section>

        <section id="civil" className={`${styles.detailSection} ${styles.civilSection}`}>
          <div className={styles.sectionHeading}><div><h2><span className={styles.sectionIcon}><HomeIcon name="book"/></span>9급 공무원</h2><p>국가직·지방직과 경찰·소방 등 공무원 시험을 과목별로 학습하세요.</p></div><Link href="/civil-notes" className={styles.sectionLink}>공무원 요약노트 →</Link></div>
          <div className={styles.sectionMetrics}><span><b>{fmt(content.civil.entries.length)}개</b> 공무원 시험·직렬</span><span><b>{fmt(content.civil.questions)}문항</b> 기출</span><span><b>{fmt(content.civil.drills)}개</b> 빈칸 도전</span></div>
          <HomeExamPicker exams={content.civil.entries} kind="civil"/>
          <CivilNotesSection />
        </section>

        <section id="cert" className={`${styles.detailSection} ${styles.certSection}`}>
          <div className={styles.sectionHeading}><div><h2><span className={styles.sectionIcon}><HomeIcon name="quiz"/></span>자격증</h2><p>시험을 선택해 기출을 풀고, 과목별 학습 자료로 복습하세요.</p></div><Link href="/certificates" className={styles.sectionLink}>자격증 전체 →</Link></div>
          <div className={styles.sectionMetrics}><span><b>{fmt(content.cert.entries.length)}개</b> 시험</span><span><b>{fmt(content.cert.questions)}문항</b> 기출</span><span><b>{fmt(content.cert.cards)}개</b> 요약 학습 항목</span></div>
          <div className={styles.studyModes} aria-label="자격증 학습 기능">
            <span><HomeIcon name="quiz"/> 회차별 기출 풀이</span>
            <span><HomeIcon name="book"/> 과목별 요약노트</span>
            <span><HomeIcon name="pencil"/> 빈칸 도전</span>
            <span><HomeIcon name="grid"/> 이미지 · 도식 학습</span>
          </div>
          <HomeExamPicker exams={content.cert.entries} kind="cert"/>
        </section>
        <div id="other-exams" className={styles.extraExams}>
          <details><summary>운전면허 · 기타 시험 둘러보기</summary>
          <div>{getAllExamTypes().filter(exam=>exam.status==="live" && exam.category!=="civil" && exam.category!=="cert" && !exam.parentExamId).map(exam=><Link key={exam.id} prefetch={false} href={exam.routes.main}>{exam.shortLabel} →</Link>)}</div></details>
        </div>
      </div>
    </>
  );
}
