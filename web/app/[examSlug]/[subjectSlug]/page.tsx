import { notFound, permanentRedirect } from "next/navigation";
import { getExamTypeBySlug, getSubjectBySlug } from "@/lib/exam-types";
import { getNoteForSubjectLabel } from "@/lib/civil-notes";
import { HISTORY_ROUTES, isHistorySubject } from "@/lib/korean-history-redirect";

interface PageProps {
  params: Promise<{ examSlug: string; subjectSlug: string }>;
}

// Former subject landings now resolve to their existing learning pages.
export default async function SubjectLanding({ params }: PageProps) {
  const { examSlug, subjectSlug } = await params;
  if (decodeURIComponent(examSlug) === "운전면허") permanentRedirect("/운전면허?view=" + (subjectSlug === "notes" ? "summary" : "practice"));
  const exam = getExamTypeBySlug(decodeURIComponent(examSlug));
  const subject = getSubjectBySlug(decodeURIComponent(subjectSlug));
  if (!exam || !subject) notFound();

  if (isHistorySubject(subject.id)) permanentRedirect(exam.id === "korean-history" ? "/" + encodeURIComponent("한능검") : HISTORY_ROUTES.main);

  const ref = exam.subjects.required.find(item => item.subjectId === subject.id)
    ?? exam.subjects.selectable?.find(item => item.subjectId === subject.id);
  if (!ref) notFound();

  const base = `${encodeURI(exam.routes.main)}/${encodeURIComponent(subject.slug)}`;
  if (ref.status === "live" && (ref.stem ?? subject.questionPool?.stem)) {
    permanentRedirect(base + "/exam");
  }
  if (getNoteForSubjectLabel(subject.label)) permanentRedirect(base + "/notes");
  permanentRedirect(encodeURI(exam.routes.main) + "#exam-subjects");
}
