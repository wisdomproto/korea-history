import {getExamByNumber} from "@/lib/data";
import {lessonArchive} from "@/lib/lesson-archive";
import {countsFor,storeFor} from "@/lib/answer-counts";
import {getAllExamTypes,getAllSubjects} from "@/lib/exam-types";
import {getCbtExam} from "@/lib/cbt-data";

const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
const recent=new Map<string,number>();
let windowStart=0;
function allowed(req:Request){
  const minute=Math.floor(Date.now()/60000);
  if(windowStart!==minute){
    windowStart=minute;
    recent.clear();
    setTimeout(()=>{if(windowStart===minute)recent.clear()},60000).unref();
  }
  const key=req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")?.split(",").at(-1)||"local";
  if(!recent.has(key)&&recent.size>=10000)return false;
  const n=(recent.get(key)??0)+1;
  recent.set(key,n);
  return n<=90;
}
async function choiceCount(id:number|string){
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
  if(!Number.isInteger(id)||id<1000||id>999999)return 0;
  const round=Math.floor(id/1000);
  const exam=getExamByNumber(round)??lessonArchive.find(e=>e.exam.examNumber===round);
  return exam?.questions.find(q=>q.id===id)?.choices.length??0;
}
async function handle(id:number|string,choice?:number){
  const size=await choiceCount(id);
  if(size<2||size>5)return reply(null,404);
  if(choice&&choice>size)return reply(null,400);
  try{return reply({counts:(await countsFor(storeFor(id),choice)).slice(0,size)})}
  catch{return reply(null,503)}
}
export function GET(req:Request){
  const id=new URL(req.url).searchParams.get("id")??"";
  return handle(id.startsWith("cbt:")?id:Number(id));
}
export async function POST(req:Request){
  const origin=req.headers.get("origin");
  if(!origin||URL.parse(origin)?.host!==(req.headers.get("host")||new URL(req.url).host)||
    (req.headers.has("sec-fetch-site")&&req.headers.get("sec-fetch-site")!=="same-origin"))return reply(null,403);
  if(req.headers.get("content-type")!=="application/json"||Number(req.headers.get("content-length"))>512)return reply(null,400);
  const data=await req.json().catch(()=>null);
  if(data?.consent!==true||!Number.isInteger(data.choice)||data.choice<1||data.choice>5)return reply(null,400);
  if(!allowed(req))return reply(null,429);
  return handle(data.id,data.choice);
}
