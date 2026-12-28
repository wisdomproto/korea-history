import {getExamByNumber} from "@/lib/data";
import {lessonArchive} from "@/lib/lesson-archive";
import {getAllExamTypes,getAllSubjects} from "@/lib/exam-types";
import {getCbtExam} from "@/lib/cbt-data";

export async function choiceCount(id:number|string){
  if(typeof id==="string"){
    const match=/^cbt:([^:/]{1,100}):([a-zA-Z0-9_-]{1,50}):([1-9]\d{0,2})$/.exec(id);
    if(!match)return 0;
    const [,stem,examId,no]=match;
    const known=getAllSubjects().some(s=>s.questionPool?.stem===stem)||getAllExamTypes().some(e=>
      [...e.subjects.required,...(e.subjects.selectable??[])].some(s=>s.stem===stem));
    if(!known)return 0;
    const exam=await getCbtExam(stem,examId);
    return exam?.questions.find(q=>q.number===Number(no))?.choices.length??0;
  }
  if(typeof id!=="number"||!Number.isInteger(id)||id<1000||id>999999)return 0;
  const round=Math.floor(id/1000);
  const exam=getExamByNumber(round)??lessonArchive.find(e=>e.exam.examNumber===round);
  const q = exam?.questions.find(item=>item.id===id);
  return q?.choiceCount ?? q?.choices.length ?? 0;
}
