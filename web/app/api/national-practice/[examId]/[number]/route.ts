import {archivedRow,subjects} from "@/lib/national-archive";
import {getCbtExam} from "@/lib/cbt-data";
import {adaptCbtExamMeta,adaptCbtQuestion} from "@/lib/cbt-adapter";

export async function GET(_request:Request,{params}:{params:Promise<{examId:string;number:string}>}){
  const {examId,number}=await params;
  const row=archivedRow(examId,Number(number));
  if(!row) return new Response(null,{status:404});
  const stem="9급-국가직-공무원-"+subjects[examId.slice(0,2)];
  const data=await getCbtExam(stem,examId);
  const q=data?.questions.find(q=>q.number===row[0]);
  if(!data||!q||q.question_id!==examId+"-"+row[1]) return new Response(null,{status:503});
  const exam=adaptCbtExamMeta(data);
  const question=adaptCbtQuestion(q,exam.id);
  question.statsKey=`cbt:${stem}:${examId}:${q.number}`;
  return Response.json({exam,question},{headers:{"Cache-Control":"public, max-age=3600, s-maxage=86400"}});
}
