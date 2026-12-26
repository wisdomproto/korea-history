import {practice} from "./exam-drills";
import {studyCases} from "./study-case";
import raw from "./national-index.json";
import {buildCourse} from "./national-course";
import {studyChapters,unitStudySources,lawCaseNotes} from "./national-textbook";
import {supplements,isSpellingError} from "./national-study-supplements";
import {reviewNationalBody} from "./national-body-review";
import {studyExamples} from "./national-study-examples";
import {createHash} from "node:crypto";

export type Concept={
  key:string;unit:string;answer:string;prompt:string;other:string;
  refs:[string,number,number][];
};
const data=raw as unknown as Record<string,Concept[]>;
import {isStudyPair,studyUnit,englishReadingSkills} from "./national-study-policy";
export {isStudyPair,studyUnit} from "./national-study-policy";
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
  const selected=data[note].map(c=>({...c,studyTopic:studyUnit(note,c.unit,c.answer,c.other)}));
  return {...header,units:units.map(({topicId,title,html,questions,archive,pairs})=>{
    pairs=pairs.filter(([a,,b])=>isStudyPair(note,topicId,a,b));
    const selectedConcepts=selected.filter(c=>c.studyTopic===topicId);
    const used=new Set(selectedConcepts.map(c=>c.prompt.replace(/ → ___$/,"")));
    const concepts=selectedConcepts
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
    const chapter=studyChapters[note]?.[topicId];
    const supplement=supplements[note]?.[topicId];
    if(!supplement)throw Error("기본 이론 보강 누락 "+note+"/"+topicId);
    const studyPairs=supplement.pairs.filter(([a,,b])=>studyUnit(note,topicId,a,b)===topicId);
    if(note==="english"&&topicId==="vocabulary"){
      for(const readingTopic of Object.keys(englishReadingSkills)){
        studyPairs.push(...supplements[note][readingTopic].pairs.filter(([a,,b])=>studyUnit(note,readingTopic,a,b)===topicId));
      }
    }
    // Earlier source notes include embedded problem sets and provisional frequency
    // labels. Keep that material in its dedicated training view.
    const blocks=note==="admin-law"?["exam-box","ox-quiz","case-box","trap-box"]:note==="admin-pa"?["exam-box","ox-quiz","tldr-box","trap-box"]:["exam-box","ox-quiz"];
    let reference=note==="admin-law"?html.replace('<div class="case-box">','<div class="tldr-box">'):html;
    for(const block of blocks){
      const opening=new RegExp('<div[^>]*class="[^"]*\\b'+block+'\\b[^"]*"[^>]*>','g');
      for(let match=opening.exec(reference);match;match=opening.exec(reference)){
        const tags=/<\/?div\b[^>]*>/g;tags.lastIndex=opening.lastIndex;
        let depth=1,end=opening.lastIndex;
        for(let tag=tags.exec(reference);tag;tag=tags.exec(reference)){
          depth+=tag[0].startsWith("</")?-1:1;
          if(!depth){end=tags.lastIndex;break;}
        }
        if(depth)break;
        reference=reference.slice(0,match.index)+reference.slice(end);
        opening.lastIndex=match.index;
      }
    }
    const escapeHtml=(value:string)=>value.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]!));
    const rows=new Map<string,string>();
    for(const [a,x,b,y] of [...supplement.pairs,...studyPairs]){
      for(const [term,definition] of [[a,x],[b,y]]){
        if(isStudyPair(note,topicId,term,term)&&!rows.has(term))rows.set(term,definition);
      }
    }
    const comparisons=Array.from(rows,([term,definition])=>`<tr><th scope="row">${escapeHtml(term)}</th><td>${escapeHtml(definition)}</td></tr>`);
    const tables=[];
    for(let i=0;i<comparisons.length;i+=24){
      tables.push(`<table><thead><tr><th>개념</th><th>의미와 판단 기준</th></tr></thead><tbody>${comparisons.slice(i,i+24).join("")}</tbody></table>`);
    }
    const overview=`<h3>단원의 흐름과 판단 기준</h3><p>${escapeHtml(supplement.overview)}</p>`;
    const cases=note==="admin-law"?lawCaseNotes[topicId]??[]:[];
    const precedentHtml=cases.length?"<h3>판례로 이해하는 법리</h3>"+cases.map(c=>
      `<h4>${escapeHtml(c.title)}</h4><p>${escapeHtml(c.body)} <a href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">판례 원문 ↗</a></p>`).join(""):"";
    const examples=(studyExamples[note]?.[topicId]??[]).map(([id,number,label])=>{
      const coord=lookup.get(id+":"+number);
      if(!coord)throw Error("대표 기출을 찾을 수 없음 "+id+":"+number);
      const [i,n]=coord;
      const dest=units[i],latest=dest.questions[n],old=dest.archive[n-dest.questions.length];
      return {id,number,label,unitIndex:i,questionIndex:n,year:id.slice(2,6),printed:latest?.question.questionNumber??old.printed};
    });
    const textbook={html:overview+reviewNationalBody(note,topicId,chapter?.html??reference),comparisonHtml:"<h3>개념과 비교 정리</h3>"+tables.join("")+precedentHtml,sources:unitStudySources(note,topicId),reviewed:!!chapter,examples};
    // Retain all reviewed practice pairs, even when their wording does not
    // literally occur in a paper. A practice prompt never invents a citation.
    const drills=[];
    const prompts=new Set(concepts.flatMap(c=>[c,...c.examples].map(p=>p.prompt.replace(/\s+→ ___$/,""))));
    for(const [a,x,b,y] of [...studyPairs,...pairs].filter(([a,,b])=>isStudyPair(note,topicId,a,b))){
      for(const [answer,cue,other,otherCue] of [[a,x,b,y],[b,y,a,x]]){
        const prompt=cue.includes("___")||cue.endsWith("?")?cue:cue+" → ___";
        const signature=prompt.replace(/\s+→ ___$/,"");
        if(answer===other||cue.toLowerCase().includes(answer.toLowerCase())||prompts.has(signature)||isSpellingError(note,topicId,cue))continue;
        prompts.add(signature);
        const key="study-"+createHash("sha256").update([note,topicId,answer,prompt].join("\n")).digest("hex").slice(0,16);
        const link=concepts.find(c=>c.answer===answer);
        drills.push({key,answer,prompt,other,why:other+" — "+otherCue.replace("___",other),count:link?.citations.length??null});
      }
    }
    return {topicId,title,questions,archive,concepts,application,textbook,drills};
  })};
}
export type Notebook=NonNullable<ReturnType<typeof examNotebook>>;
