import { getAllExamNumbers, getExamByNumber } from "@/lib/data";
import { notFound } from "next/navigation";
import ExamResult from "./ExamResult";

export function generateStaticParams() {
  const numbers = getAllExamNumbers();
  return numbers.map((n) => ({ examNumber: String(n) }));
}

interface Props {
  params: Promise<{ examNumber: string }>;
}

export default async function ResultPage({ params }: Props) {
  const { examNumber } = await params;
  const exam=getExamByNumber(Number(examNumber));
  if (!exam) notFound();
  return <ExamResult examNumber={Number(examNumber)} questionTotal={exam.questions.length} />;
}
