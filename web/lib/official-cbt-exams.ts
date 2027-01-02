import raw from "./official-cbt-exams.json";
import type { CbtCategoryManifest, CbtExamData } from "./cbt-data";

const papers=raw as Record<string,Record<string,CbtExamData>>;

export function officialCbtExam(stem:string,id:string):CbtExamData|null {
  return papers[stem]?.[id]??null;
}

export function mergeOfficialCbt(stem:string,remote:CbtCategoryManifest|null):CbtCategoryManifest|null {
  const local=Object.values(papers[stem]??{});
  if(!local.length)return remote;
  const byId=new Map(remote?.exams.map(exam=>[exam.exam_id,exam]));
  for(const {exam_id,label,date,question_count} of local)byId.set(exam_id,{exam_id,label,date,question_count});
  const exams=[...byId.values()].sort((a,b)=>b.date.localeCompare(a.date));
  return {category:{...(remote?.category??{name:stem,code:stem,url:local[0].url}),examCount:exams.length,questionCount:exams.reduce((sum,exam)=>sum+exam.question_count,0)},exams};
}
