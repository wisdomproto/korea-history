import {practice} from "./exam-drills";
import {studyCases} from "./study-case";
import raw from "./national-index.json";
import {buildCourse} from "./national-course";

export type Concept={
  key:string;unit:string;answer:string;prompt:string;other:string;
  refs:[string,number,number][];
};
const data=raw as unknown as Record<string,Concept[]>;
export function examNotebook(slug:string,note:string){
  const source=buildCourse(slug,note);
  if(!source||!data[note])return null;
  const {units,...header}=source;
  // Resolve every citation by stable exam + CBT number. Display the printed number.
  const lookup=new Map<string,[number,number]>();
  units.forEach((u,i)=>{
    u.questions.forEach((p,j)=>lookup.set(p.id+":"+p.question.questionNumber,[i,j]));
    u.archive.forEach((p,j)=>{if(!p.secondary)lookup.set(p.id+":"+p.number,[i,j+u.questions.length]);});
  });
  return {...header,units:units.map(({topicId,title,questions,archive,pairs})=>{
    const used=new Set(data[note].filter(c=>c.unit===topicId).map(c=>c.prompt.replace(/ → ___$/,"")));
    const concepts=data[note].filter(c=>c.unit===topicId)
      .sort((a,b)=>b.refs.length-a.refs.length||a.answer.localeCompare(b.answer,"ko"))
      .map(({key,answer,prompt,other,refs})=>{
        const citations=refs.map(([id,n,mask])=>{
          const coord=lookup.get(id+":"+n);
          if(!coord)throw Error("기출 연결 누락 "+id+":"+n);
          return [...coord,mask] as [number,number,number];
        });
        const anchors=practice[note]?.[topicId]?.[answer]?.split("/")??[];
        const examples=pairs.flatMap(([a,x,b,y])=>[
          {answer:a,prompt:x,other:b},{answer:b,prompt:y,other:a}
        ].filter(p=>{
          if(p.answer!==answer&&!anchors.includes(a))return false;
          if(p.prompt===prompt||p.prompt+" → ___"===prompt||p.prompt.includes(p.answer)||used.has(p.prompt))return false;
          used.add(p.prompt);
          return true;
        }));
        return {key,answer,prompt,other,citations,examples};
      });
    if(!concepts.length)throw Error("근거 없는 단원 "+note+"/"+topicId);
    const lesson=studyCases[note][topicId];
    const normalized=(text:string)=>text.replace(/\s/g,"").toLowerCase();
    const sample=normalized(lesson.title+lesson.example+lesson.why);
    const anchor=concepts.find(c=>sample.includes(normalized(c.answer)));
    const application=anchor?{title:lesson.title,example:lesson.example,why:lesson.why,key:anchor.key}:null;
    return {topicId,title,questions,archive,concepts,application};
  })};
}
export type Notebook=NonNullable<ReturnType<typeof examNotebook>>;
