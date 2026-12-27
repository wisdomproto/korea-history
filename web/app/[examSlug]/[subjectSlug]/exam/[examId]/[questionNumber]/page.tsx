import {archiveStem} from "@/lib/pool-stem";
import {poolFor} from "@/lib/pool-notes";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Metadata } from "next";
import { getExamTypeBySlug, getSubjectBySlug } from "@/lib/exam-types";
import { getCbtExam, getCbtManifest } from "@/lib/cbt-data";
import {
  isHistorySubject,
  HISTORY_ROUTES,
  historyUnifiedMeta,
} from "@/lib/korean-history-redirect";
import { adaptCbtQuestion, adaptCbtExamMeta } from "@/lib/cbt-adapter";
import QuestionWithTracking from "@/components/QuestionWithTracking";
import CivilLearnPanel from "@/components/CivilLearnPanel";
import type { NoteContent } from "@/components/NoteDrawer";
import BreadCrumb from "@/components/BreadCrumb";
import {
  getRelatedTopicsForQuestion,
  getRelatedTopicsForQuestionFromIndex,
  getNoteForSubjectLabel,
  getCivilTopic,
} from "@/lib/civil-notes";
import { getAutoRelatedTopicsForQuestion, getAutoMeta } from "@/lib/civil-notes-auto";
import { unitFor, courseTopic, generalAdmin } from "@/lib/national-course";
import {commonCivilFor} from "@/lib/common-civil";
import { archivedRow } from "@/lib/national-archive";
import { civilQuestionMeta, civilQuizJsonLd } from "@/lib/civil-seo";
import { breadcrumbJsonLd } from "@/lib/seo";

// 잠재 prerender 폭발 (수만개) 방지 — generateStaticParams 없이 첫 요청만 SSR + ISR 캐시.
// (force-dynamic은 의도와 반대로 캐시를 꺼 봇 크롤마다 함수 재실행 → 제거)
export const revalidate = 86400;

interface PageProps {
  searchParams:Promise<{fromPool?:string}>;
  params: Promise<{
    examSlug: string;
    subjectSlug: string;
    examId: string;
    questionNumber: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { examSlug, subjectSlug, examId, questionNumber } = await params;
  const exam = getExamTypeBySlug(decodeURIComponent(examSlug));
  const subject = getSubjectBySlug(decodeURIComponent(subjectSlug));
  if (!exam || !subject) return { title: "문제 없음" };
  if (isHistorySubject(subject.id) && exam.id !== "korean-history") {
    return historyUnifiedMeta(exam.label);
  }
  const meta = civilQuestionMeta(exam, subject, examId, Number(questionNumber));
  // 수동 노트 과목만 색인. 자동 과목의 개별 문제는 near-duplicate 프로그래매틱
  // 페이지(수만 개)라 noindex,follow — Google도 이미 미색인 처리 중.
  if (!getNoteForSubjectLabel(subject.label)) {
    meta.robots = { index: false, follow: true };
  }
  return meta;
}

export default async function CbtQuestionPage({ params,searchParams }: PageProps) {
  const { examSlug, subjectSlug, examId, questionNumber } = await params;
  const exam = getExamTypeBySlug(decodeURIComponent(examSlug));
  const subject = getSubjectBySlug(decodeURIComponent(subjectSlug));
  if (!exam || !subject) notFound();

  // 한국사 통합: 한능검 회차 목록으로 redirect (문제 매핑은 불가)
  if (isHistorySubject(subject.id) && exam.id !== "korean-history") {
    if ((await searchParams).fromPool!=="1") redirect(HISTORY_ROUTES.exam);
  }

  const ref =
    exam.subjects.required.find((r) => r.subjectId === subject.id) ??
    exam.subjects.selectable?.find((r) => r.subjectId === subject.id);
  const stem = archiveStem(exam.slug,subject.id,ref?.stem ?? subject.questionPool?.stem);
  if (!stem) notFound();

  const [manifest, examData] = await Promise.all([
    getCbtManifest(stem),
    getCbtExam(stem, examId),
  ]);
  if (!examData) notFound();

  const qNum = parseInt(questionNumber, 10);
  const cbtQ = examData.questions.find((q) => q.number === qNum);
  if (!cbtQ) notFound();

  const meta = manifest?.exams.find((e) => e.exam_id === examId);
  const adaptedExam = meta ? adaptCbtExamMeta(meta) : adaptCbtExamMeta({
    exam_id: examData.exam_id,
    label: examData.label,
    date: examData.date,
    question_count: examData.question_count,
  });
  const question = adaptCbtQuestion(cbtQ, adaptedExam.id);
  question.statsKey = `cbt:${stem}:${examId}:${cbtQ.number}`;
  question.choiceCount = cbtQ.choices.length;

  // 9급 단권화 단원 자동 매칭 — 사전 인덱스 우선, 없으면 동적 매칭 fallback
  let relatedNotes = cbtQ.originalText ? [] : getRelatedTopicsForQuestionFromIndex(
    subject.label,
    examId,
    qNum,
  );
  const unit = exam.slug === generalAdmin ? unitFor(examId, qNum) : undefined;
  const old = unit && archivedRow(examId,qNum);
  const manual = getNoteForSubjectLabel(subject.label);
  const linked = unit && manual ? (old ? old[2] : [unit]).map(id=>courseTopic(manual.slug,id)).filter(t=>t!==null) : [];
  if (linked.length && manual) {
    relatedNotes = linked.map(t=>({ id: manual.slug+"-"+t.topicId, title:t.title,
      eraLabel:subject.label,sectionId:t.topicId,
      href:exam.routes.main+"/"+subject.slug+"/notes?view=summary#topic-"+t.topicId }));
  }
  if (relatedNotes.length === 0) {
    relatedNotes = getRelatedTopicsForQuestion(
      subject.label,
      cbtQ.originalText || cbtQ.text || "",
      (cbtQ.choices || []).map((c) => c.text || "").join(" "),
      3,
    );
  }

  // 자동 가이드 매칭 (수동 노트 없을 때, 730 stem 자동 분류)
  if (relatedNotes.length === 0 && stem && !cbtQ.originalText) {
    const autoMatched = await getAutoRelatedTopicsForQuestion(stem, examId, qNum);
    if (autoMatched.length > 0) {
      const autoMeta = await getAutoMeta(stem);
      relatedNotes = autoMatched.map((m) => ({
        id: `auto-${stem}-${m.topicId}`,
        title: m.title,
        eraLabel: `${subject.label}${m.freq > 0 ? ` · 출제 ${m.freq}회` : ""}${m.isFallback ? " · 빈출 추천" : ""}`,
        sectionId: m.topicId,
        // 자동 가이드는 별도 페이지 X — subject landing의 단원 섹션으로
        href: `${exam.routes.main}/${subject.slug}#topic-${m.topicId}`,
      }));
    }
  }

  const total = examData.question_count;
  const prev = qNum > 1 ? qNum - 1 : null;
  const next = qNum < total ? qNum + 1 : null;

  const baseUrl = `${exam.routes.main}/${subject.slug}/exam/${examId}`;

  return (
    <main className="bg-[var(--gc-bg)] min-h-screen">
      <div className="mx-auto max-w-3xl px-5 sm:px-6 md:px-8 py-6 md:py-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              civilQuizJsonLd(exam, subject, meta?.label ?? examId, question),
            ),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              breadcrumbJsonLd([
                { name: "기출노트", href: "/" },
                { name: exam.label, href: exam.routes.main },
                { name: subject.label, href: `${exam.routes.main}/${subject.slug}/exam` },
                { name: meta?.label ?? examId, href: baseUrl },
                { name: `${qNum}번`, href: `${baseUrl}/${qNum}` },
              ]),
            ),
          }}
        />
        <BreadCrumb
          items={[
            { label: "기출노트", href: "/" },
            { label: exam.label, href: exam.routes.main },
            { label: subject.label, href: `${exam.routes.main}/${subject.slug}/exam` },
            { label: meta?.label ?? examId, href: baseUrl },
            { label: `${qNum}번` },
          ]}
        />

        <div className="mt-4 mb-6 flex items-baseline justify-between">
          <h1 className="font-serif-kr text-xl md:text-2xl font-bold text-[var(--gc-ink)]">
            {(old || cbtQ.originalText) && `${examData.date.slice(0,4)}년 ${subject.label} · `}{qNum} / {total}
            {old && old[1]!==qNum && <small> (원문 {old[1]}번)</small>}
          </h1>
          <Link
            href={`${exam.routes.main}/${subject.slug}/exam`}
            className="text-xs font-bold text-[var(--gc-amber)] hover:underline"
          >
            전체 회차 →
          </Link>
        </div>

        {(exam.slug!==generalAdmin || commonCivilFor(stem)) && poolFor(stem) && <Link prefetch={false}
          href={exam.routes.main+"/"+subject.slug+"/notes?view="+(isHistorySubject(subject.id)?"archive&mode=summary":"summary")+"&paper="+encodeURIComponent(examId)+"&no="+qNum}
          className="mb-4 inline-block rounded-xl bg-violet-50 p-3 text-sm font-bold text-violet-800">
          이 문항의 개념 찾기 · 빈칸 도전 →
        </Link>}
        {old && old[3].startsWith("공통 지문 누락") && <p>원본 데이터에 공통 지문이 빠져 있습니다.</p>}
        {linked.length>0 && <div className="mb-4 flex flex-wrap gap-2">{relatedNotes.map(n=><Link key={n.id} prefetch={false} className="rounded-xl bg-violet-50 p-3 text-sm font-bold text-violet-800" href={n.href}>
          관련 요약노트 · {n.title} →
        </Link>)}</div>}
        {(() => {
          // Manual 단권화 노트 매칭이 있을 때만 drawer 활성화 (full HTML 필요).
          // auto guide 매칭이거나 매칭 0이면 기존 링크형 카드 fallback.
          const civilNote = getNoteForSubjectLabel(subject.label);
          if (civilNote && relatedNotes.length > 0 && !relatedNotes[0].id.startsWith("auto-")) {
            const topicsFull = relatedNotes
              .map((rn) => getCivilTopic(civilNote.slug, rn.sectionId))
              .filter((t): t is NonNullable<typeof t> => t != null);
            const noteContents: NoteContent[] = linked.length ? linked.map((t,i)=>({
              ...relatedNotes[i], content:t.html,
            })) : topicsFull.map((t) => ({
              id: `${civilNote.slug}-${t.topicId}`,
              title: t.title,
              eraLabel: `${civilNote.subject}${t.freq > 0 ? ` · 출제 ${t.freq}회` : ""}`,
              sectionId: t.topicId,
              content: t.html,
            }));
            // topic.style은 노트 단위 동일 — 첫 번째에서 추출, <style> 래퍼 제거 + \r\n → \n
            const rawStyle = topicsFull[0]?.style ?? "";
            const cleanStyle = rawStyle
              .replace(/^[\s\S]*?<style[^>]*>/, "")
              .replace(/<\/style>[\s\S]*$/, "")
              .replace(/\r\n/g, "\n");
            return (
              <CivilLearnPanel
                question={question}
                exam={adaptedExam}
                relatedNotes={relatedNotes}
                noteContents={noteContents}
                noteStyleCSS={cleanStyle}
                notesIndexHref={`${exam.routes.main}/${subject.slug}/notes`}
              />
            );
          }
          // fallback: 기존 링크형 (auto guide / 매칭 없음)
          return (
            <QuestionWithTracking
              question={question}
              exam={adaptedExam}
              relatedNotes={relatedNotes.length > 0 ? relatedNotes : undefined}
            />
          );
        })()}

        <nav className="mt-8 flex items-center justify-between gap-2">
          {prev ? (
            <Link
              href={baseUrl+"/"+prev+(isHistorySubject(subject.id)?"?fromPool=1":"")}
              className="rounded-full border border-[var(--gc-hairline)] bg-white px-4 py-2 text-sm font-bold text-[var(--gc-ink)] hover:border-[var(--gc-amber)]"
            >
              ← {prev}번
            </Link>
          ) : (
            <span />
          )}
          <details className="relative">
            <summary className="cursor-pointer rounded-full bg-[var(--gc-ink)] text-white px-4 py-2 text-sm font-bold">문제 목록</summary>
            <div className="absolute bottom-full left-1/2 mb-2 grid w-64 -translate-x-1/2 grid-cols-5 gap-1 rounded-xl border border-stone-200 bg-white p-2 shadow-xl max-h-60 overflow-auto">
              {examData.questions.map(({number}) => <Link key={number} prefetch={false} href={baseUrl+"/"+number+(isHistorySubject(subject.id)?"?fromPool=1":"")} aria-current={qNum === number ? "page" : undefined} className="rounded-md p-2 text-center hover:bg-stone-100 aria-[current=page]:bg-teal-800 aria-[current=page]:text-white">{number}</Link>)}
            </div>
          </details>
          {next ? (
            <Link
              href={baseUrl+"/"+next+(isHistorySubject(subject.id)?"?fromPool=1":"")}
              className="rounded-full bg-[var(--gc-amber)] text-white px-4 py-2 text-sm font-bold hover:opacity-90"
            >
              {next}번 →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </div>
    </main>
  );
}
