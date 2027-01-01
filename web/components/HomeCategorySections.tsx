import Link from "next/link";
import PdfPromo from "@/components/PdfPromo";
import { HomeIcon } from "@/components/HomeIcons";
import RecentHistory from "@/components/RecentHistory";
import CivilNotesSection from "@/components/CivilNotesSection";
import HomeExamPicker from "@/components/HomeExamPicker";
import { fmt, type HomeContent } from "@/lib/home-content";
import { HISTORY_EVENTS } from "@/lib/history-events";
import sites from "@/lib/atlas-site-register.json";
import styles from "@/app/home.module.css";

type SectionProps = {content: HomeContent;standalone?:boolean};

function Feature({href,icon,title,description}: {href:string;icon:Parameters<typeof HomeIcon>[0]["name"];title:string;description:string}) {
  return <Link href={href} className={styles.feature} prefetch={false}><span><HomeIcon name={icon}/></span><div><b>{title}</b><small>{description}</small></div><span aria-hidden>›</span></Link>;
}

export function HistorySection({content,standalone=false}: SectionProps) {
  const Heading = standalone ? "h1" : "h2";
  return (
    <section id="history" className={`${standalone ? styles.standaloneSection : ""} ${styles.detailSection} ${styles.historySection}`}>
          <div className={styles.sectionHeading}><div><Heading><span className={styles.sectionIcon}><HomeIcon name="map"/></span>한능검</Heading><p>시대별 흐름을 이해하고 기출로 실력을 확인하세요.</p></div>{standalone ? <Link href="/exam" className={styles.sectionLink}>전체 기출 →</Link> : <Link href="/한능검" className={styles.sectionLink}>한능검 홈 →</Link>}</div>
          <div className={styles.sectionMetrics}>
            <span><b>{content.historyRounds}회</b> 심화 기출</span><span><b>{content.historyNotes}개</b> 요약 단원</span><span><b>{fmt(HISTORY_EVENTS.length)}개</b> 역사 사건</span><span><b>{sites.length}곳</b> 유적</span>
          </div>
          <div className={styles.featureGrid}>
            <Feature href="/exam" icon="quiz" title="기출문제" description="회차별 풀이와 해설"/>
            <Feature href="/notes" icon="note" title="요약노트 · 빈칸 도전" description="단원별 정리와 암기"/>
            <Feature href="/notes/atlas" icon="map" title="역사 지도" description="연대표와 전황 애니메이션"/>
            <Feature href="/study/image-quiz" icon="play" title="사료 이미지 퀴즈" description="유물·유적을 보며 복습"/>
          </div>
          {standalone ? <HomeExamPicker exams={content.historyEntries} kind="history"/> : <RecentHistory />}
          <PdfPromo className="mt-6"/>
        </section>
  );
}

export function CivilSection({content,standalone=false}: SectionProps) {
  const Heading = standalone ? "h1" : "h2";
  return (
    <section id="civil" className={`${standalone ? styles.standaloneSection : ""} ${styles.detailSection} ${styles.civilSection}`}>
          <div className={styles.sectionHeading}><div><Heading><span className={styles.sectionIcon}><HomeIcon name="book"/></span>9급 공무원</Heading><p>국가직·지방직과 경찰·소방 등 공무원 시험을 과목별로 학습하세요.</p></div>{standalone ? <Link href="/civil-notes" className={styles.sectionLink}>공무원 요약노트 →</Link> : <Link href="/9급-공무원" className={styles.sectionLink}>공무원 홈 →</Link>}</div>
          <div className={styles.sectionMetrics}><span><b>{fmt(content.civil.entries.length)}개</b> 공무원 시험·직렬</span><span><b>{fmt(content.civil.questions)}문항</b> 기출</span><span><b>{fmt(content.civil.drills)}개</b> 빈칸 도전</span></div>
          <HomeExamPicker exams={content.civil.entries} kind="civil"/>
          <CivilNotesSection />
        </section>
  );
}

export function CertificateSection({content,standalone=false}: SectionProps) {
  const Heading = standalone ? "h1" : "h2";
  return (
    <section id="cert" className={`${standalone ? styles.standaloneSection : ""} ${styles.detailSection} ${styles.certSection}`}>
          <div className={styles.sectionHeading}><div><Heading><span className={styles.sectionIcon}><HomeIcon name="quiz"/></span>자격증</Heading><p>시험을 선택해 기출을 풀고, 과목별 학습 자료로 복습하세요.</p></div>{!standalone && <Link href="/certificates" className={styles.sectionLink}>자격증 전체 →</Link>}</div>
          <div className={styles.sectionMetrics}><span><b>{fmt(content.cert.entries.length)}개</b> 시험</span><span><b>{fmt(content.cert.questions)}문항</b> 기출</span><span><b>{fmt(content.cert.cards)}개</b> 요약 학습 항목</span></div>
          <div className={styles.studyModes} aria-label="자격증 학습 기능">
            <span><HomeIcon name="quiz"/> 회차별 기출 풀이</span>
            <span><HomeIcon name="book"/> 과목별 요약노트</span>
            <span><HomeIcon name="pencil"/> 빈칸 도전</span>
            <span><HomeIcon name="grid"/> 이미지 · 도식 학습</span>
          </div>
          <HomeExamPicker exams={content.cert.entries} kind="cert"/>
        </section>
  );
}

