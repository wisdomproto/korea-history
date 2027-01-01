const trainingRestorations = JSON.parse(fs.readFileSync(new URL("../lib/certificate-training-restorations.json", import.meta.url), "utf8").replace(/^\uFEFF/, ""));
import { reviewBaking, bakingInvalidQuestions } from "./cert-baking-review.mjs";
import { reviewAccounting } from "./cert-accounting-review.mjs";
import { reviewDiat, diatInvalidQuestions } from "./cert-diat-review.mjs";
import { reviewKoreanCooking } from "./cert-korean-cooking-review.mjs";
import * as studyPolicy from '../lib/national-study-policy.ts';
const { studyUnit } = studyPolicy.default ?? studyPolicy;
import { skills } from './pool-cues.mjs';
import { more } from './pool-extra.mjs';
import { mechanics } from './pool-mechanics.mjs';
import { subjectConcepts } from './pool-subject-concepts.mjs';
import { civilGapConcepts } from './civil-gap-concepts.mjs';
import { civilGapExpansion } from './civil-gap-expansion.mjs';
import { civilHistoryStudy } from './civil-history-study.mjs';
import { civilLanguageDirect, civilLanguageSkills } from './civil-language-review.mjs';
import * as lawSocial from './civil-law-social-review.mjs';
import * as science from './civil-science-review.mjs';
import * as engineering from './civil-engineering-review.mjs';
const conceptBank = [...subjectConcepts, ...civilGapConcepts, ...civilGapExpansion, ...civilHistoryStudy, ...civilLanguageSkills, ...lawSocial.civilLawSocialReview, ...science.civilScienceReview, ...engineering.civilEngineeringReview];
const civic = /공무원|^psat-|^군무원|^경찰|^소방공개|^해양경찰/;
const scopeMatches=(scope,stem)=>scope.test(stem.replace(/컴퓨터-일반$/, '컴퓨터일반'));
import { reviewed } from './reviewed-pools.mjs';
import { civilVisualReviewed } from './civil-visual-reviewed.mjs';
import { civilHistoryVisual } from './civil-history-visual.mjs';
import { civilHistoryDirect } from './civil-history-direct.mjs';
import { civilForestryDirect } from './civil-forestry-review.mjs';
import { civilEducationDirect } from './civil-education-review.mjs';
import { civilSocialDirect } from './civil-social-review.mjs';
import { civilLibraryDirect } from './civil-library-review.mjs';
import { civilAdminDirect } from './civil-admin-review.mjs';
import { administrativeLawTopic, civilAdminLawDirect, civilAdminLawReasons } from './civil-admin-law-review.mjs';
import { civilAdminScienceDirect, civilAdminScienceReasons } from './civil-admin-science-review.mjs';
import { civilFinanceDirect } from './civil-finance-review.mjs';
import { civilCustomsDirect } from './civil-customs-review.mjs';
import { civilMiscDirect } from './civil-misc-review.mjs';
import { civilPublicLawDirect } from './civil-public-law-review.mjs';
import { civilPoliceDirect } from './civil-police-review.mjs';
import { civilFireExtraDirect } from './civil-fire-extra.mjs';
import { civilCriminalProcedureExtraDirect, civilCriminalProcedureExtraVisual } from './civil-criminal-procedure-extra.mjs';
import { civilWelfareExtraDirect, civilWelfareExtraVisual } from './civil-welfare-extra.mjs';
import { civilInvestigationExtraDirect, civilInvestigationExtraVisual } from './civil-investigation-extra.mjs';
import { civilTaxScienceDirect, civilTaxScienceVisual } from './civil-tax-science-review.mjs';
import { civilLanguageVisual } from './civil-language-visual.mjs';
import { shareReadingSkill } from './civil-reading-skills.mjs';
import { reviewComputerSkills } from './cert-computer-skills-review.mjs';
import { reviewBeautyCertification } from './cert-beauty-review.mjs';
import { reviewSecurityAssociate, securityAssociateInvalidQuestions } from './cert-security-associate-review.mjs';
import { reviewSecurity, securityInvalidQuestions } from './cert-security-review.mjs';
import { reviewInformationCraft, informationCraftInvalidQuestions } from './cert-information-craft-review.mjs';
import { reviewInformationCraftPractical, informationCraftPracticalInvalid } from './cert-information-craft-practical-review.mjs';
import { reviewInformationAssociate, informationAssociateInvalidQuestions } from './cert-information-associate-review.mjs';
import { reviewInformationEngineer, informationEngineerInvalidQuestions } from './cert-information-engineer-review.mjs';
import { reviewIndustrialAssociate, industrialAssociateInvalidQuestions } from './cert-industrial-associate-review.mjs';
import { reviewIndustrialSafety } from './cert-industrial-safety-review.mjs';
import { reviewEstate } from './cert-estate-review.mjs';
import { reviewElectrician } from './cert-electrician-review.mjs';
import { reviewElectricalEngineer } from './cert-electrical-engineer-review.mjs';
import { reviewElectricalIndustrial } from './cert-electrical-industrial-review.mjs';
import { reviewElectricalConstruction, constructionInvalidQuestions } from './cert-electrical-construction-review.mjs';
import { reviewElectricalConstructionIndustrial, constructionIndustrialInvalidQuestions } from './cert-electrical-construction-industrial-review.mjs';
import { reviewConstructionSafetyIndustrial, constructionSafetyIndustrialInvalidQuestions } from './cert-construction-safety-industrial-review.mjs';
import { reviewConstructionSafety, constructionSafetyInvalidQuestions } from './cert-construction-safety-review.mjs';
import { reviewHazmatCraft, hazmatCraftInvalidQuestions } from './cert-hazmat-craft-review.mjs';
import { reviewHazmat, hazmatInvalidQuestions } from './cert-hazmat-review.mjs';
import { reviewFireIndustrialMechanical, fireIndustrialMechanicalInvalidQuestions } from './cert-fire-industrial-mechanical-review.mjs';
import { reviewFireIndustrial, fireIndustrialInvalidQuestions } from './cert-fire-industrial-review.mjs';
import { reviewFireMechanical, fireMechanicalInvalidQuestions } from './cert-fire-mechanical-review.mjs';
import { reviewFireElectrical, fireElectricalInvalidQuestions } from './cert-fire-electrical-review.mjs';
import * as certificateSectionsModule from '../lib/cert-sections.ts';
const { certificateSectionFor } = certificateSectionsModule.default ?? certificateSectionsModule;
export const visualReviewedRows = id => [...(civilVisualReviewed[id]??[]), ...(civilHistoryVisual[id]??[]), ...(civilTaxScienceVisual[id]??[]), ...(civilInvestigationExtraVisual[id]??[]), ...(civilWelfareExtraVisual[id]??[]), ...(civilCriminalProcedureExtraVisual[id]??[]), ...shareReadingSkill(id,civilLanguageVisual[id]??[]), ...(engineering.civilEngineeringVisual?.[id]??[]), ...(science.civilScienceVisual?.[id]??[]), ...(lawSocial.civilLawSocialVisual?.[id]??[])];
export const directReviewedRows = id => [...shareReadingSkill(id,civilLanguageDirect[id]??[]), ...(civilHistoryDirect[id]??[]), ...(civilForestryDirect[id]??[]), ...(civilEducationDirect[id]??[]), ...(civilSocialDirect[id]??[]), ...(civilLibraryDirect[id]??[]), ...(civilAdminDirect[id]??[]), ...(civilAdminLawDirect[id]??[]), ...(civilFinanceDirect[id]??[]), ...(civilCustomsDirect[id]??[]), ...(civilMiscDirect[id]??[]), ...(civilPublicLawDirect[id]??[]), ...(civilPoliceDirect[id]??[]), ...(civilFireExtraDirect[id]??[]), ...(civilCriminalProcedureExtraDirect[id]??[]), ...(civilWelfareExtraDirect[id]??[]), ...(civilInvestigationExtraDirect[id]??[]), ...(civilTaxScienceDirect[id]??[]), ...(engineering.civilEngineeringDirect?.[id]??[]), ...(science.civilScienceDirect?.[id]??[]), ...(lawSocial.civilLawSocialDirect?.[id]??[])];
const reviewedRows = id => [...(reviewed[id]??[]), ...visualReviewedRows(id), ...directReviewedRows(id)];
import fs from 'node:fs';

const criminalRowsFile = new URL('./civil-criminal-law-reviewed-rows.json', import.meta.url);
const criminalRows = fs.existsSync(criminalRowsFile) ? JSON.parse(fs.readFileSync(criminalRowsFile, 'utf8')) : {};
const priorityRowsFile = new URL('./civil-priority-reviewed-rows.json', import.meta.url);
const priorityRows = fs.existsSync(priorityRowsFile) ? JSON.parse(fs.readFileSync(priorityRowsFile, 'utf8')) : {};
const welfareRowsFile = new URL('./civil-social-welfare-reviewed-rows.json', import.meta.url);
const welfareRows = fs.existsSync(welfareRowsFile) ? JSON.parse(fs.readFileSync(welfareRowsFile, 'utf8')) : {};
const procedureRowsFile = new URL('./civil-criminal-procedure-reviewed-rows.json', import.meta.url);
const procedureRows = fs.existsSync(procedureRowsFile) ? JSON.parse(fs.readFileSync(procedureRowsFile, 'utf8')) : {};

const national=JSON.parse(fs.readFileSync(new URL('../lib/national-index.json',import.meta.url),'utf8'));
const norm=s=>(s??'').normalize('NFC').replace(/\s+/g,' ').trim();
const key=s=>norm(s).replace(/\s/g,'').toLowerCase();
const signature=(body,answer,other)=>JSON.stringify([key(body),key(answer),key(other)]);
const negative=/옳지 않|틀린|잘못된|맞지 않|적절하지 않|바르지 않|옳지 못|적합하지 않|잘못 설명|아닌 것|거리가 (?:가장 )?먼|아니한|관련이 없|않는 것|않은 것/;
const dependent=/^(?:이 경우|이와|이러한|그 |위의|다음|아래|보기|해당 사례|이것|이들|상기의|위 |그림|제시된|문제에서|정답|해설)|[㉠-㉿ⓐ-ⓩ①-⑳]|\(\s*\)/;
const generic=/^(?:다음|기타|전체|일반|자료|내용|조건|가장|모든|모두|구분|계산|가정|관계|해당|종류|다른|직접|간접|표준|판단|선택|대상|보기|증가|감소|분석|관리|계획|구성|기본|이상|이하|필요|예시|문제|설명|정답|가|나|다|라|마)$/;
const oldRule=/폐지된 (?:법|제도|규정)|구법상|구 (?:국세징수법|교육과학기술부|예산회계법|공공기관 개인정보보호법|기업예산회계법)|제[123]종 접지공사|특별 제\s*3종 접지|2014년 국세 징수액|구 면접시험 평정요소|구 특수경력직 사례|건설교통부|국토해양부|정보통신부장관|교육인적자원부|분권교부세|3·5·5만원|3ㆍ5ㆍ5만원/;
const oldSnapshot=/(?:19|20)\d{2}년(?:도)?\s*(?:기준|현재|당시|결산|통계|집계|현황|실적|예산액|시행 당시)|(?:당시|과거)의?\s*(?:통계|기준|재원|순위)/;
const passageQuestion=/다음\s*(?:글|지문)|글의\s*(?:내용|주제|요지|제목|순서|전개)|본문의\s*내용|필자|글을 읽고|글에서 알 수|글의 흐름|문단/;
const vocabQuestion=/밑줄.*(?:뜻|의미|단어|어휘)|문맥상.*(?:의미|어휘|뜻)|맞춤법|표준어|띄어쓰기|한자성어|한자어|단어의|사자성어|반의어|동의어|어법|문법|발음|관용구|속담/;
const languageStem=/국어(?:구)?$|영어(?:구)?$|언어논리|자료해석|상황판단|PSAT|psat/;
function subject(stem){return /행정법(?:총론)?$/.test(stem)?'admin-law':/행정학(?:개론)?$/.test(stem)?'admin-pa':/국어(?:구)?$/.test(stem)?'korean':/영어(?:구)?$/.test(stem)?'english':'';}
const nationalEntries=new Map();
for(const [sub,entries] of Object.entries(national)){
  const m=new Map();for(const c of entries){
    const sig=signature(c.prompt.replaceAll('___',c.answer),c.answer,c.other);
    const ok=studyUnit(sub,c.unit,c.answer,c.other)!==null;
    m.set(sig,ok||m.get(sig)===true);
  }nationalEntries.set(sub,m);
}
const templateMap=new Map([...skills,...more,...mechanics].map(([pattern,label,body,answer,other])=>[signature(body,answer,other),{pattern,label}]));
const timelineFile=new URL('../.exam-sources/timeline.json',import.meta.url);
const historyEntries=new Set(fs.existsSync(timelineFile)?JSON.parse(fs.readFileSync(timelineFile,'utf8')).map(([label,body])=>signature(body,label,'')):[]);
const historyEventFile = new URL('../.exam-sources/civil-history-events.json',import.meta.url);
const historyEvents = fs.existsSync(historyEventFile) ? JSON.parse(fs.readFileSync(historyEventFile,'utf8')) : [];
const historyNameCounts = new Map();
for(const e of historyEvents){
  for(const k of new Set(e.keywords.map(key)))historyNameCounts.set(k,(historyNameCounts.get(k)??0)+1);
}
const genericHistory=/^(?:고구려|백제|신라|발해|고려|조선|대한민국|대한제국|고조선|통일신라|삼국|남북국|근대|현대|일제|일본|중국|한국사|국왕|왕권|중앙|지방|농업|상업|교육|문화|불교|유교|도교|정치|사회|경제|전쟁|수도|한양|평양|경주|개경|한성|공주|부여|한강|독립|개혁|외교|통일|독립운동|신분제|과거제|성리학|실학|공법|조세|조약|헌법|민주주의|민족주의|사회주의|운동|정부|의병|선종|교종|[가-힣]{1,2}왕|[가-힣]{1,2}종)$/;
const historyConcepts = historyEvents.flatMap(e=>{
  const date=norm(e.date), title=norm(e.title);
  if(!date||!title||/연대 미상|연대미상|미확정|불명/.test(date))return [];
  const cues=e.keywords.filter(k=>key(k).length>=3&&historyNameCounts.get(key(k))===1&&!genericHistory.test(key(k))&&(key(title).includes(key(k))||key(e.summary).includes(key(k))));
  if(!cues.length)return [];
  const pattern=new RegExp("(^|[^가-힣A-Za-z0-9])(?:"+cues.map(k=>k.split(/\s+/).map(RegExp.escape).join("\\s*")).join("|")+")(?=$|[^가-힣A-Za-z0-9]|은|는|이|가|을|를|의|와|과|에|로|도|만)");
  const body=title+" · "+date+(e.summary?" — "+norm(e.summary):"");
  return [{name:title,pattern,body,answer:date}];
});
const historyConceptMap=new Map(historyConcepts.map(c=>[signature(c.body,c.answer,''),c]));
const languageSkillSignatures=new Set(civilLanguageSkills.map(c=>signature(c[3],c[4],c[5])));
const languageStrategySummary=new Set(civilLanguageSkills.filter(c=>/만$|길이|가장 긴|무작위|추측값|항상 동일|음절 수|글자 수|형식상|높은 점수부터|외부 상식|개별 사례|유사 사례/.test(c[5])).map(c=>signature(c[3],c[4],c[5])));
const curatedMap=new Map(conceptBank.map(([scope,pattern,label,body,answer,other])=>[signature(body,answer,other),{scope,pattern,label}]));
// Tighten generic cue matching: e.g. "주파수" alone in an AC circuit is
// not evidence that the wave-speed formula is being tested.
const targetedPatterns={
  '파동의 속력':/파동.{0,25}(?:속력|속도|파장)|(?:파장|진동수).{0,25}(?:속력|속도)|파장.{0,25}진동수|진동수.{0,25}파장/,
  '여사건':/여사건|적어도\s*한|한 번도|하나 이상.*확률|모두.*아닐.*확률/,
  '부피 단위':/부피.{0,30}(?:환산|변환|단위|리터|L|m[³3]|cm[³3])|(?:m[³3]|cm[³3]).{0,20}(?:리터|L)/i,
  '면적 단위':/면적.{0,20}(?:환산|변환|단위|cm|mm|㎡|m²|m2)|제곱미터/,
  '옴의 법칙':/옴의 ?법칙|전압.{1,35}전류.{1,35}저항|저항.{1,35}전류.{1,35}전압/,
  '평균 속력':/평균\s*속력|총거리.{0,20}시간|이동 거리.{0,20}시간/,
  '힘의 모멘트':/힘의 모멘트|모멘트.{0,25}(?:작용선|회전축|수직 거리)/,
};
function skillAllowed(stem,label){
  if(/논증 평가|내용 대조|빈칸 추론|문맥 속 의미|문장 배열|중심 내용|필연성|근거와 추론|조건 적용|자료의 충분성|자료 비교|조합형 판단|진술의 모순/.test(label))return languageStem.test(stem)||/사회$|독해/.test(stem);
  if(/띄어쓰기/.test(label))return /국어|언어/.test(stem);
  if(/셀 참조|정렬 방향/.test(label))return /컴퓨터|정보처리|문서|사무|전산|컴활/.test(stem);
  if(/매출총이익|매출채권 순액|재고의 흐름|유효이자율법|제조원가|회계 등식/.test(label))return /회계|세무|세법|재정|경영|원가|재무|공인중개사/.test(stem);
  return true;
}
const imageTextCache = new Map();
function imageText(img) {
  if (!URL.canParse(img?.url)) return "";
  const name=new URL(img.url).pathname.split("/").pop();
  if(!name||!/^[\w().-]+$/.test(name))return "";
  if(!imageTextCache.has(name)){
    const file=new URL("../.exam-sources/pools/ocr/"+name+".txt",import.meta.url);
    const text=fs.existsSync(file)?fs.readFileSync(file,"utf8").trim():"";
    imageTextCache.set(name,text);
  }
  return imageTextCache.get(name);
}
// OCR often inserts or removes spaces inside a known Korean technical term.
// Expand only literal, multi-syllable cue alternatives and preserve the original regex.
const evidencePatterns=new WeakMap();
function ocrCue(pattern){
  if(!evidencePatterns.has(pattern)){
    const alternatives=/^[가-힣 |]+$/.test(pattern.source)?pattern.source.split('|').filter(term=>term.replaceAll(' ','').length>=4):[];
    const spaced=alternatives.map(term=>term.replaceAll(' ','').split('').join('\\s*'));
    evidencePatterns.set(pattern,spaced.length?new RegExp('(?:'+pattern.source+')|(?:'+spaced.join('|')+')',pattern.flags):pattern);
  }
  return evidencePatterns.get(pattern);
}
function evidence(q,pattern,readImages=false){
  if(readImages)pattern=ocrCue(pattern);
  if(!q)return 0;
  let mask=pattern.test(norm(q.text))?1:0;
  if(readImages&&(q.originalText&&pattern.test(norm(q.originalText))||(q.images??[]).some(i=>pattern.test(norm(imageText(i))))))mask|=2;
  for(const c of q.choices??[])if(pattern.test(norm(c.text))||readImages&&(c.images??[]).some(i=>pattern.test(norm(imageText(i)))))mask|=1<<(c.number+1);
  return mask;
}

// Reuse validated Korean definitions across examination series only when a
// language question explicitly contains the term. Reading-passage subject
// matter is deliberately excluded from this cross-series vocabulary match.
const sharedKorean = national.korean.flatMap(c=>{
  if(!['grammar','vocabulary','spelling','history-language','rhetoric'].includes(c.unit)||!studyUnit('korean',c.unit,c.answer,c.other)||!c.prompt.includes('___'))return [];
  if(c.unit==='spelling'&&/비표준|잘못된 표기|틀린 표기/.test(c.prompt))return [];
  const words=[c.answer.replace(/\([^)]*\)/g,'').trim(),...Array.from(c.answer.matchAll(/\(([一-龥]+)\)/g),m=>m[1])].filter(t=>t.length>=2&&/^[가-힣一-龥A-Za-z0-9·\s]+$/.test(t));
  if(!words.length||generic.test(c.answer))return [];
  const pattern=new RegExp('(?<![가-힣一-龥A-Za-z0-9])(?:'+words.map(w=>w.split(/\s+/).map(RegExp.escape).join('\\s*')).join('|')+')(?=$|[^가-힣一-龥A-Za-z0-9]|은|는|이|가|을|를|에|의|과|와|하|되|인|으로|로|이다|하다|했다|할|한|해)');
  return [{...c,body:c.prompt.replaceAll('___',c.answer),pattern}];
});
function sharedKoreanMask(q, concept) {
  const stem=norm(q.text);
  if(!vocabQuestion.test(stem)&&!/품사|음운|문장 성분|한자|성어|규범|독음|언어의 특성|표기|조어법|활용|격률|표현 기법/.test(stem))return 0;
  let mask=concept.pattern.test(stem)?1:0;
  for(const c of q.choices??[])if(concept.pattern.test(norm(c.text))||(c.images??[]).some(img=>concept.pattern.test(norm(imageText(img)))))mask|=1<<(c.number+1);
  return mask;
}
function validAnswer(q){const correct=q?.choices?.filter(c=>c.is_correct);return correct?.length===1&&correct[0].number===q.correct_answer?correct[0]:null;}
function literalCount(body,answer){return answer ? body.split(answer).length-1 : 0;}
function standalone(body){return body.length>=8&&!dependent.test(body)&&!/\?\s*$|^\d+[.,]?\d*\s*\S{0,5}$|^\s*[A-Z가-힣]\s*[,·]/.test(body);}
function temporal(stem,name,body){
  if(!/법|행정|세무|세법|회계|안전|전기|건축|공인중개사|소방|위험물|관세|교정|복지|노동|보험/.test(stem))return false;
  return oldRule.test(name+' '+body)||oldSnapshot.test(name+' '+body)||(/공인중개사|민법/.test(stem)&&/분묘기지권/.test(body)&&/지료.{0,30}(?:지급할 필요가 없다|지급할 의무가 없다|지급의무가 없다|무상)/.test(body));
}
export function classify(stem,sub,paper,q,name,note){
  const [body,answer,other,,,picture,imageKind,mode]=note;
  const b=norm(body),a=norm(answer),o=norm(other), sig=signature(b,a,o);
  if(mode==='comparison')return comparisons(stem,q).some(c=>key(c.name)===key(name)&&signature(c.body,c.answer,c.other)===sig)?'drill':'unverified';
  const direct=reviewedRows(paper.exam_id).find(([n,,label,body,answer,other])=>n===q.number&&key(name)===key(label)&&signature(body,answer,other)===sig);
  if(direct)return temporal(stem,name,b)?'obsolete':direct[6]==='summary'?'summary':answer?'drill':'invalid-answer';
  if(!answer)return 'invalid-answer';
  const previousReading = [...(civilLanguageDirect[paper.exam_id]??[]), ...(civilLanguageVisual[paper.exam_id]??[])].find(([n,,label,body,answer,other])=>n===q.number&&key(name)===key(label)&&signature(body,answer,other)===sig);
  if(previousReading&&shareReadingSkill(paper.exam_id,[previousReading])[0]!==previousReading)return 'consolidated-reading';
  if(temporal(stem,name,b))return 'obsolete';
  if(/한국사|한국역사/.test(stem)&&historyEntries.has(sig))return literalCount(b,a)===1?'drill':'summary';
  const historical=historyConceptMap.get(sig);
  if(historical&&/한국사|한국역사/.test(stem))return evidence(q,historical.pattern,true)?'drill':'unrelated';
  const fromNational=nationalEntries.get(sub)?.get(sig);
  if(fromNational!==undefined)return fromNational?'drill':'passage';
  const curated=curatedMap.get(sig);
  if(curated)return scopeMatches(curated.scope,stem)&&(languageSkillSignatures.has(sig)?curated.pattern.test(norm(q.text)):evidence(q,curated.pattern,true))?(languageStrategySummary.has(sig)?'summary':'drill'):'unrelated';
  const template=templateMap.get(sig);
  if(template){
    if(!skillAllowed(stem,template.label))return 'unrelated';
    const pattern=targetedPatterns[template.label];
    return pattern&&!evidence(q,pattern)?'unrelated':'drill';
  }
  const text=norm(q.text),right=validAnswer(q);
  if(!right)return 'invalid-answer';
  // An answer to an unfamiliar passage is practice, not a standalone fact.
  if(languageStem.test(stem)&&passageQuestion.test(text)&&!vocabQuestion.test(text))return 'passage';
  if(/^(?:퀴즈|문항|제시된|다음|보기|위의|문제|주어진)|[㉠-㉿①-⑳]/.test(name)||generic.test(name))return 'generic';
  if(!standalone(b)|| /(?:설명|서술|내용|특징|옳은|틀린|맞는|적절한|바른|해당하는|가리키는)\s*(?:것|것은|것이|것의)?$/.test(b))return 'context';
  if(picture&&imageKind==='choice')return 'image-context';
  // Current law must be checked for individual numerical rules. Old numerical
  // rules and exact exam scenarios stay available through the original exam.
  if(/(?:19|20)\d{2}년\s*(?:A|B|갑|을|제시|기준|의 경우)|^(?:갑|을|병|A|B|C)(?:은|는|이|가)\s/.test(b)&&!/형법|형사소송법|민법|공인중개사/.test(stem))return 'context';
  if(/^(?:\d+[.,]?\d*\s*(?:원|명|개|회|%|배|년|일|분|초|m|V|A|W|Ω)|[A-Dㄱ-ㅎ])$/i.test(a)&&!key(b).includes(key(a)))return 'context';
  const matching=q.choices.filter(c=>key(c.text)===key(b));
  if(matching.length){
    if(matching.length!==1||matching[0].is_correct===negative.test(text))return 'invalid-answer';
    // A true statement can be used for study, but a blank must be actually
    // inferable from the sentence, not the group name attached by a parser.
    return literalCount(b,a)===1?'drill':'summary';
  }
  if(o&&key(right.text)===key(a)&&!negative.test(text)&&!q.images?.length){
    const sourceCue=key(text).includes(key(b));
    const termAnswer=a.length<=36&&!/[甲乙丙丁]|[①-⑳㉠-㉿]|(?:경우|것|하는 사람|하는 행위|있다|된다|한다|없다)$/.test(a);
    if(sourceCue&&termAnswer&&!/^(?:갑|을|병|A|B|C)(?:은|는|이|가)\s/.test(b))return 'drill';
    if(!civic.test(stem)&&key(b).includes(key(a)))return literalCount(b,a)===1?'drill':'summary';
    if(!civic.test(stem)&&/(?:무엇|의미|뜻|명칭|용어|기법|정의|방법|종류|하는가|나타내|가리키|설명|일컫|부르는|지칭)/.test(text))return 'drill';
  }
  // A genuine explanation that names the correct concept may be retained, but
  // keep it out of drills when the answer is absent or ambiguous.
  if(o&&key(right.text).includes(key(a))&&literalCount(b,a)===1&&!negative.test(text)&&!q.images?.length&&(!civic.test(stem)||key(right.text).includes(key(b))))return 'drill';
  if(picture)return 'image-context';
  if(!civic.test(stem)&&o&&key(right.text).includes(key(a))&&key(q.explanation).includes(key(b))&&literalCount(b,a)===1&&!negative.test(text))return 'drill';
  if(!o&&literalCount(b,a)===1&&key(text).includes(key(name)))return 'summary';
  return 'unverified';
}

// A second pass for clearly named concepts where the first extraction was too strict.
const focusPattern=/^(?:다음 중 |다음은 |일반적으로 |다음에서 )?(.{2,45}?)(?:에 대한|에 관한|에 대하여|에 관하여|의|과 관련한|와 관련한)\s*(?:설명|내용|특징|특성|기능|역할|정의|장점|단점)/;
const unresolvedContext=/[㉠-㉿①-⑳]|(?:갑|을|병|정|[A-Z])국|[A-Z][~∼〜～]|(?:그림|표|보기|위글|윗글|밑줄|제시된|위의|아래|다음과 같은|이 경우|이것|그것|이러한|해당 사례|갑은|을은|병은)/;
const datedRule=/\d+\s*(?:원|달러|만원|억원|일|개월|년|명|회|시간|%|센티미터|mm|cm|m\b)|장관|위원회|신고기한|납부기한|과태료|벌금|형량|시행일/;
// Compare complete, independent propositions from the same single-answer question.
const comparisonFocus=/^(.{2,65}?)(?:에 대한|에 관한|에 대하여|에 관하여|과 관련된|와 관련된|과 관련한|와 관련한|의)\s*(?:설명|내용|특징|특성|기능|역할|정의|장점|단점)(?:으로|중|에서|은|는|중에서)?\s*(?:옳은|옳지 않은|틀린|맞는|맞지 않은|바른|바르지 않은|적절한|적절하지 않은|잘못된)\s*(?:것은|것이|것)\s*[?？.]?$/;
const civilComparisonTopic = /^(?:다음|보기|자료|그림|문제|제시된|우리나라|어떤|각 |이 |상기|위|해당)|[㉠-㉿①-⑳]/;
function comparisons(stem,q){
  if(!civic.test(stem)||!validAnswer(q)||/국어|영어|한국사|언어논리|자료해석|상황판단/.test(stem))return [];
  const text=norm(q.text).replace(/^다음\s*중\s*/,'').replace(/^다음\s*/,'').trim();
  if(q.images?.length||q.choices.some(c=>c.images?.length)||/가장|모두|짝지|고른|예외|복수|정답 없음|오류|법령|법률|시행령|시행규칙|규정|판례|조문|법상|법에/.test(text))return [];
  const name=text.match(comparisonFocus)?.[1]?.trim();
  if(!name||name.length>50||/[.!?]|[A-Z]국|[갑을병정]국|\s이$/.test(name)||civilComparisonTopic.test(name)||generic.test(name)||unresolvedContext.test(name))return [];
  const neg=negative.test(text);
  const independent=c=>{
    const b=norm(c.text);
    return b.length>=12&&b.length<=210&&/[다임함됨][.。]?$/.test(b)&&standalone(b)&&!unresolvedContext.test(b)&&!/^(?:그 |이 |이들|그러한|이에|그에|이는|그는|여기|전자는|후자는|전자 |후자 )|[①-⑳㉠-㉿ㄱ-ㅎ]|[갑을병정]의 사례|^\d|\(단,|^정답|두 가지 모두|위와 같이/.test(b)&&!temporal(stem,name,b)&&(!/법|행정|세무|회계|경찰|교정|복지|노동|보험|안전|소방|건축/.test(stem)||!datedRule.test(b));
  };
  const good=q.choices.filter(c=>c.is_correct!==neg&&independent(c));
  const bad=q.choices.filter(c=>c.is_correct===neg&&independent(c));
  if(!good.length||!bad.length)return [];
  const result=[];
  for(const correct of good){
    const body=norm(correct.text);
    if(q.choices.filter(c=>key(c.text)===key(body)).length!==1)continue;
    const other=bad.filter(c=>norm(c.text).length>=body.length*.55&&norm(c.text).length<=body.length*1.8&&key(c.text)!==key(body)&&q.choices.filter(o=>key(o.text)===key(c.text)).length===1).sort((a,b)=>Math.abs(a.text.length-body.length)-Math.abs(b.text.length-body.length))[0];
    if(!other)continue;
    result.push({name,body,answer:body,other:norm(other.text),mask:(1<<(correct.number+1))|(1<<(other.number+1))|1});
  }
  return result;
}
function directDefinition(stem,q){
  if(/국어|영어|한국사|한국역사|언어논리|자료해석|상황판단/.test(stem)||q.images?.length||q.choices.some(c=>c.images?.length))return null;
  const right=validAnswer(q),text=norm(q.text);
  if(!right||negative.test(text)||unresolvedContext.test(text)||/계산|얼마|몇\s|값은|고른|모두|순서|짝지|해당하지|복수|오류/.test(text))return null;
  if(!/(?:의미하는|일컫는|가리키는|지칭하는|정의하는|명칭은|용어는|부르는|무엇인가|무엇이라|기법은|방법은|나타내는|해당하는)/.test(text))return null;
  const answer=norm(right.text);
  const term=v=>v.length>=2&&v.length<=32&&/[가-힣a-zA-Z]{2}/.test(v)&&!/[①-⑳㉠-㉿ㄱ-ㅎ=→?%:]/.test(v)&&!/^(?:\d|다음|모두|없음|해당|그림)|(?:한다|있다|없다|된다|것|하는 사람|하는 행위|경우|이하|이상)[.。]?$/.test(v);
  if(!term(answer)||generic.test(answer)||key(text).includes(key(answer)))return null;
  if(/법|행정|세무|세법|회계|안전|경찰|관세|교정|복지|노동|보험/.test(stem)&&datedRule.test(text))return null;
  const body=text.replace(/^다음 중\s*/,'').replace(/\\?$/,'').trim();
  if(body.length<27||!standalone(body)||/^(?:다음|아래|보기|어떤|가장|올바른)|(?:옳은|적절한|맞는|올바른) 것은$/.test(body))return null;
  const alternatives=q.choices.filter(c=>!c.is_correct&&term(norm(c.text))&&norm(c.text).length>=answer.length/2&&norm(c.text).length<=answer.length*2.2).sort((a,b)=>Math.abs(a.text.length-answer.length)-Math.abs(b.text.length-answer.length));
  if(!alternatives.length)return null;
  const other=norm(alternatives[0].text);
  if(key(answer)===key(other)||key(answer).includes(key(other))||key(other).includes(key(answer)))return null;
  return {name:answer,body,answer,other,mask:1|(1<<(right.number+1))};
}
function focusedFacts(stem,q){
  const text=norm(q.text);
  if(!validAnswer(q)||languageStem.test(stem)||/한국사|한국역사|국어|영어|언어논리|자료해석|상황판단/.test(stem)||unresolvedContext.test(text)||q.images?.length)return [];
  if(!/옳은|맞는|적절한|옳지 않은|틀린|잘못된/.test(text)||/가장|모두|짝지|순서|예외|아닌|복수|오류/.test(text))return [];
  const name=text.match(focusPattern)?.[1]?.trim();
  if(!name||generic.test(name)||/^(?:다음|우리나라|각|이 |어떤|주어진|관련)|[?()「」]/.test(name)||name.length>35)return [];
  const neg=negative.test(text);
  if(neg&&!/옳지 않은|틀린|잘못된/.test(text))return [];
  const result=[];
  for(const c of q.choices){
    const body=norm(c.text);
    if(c.is_correct===neg||c.images?.length||body.length<15||body.length>260||!/[다임함됨][.。]?$/.test(body)||unresolvedContext.test(body)||!standalone(body))continue;
    if(/법|행정|세무|세법|회계|안전|전기|건축|관세|교정|복지|노동|보험|경찰/.test(stem)&&datedRule.test(body))continue;
    if(temporal(stem,name,body))continue;
    // Keep explicit source truths as theory; only hide a term present once.
    if(q.choices.filter(o=>key(o.text)===key(body)).length!==1)continue;
    const answer=name;
    result.push({name,body,answer,mask:1<<(c.number+1),mode:literalCount(body,answer)===1?'drill':'summary'});
  }
  return result;
}

// Group the individually reviewed PSAT data-analysis explanations by the
// transferable calculation or interpretation strategy, preserving every note.
const dataAnalysisTopics = [
  [/필요 자료|추가 ?자료|자료 부족|자료 식별/, '필요 자료 판정'],
  [/교집합|합집합|차집합|포함배제|중복|부분집합|포함관계|벤 집합/, '집합과 중복 제거'],
  [/가중|절사평균|혼합비율/, '가중평균과 혼합'],
  [/산점도|원그래프|막대|그래프|점도표|도표|범례/, '표·그래프 대조'],
  [/교차표|교차분류|행열|행·열|전이행렬|혼동행렬|인접행렬/, '교차표와 행렬'],
  [/확률|조건부 비율|응답률|미응답|인식률|정확도|검거율|합격률|당선율|반영률|성공률|기소율|참가율/, '조건부 비율과 확률'],
  [/조건.*(?:배정|식별|매칭|소거|분류|대응)|(?:항목|대상).*식별|복수 조건|복수 순위|나머지 매핑|선정 절차|조건별 반례|조건 교차|구획 대응|경보와 상태/, '조건 대입과 후보 소거'],
  [/경로|시간|날짜|연비|정차|시차|일평균|기간|출생연도/, '시간·거리·기간 계산'],
  [/단가|비용|세액|세율|할인|가격|금액|청구|임금|보상|지급|연봉|수입|매출|이익|부담금|구매력|보수와 공제|손익분기/, '금액·단가·비용 계산'],
  [/단위당|단위.*환산|도량형|밀도|생산성|단위변환|단위 변환|종사자당|데이터 단위/, '단위당 지표와 단위 환산'],
  [/지수|기준값|기준시점|보정계수|임곗값|임계값|기온 보정|지표 정의/, '지수와 기준값'],
  [/누적|도수|백분위|중앙값|분포|등급|구간/, '누적자료와 분포'],
  [/최대|최소|상한|하한|최솟값|최댓값|정수|한도|제약/, '상한·하한과 제약 계산'],
  [/순위|승점|득실|동점|경쟁률/, '순위와 순서 조건'],
  [/증감|증가|감소|성장률|변화율|변화폭|시계열|추세|복리|변동|순변화/, '증감률과 시계열 비교'],
  [/역산|복원|누락|빈칸|미지수/, '미지수와 누락값 역산'],
  [/구성비|비중|비율|배수|분모|분자|점유율|퍼센트|비례|주식 지분/, '구성비와 비율의 분모'],
  [/평균|합계|총계|총량|합산|합계액/, '평균과 합계'],
  [/보고서|검산|자료|표본|비교/, '자료 일치와 검산'],
];

function dataAnalysisTopic(name){
  return dataAnalysisTopics.find(([pattern])=>pattern.test(name))?.[1]??name;
}

export function reviewPoolStudy(pool,papers,{addConcepts=true}={}){
  if(addConcepts && /^전산(?:회계|세무)-[12]급$/.test(pool.stem)) {
    const review = reviewAccounting(pool.stem,papers);
    const invalid = new Set(review.invalidQuestions);
    const invalidQuestions = papers.flatMap((paper,p)=>paper.questions.filter(q=>invalid.has(`${paper.exam_id}:${q.number}`)).map(q=>[p,q.number]));
    const result=reviewCompleteSubjectPool(pool,papers,review.rows,name=>name,{allowMissing:true,sectionFor:certificateSectionFor});
    result.pool.invalidQuestions=invalidQuestions.filter(([p,n])=>!trainingRestorations[pool.stem+":"+papers[p].exam_id+":"+n]);
    return result;
  }
  if(addConcepts && /^제[과빵]기능사$/.test(pool.stem)) {
    const review = reviewBaking(papers);
    const invalidQuestions = papers.flatMap((paper,p)=>paper.questions.filter(q=>bakingInvalidQuestions.has(`${paper.exam_id}:${q.number}`)).map(q=>[p,q.number]));
    for(const [p,n] of invalidQuestions){
      const id=papers[p].exam_id;
      review.rows[id]=review.rows[id].map(row=>row[0]===n?[...row.slice(0,4),'','','summary']:row);
    }
    const result=reviewCompleteSubjectPool(pool,papers,review.rows,name=>name,{allowMissing:true,sectionFor:certificateSectionFor});
    result.pool.invalidQuestions=invalidQuestions.filter(([p,n])=>!trainingRestorations[pool.stem+":"+papers[p].exam_id+":"+n]);
    return result;
  }
  if(addConcepts && /^diat-정보통신상식(?:구)?$/.test(pool.stem)) {
    const review = reviewDiat(papers);
    const invalidQuestions = papers.flatMap((paper,p)=>paper.questions.filter(q=>/문제\s*오류|오류 신고|복수\s*정답|정답 없음|그림파일이 없습니다/.test(q.text??'')||diatInvalidQuestions.has(`${paper.exam_id}:${q.number}`)).map(q=>[p,q.number]));
    for(const [p,n] of invalidQuestions){
      const id=papers[p].exam_id;
      review.rows[id]=review.rows[id].map(row=>row[0]===n?[...row.slice(0,4),'','','summary']:row);
    }
    const result=reviewCompleteSubjectPool(pool,papers,review.rows,name=>name,{allowMissing:true});
    result.pool.invalidQuestions=invalidQuestions.filter(([p,n])=>!trainingRestorations[pool.stem+":"+papers[p].exam_id+":"+n]);
    return result;
  }
  if(addConcepts && pool.stem === '한식조리기능사') {
    const review = reviewKoreanCooking(papers);
    const adjudicated = new Set(review.individual.adjudicated.map(record=>record.id));
    const invalidQuestions = papers.flatMap((paper,p)=>paper.questions.filter(q=>/문제 오류|오류 신고|복수\s*정답|정답 없음|그림파일이 없습니다/.test(q.text??'') || adjudicated.has(`${paper.exam_id}:${q.number}`)).map(q=>[p,q.number]));
    for(const [p,n] of invalidQuestions){
      const id=papers[p].exam_id;
      review.rows[id]=review.rows[id].map(row=>row[0]===n?[...row.slice(0,4),'','','summary']:row);
    }
    const result=reviewCompleteSubjectPool(pool,papers,review.rows,name=>name,{allowMissing:true,sectionFor:certificateSectionFor});
    result.pool.invalidQuestions=invalidQuestions.filter(([p,n])=>!trainingRestorations[pool.stem+":"+papers[p].exam_id+":"+n]);
    return result;
  }
  if(addConcepts&&['전기기능사','전기기사','전기산업기사','전기공사기사','전기공사산업기사','소방설비기사전기분야','소방설비기사기계분야','소방설비산업기사전기','소방설비산업기사기계','위험물산업기사','위험물기능사','건설안전기사','건설안전산업기사','산업안전산업기사','정보처리기사','정보처리기사구','정보처리산업기사','정보처리기능사','정보처리기능사-실기베타','정보보안기사','정보보안산업기사'].includes(pool.stem)){
    const review=pool.stem==='정보보안산업기사'?reviewSecurityAssociate(papers):pool.stem==='정보보안기사'?reviewSecurity(papers):pool.stem==='정보처리기능사'?reviewInformationCraft(papers):pool.stem==='정보처리기능사-실기베타'?reviewInformationCraftPractical(papers):pool.stem==='정보처리산업기사'?reviewInformationAssociate(papers):/^정보처리기사(?:구)?$/.test(pool.stem)?reviewInformationEngineer(papers):pool.stem==='산업안전산업기사'?reviewIndustrialAssociate(papers):pool.stem==='건설안전산업기사'?reviewConstructionSafetyIndustrial(papers):pool.stem==='건설안전기사'?reviewConstructionSafety(papers):pool.stem==='위험물기능사'?reviewHazmatCraft(papers):pool.stem==='위험물산업기사'?reviewHazmat(papers):pool.stem==='소방설비산업기사기계'?reviewFireIndustrialMechanical(papers):pool.stem==='소방설비산업기사전기'?reviewFireIndustrial(papers):pool.stem==='소방설비기사기계분야'?reviewFireMechanical(papers):pool.stem==='소방설비기사전기분야'?reviewFireElectrical(papers):pool.stem==='전기공사산업기사'?reviewElectricalConstructionIndustrial(papers):pool.stem==='전기공사기사'?reviewElectricalConstruction(papers):pool.stem==='전기산업기사'?reviewElectricalIndustrial(papers):pool.stem==='전기기사'?reviewElectricalEngineer(papers):reviewElectrician(papers);
    for(const paper of papers){
      review.rows[paper.exam_id]=review.rows[paper.exam_id].map(row=>{
        const [, , name, body, answer, other, mode]=row;
        return mode==='summary'||!answer||!other||answer===other||literalCount(body,answer)!==1||temporal(pool.stem,name,body)
          ? [...row.slice(0,4),'','','summary'] : row;
      });
    }
    const inconsistentEngineerAnswers=new Set(['kt20170507:10','kt20040808:12','kt20120304:14','kt20050807:48','kt20160508:55']);
    const inconsistentIndustrialAnswers=new Set(['jw20090301:28','jw20020310:1','jw20030525:8','jw20150816:9','jw20060305:4','jw20020811:60','jw20140302:42','jw20020526:44','jw20180428:58','jw20110612:42']);
    const invalidQuestions=papers.flatMap((paper,p)=>paper.questions.filter(q=>/문제 오류|오류 신고|모두 정답\s*처리|복수\s*정답|정답이 두 개|정답 없음/.test(q.text??'')||(pool.stem==='전기기사'&&(/문제오류/.test(q.text??'')||inconsistentEngineerAnswers.has(`${paper.exam_id}:${q.number}`)))||(pool.stem==='전기산업기사'&&(/문제\s*(?:복원\s*)?오류|그림파일이 없습니다/.test(q.text??'')||inconsistentIndustrialAnswers.has(`${paper.exam_id}:${q.number}`)))||(pool.stem==='전기공사기사'&&(/문제\s*(?:복원\s*)?오류|그림파일이 없습니다/.test(q.text??'')||constructionInvalidQuestions.has(`${paper.exam_id}:${q.number}`)))||(pool.stem==='전기공사산업기사'&&(/문제\s*(?:복원\s*)?오류|그림파일이 없습니다/.test(q.text??'')||constructionIndustrialInvalidQuestions.has(`${paper.exam_id}:${q.number}`)))||(pool.stem==='소방설비기사전기분야'&&(/문제\s*(?:복원\s*)?오류|그림파일이 없습니다/.test(q.text??'')||fireElectricalInvalidQuestions.has(`${paper.exam_id}:${q.number}`)))||(pool.stem==='소방설비기사기계분야'&&(/문제\s*(?:복원\s*)?오류|그림파일이 없습니다/.test(q.text??'')||fireMechanicalInvalidQuestions.has(`${paper.exam_id}:${q.number}`)))||(pool.stem==='소방설비산업기사전기'&&(/문제\s*(?:복원\s*)?오류|그림파일이 없습니다/.test(q.text??'')||fireIndustrialInvalidQuestions.has(`${paper.exam_id}:${q.number}`)))||(pool.stem==='소방설비산업기사기계'&&(/문제\s*(?:복원\s*)?오류|그림파일이 없습니다/.test(q.text??'')||fireIndustrialMechanicalInvalidQuestions.has(`${paper.exam_id}:${q.number}`)))||(pool.stem==='위험물산업기사'&&(/문제\s*(?:복원\s*)?오류|그림파일이 없습니다/.test(q.text??'')||hazmatInvalidQuestions.has(`${paper.exam_id}:${q.number}`)))||(pool.stem==='위험물기능사'&&(/문제\s*(?:복원\s*)?오류|그림파일이 없습니다/.test(q.text??'')||hazmatCraftInvalidQuestions.has(`${paper.exam_id}:${q.number}`)))||(pool.stem==='건설안전기사'&&constructionSafetyInvalidQuestions.has(`${paper.exam_id}:${q.number}`))||(pool.stem==='건설안전산업기사'&&constructionSafetyIndustrialInvalidQuestions.has(`${paper.exam_id}:${q.number}`))||(pool.stem==='산업안전산업기사'&&industrialAssociateInvalidQuestions.has(`${paper.exam_id}:${q.number}`))||(/^정보처리기사(?:구)?$/.test(pool.stem)&&informationEngineerInvalidQuestions.has(`${paper.exam_id}:${q.number}`))||(pool.stem==='정보보안산업기사'&&securityAssociateInvalidQuestions.has(`${paper.exam_id}:${q.number}`))||(pool.stem==='정보보안기사'&&securityInvalidQuestions.has(`${paper.exam_id}:${q.number}`))||(pool.stem==='정보처리기능사'&&informationCraftInvalidQuestions.has(`${paper.exam_id}:${q.number}`))||(pool.stem==='정보처리기능사-실기베타'&&informationCraftPracticalInvalid.has(`${paper.exam_id}:${q.number}`))||(pool.stem==='정보처리산업기사'&&informationAssociateInvalidQuestions.has(`${paper.exam_id}:${q.number}`))).map(q=>[p,q.number]));
    for(const [p,n] of invalidQuestions){
      const id=papers[p].exam_id;
      review.rows[id]=review.rows[id].map(row=>row[0]===n?[...row.slice(0,4),'','','summary']:row);
    }
    const result=reviewCompleteSubjectPool(pool,papers,review.rows,name=>name,{allowMissing:true,sectionFor:certificateSectionFor});
    result.pool.invalidQuestions=invalidQuestions;
    return result;
  }
  if(addConcepts&&/^공인중개사-[12]차$/.test(pool.stem)){
    const review=reviewEstate(pool.stem,papers);
    const invalidQuestions=papers.flatMap((paper,p)=>paper.questions.filter(q=>/문제 오류|오류 신고|모두 정답\s*처리|복수\s*정답|정답이 두 개/.test(q.text??'')).map(q=>[p,q.number]));
    for(const [p,n] of invalidQuestions){
      const id=papers[p].exam_id;
      review.rows[id]=review.rows[id].map(row=>row[0]===n?[...row.slice(0,4),'','','summary']:row);
    }
    const result=reviewCompleteSubjectPool(pool,papers,review.rows,name=>name,{allowMissing:true,sectionFor:certificateSectionFor});
    result.pool.invalidQuestions=invalidQuestions;
    return result;
  }

  if(addConcepts&&pool.stem==='산업안전기사'){
    const review=reviewIndustrialSafety(papers);
    const invalidQuestions=papers.flatMap((paper,p)=>paper.questions.filter(q=>/문제 오류로.*(?:정답|답안)/.test(q.text??'')).map(q=>[p,q.number]));
    for(const [p,n] of invalidQuestions){
      const id=papers[p].exam_id;
      review.rows[id]=review.rows[id].map(row=>row[0]===n?[...row.slice(0,4),'','','summary']:row);
    }
    const result=reviewCompleteSubjectPool(pool,papers,review.rows,name=>name,{allowMissing:true,sectionFor:certificateSectionFor});
    result.pool.invalidQuestions=invalidQuestions;
    return result;
  }

  if(addConcepts&&/^미용사(?:일반|피부|네일)$/.test(pool.stem)){
    const review=reviewBeautyCertification(pool.stem,papers);
    return reviewCompleteSubjectPool(pool,papers,review.rows,name=>name,{allowMissing:true,sectionFor:certificateSectionFor});
  }

  if(addConcepts&&/^컴퓨터활용능력-[12]급$/.test(pool.stem)){
    const review=reviewComputerSkills(papers);
    const result=reviewCompleteSubjectPool(pool,papers,review.rows,name=>name,{allowMissing:true,separateSections:true});
    result.pool.invalidQuestions=papers.flatMap((paper,p)=>paper.questions.filter(q=>/^문제 오류로 모두 맞는걸로 처리한 문제입니다\.?$/.test(q.text?.trim()??'')).map(q=>[p,q.number]));
    return result;
  }

  if(addConcepts&&/행정법총론(?:구)?$/.test(pool.stem)&&papers.every(paper=>paper.questions.every(q=>civilAdminLawReasons[`${paper.exam_id}:${q.number}`]))){
    return reviewCompleteSubjectPool(pool,papers,civilAdminLawDirect,administrativeLawTopic);
  }

  if(addConcepts&&/행정학개론$/.test(pool.stem)&&papers.every(paper=>paper.questions.every(q=>civilAdminScienceReasons[`${paper.exam_id}:${q.number}`]))){
    return reviewCompleteSubjectPool(pool,papers,civilAdminScienceDirect,name=>name);
  }

  if(addConcepts&&/형법(?:총론)?$/.test(pool.stem)&&papers.every(paper=>paper.questions.every(q=>criminalRows[paper.exam_id]?.some(row=>row[0]===q.number)))){
    return reviewCompleteSubjectPool(pool,papers,criminalRows,name=>name);
  }

  const reviewedPriorityRows = priorityRows[pool.stem];
  if(addConcepts&&reviewedPriorityRows&&papers.every(paper=>paper.questions.every(q=>reviewedPriorityRows[paper.exam_id]?.some(row=>row[0]===q.number)))){
    return reviewCompleteSubjectPool(pool,papers,reviewedPriorityRows,pool.stem==='psat-자료해석'?dataAnalysisTopic:name=>name);
  }
  if(addConcepts&&/사회복지학개론$/.test(pool.stem)&&papers.every(paper=>paper.questions.every(q=>welfareRows[paper.exam_id]?.some(row=>row[0]===q.number)))){
    return reviewCompleteSubjectPool(pool,papers,welfareRows,name=>name);
  }
  if(addConcepts&&/형사소송법(?:개론)?$/.test(pool.stem)&&papers.every(paper=>paper.questions.every(q=>procedureRows[paper.exam_id]?.some(row=>row[0]===q.number)))){
    return reviewCompleteSubjectPool(pool,papers,procedureRows,name=>name);
  }

  const maps=papers.map(p=>new Map(p.questions.map(q=>[q.number,q])));
  const stats={checked:0,drill:0,summary:0,added:0,removed:0,reasons:{}};
  const groups=new Map();
  const sub=subject(pool.stem);
  for(const [name,notes,refs] of pool.concepts){
    const retained=[];
    for(const note of notes){
      const [,,,p,n]=note;const q=maps[p]?.get(n);
      stats.checked++;
      let result=q?classify(pool.stem,sub,papers[p],q,name,note):'missing-source';
      if(result==='drill'&&!note[2]&&!note[0].includes(note[1])) result='summary';
      if(result==='drill'||result==='summary'){
        const current=note.slice(0,7);if(result==='summary')current[7]='summary';else if(note[7]==='comparison')current[7]='comparison';
        retained.push(current);stats[result]++;
      }else{stats.removed++;stats.reasons[result]=(stats.reasons[result]??0)+1;}
    }
    if(retained.length)groups.set(key(name),{name,notes:retained,refs:new Map(refs.map(([p,n,m])=>[p+':'+n,[p,n,m]]))});
  }
  if(civic.test(pool.stem)&&addConcepts){
    for(const [p,paper] of papers.entries())for(const q of paper.questions){
      for(const [number,bits,name,body,answer,other,mode] of visualReviewedRows(paper.exam_id)){
        if(number!==q.number||!(q.images?.length||q.choices.some(c=>c.images?.length))||(mode!=='summary'&&!body.includes(answer))||temporal(pool.stem,name,body))continue;
        const keyName=key(name);let g=groups.get(keyName);
        if(!g){g={name,notes:[],refs:new Map()};groups.set(keyName,g);}
        const imageUrl = q.images?.[0]?.url;
        const image = imageUrl && URL.canParse(imageUrl) ? new URL(imageUrl).pathname : '';
        const picture = !(mode==='summary'&&(!answer||name===answer))&&image.startsWith('/cbt-images/')&&!image.includes('..') ? image : '';
        const existing = g.notes.find(n=>signature(n[0],n[1],n[2])===signature(body,answer,other));
        if(!existing){
          const note=[body,answer,other,p,q.number,picture,picture?'reference':null];if(mode==='summary')note[7]='summary';g.notes.push(note);stats.added++;stats[mode==='summary'?'summary':'drill']++;
        }else if(existing[3]===p&&existing[4]===q.number&&picture){
          existing[5]=picture;existing[6]='reference';
        }
        const refKey=p+':'+q.number, old=g.refs.get(refKey);
        g.refs.set(refKey,[p,q.number,bits.reduce((m,b)=>m|(1<<b),old?.[2]??0)]);
      }
    }
  }
  if(civic.test(pool.stem)&&addConcepts){
    for(const [p,paper] of papers.entries())for(const q of paper.questions){
      for(const [number,bits,name,body,answer,other,mode] of directReviewedRows(paper.exam_id)){
        if(number!==q.number||(mode!=='summary'&&!body.includes(answer))||temporal(pool.stem,name,body))continue;
        const k=key(name);let g=groups.get(k);
        if(!g){g={name,notes:[],refs:new Map()};groups.set(k,g);}
        if(!g.notes.some(n=>signature(n[0],n[1],n[2])===signature(body,answer,other))){
          const note=[body,answer,other,p,q.number,''];if(mode==='summary')note[7]='summary';g.notes.push(note);stats.added++;stats[mode==='summary'?'summary':'drill']++;
        }
        const refKey=p+':'+q.number, old=g.refs.get(refKey), choice=validAnswer(q);
        const mask=bits.reduce((m,b)=>m|(1<<b),old?.[2]??0)|(choice?1<<(choice.number+1):0);
        g.refs.set(refKey,[p,q.number,mask]);
      }
    }
  }
  if(civic.test(pool.stem)&&addConcepts&&sub){
    const paperById=new Map(papers.map((paper,p)=>[paper.exam_id,p]));
    for(const c of national[sub]??[]){
      if(!studyUnit(sub,c.unit,c.answer,c.other)||!c.prompt.includes('___'))continue;
      const refs=c.refs.flatMap(([id,n,mask])=>{
        const p=paperById.get(id), q=maps[p]?.get(n);
        return q&&mask>0&&mask<2**(q.choices.length+2)?[[p,n,mask]]:[];
      });
      if(!refs.length)continue;
      const body=c.prompt.replaceAll('___',c.answer), k=key(c.answer);
      let g=groups.get(k);
      if(!g){g={name:c.answer,notes:[],refs:new Map()};groups.set(k,g);}
      if(!g.notes.some(n=>signature(n[0],n[1],n[2])===signature(body,c.answer,c.other))){
        g.notes.push([body,c.answer,c.other,refs[0][0],refs[0][1],'']);stats.added++;stats.drill++;
      }
      for(const [p,n,mask] of refs){
        const refKey=p+':'+n, old=g.refs.get(refKey);
        g.refs.set(refKey,[p,n,mask|(old?.[2]??0)]);
      }
    }
  }
  if(civic.test(pool.stem)&&addConcepts&&sub==='korean'){
    for(const [p,paper] of papers.entries())for(const q of paper.questions)for(const c of sharedKorean){
      const mask=sharedKoreanMask(q,c);
      if(!mask)continue;
      const k=key(c.answer);
      let g=groups.get(k);
      if(!g){g={name:c.answer,notes:[],refs:new Map()};groups.set(k,g);}
      if(!g.notes.some(n=>signature(n[0],n[1],n[2])===signature(c.body,c.answer,c.other))){
        g.notes.push([c.body,c.answer,c.other,p,q.number,'']);stats.added++;stats.drill++;
      }
      const refKey=p+':'+q.number,old=g.refs.get(refKey);
      g.refs.set(refKey,[p,q.number,mask|(old?.[2]??0)]);
    }
  }
  if(civic.test(pool.stem)&&addConcepts&&/한국사|한국역사/.test(pool.stem)){
    for(const [p,paper] of papers.entries())for(const q of paper.questions){
      for(const c of historyConcepts){
        const mask=evidence(q,c.pattern,true);if(!mask)continue;
        const k=key(c.name);let g=groups.get(k);
        if(!g){g={name:c.name,notes:[],refs:new Map()};groups.set(k,g);}
        if(!g.notes.some(n=>signature(n[0],n[1],n[2])===signature(c.body,c.answer,''))){
          g.notes.push([c.body,c.answer,'',p,q.number,'']);stats.added++;stats.drill++;
        }
        const refKey=p+':'+q.number, old=g.refs.get(refKey);
        g.refs.set(refKey,[p,q.number,mask|(old?.[2]??0)]);
      }
    }
  }
  // Add common, reusable concepts only where their actual term is present in
  // the source stem/options. They also fill gaps when extraction found no note.
  if(addConcepts){
    const bank=(civic.test(pool.stem)?conceptBank:subjectConcepts).filter(([scope])=>scopeMatches(scope,pool.stem));
    if(bank.length)for(const [p,paper] of papers.entries())for(const q of paper.questions){
      for(const [,pattern,label,body,answer,other] of bank){
        const mask=languageSkillSignatures.has(signature(body,answer,other))?(pattern.test(norm(q.text))?1:0):evidence(q,pattern,true);if(!mask||!body.includes(answer)||temporal(pool.stem,label,body))continue;
        const k=key(label);let g=groups.get(k);
        if(!g){g={name:label,notes:[],refs:new Map()};groups.set(k,g);}
        if(!g.notes.some(n=>signature(n[0],n[1],n[2])===signature(body,answer,other))){const summary=languageStrategySummary.has(signature(body,answer,other));const note=[body,answer,other,p,q.number,''];if(summary)note[7]='summary';g.notes.push(note);stats.added++;stats[summary?'summary':'drill']++;}
        const refKey=p+':'+q.number;const old=g.refs.get(refKey);g.refs.set(refKey,[p,q.number,mask|(old?.[2]??0)]);
      }
    }
  }
  if(civic.test(pool.stem)&&addConcepts){
    const anchored=new Set([...groups.values()].flatMap(g=>[...g.refs.keys()]));
    for(const [p,paper] of papers.entries())for(const q of paper.questions){
      const refKey=p+':'+q.number;
      if(anchored.has(refKey))continue;
      const definition=directDefinition(pool.stem,q);
      if(definition){
        const k=key(definition.name);let g=groups.get(k);
        if(!g){g={name:definition.name,notes:[],refs:new Map()};groups.set(k,g);}
        if(!g.notes.some(n=>key(n[0])===key(definition.body))){
          g.notes.push([definition.body,definition.answer,definition.other,p,q.number,'']);stats.added++;stats.drill++;
        }
        const old=g.refs.get(refKey);g.refs.set(refKey,[p,q.number,definition.mask|(old?.[2]??0)]);
      }
      for(const fact of comparisons(pool.stem,q)){
        const k=key(fact.name);let g=groups.get(k);
        if(!g){g={name:fact.name,notes:[],refs:new Map()};groups.set(k,g);}
        const prior=g.notes.find(n=>key(n[0])===key(fact.body));
        if(!prior){
          g.notes.push([fact.body,fact.answer,fact.other,p,q.number,'',null,'comparison']);
          stats.added++;stats.drill++;
        }else if(prior[7]==='summary'){
          const i=g.notes.indexOf(prior);
          g.notes[i]=[fact.body,fact.answer,fact.other,p,q.number,'',null,'comparison'];
          stats.summary--;stats.drill++;
        }
        const old=g.refs.get(refKey);g.refs.set(refKey,[p,q.number,fact.mask|(old?.[2]??0)]);
      }
      for(const fact of focusedFacts(pool.stem,q)){
        const k=key(fact.name);let g=groups.get(k);
        if(!g){g={name:fact.name,notes:[],refs:new Map()};groups.set(k,g);}
        if(!g.notes.some(n=>key(n[0])===key(fact.body))){
          const note=[fact.body,fact.answer,'',p,q.number,''];
          if(fact.mode==='summary')note[7]='summary';
          g.notes.push(note);stats.added++;stats[fact.mode]++;
        }
        const old=g.refs.get(refKey);g.refs.set(refKey,[p,q.number,fact.mask|(old?.[2]??0)]);
      }
    }
  }
  // Keep general subject statements as theory rather than asking learners
  // to fill the subject name (e.g. Korean language or Hunminjeongeum).
  if(/국어(?:구)?$/.test(pool.stem)){
    for(const group of groups.values())for(const note of group.notes){
      if(note[7]!=="summary"&&!note[2]&&/^(국어|한국어|우리말|훈민정음|국어의 비분절 음운)$/.test(note[1]))note[7]="summary";
    }
  }
  const linked=new Set();
  const concepts=[...groups.values()].map(g=>{
    const refs=[...g.refs.values()].filter(([p,n,m])=>maps[p]?.has(n)&&m>0&&(!targetedPatterns[g.name]||evidence(maps[p].get(n),targetedPatterns[g.name]))).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    for(const [p,n] of refs)linked.add(p+':'+n);
    return [g.name,g.notes,refs];
  }).sort((a,b)=>b[2].length-a[2].length||a[0].localeCompare(b[0],'ko'));
  const unlinked=papers.flatMap((p,i)=>p.questions.filter(q=>!linked.has(i+':'+q.number)).map(q=>[i,q.number]));
  const sourceText=papers.reduce((count,paper)=>count+paper.questions.reduce((n,q)=>n+(q.originalText?[q,...q.choices].flatMap(v=>v.images??[]).filter(i=>i.url?.startsWith('/civil-exams/')).length:0),0),0);
  const priorSourceText=pool.meta.sourceText??0;
  const meta={...pool.meta,ocr:(pool.meta.ocr??0)+sourceText-priorSourceText,unread:(pool.meta.unread??0)-sourceText+priorSourceText,sourceText,concepts:concepts.length,cards:concepts.reduce((n,c)=>n+c[1].length,0),drills:concepts.reduce((n,c)=>n+c[1].filter(n=>n[7]!=='summary').length,0),linked:linked.size};
  return {pool:{...pool,meta,concepts,unlinked},stats};
}

function reviewCompleteSubjectPool(pool,papers,direct,topicFor,{allowMissing=false,separateSections=false,sectionFor}={}){
  const groups=new Map();
  const stats={checked:pool.concepts.reduce((sum,[,notes])=>sum+notes.length,0),drill:0,summary:0,added:0,removed:0,reasons:{}};
  const links=new Set();
  for(const [p,paper] of papers.entries()){
    const byNumber=new Map();
    for(const row of direct[paper.exam_id]??[]){
      const rows=byNumber.get(row[0])??[];
      rows.push(row);byNumber.set(row[0],rows);
    }
    for(const q of paper.questions){
      for(const [,bits,name,body,answer,other,mode] of byNumber.get(q.number)??[]){
        const summary=mode==='summary';
        if(!summary&&(temporal(pool.stem,name,body)||!answer||!other||literalCount(body,answer)!==1))continue;
        const topic=topicFor(name,body);
        const groupKey=key(topic);
        let group=groups.get(groupKey);
        if(!group){group={name:topic,notes:new Map(),refs:new Map()};groups.set(groupKey,group);}
        const section=sectionFor?.(pool,p,q.number)??(separateSections?Math.floor((q.number-1)/20):undefined);
        const sig=(section===undefined?'':`${section}:`)+signature(body,answer,other);
        if(!group.notes.has(sig)){
          const note=[body,answer,other,p,q.number,''];
          if(summary)note[7]='summary';
          group.notes.set(sig,note);
          stats[summary?'summary':'drill']++;
        }
        const refKey=`${p}:${q.number}`;
        const mask=bits.reduce((value,bit)=>value|(1<<bit),group.refs.get(refKey)?.[2]??0);
        group.refs.set(refKey,[p,q.number,mask]);links.add(refKey);
      }
    }
  }
  const concepts=[...groups.values()].map(group=>[group.name,[...group.notes.values()],[...group.refs.values()]]).sort((a,b)=>b[2].length-a[2].length||a[0].localeCompare(b[0],'ko'));
  const unlinked=papers.flatMap((paper,p)=>paper.questions.filter(q=>!links.has(`${p}:${q.number}`)).map(q=>[p,q.number]));
  if(unlinked.length&&!allowMissing)throw Error(`Reviewed questions without concepts: ${pool.stem}`);
  const previousSignatures=new Set(pool.concepts.flatMap(([name,notes])=>notes.map(note=>`${key(name)}:${signature(note[0],note[1],note[2])}`)));
  const currentSignatures=new Set(concepts.flatMap(([name,notes])=>notes.map(note=>`${key(name)}:${signature(note[0],note[1],note[2])}`)));
  stats.added=[...currentSignatures].filter(sig=>!previousSignatures.has(sig)).length;
  stats.removed=[...previousSignatures].filter(sig=>!currentSignatures.has(sig)).length;
  const meta={...pool.meta,choices:papers.reduce((sum,paper)=>sum+paper.questions.reduce((count,q)=>count+q.choices.length,0),0),concepts:concepts.length,cards:stats.drill+stats.summary,drills:stats.drill,linked:links.size};
  return {pool:{...pool,concepts,unlinked,meta},stats};
}
