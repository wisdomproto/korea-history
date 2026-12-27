import {getCbtExam} from "@/lib/cbt-data";
import {adaptCbtExamMeta,adaptCbtQuestion} from "@/lib/cbt-adapter";
import {poolFor} from "@/lib/pool-notes";

export async function GET(request:Request){
  const params=new URL(request.url).searchParams;
  const stem=params.get("stem")??"";
  const paper=params.get("paper")??"";
  const num=Number(params.get("num"));
  if(!poolFor(stem)||!/^\w{1,40}$/.test(paper)||!Number.isSafeInteger(num)||num<1)return new Response(null,{status:404});
  const data=await getCbtExam(stem,paper);
  const source=data?.questions.find(q=>q.number===num);
  if(!data||!source)return new Response(null,{status:404});
  const exam=adaptCbtExamMeta(data);
  const question=adaptCbtQuestion(source,exam.id);
  question.statsKey=`cbt:${stem}:${paper}:${num}`;
  question.choiceCount=source.choices.length;
  return Response.json({exam,question},{headers:{"Cache-Control":"public, max-age=3600, s-maxage=86400"}});
}
