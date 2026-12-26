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
// Korean reading tests how a reader interprets an unfamiliar passage. Only
// transferable reading skills belong in the memorization curriculum.
const readingSkills=new Set([
  "내용 일치","가치 평가","중심 내용","보조 사례","전개 방식","핵심 소재",
  "내용 추론","단순 확인","문단 배열","문장 삭제","지시 대상","수식 범위",
  "근거의 적합성","근거의 분량","정의","예시","분석","분류","대조","비교",
  "빈칸 추론","순서 배열","문장 연결","어휘 교체","통일성","경제성","응집성",
  "상관관계","인과관계","인과 관계","순차 서술","유추","사실 판단","가치 판단",
  "필자 목적","귀납","연역","열거","화제","주제","일부","전체","앞말 반복",
  "새 대상 도입","원인","결과","양보","조건","통념","반례","배제","공통점","차이점"
]);
// Retain transferable comprehension skills and language signals in reading units.
const englishReadingSkills:Record<string,Set<string>>={
  "reading-main":new Set("예시|주제|main idea|topic|소재|주장|사례|요약|세부 근거|제목|배경 정보|요지|사실 보고|제안|방법|중요성|contrast|example|conclusion|supporting detail|too broad|too narrow|appeal to emotion|appeal to reason".split("|")),
  "reading-detail":new Set("세부 정보|중심 주제|may|must|미만|이하|격주|주 2회|불일치|일치|제외|포함|오면|오지 않으면|at least|over|기한|지속|by|until|more than|no more than|no longer|not yet|if appropriate|without exception|사전 등록|유료 입장|a majority of|a minority of|a quarter|consume close to half|at most|alternate between A and B|in a row|be the first to|have yet to|every half an hour|maintain regular hours|first-come, first-served|in advance|from now on|in an instant|take as long as|in chronological order|out of chronological order|respective|respectively|by no means|solely|provided that|unless|run from A to B|with no break|mandatory|optional|every other week|twice a week|according to the passage|not correspond to the facts".toLowerCase().split("|")),
  "reading-flow":new Set("무관한 문장|빈칸 추론|글의 제목|문장 삽입|문단 배열|세부 일치|역접|인과|양보|예시|결과|원인|the opposite|the same|중심 문장|however|therefore|for example|in other words|actual|potential|absolutely true|not so|in the same way|on the other hand|former|latter|moreover|nevertheless|in contrast|similarly|furthermore|반박|재진술|as opposed to|in favor of|coherence|cohesion|as do those streets|so do they|상승|하락|대체|추가|유사성|차이".split("|"))
};
// Obsolete rules, one-off statistics and passage-only details stay in the
// original exam archive, but are excluded from the memorization curriculum.
const excludedStudyTerms:Record<string,Record<string,string[]>>={
  korean:{
    discourse:["행위 결과 중심 판단","행위 자체의 도덕성"],
    "history-language":["명칭 인출 실패"],
    "literature-modern":["그리움","모닥불","봄봄","사평역에서","귀천","소설가 구보 씨의 일일","그날이 오면","빼앗긴 들에도 봄은 오는가","나무의 철학","패강랭","난장이가 쏘아올린 작은 공","무진기행","동천","쉽게 씌어진 시","매미 울음 끝에","봄은","목넘이 마을의 개","이야기하는 쟁기꾼의 대지","바다와 나비","엄마 걱정","삼포 가는 길","중국인 거리","절정","나룻배와 행인","태평천하","비 오는 날이면 가리봉동에 가야 한다","파수꾼","풍장","향수","밖","안"],
    "literature-classic":["무정한 대승","은산","백설","두류산 양단수","고인도 날 못 보고","대미 못 오던가","보양이목"]
  },
  "admin-law":{
    t1:["구 농지개량조합의 징계관계"],
    t9:["구 국세징수법 가산금","사용료 체납 가산금","건축법상 공급중단 제재"],
    t14:["구 대기환경보전법 과실범"],
    t15:["300만 원","700만 원"],
    t16:["학교폭력 회의록"],
    t19:["계약직공무원의 보수 삭감"],
    t20:["도시관리계획의 효력"],
    t23:["구법상 목적 외 이용 예외"]
  },
  "admin-pa":{
    t2:["구 면접시험 평정요소","구 특수경력직 사례"],
    t3:["구 예산회계법의 예비금"],
    t4:["구 교육과학기술부","문화체육관광부의 국정홍보 기능","보건복지부","식품의약품안전처 소속","부총리"],
    t5:["고령화 지표","기초의원 정당공천 불허 시기"],
    t7:["구 기업예산회계법","국립중앙극장","한국철도공사","한국소비자원","한국연구재단"],
    t12:["2014년 국세 징수액 순위","분권교부세"]
  }
};
export function isStudyPair(note:string,topic:string,a:string,b:string){
  const terms=excludedStudyTerms[note]?.[topic]??[];
  if(terms.includes(a)||terms.includes(b))return false;
  const allowed=note==="korean"&&topic==="reading-modern"?readingSkills:note==="english"?englishReadingSkills[topic]:undefined;
  return !allowed||allowed.has(a.toLowerCase())&&allowed.has(b.toLowerCase());
}
const portableEnglishPairs=new Set([
  "shortage|surplus","plummet|skyrocket","curb|expand","accessible|ubiquitous",
  "alleviate|alleviation","emulate|inherit","illegible|legible",
  "consensus|uncertainty","anticipate|work out","accelerate|delay","lamentable|repentable",
  "paradoxical|self-evident","drop|specify","emission|preservation",
  "localized|uniform"
].map(pair=>pair.split("|").sort().join("|")));
export function studyUnit(note:string,topic:string,a:string,b:string){
  if(note==="english"&&englishReadingSkills[topic]&&portableEnglishPairs.has([a,b].sort().join("|")))return "vocabulary";
  return isStudyPair(note,topic,a,b)?topic:null;
}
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
