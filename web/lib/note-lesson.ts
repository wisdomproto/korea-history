import { getAllExams } from "./data";
import { noteEvents } from "./atlas-navigation";
import { comparable } from "./note-passages";
import { lessonTopics } from "./lesson-topics";
import { evidenceIds, lessonEvidence } from "./lesson-evidence";
import { withLessonArchive } from "./lesson-archive";
import type { DrillQuestion, Lesson, LessonLink } from "./lesson-links";
import { visualQuestions } from "./note-questions";
import { IMJIN_NOTE } from "./imjin-links";
import { imjinSources } from "./imjin-sources";
import type { Note } from "./notes";
import type { Question } from "./types";
import { historyAutoConcepts } from "./history-auto-study";

export function getTopics(id:string) {
  const topics = Object.entries(lessonTopics[id] ?? {}).map(([title,rows])=>({
    title,
    cards: rows.map(row=>{
      const [answer,clue,event] = row.split("|");
      return {answer,clue,event};
    }),
  }));
  const existing = new Set(topics.flatMap(topic => topic.cards.map(card => card.answer)));
  const extra = historyAutoConcepts(id).filter(row => row.newFact && !existing.has(row.answer));
  if(extra.length) topics.push({title:"기출 보강 개념",cards:extra.map(row=>({answer:row.answer,clue:row.body,event:row.event??""}))});
  return topics;
}

// A board can cover only part of a note. Preserve the other indexed incidents
// and distinguish a linked illustration from a match in the actual answers.
const generic = /^(조선|고려|고구려|백제|신라|한국|대한민국|정부|왕건|나라|중국|일본|삼국|광주|의병|개혁|대통령|임시정부|독립운동|기념|통치|제도|수도|전쟁|항쟁|정치|천도|봉기|경제|설립|조선전기|조선후기|자유|국가|교육|문화|분화|사회|양반|중인|여성|군사|혁명|지방|결성|조직|건국|세력|평양|설치|최초|정비|편찬|수립|수용|철기|공포|추진|호족|서인|남인|동인|전세|상민|전쟁종결|연합군|법률|조약|한양|국회|전국확산|사건|개항|시대|국왕|해안생활|대외관계|통일|연해주|위원회|경복궁|일본군|조선총독부|상품작물|사상|궁궐|개경|사찰|대통령제|일본과의무역|한글|조선시대|이동생활|신라의|금동불상|정치기구|농경과정착|후백제|거란의침입|고려건국|삼국시대|독립선언)$/;
const clean = (words:string[])=>[...new Set(words.map(comparable))].filter(t=>t.length>=2 && !generic.test(t) && /[가-힣]/.test(t));
// Short names need context. In particular, the Baekje surname 부여씨 and
// the verb 부여하다 are not references to the early state of Buyeo.
const distinctive:Record<string,string[]> = {
  부여:["사출도","영고","우제점법","마가우가"], 삼한:["소도","천군","신지와읍차"],
  옥저:["골장제","가족공동무덤","민며느리제"], 동예:["책화","무천","족외혼","과하마"],
  변한:["덩이쇠","철을생산"], "8조법":["범금8조","8조의법","8조의금법"],
  "연천 전곡리":["전곡리"], "두루봉 동굴":["흥수아이"], "서울 암사동":["암사동"],"부산 동삼동":["동삼동"],
  "음서":["음서제","조상의공로"],"공음전":["공음전시"],"신진 사대부":["신진사대부"],
  "태학":["태학을세"],"흥덕왕":["청해진"],"천민":["공노비","사노비"],
  "5위":["오위도총부"],"제승방략":["제승방략체제"],"민족 말살 통치":["황국신민서사"],
  "제1차 조선 교육령":["보통학교의수업연한을4년"],"제3차 조선 교육령":["조선어를수의과목"],
  "풍수지리설":["도선"],"원종·애노의 난":["원종과애노"],"정혜공주묘":["정혜공주"],
  "서산 마애삼존불":["마애여래삼존상","마애삼존불"],"강화 천도":["강화도로수도","강화도로천도"],
  "의정부 서사제":["의정부의심의"], "3·1 운동":["삼일운동"], "나주역 사건":["나주역"],
  "4·13 호헌 선언":["호헌선언","호헌조치"],"1·4 후퇴":["14후퇴"],"5·16 군사 정변":["516군사정변","516군사쿠데타"],
  "해인사 장경판전":["장경판전"], "훈민정음 해례본":["해례본"], "종묘제례 및 제례악":["종묘제례악"],
};
function contains(text:string,word:string) {
  // Word boundaries disappear during normalization (왕의 상황, 강홍립이 이끄는).
  if(word==="의상") return /의상(대사|법사|의|은|과|이|을|에게|등|$)/.test(text);
  if(word==="이이") return /율곡|이이(선생|의|는|가|에게|$)/.test(text);
  if(word==="부여") return /부여(?!씨|한|하|받|된|했|할|에있는|정림|능산리)/.test(text);
  if(word==="변한") return /변한(?!다|것|모습)/.test(text);
  if(word==="태조") return /태조(?!왕때|왕은|왕이|왕의)/.test(text);
  return text.includes(word);
}
const compare = /순서|순으로|사이의|사이에|시간 순|시기순|순차|앞선 것|나열한|일어난 순/;
const eras:Record<string,RegExp> = {
  s1:/선사|삼국|남북국|고대/,s2:/고려|삼국|남북국/,s3:/조선/,s4:/조선/,
  s5:/근대|조선/,s6:/일제|근대/,s7:/현대/,
};

// A reviewed citation can cross note and era boundaries. Require a visible
// source even if the local question bank is replaced by a different version.
export function reviewedLinks(noteId:string, card:string, q:Question, event?:string):LessonLink[] {
  const evidence=lessonEvidence[noteId]?.[card];
  if (!evidence) return [];
  const links:LessonLink[]=[];
  const id=q.id;
  const base={id,card,event,hint:evidence.hint};
  const kind=compare.test(q.content) ? "compare" : "direct";
  if (evidence.passages?.includes(id) && (q.imageUrl || q.passage)) {
    links.push({...base,kind,evidence:"passage"});
  }
  for (const [qid,choice,term] of evidence.choices ?? []) {
    if (qid!==id) continue;
    if (term ? !comparable(q.choices[choice-1] ?? "").includes(term) : !q.choiceImages?.[choice-1] && !q.fullQuestionImage) continue;
    links.push({...base,kind:choice===q.correctAnswer?kind:"trap",choice,term,evidence:term?"text":"image"});
  }
  if (evidence.related?.includes(id)) {
    links.push({id,card,event,kind:"related",evidence:"context",hint:evidence.reason});
  }
  // The single-question API takes the first match. Prefer the tested
  // passage or correct choice when several options refer to the same card.
  return links.sort((a,b)=>Number(a.kind==="trap")-Number(b.kind==="trap"));
}

export function getLesson(note:Note):Lesson {
  const topics=getTopics(note.id);
  const cards=topics.flatMap(t=>t.cards);
  const events=noteEvents(note.id);
  const reviewed = cards.filter(c=>lessonEvidence[note.id]?.[c.answer]);
  const subjects=[
    ...cards.map(c=>{
      const clues=c.clue.split(/ · /).filter(w=>w.length>=3 && w.length<=12 && !/년|때|으로|에서|등 |에 |^첫 |후 /.test(w));
      const extras=note.id==="s2-03" && c.answer==="숙종" ? ["별무반"] : [];
      return {card:c.answer,event:c.event,terms:clean([c.answer,...distinctive[c.answer]??[],...clues,...extras])};
    }),
    ...events.map(e=>({card:undefined,event:e.id,terms:clean([e.title,...e.keywords]).filter(t=>t.length>2)})),
  ];
  // getStudyNote keeps only IDs valid in full-exam routes. The in-note
  // practice panel can also show individually reviewed older questions.
  const related = new Set([...note.relatedQuestionIds, ...evidenceIds(note.id)]);
  const indexed = new Set(note.indexedQuestionIds ?? note.relatedQuestionIds);
  const visual = new Set(visualQuestions[note.id]);
  const questions: DrillQuestion[] = [];
  const links: LessonLink[] = [];
  const order = {direct:0, compare:1, trap:2, related:3};
  for(const {exam,questions:bank} of withLessonArchive(getAllExams())) for(const q of bank) {
    const id=q.id;
    if(!related.has(id)) continue;
    const before=links.length;
    for (const row of historyAutoConcepts(note.id)) {
      const ref=row.refs.find(([qid])=>qid===id);
      if(!ref)continue;
      const mask=ref[1];
      if(mask&1)links.push({id,card:row.answer,event:row.event,kind:"direct",evidence:"passage",hint:row.body});
      q.choices.forEach((_,index)=>{if(mask&(1<<(index+1)))links.push({id,card:row.answer,event:row.event,choice:index+1,kind:index+1===q.correctAnswer?"direct":"trap",evidence:q.fullQuestionImage?"image":"text",hint:row.body});});
    }
    const choices=q.choices.map(comparable);
    const direct=[q.content,q.passage??"",q.choices[q.correctAnswer-1]].map(comparable);
    const firstLine=(q.explanation??"").split(/[①②③④⑤]|\n\s*[1-5][.)번]/)[0];
    const intro=/^\s*[1-5][.)번]/.test(firstLine)?"":comparable(firstLine.slice(0,100));
    const tags=(q.keywords??[]).map(comparable);
    const kind=compare.test(q.content)?"compare":"direct";
    const era=eras[note.sectionId]?.test(q.era);
    for (const {answer,event} of reviewed) {
      links.push(...reviewedLinks(note.id,answer,q,event));
    }
    if(note.id===IMJIN_NOTE) {
      const hint=imjinSources[id];
      for(const e of events.filter(e=>hint?.includes(e.id))) {
        const chapter=cards.filter(c=>c.event===e.id);
        // 명량 and 정유재란 share the same map marker and a single gallery.
        for(const c of chapter) {
          if(links.slice(before).some(l=>l.card===c.answer && l.evidence)) continue;
          const match=direct.some(text=>text.includes(comparable(c.answer)));
          links.push({id,event:e.id,card:c.answer,kind:match?kind:compare.test(q.content)?"compare":"related"});
        }
      }
    } else {
      // Do not extend keyword matching to unrelated cards on imported questions.
      for (const {event,card,terms} of !q.archiveSource && indexed.has(id) ? subjects : []) {
        if(card && links.slice(before).some(l=>l.card===card && l.evidence)) continue;
        // Avoid assigning a short or homonymous term to another era.
        const keys=terms.filter(k=>k.length>=4 || era || visual.has(id));
        if(!keys.length) continue;
        const hit=keys.find(k=>direct.some(text=>contains(text,k)));
        const choice=choices.findIndex((text,i)=>i!==q.correctAnswer-1 && keys.some(k=>contains(text,k)));
        if(hit) links.push({id,kind,card,event,term:hit});
        else if(choice<0 && keys.some(k=>(tags.includes(k) && (tags.length<=2 || visual.has(id))) || (k.length>=3 && contains(intro,k))))
          links.push({id,kind:kind==="compare"?kind:"related",card,event});
        if(choice>=0) links.push({id,card,event,kind:"trap",choice:choice+1,term:keys.find(k=>contains(choices[choice],k))});
      }
    }
    if(visual.has(id) && !links.slice(before).some(l=>l.kind!=="trap")) links.push({id,kind:"related"});
    if(links.length>before) questions.push({...q,examNumber:exam.examNumber,exam});
  }
  links.sort((a,b)=>order[a.kind]-order[b.kind] || b.id-a.id);
  return {topics,links,questions};
}
