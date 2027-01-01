import { notFound } from "next/navigation";
import { getExamTypeBySlug, getSubjectBySlug } from "@/lib/exam-types";
import { archiveStem } from "@/lib/pool-stem";
import { getCbtExam } from "@/lib/cbt-data";
import CbtResult from "./CbtResult";

export const dynamic = "force-dynamic";
export const metadata = { title:"시험 결과", robots:{index:false,follow:true} };
export default async function CbtResultPage({params}:{params:Promise<{examSlug:string;subjectSlug:string;examId:string}>}) {
  const {examSlug,subjectSlug,examId}=await params;
  const exam=getExamTypeBySlug(decodeURIComponent(examSlug));
  const subject=getSubjectBySlug(decodeURIComponent(subjectSlug));
  if (!exam||!subject) notFound();
  const ref=[...exam.subjects.required,...exam.subjects.selectable??[]].find(item=>item.subjectId===subject.id);
  const stem=archiveStem(exam.slug,subject.id,ref?.stem??subject.questionPool?.stem);
  if (!ref||!stem) notFound();
  const paper=await getCbtExam(stem,examId);
  if (!paper||!paper.questions.length) notFound();
  const base=exam.routes.main+"/"+encodeURIComponent(subject.slug);
  const suffix=subject.id==="korean-history"?"?fromPool=1":"";
  return <CbtResult examSlug={exam.slug} subjectSlug={subject.slug} paperId={examId} title={paper.label} eyebrow={exam.shortLabel===subject.label?subject.label:exam.shortLabel+" · "+subject.label} questionTotal={paper.questions.length} firstHref={`${base}/exam/${examId}/${paper.questions[0].number}${suffix}`} base={base}/>;
}
