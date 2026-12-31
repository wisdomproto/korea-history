import official from './estate-official-exams.json';
import type { CbtCategoryManifest, CbtExamData } from './cbt-data';

const papers = Object.values(official) as CbtExamData[];
const matches = (stem: string, exam: CbtExamData) => stem === `공인중개사-${exam.exam_id.slice(1, 2)}차`;

export function mergeEstateExams(stem: string, remote: CbtCategoryManifest | null): CbtCategoryManifest | null {
  const local = papers.filter(paper => matches(stem, paper));
  if (!local.length) return remote;
  const byId = new Map(remote?.exams.map(exam => [exam.exam_id, exam]));
  for (const {exam_id, label, date, question_count} of local) byId.set(exam_id, {exam_id, label, date, question_count});
  const exams = [...byId.values()].sort((a,b) => b.date.localeCompare(a.date));
  return { category: { ...(remote?.category ?? {name:stem.replace('-', ' '),code:local[0].exam_id.slice(0,2),url:local[0].url}), examCount:exams.length, questionCount:exams.reduce((sum,exam)=>sum+exam.question_count,0)}, exams };
}

export function estateExam(stem: string, examId: string): CbtExamData | null {
  const paper = papers.find(exam => matches(stem, exam) && exam.exam_id === examId);
  if (!paper) return null;
  return {...paper, questions:paper.questions.map(question=>({...question,text:`${paper.date.slice(0,4)}년 공인중개사 ${examId[1]}차 ${question.number>80?2:1}교시 · A형 · 원본 ${question.number>80?question.number-80:question.number}번`, sourceUrl:paper.url}))};
}
