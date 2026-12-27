import {archiveStem} from "@/lib/pool-stem";
import Link from "next/link";
import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getExamTypeBySlug, getSubjectBySlug, getSubjectById } from "@/lib/exam-types";
import {
  isHistorySubject,
  HISTORY_ROUTES,
  historyUnifiedMeta,
} from "@/lib/korean-history-redirect";
import { getNotesIndex, getNotesGroupedBySection } from "@/lib/notes";
import NotesHome from "@/app/notes/NotesHome";
import {
  getNoteForSubjectLabel,
  getNoteTopicsIndex,
  getCivilTopic,
} from "@/lib/civil-notes";
import {
  getAutoMeta,
  getAutoTopics,
  getAutoQuestionsForTopic,
} from "@/lib/civil-notes-auto";
import CivilNotesHome from "./CivilNotesHome";
import CivilNoteCombined from "./CivilNoteCombined";
import NationalNotebook from "@/components/NationalNotebook";
import PoolNotebook from "@/components/PoolNotebook";
import {poolFor} from "@/lib/pool-notes";
import {examNotebook} from "@/lib/exam-notebook";
import { generalAdmin } from "@/lib/national-course";
import { civilNotesMeta } from "@/lib/civil-seo";

// ISR: 통합 노트는 정적 콘텐츠 — force-dynamic 제거로 봇 크롤마다 재실행 방지.
export const revalidate = 86400;

interface PageProps {
  params: Promise<{ examSlug: string; subjectSlug: string }>;
  searchParams: Promise<{view?:string}>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { examSlug, subjectSlug } = await params;
  const exam = getExamTypeBySlug(decodeURIComponent(examSlug));
  const subject = getSubjectBySlug(decodeURIComponent(subjectSlug));
  if (!exam || !subject) return { title: "요약노트" };

  if (isHistorySubject(subject.id) && exam.id !== "korean-history") {
    return historyUnifiedMeta(exam.label);
  }

  // 색인 가능 = 수동 단권화 노트(23과목) 또는 한능검만. 자동 가이드(656 stem)는
  // 키워드 스텁뿐이라 noindex (civilNotesMeta가 hasContent=false면 noindex,follow).
  const civilNote = getNoteForSubjectLabel(subject.label);
  const ref = [...exam.subjects.required,...exam.subjects.selectable??[]].find(r=>r.subjectId===subject.id);
  const hasContent = subject.id === "korean-history" || Boolean(civilNote || (ref && poolFor(ref.stem??subject.questionPool?.stem)));

  return civilNotesMeta(exam, subject, hasContent);
}

export default async function PerSubjectNotes({ params, searchParams }: PageProps) {
  const { examSlug, subjectSlug } = await params;
  const exam = getExamTypeBySlug(decodeURIComponent(examSlug));
  const subject = getSubjectBySlug(decodeURIComponent(subjectSlug));
  if (!exam || !subject) notFound();

  // 한국사 통합: 한능검 87개 시대별 요약노트 인덱스로 redirect
  if (isHistorySubject(subject.id) && exam.id !== "korean-history") {
    const archiveRef=[...exam.subjects.required,...exam.subjects.selectable??[]].find(r=>r.subjectId===subject.id);
    if(!poolFor(archiveStem(exam.slug,subject.id,archiveRef?.stem))||(await searchParams).view!=="archive") redirect(HISTORY_ROUTES.notes);
  }

  // 한능검 한국사만 노트 LIVE — legacy NotesHome 재사용
  if (exam.id === "korean-history" && subject.id === "korean-history" && subject.notePool) {
    const notes = getNotesIndex();
    const grouped = getNotesGroupedBySection();
    return <NotesHome notes={notes} grouped={grouped} />;
  }

  // 9급/자격증 본문 단권화 매칭 — 모든 단원 통합 accordion (한능검 NoteContent 패턴)
  const civilNoteMeta = getNoteForSubjectLabel(subject.label);
  const ref = [...exam.subjects.required,...exam.subjects.selectable??[]].find(r=>r.subjectId===subject.id);
  const stem = archiveStem(exam.slug,subject.id,ref?.stem ?? subject.questionPool?.stem);
  const pool = ref && poolFor(stem);
  if (civilNoteMeta && exam.slug===generalAdmin) {
      const course = examNotebook(subject.slug, civilNoteMeta.slug);
      if (course) return <NationalNotebook key={course.slug} course={course} base={exam.routes.main} />;
  }
  if (pool && stem && (!civilNoteMeta || (await searchParams).view!=="reference")) {
    return <PoolNotebook key={stem} stem={stem} id={pool.id} title={subject.label} exam={exam.shortLabel} history={isHistorySubject(subject.id)}
      base={exam.routes.main+"/"+subject.slug} reference={!!civilNoteMeta} category={exam.category === "civil" ? "civil" : "cert"} examHome={exam.routes.main}
      subjects={[...exam.subjects.required,...exam.subjects.selectable??[]].flatMap(r=>{const item=getSubjectById(r.subjectId);return item?[{label:item.label,href:exam.routes.main+"/"+item.slug+"/notes"}]:[]})}
      cdn={process.env.R2_PUBLIC_URL||"https://pub-777d764118c647a2a715fb0b17072419.r2.dev"} />;
  }
  if (civilNoteMeta) {
    const topicsIndex = getNoteTopicsIndex(civilNoteMeta.slug);
    // 각 단원 본문 HTML 로드 (sync, fs.readFileSync — 단원 13개 내외라 비용 무시 가능)
    const topicsFull = topicsIndex
      .map((t) => getCivilTopic(civilNoteMeta.slug, t.topicId))
      .filter((t): t is NonNullable<typeof t> => t != null);
    const noteStyle = topicsFull[0]?.style ?? "";
    return (
      <CivilNoteCombined
        theme={exam.category === "civil" ? "civil" : "cert"}
        examLabel={exam.shortLabel}
        examMain={exam.routes.main}
        subjectLabel={subject.label}
        subjectSlug={subject.slug}
        noteSlug={civilNoteMeta.slug}
        noteStyle={noteStyle}
        poolAvailable={!!pool}
        topics={topicsFull.map((t) => ({
          topicId: t.topicId,
          ord: t.ord,
          title: t.title,
          keywords: t.keywords,
          freq: t.freq,
          chars: t.chars,
          html: t.html,
        }))}
        meta={{
          totalTopics: topicsIndex.length,
          chars: civilNoteMeta.chars,
          subtitle: civilNoteMeta.subtitle,
        }}
      />
    );
  }

  // 자동 가이드 (730 stem 자동 분류)
  const autoMeta = stem ? await getAutoMeta(stem) : null;
  if (autoMeta && stem) {
    const autoTopics = await getAutoTopics(stem);
    const topicsWithQuestions = await Promise.all(
      autoTopics.map(async (t) => ({
        topicId: t.topicId,
        ord: t.ord,
        title: t.title,
        keywords: t.keywords,
        freq: t.freq,
        chars: 0,
        questionCount: (await getAutoQuestionsForTopic(stem, t.topicId, 100)).length,
      })),
    );
    return (
      <CivilNotesHome
        theme={exam.category === "civil" ? "civil" : "cert"}
        examLabel={exam.shortLabel}
        examMain={exam.routes.main}
        subjectLabel={subject.label}
        subjectSlug={subject.slug}
        noteSlug={null}
        topics={topicsWithQuestions}
        mode="auto"
        stem={stem}
        meta={{
          totalTopics: autoTopics.length,
          totalQ: autoMeta.totalQ,
          subtitle: `자동 분류 · ${autoMeta.totalQ}문제 인덱스`,
        }}
      />
    );
  }

  // 매칭 안 됨 — 기존 placeholder
  return (
    <main className="bg-[var(--gc-bg)] min-h-screen">
      <div className="mx-auto max-w-3xl px-5 py-16 text-center">
        <h1 className="font-serif-kr text-3xl md:text-4xl font-black mb-4 text-[var(--gc-ink)]">
          {subject.label} 요약노트
        </h1>
        <p className="text-[var(--gc-ink2)] mb-2">
          이 과목의 요약노트는 <strong>준비중</strong>입니다.
        </p>
        <p className="text-sm text-[var(--gc-ink2)] mb-8">
          기출문제 + 오답노트 학습은 지금 가능합니다. 노트는 단계적으로 추가됩니다.
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          <Link
            href={`${exam.routes.main}/${subject.slug}/exam`}
            className="rounded-full bg-[var(--gc-ink)] text-white px-5 py-2 text-sm font-bold hover:bg-[var(--gc-amber)]"
          >
            {subject.label} 기출 풀기
          </Link>
          <Link
            href={exam.routes.main}
            className="rounded-full border border-[var(--gc-hairline)] bg-white px-5 py-2 text-sm font-bold text-[var(--gc-ink)]"
          >
            {exam.shortLabel} 메인
          </Link>
        </div>
      </div>
    </main>
  );
}
