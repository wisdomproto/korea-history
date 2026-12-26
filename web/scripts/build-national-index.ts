import {studyCases} from "../lib/study-case";
import {contrasts} from "../lib/national-concepts";
import {koreanWorkbook} from "../lib/korean-workbook";
import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";
import {unitFor} from "../lib/national-course";
import archive from "../lib/national-archive.json";
import latest from "../lib/civil-national.json";
import type {CbtExamData,CbtImage} from "../lib/cbt-data";

const input=process.argv[2]||".exam-sources/national";
const read=(p:string)=>fs.readFileSync(p,"utf8").replace(/^\uFEFF/,"").trim();
const hash=(s:string)=>createHash("sha256").update(s).digest("hex").slice(0,14);
const subjects:Record<string,string>={g3:"korean",w9:"english",cy:"admin-law",cz:"admin-pa"};
type Source={id:string,num:number,unit:string,parts:string[][],missing:boolean};
const questions:Source[]=[];
const review:string[]=[];
let images=0;
function ocr(image:CbtImage){
  images++;
  const file=path.basename(image.url)+".png.txt";
  const content=["big","img"].map(d=>path.join(input,d,file)).filter(fs.existsSync).map(read).filter(Boolean);
  if(!content.length){
    if(file==="g320180407m17b3-1.gif.png.txt")return "연결 어미"; // 글자 조각. 문법 기능은 ③에 명시
    throw Error("OCR 필요 "+file);
  }
  return [...new Set(content)].join("\n");
}
function add(id:string,num:number,parts:string[][],missing=false){
  const unit=unitFor(id,num);
  if(!unit||parts.length!==6||parts.slice(2).some(p=>!p.join("").trim()))throw Error("자료 누락 "+id+"-"+num);
  questions.push({id,num,unit,parts,missing});
}
for(const [id,rows] of Object.entries(archive)){
  const exam:CbtExamData=JSON.parse(read(path.join(input,id+".json")));
  if(exam.exam_id!==id||exam.questions.length!==rows.length)throw Error(id);
  for(const [num,,,title] of rows){
    const q=exam.questions.find(q=>q.number===num)!;
    const parts=[[q.text],(q.images??[]).map(ocr),...[1,2,3,4].map(n=>{
      const c=q.choices.find(c=>c.number===n)!;
      return [c.text??"",...(c.images??[]).map(ocr)];
    })];
    add(id,num as number,parts,String(title).startsWith("공통 지문 누락"));
  }
}
// Manually checked cues from graphics omitted by PDF text extraction.
// The original graphics remain in public/civil-exams, never use the answer key as evidence.
const recycling="simplifying the rules, same materials, no longer need to check, default requirement, most households, if appropriate";
const graphics:Record<string,string>={
 "w920250405:4":"mistaken, don't have to, meeting URL, could you, ID and password",
 "w920260404:4":"printer, error messages, technician, assistant, extension number",
 "w920260404:6":recycling, "w920260404:7":recycling,
 "w920260404:11":"admission is free, don't need passes, some events require pre-registration, closed, download, accessibility",
};
for(const [id,p] of Object.entries(latest)){
  p.questions.forEach((q,j)=>{
    const fields=q.text.split(/[①②③④]/);
    const text=fields[0];
    const options=fields.length===5?fields.slice(1):q.options;
    const stem:string[]=[],passage:string[]=[];
    for(const line of text.split(/\n/)){
      if(!line.trim())continue;
      if(!stem.length||/^\d+\./.test(line.trim())||(!/[?]|시오\./.test(stem.at(-1)!)&&passage.length===0))stem.push(line);
      else passage.push(line);
    }
    add(id,j+1,[[stem.join(" ")],[passage.join(" "),graphics[id+":"+(j+1)]??""],...options.map(o=>[o])]);
  });
}
const unique=new Set(questions.map(q=>q.id+":"+q.num));
if(unique.size!==questions.length)throw Error("중복 문항");
type Concept={key:string,unit:string,answer:string,prompt:string,other:string,refs:[string,number,number][]};
const results:Record<string,Concept[]>={};
const seen=new Set<string>();
const clean=(text:string)=>text.normalize("NFKC").replace(/[\s·ㆍ「」｢｣]/g,"");
const rules=read("scripts/national-rules.txt").split(/\r?\n/);
let code="",unit="";
const bank: {word?:RegExp,c:Concept,code:string,re:RegExp,scope:string}[]=[];
for(const line of rules){
 if(!line.trim()||line.startsWith("#"))continue;
 if(line.startsWith("@")){[code,unit]=line.slice(1).split(" ");continue}
 const [answer,other,prompt,pattern,scope="all"]=line.split(";");
 const key=hash(code+":"+answer);
 if(!prompt?.includes("___")||!other||other===answer||seen.has(key)||!subjects[code])throw Error(line);
 seen.add(key);
 const re=new RegExp(pattern||clean(answer),"i");
 if(!["all","unit","stem"].includes(scope)||re.test(""))throw Error("분류 규칙 확인 "+line);
 const word=code==="w9"&&/^[a-z ]+$/i.test(answer)&&answer!=="deprive"?new RegExp("\\b"+answer.split(" ").join("\\s+")+"\\b","i"):undefined;
 bank.push({code,word,c:{key,unit,answer,prompt,other,refs:[]},re,scope});
}

// The reviewed glossary supplies definitions only. Never count a hit in the glossary itself.
const extraTerms=new Set(`상관관계/인과관계/필요조건/충분조건/유의 관계/반의 관계/동음이의어/각주구검/견리사의/역지사지/금상첨화/설상가상/일석이조/동상이몽/불규칙 활용/형용사/목적어/홑문장/겹문장/합성어/자립 형태소/의존 형태소/1인칭 주인공/1인칭 관찰자/전지적 작가/3인칭 관찰자/청각적 심상/시각적 심상/내적 갈등/외적 갈등/양의 격률/질의 격률/관련성의 격률/태도의 격률/응집성/주체 높임/객체 높임/의존 명사/접미사/자의성/사회성/역사성/창조성/자음 기본자/모음 기본자/아래아/관동별곡/사미인곡/고려 가요/아니리/평시조/사설시조/연군지정/안빈낙도/adopt/adapt/provide/identity/authority/barren/vulnerable/resistant/preserve/reserve/affect/effect/waive/charge/at least/former/latter/skeptical/optimistic/thrilled/anxious/supportive/pessimistic/Despite/특허/불가변력/항고소송/무효등확인소송/자기완결적 신고/수리를 요하는 신고/취소사유/무효사유/의무이행심판/취소심판/간접강제/협의취득/정지조건/해제조건/위임명령/집행명령/부분공개/비공개 사유/법률상 이익/반사적 이익/행정처분/영업정지/허가취소/변상금/가명정보/익명정보/정보주체/개인정보처리자/민감정보/고유식별정보/시료채취/현장조사/공동조사/중복조사/강제집행/이중처벌/외부통제/제2종 오류/분배정책/하향식/상향식/뿔효과/소극적 대표성/적극적 대표성/집중화 경향/관대화 경향/근접오류/대비오류/현금주의/추가경정예산/준예산/기계적 관료제/과정 표준화/기술 표준화/산출 표준화/상호조정/단순구조/집권화/분권화/공식화/전문화/단체자치/지방분권/중앙집권/합법성/민주성/수평적 형평/수직적 형평/비배제성/비경합성/공공재/공유자원/투명성/대응성/준정부기관/지방직영기업/기금관리형/위탁집행형/민영화/정치행정일원론/역선택/도덕적 해이/동기요인/거래적 리더십/내부통제/계층적 책임/법률적 책임/전문적 책임/정치적 책임/이해충돌/내부고발/전자민주주의/G2C/G2B/G2G/G2E/정보격차/보통교부세/사용료수입/이자수입/임시적 세외수입/경상적 세외수입/자체재원/이전재원/재정자립도/재정자주도/특정재원/일반재원/조직별 분류/품목별 분류/불용액`.split("/"));
for(const [code,note] of Object.entries(subjects)){
 for(const [unit,lesson] of Object.entries(studyCases[note])){
  const pairs=[...contrasts[note][unit],...lesson.practice,...(code==="g3"?koreanWorkbook[unit].practice:[])];
  for(const [a,x,b,y] of pairs)for(const [answer,cue,other] of [[a,x,b],[b,y,a]]){
   const key=hash(code+":"+answer);
   if(!extraTerms.has(answer)||seen.has(key))continue;
   const term=clean(answer);
   const re=new RegExp((answer==="분배정책"?"(?<!재)":"")+term,"i");
   const prompt=cue.includes("___")?cue:cue+" → ___";
   const word=code==="w9"?new RegExp("\\b"+answer.split(" ").join("\\s+")+"\\b","i"):undefined;
   bank.push({code,word,c:{key,unit,answer,prompt,other,refs:[]},re,scope:"all"});
   seen.add(key);
  }
 }
}

const audit=["과목\t회차ID\t경로번호\t인쇄번호\t유형\t개념\t발문·지문·선지"];
for(const q of questions){
 const part=q.parts.map(p=>p.map(clean));
 const found=[];
 for(const {code,c,re,scope,word} of bank){
   if(!q.id.startsWith(code))continue;
   const primary=q.unit===c.unit;
   if(scope==="unit"&&!primary)continue;
   let mask=0;
   for(let i=0;i<part.length;i++){
     if(scope==="stem"&&i!==0)continue;
     if(word?q.parts[i].some(s=>word.test(s)):part[i].some(s=>re.test(s)))mask|=1<<i;
   }
   if(mask){
     c.refs.push([q.id,q.num,mask]);found.push(c.answer);
     const row=(archive as Record<string,unknown[][]>)[q.id]?.find(r=>r[0]===q.num);
     audit.push([{g3:"국어",w9:"영어",cy:"행정법총론",cz:"행정학개론"}[code as "g3"|"w9"|"cy"|"cz"],q.id,q.num,row?.[1]??q.num,c.unit,c.answer,["발문","지문","①","②","③","④"].filter((_,i)=>mask&(1<<i)).join(" ")].join("\t"));
   }
 }
 if(!found.length||q.missing)review.push([q.id,q.num,q.unit,q.missing?"지문 누락":"미분류",q.parts[0][0].replace(/\s+/g," ").slice(0,62),q.parts.slice(2).map(p=>p[0].replace(/\s+/g," ").slice(0,14)).join(" / ")].join("\t"));
}
for(const {code,c} of bank){
 if(!c.refs.length)continue;
 c.refs.sort((a,b)=>b[0].localeCompare(a[0])||a[1]-b[1]);
 (results[subjects[code]]??=[]).push(c);
}
for(const [code,subject] of Object.entries(subjects)){
 const list=results[subject]??[];
 const missing=review.filter(l=>l.startsWith(code));
 console.log(subject,list.length,"개념",missing.length,"검토", [...new Set(questions.filter(q=>q.id.startsWith(code)).map(q=>q.unit))].filter(u=>!list.find(c=>c.unit===u)));
}
console.log(questions.length,images,bank.length);
fs.writeFileSync(path.join(input,"review.tsv"),review.join("\n"));
fs.writeFileSync(path.join(input,"evidence.tsv"),"\uFEFF"+audit.join("\n"));
if(review.some(r=>r.includes("\t미분류\t")))throw Error("review.tsv 미분류 확인 필요");
fs.writeFileSync("lib/national-index.json","{\n"+Object.entries(results).map(([s,v])=>"  "+JSON.stringify(s)+": [\n"+v.map(c=>"    "+JSON.stringify(c)).join(",\n")+"\n  ]").join(",\n")+"\n}\n");
