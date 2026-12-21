// Run in web with node --import tsx scripts/index-atlas-sites.ts <OCR directory>.
// Scans are named <question id>p.png.txt or <question id>c<choice>.png.txt.
// Store references, never the OCR text or whole question scans.
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import sites from "../lib/atlas-site-register.json";
import {getAllExams} from "../lib/data";
import {getNotesIndex,getNoteById} from "../lib/notes";
import {withLessonArchive} from "../lib/lesson-archive";

const folder=process.argv[2];
if(!folder)throw Error("Provide a directory of Korean OCR results");
const text=(s:string)=>s.normalize("NFC").replace(/[^가-힣0-9]/g,"");
let scans=0;
function ocr(id:string){
  const data=readFileSync(join(folder,id+".png.txt"),"utf8");
  scans++;
  return text(data);
}
const notes=getNotesIndex().map(n=>{
  const html=getNoteById(n.id)!.content;
  const body=html.replace(/<img[^>]*?\balt=["']([^"']*)["'][^>]*>/gi," $1 ").replace(/<[^>]+>/g," ");
  return {id:n.id,body:text(n.title+" "+body)};
});
const questions=withLessonArchive(getAllExams()).flatMap(e=>e.questions).map(q=>({
  id:q.id, stem:text(q.content+" "+(q.passage??"")),
  printed:q.imageUrl?ocr(q.id+"p"):"",
  choices:q.choices.map((c,i)=>text(c)+(q.choiceImages?.[i]?ocr(q.id+"c"+(i+1)):""))
}));
// Manually checked figures only. Coordinates use a 430-unit-wide question image.
const figures:Record<string,[number,string,number,number,number,number]>={
  대성산성:[43032,"평양 답사 지도 · 오른쪽 위 대성산성",26,211,362,198],
  오회분:[55003,"지안 고구려 유적 답사 지도 · (다) 오회분 5호묘",44,144,334,198],
  덕흥리벽화고분:[56006,"덕흥리 고분 벽화 · 북두칠성",146,153,182,105],
  흥왕사:[53016,"흥왕사 터 출토 · 대각국사 의천 묘지명 탁본",40,84,135,192],
  국청사:[65013,"관련 인물 · 국청사를 중심으로 천태종을 개창한 의천",66,80,116,155],
  정혜공주묘:[72007,"정혜 공주 무덤 구조도와 묘지석",73,17,285,116],
  정효공주묘:[58008,"정효 공주 묘지석",19,94,61,98],
  명동학교:[61044,"명동학교 전경",18,310,140,91],
  서전서숙:[61044,"서전서숙 기념비",163,310,98,91],
  윤동주생가:[61044,"용정촌 윤동주 생가",267,310,136,91]
};
const rows=sites.map(site=>{
  const pattern=new RegExp(site.aliases.map(text).join("|"));
  function hit(t:string){
    if(site.name==="성균관") t=t.replace(/성균관대학/g,"");
    if(site.name==="경기전") t=t.replace(/경기전역|경기전라|경기전쟁/g,"");
    if(site.name==="금산사") t=t.replace(/금산사건/g,"");
    if(site.name==="종묘") t=t.replace(/종묘사직/g,"");
    if(site.name==="태사묘") t=t.replace(/삼종사묘/g,"");
    return pattern.test(t);
  }
  const notesFound=notes.filter(n=>hit(n.body)).map(n=>n.id);
  const matches=questions.flatMap(q=>{
    const choices=q.choices.flatMap((v,i)=>hit(v)?[i+1]:[]);
    const direct=hit(q.stem);
    // A whole-page OCR hit cannot safely be attributed to the passage.
    const scan=!direct && !choices.length && hit(q.printed);
    return direct||scan||choices.length?[{id:q.id,choices,direct,scan}]:[];
  });
  if(site.name==="백두산정계비"&&!notesFound.includes("s5-04"))notesFound.push("s5-04");
  const figure=figures[site.name];
  const src=figure&&getAllExams().flatMap(e=>e.questions).find(q=>q.id===figure[0])?.imageUrl;
  if(figure&&(!src||!matches.some(q=>q.id===figure[0])))throw Error(site.name);
  return [site.ref,{notes:notesFound,questions:matches,figure:figure&&{id:figure[0],title:figure[1],box:figure.slice(2).join(" "),src}}] as const;
});
const matched=rows.filter(([,s])=>s.notes.length||s.questions.length);
console.log({notes:notes.length,questions:questions.length,scans,sites:sites.length,matched:matched.length,
  noteLinks:rows.reduce((n,[,s])=>n+s.notes.length,0),questionLinks:rows.reduce((n,[,s])=>n+s.questions.length,0)});
writeFileSync("lib/atlas-site-links.json", JSON.stringify(Object.fromEntries(matched),null,2)+"\n");
