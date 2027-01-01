import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getExamTypeBySlug, getSubjectBySlug } from "@/lib/exam-types";
import { premiumPage } from "@/components/PremiumPage";
import WrongAnswers from "@/app/wrong-answers/WrongAnswers";
import { getCbtManifest } from "@/lib/cbt-data";
import { adaptCbtExamMeta } from "@/lib/cbt-adapter";
import { archiveStem } from "@/lib/pool-stem";
import {
  isHistorySubject,
  HISTORY_ROUTES,
  historyUnifiedMeta,
} from "@/lib/korean-history-redirect";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ examSlug: string; subjectSlug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { examSlug, subjectSlug } = await params;
  const exam = getExamTypeBySlug(decodeURIComponent(examSlug));
  const subject = getSubjectBySlug(decodeURIComponent(subjectSlug));
  if (!exam || !subject) return { title: "오답노트" };
  if (isHistorySubject(subject.id) && exam.id !== "korean-history") {
    return historyUnifiedMeta(exam.label);
  }
  return {
    title: `${exam.shortLabel} ${subject.label} 오답노트 — 기출노트`,
    description: `${exam.label} ${subject.label} 학습 중 자동 수집된 오답.`,
    alternates: { canonical: `${exam.routes.main}/${subject.slug}/wrong-answers` },
    robots: { index: false, follow: true }, // localStorage UI — 색인 X
  };
}

async function PerSubjectWrongAnswers({ params }: PageProps) {
  const { examSlug, subjectSlug } = await params;
  const exam = getExamTypeBySlug(decodeURIComponent(examSlug));
  const subject = getSubjectBySlug(decodeURIComponent(subjectSlug));
  if (!exam || !subject) notFound();
  if (isHistorySubject(subject.id) && exam.id !== "korean-history") {
    redirect(HISTORY_ROUTES.wrongAnswers);
  }
  // Entries saved before account sync have only the numeric CBT identifier.
  const ref = [...exam.subjects.required, ...(exam.subjects.selectable ?? [])].find(s=>s.subjectId===subject.id);
  const stem = archiveStem(exam.slug, subject.id, ref?.stem ?? subject.questionPool?.stem);
  const manifest = stem ? await getCbtManifest(stem).catch(() => null) : null;
  const papers = Object.fromEntries((manifest?.exams ?? []).map(m => [adaptCbtExamMeta(m).id, m.exam_id]));
  const paperLabels=Object.fromEntries((manifest?.exams??[]).map(m=>[m.exam_id,m.label]));
  return <WrongAnswers papers={papers} paperLabels={paperLabels} label={exam.shortLabel===subject.label?subject.label:exam.shortLabel+" · "+subject.label}/>;
}

export default premiumPage(PerSubjectWrongAnswers, "오답노트");
