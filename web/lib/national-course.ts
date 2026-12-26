import {getCivilTopic,getNoteTopicsIndex} from "./civil-notes";
import {nationalSeries,nationalExam} from "./national-exams";
import {adaptCbtQuestion,adaptCbtExamMeta} from "./cbt-adapter";
import {contrasts} from "./national-concepts";
import {hints} from "./national-hints";
import {archivedPapers,archivedRow} from "./national-archive";
import {koreanWorkbook} from "./korean-workbook";
import {studyCases} from "./study-case";

export const generalAdmin = "9급-국가직-일반행정";

// Official booklet order, one primary unit per question. Keep the same key in both directions.
const units: Record<string,string[]> = {
  g320250405: ["vocabulary","discourse","grammar","reading-modern","reading-modern","reading-modern","reading-modern","vocabulary","reading-modern","reading-modern","reading-modern","vocabulary","history-language","grammar","logic","logic","logic","logic","logic","discourse"],
  g320260404: ["discourse","grammar","logic","discourse","reading-modern","reading-modern","literature-classic","literature-classic","logic","reading-modern","logic","reading-modern","vocabulary","vocabulary","reading-modern","logic","grammar","discourse","logic","logic"],
  w920250405: ["vocabulary","vocabulary","grammar","practical","practical","reading-main","reading-detail","vocabulary","practical","reading-main","practical","grammar","grammar","reading-detail","reading-detail","reading-flow","reading-flow","reading-flow","reading-flow","reading-flow"],
  w920260404: ["vocabulary","vocabulary","grammar","practical","practical","reading-main","reading-detail","practical","vocabulary","practical","reading-detail","reading-detail","grammar","grammar","reading-main","reading-flow","reading-flow","reading-flow","reading-flow","reading-flow"],
  cy20250405: [12,4,2,20,10,1,19,1,6,16,21,22,9,3,3,8,13,6,11,1].map(i=>"t"+i),
  cy20260404: [12,11,6,16,9,3,15,14,9,7,1,1,13,8,1,5,17,12,2,21].map(i=>"t"+i),
  cz20250405: [8,8,1,1,1,1,3,3,5,5,4,4,4,2,2,2,7,10,12,10].map(i=>"t"+i),
  cz20260404: [8,2,1,1,4,3,12,2,1,4,8,1,10,2,10,2,12,3,3,11].map(i=>"t"+i),
};
export function unitFor(examId:string,num:number) {
  return units[examId]?.[num-1] ?? archivedRow(examId,num)?.[2][0];
}
const logic = {
  topicId:"logic",title:"조건 추론과 논증 평가",
  html:`<h3>조건을 화살표로 바꾸기</h3>
  <p>‘신청한 사람은 모두 등록된다’를 <strong>신청 → 등록</strong>으로 적는다. 화살표를 뒤집고 양쪽을 모두 부정한 ‘미등록 → 미신청’은 원래 문장과 항상 참·거짓이 같다.</p>
  <table><tbody><tr><th>확인된 사실</th><th>결론</th></tr>
  <tr><td>신청했다</td><td>등록됐다.</td></tr><tr><td>등록되지 않았다</td><td>신청하지 않았다.</td></tr>
  <tr><td>등록됐다</td><td>신청 여부는 모른다. 자동 등록 대상일 수도 있다.</td></tr>
  <tr><td>신청하지 않았다</td><td>등록 여부는 모른다.</td></tr></tbody></table>
  <h3>경우의 수 줄이기</h3><p>‘A 또는 B’에서 A가 거짓이면 B가 참이다. A가 참이면 B는 아직 모른다. ‘둘 중 하나만’이라는 제한이 있는지 확인한다.</p>
  <h3>반례로 검증하기</h3><p>‘모든 고니가 희다’는 주장에는 희지 않은 고니 한 마리가 반례가 된다. 흰 고니를 많이 보았다는 사실만으로 모든 고니가 희다고 확정할 수는 없다.</p>
  <h3>강화와 약화</h3><p>가설에서 예측을 먼저 끌어낸다. ‘그늘이 많을수록 온도가 낮다’면 같은 시간과 비슷한 조건에서 그늘이 많은 곳이 더 서늘하다는 관측은 가설을 강화한다. 두 지점의 고도까지 달랐다면 다른 설명도 가능해진다.</p>`
};
function sourceTopic(note:string,id:string) {
  if(note==="admin-law" && id==="control") return {
    topicId:id,title:"행정통제의 주체와 방식",
    html:"<h3>통제하는 기관은 어디에 속하는가?</h3><p>행정부를 기준으로 기관의 소속을 먼저 본다. 같은 행정부 안의 상급 기관 감독이나 자체 감사는 내부통제다. 국회의 국정감사, 법원의 사법심사, 시민과 언론의 감시는 외부통제다.</p><h3>독립성과 소속 구분</h3><p>직무상 독립적으로 활동한다는 설명만으로 외부통제라고 판단하지 않는다. 정부 조직 안에 속하는지부터 확인한다.</p>"
  };
  if(note==="korean" && id==="logic") return logic;
  const t=getCivilTopic(note,id,true);
  if(!t) return null;
  return {topicId:id,title:t.title.replace(/^\d+\.\s*/,"").replace(/\s*출제.*$/,"").replace(/\s*현대문학 통합$/,"").replace("빈출 누락 개념 (검증 후)","실효성 확보 수단").replace("빈출 누락 개념","예산과 조직"),
    html:t.html.replace(/\r\n/g,"\n").replace(/<div class="topic-head">[\s\S]*?<\/div>\s*<\/div>/,"").replace(/<h2[^>]*>[\s\S]*?<\/h2>/g,"")
      .replace(/ style="[^"]*"/g,"").replace(/<p>국어 시험의 절반 이상[\s\S]*?<\/p>/,"").replace(/<p>9급 영어의 절반[\s\S]*?<\/p>/,"").replace(" (외우면 30%는 보장)","")};
}

function originalTopic(note:string,id:string){
  const base=sourceTopic(note,id);
  const guide=note==="korean"?koreanWorkbook[id]:undefined;
  if(!base||!guide) return base;
  const body=base.html.split('<div class="trap-box">')[0]
    .replace(" — 70% 이상 차지","").replace("보쥬르, 댄스","예를 들어 외국어 원문 속 단어")
    .replace(/PSAT형 개편 후 거의 출제되지 않음.*?출제\./,"")
    .replace("사이시옷 (시냇가[시낻까]), ","")
    .replace("최초 한글소설","한글 소설");
  return {...base,html:`<h3>${guide.focus}</h3><div class="tldr-box"><strong>적용 예문</strong><p>${guide.example}</p></div>
    <h4>판단 과정</h4><p>${guide.reasoning}</p><div class="trap-box"><strong>오답을 피하는 기준</strong><p>${guide.trap}</p></div>
    ${body}<h3>예문으로 구분하기</h3><table><tbody>${guide.practice.map(([a,x,b,y])=>`<tr><th>${a}</th><td>${x.replace("___",a)}</td></tr><tr><th>${b}</th><td>${y.replace("___",b)}</td></tr>`).join("")}</tbody></table>`};
}
export function courseTopic(note:string,id:string){
  const base=originalTopic(note,id);
  const lesson=studyCases[note]?.[id];
  if(!base||!lesson) return base;
  const rows=lesson.practice.map(([a,x,b,y])=>
    `<tr><td>${x.replace("___","<strong>"+a+"</strong>")}</td><td>${y.replace("___","<strong>"+b+"</strong>")}</td></tr>`
  ).join("");
  return {...base,html:`<h3>${lesson.title}</h3><div class="case-box">${lesson.example}</div>
    <p>${lesson.why}</p><h4>나란히 비교하기</h4><table><tbody>${rows}</tbody></table>${base.html}`};
}
export function buildCourse(slug:string,note:string) {
  const series=nationalSeries.find(s=>s.slug===slug);
  if(!series || !contrasts[note]) return null;
  const ids=getNoteTopicsIndex(note).map(t=>t.topicId);
  if(note==="korean") ids.splice(1,0,"logic");
  if(note==="admin-law") ids.push("control");
  const archive=archivedPapers(series.label);
  const stem="9급-국가직-공무원-"+series.label;
  const questions=series.rounds.flatMap(round=>{
    const exam=adaptCbtExamMeta(round);
    const data=nationalExam(stem,round.exam_id)!;
    return data.questions.map(q=>({
      unit:unitFor(round.exam_id,q.number),exam,id:round.exam_id,
      topic:q.text.split(" · ")[1],hint:hints[round.exam_id]?.[q.number],
      question:{...adaptCbtQuestion(q,exam.id),statsKey:`cbt:${stem}:${round.exam_id}:${q.number}`},
    }));
  });
  return {subject:series.label,slug,count:questions.length+archive.length,firstYear:archive.at(-1)?.year,units:ids.map(id=>({
    archive:archive.filter(p=>p.units.includes(id)).map(({units,...p})=>({...p,secondary:units[0]!==id})),
    ...courseTopic(note,id)!,pairs:[...contrasts[note][id],...(note==="korean"?koreanWorkbook[id].practice:[]),...studyCases[note][id].practice],questions:questions.filter(q=>q.unit===id),
  }))};
}
export type Course=NonNullable<ReturnType<typeof buildCourse>>;
