import drivingBank from "@/lib/driving-bank.json";
import { getAllExamTypes, getAllSubjects, getCategoryById, type ExamType } from "@/lib/exam-types";
import { archiveStem } from "@/lib/pool-stem";
import poolIndex from "@/lib/pool-index.json";
import { getAllExams } from "@/lib/data";
import { getNotesIndex } from "@/lib/notes";
import type { HomeExamEntry } from "@/components/HomeExamPicker";

export const fmt = (value: number) => value.toLocaleString("ko-KR");
const poolMeta = poolIndex as Record<string,{questions:number;cards:number;drills?:number}>;
const preferred = [
  "9급-국가직-일반행정","9급-지방직-일반행정","9급-국가직-세무","9급-국가직-교정","9급-국가직-검찰사무",
  "9급-지방직-사회복지","경찰공무원","소방공무원","컴퓨터활용능력-1급","컴퓨터활용능력-2급","산업안전기사",
  "공인중개사","정보처리기사","전기기사","전산회계","한식조리기능사"
];

export function contentOverview() {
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
    totalExams:exams.length, totalQuestions:Object.entries(poolMeta).filter(([stem])=>!stem.startsWith("운전면허-학과시험필기-")).reduce((sum,[,pool])=>sum+pool.questions,0)+historyQuestions+drivingBank.questionCount,
    historyQuestions,historyRounds:history.length,historyNotes:getNotesIndex().length,
    totalCards:Object.values(poolMeta).reduce((sum,pool)=>sum+pool.cards,0),
    historyEntries: history.map(({exam,questions}) => ({ name: '제'+exam.examNumber+'회 한능검 심화', shortLabel: exam.examNumber+'회', href: '/exam/'+exam.examNumber+'/1', group: exam.examDate.slice(0,4)+'년', icon: '📜', questions:questions.length,priority:exam.examNumber })),
    civil:{...summarize(civil),entries:civil.map(entry)},
    cert:{...summarize(cert),entries:cert.map(entry)},
  };
}

export type HomeContent = ReturnType<typeof contentOverview>;
