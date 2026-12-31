import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getExamTypeBySlug, getSubjectBySlug } from "@/lib/exam-types";
import { informationCraftExamUrl } from "@/lib/information-craft-exams";
import { securityAssociateRound, SECURITY_ASSOCIATE_SUBJECTS } from "@/lib/security-associate-exams";
import Link from "next/link";
import { getCbtExam } from "@/lib/cbt-data";
import {
  isHistorySubject,
  HISTORY_ROUTES,
  historyUnifiedMeta,
} from "@/lib/korean-history-redirect";

// ISR: 회차 진입(→1번 문제 redirect)을 URL별 캐시. force-dynamic 제거로 봇 반복 크롤 시 재실행 방지.
export const revalidate = 86400;

interface PageProps {
  params: Promise<{ examSlug: string; subjectSlug: string; examId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { examSlug, subjectSlug, examId } = await params;
  const exam = getExamTypeBySlug(decodeURIComponent(examSlug));
  const subject = getSubjectBySlug(decodeURIComponent(subjectSlug));
  if (!exam || !subject) return { title: "시험 없음" };
  if (isHistorySubject(subject.id) && exam.id !== "korean-history") {
    return historyUnifiedMeta(exam.label);
  }
  return {
    title: `${exam.shortLabel} ${subject.label} ${examId} 회차 — 기출노트`,
    description: `${exam.label} ${subject.label} ${examId} 회차 기출문제.`,
    alternates: { canonical: `${exam.routes.main}/${subject.slug}/exam/${examId}` },
  };
}

/** 회차 진입 → 1번 문제로 즉시 redirect (한능검 /exam/[examNumber] 동일 패턴). */
export default async function CbtExamRoundPage({ params }: PageProps) {
  const { examSlug, subjectSlug, examId } = await params;
  const exam = getExamTypeBySlug(decodeURIComponent(examSlug));
  const subject = getSubjectBySlug(decodeURIComponent(subjectSlug));
  if (!exam || !subject) notFound();

  // 한국사 통합: 한능검 회차 목록으로 redirect (개별 회차 ID는 매핑 불가, 학습 시작점으로 이동)
  if (isHistorySubject(subject.id) && exam.id !== "korean-history") {
    redirect(HISTORY_ROUTES.exam);
  }

  const ref =
    exam.subjects.required.find((r) => r.subjectId === subject.id) ??
    exam.subjects.selectable?.find((r) => r.subjectId === subject.id);
  const stem = ref?.stem ?? subject.questionPool?.stem;
  if (!stem) notFound();

  const externalUrl = informationCraftExamUrl(stem, examId);
  if (externalUrl) redirect(externalUrl);

  const associateRound = securityAssociateRound(stem, examId);
  if (associateRound) return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link href={`${exam.routes.main}/${subject.slug}/exam`} className="text-sm font-bold text-violet-700">← 기출 회차 목록</Link>
      <h1 className="mt-4 text-2xl font-bold">{associateRound.label}</h1>
      <p className="mt-2 text-slate-600">출처 지안에듀 공개 CBT · {associateRound.question_count}문항</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {SECURITY_ASSOCIATE_SUBJECTS.map((title, index) => <section key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-lg">{title}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {associateRound.pages.filter(page => Math.floor((page.from - 1) / 20) === index).map(page => <a key={page.from} href={page.url} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-violet-50 px-4 py-3 text-sm font-bold text-violet-700">{page.from - index * 20}~{page.to - index * 20}번 ↗</a>)}
          </div>
        </section>)}
      </div>
      <Link href={`${exam.routes.main}/${subject.slug}/notes`} className="mt-6 inline-block rounded-xl bg-violet-700 px-5 py-3 font-bold text-white">기출 기반 요약노트</Link>
    </main>
  );

  // Verify the round actually exists, then redirect.
  const examData = await getCbtExam(stem, examId);
  if (!examData) notFound();

  // Korean URL segments must be percent-encoded for HTTP Location header.
  const target =
    "/" + encodeURIComponent(exam.slug) +
    "/" + encodeURIComponent(subject.slug) +
    "/exam/" + examId + "/1";
  redirect(target);
}
