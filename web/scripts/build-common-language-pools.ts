import fs from "node:fs";
import {gunzipSync,gzipSync} from "node:zlib";
import {commonLanguageCardKey} from "../lib/common-language";
import {commonCivilSubjects} from "../lib/common-civil";
import {poolFor,type PoolData,type PoolNote,type PoolRef} from "../lib/pool-notes";
import {examNotebook} from "../lib/exam-notebook";

const normalize=(value:string)=>value.normalize("NFC").trim().replace(/\s+/g," ");
const conceptKey=(value:string)=>normalize(value).toLowerCase();
const cardKey=(name:string,note:PoolNote)=>JSON.stringify([name,note[3],note[4],note[0]]);
const signature=(note:PoolNote)=>JSON.stringify([normalize(note[0]),normalize(note[1]),note[5],note[6]??null,note[7]??null]);

for(const common of commonCivilSubjects()){
  const {title,id,stem}=common;
  const sources=common.sources.map(source=>({...source,storageId:poolFor(source.stem)!.id}));
  const pools=sources.map(source=>JSON.parse(gunzipSync(fs.readFileSync(`public/exam-pools/${source.storageId}.gz`)).toString()) as PoolData);
  const dates:PoolData["dates"]=[];
  const paperSources:number[]=[];
  const offsets=pools.map((pool,index)=>{
    const offset=dates.length;
    dates.push(...pool.dates);paperSources.push(...pool.dates.map(()=>index));return offset;
  });
  const groups=new Map<string,{name:string;notes:Map<string,PoolNote>;refs:Map<string,PoolRef>}>();
  const legacyProgress:NonNullable<PoolData["legacyProgress"]>={};
  function group(name:string){
    const key=conceptKey(name);
    let item=groups.get(key);
    if(!item){item={name,notes:new Map(),refs:new Map()};groups.set(key,item);}
    return item;
  }
  function addRef(item:ReturnType<typeof group>,ref:PoolRef){
    const [p,n,mask]=ref,key=`${p}:${n}`;
    item.refs.set(key,[p,n,(item.refs.get(key)?.[2]??0)|mask]);
  }
  function addNote(item:ReturnType<typeof group>,note:PoolNote,legacy?:[string,string]){
    const key=signature(note);
    const existing=item.notes.get(key);
    if(!existing)item.notes.set(key,note);
    else if(!existing[2]&&note[2])existing[2]=note[2];
    if(legacy&&note[7]!=="summary"){
      const id=commonLanguageCardKey(item.name,existing??note);
      (legacyProgress[id]??=[]).push(legacy);
    }
  }
  for(const [index,pool] of pools.entries())for(const [name,notes,refs] of pool.concepts){
    const item=group(name),offset=offsets[index];
    for(const [p,n,mask] of refs)addRef(item,[p+offset,n,mask]);
    for(const note of notes){const shifted=[...note] as PoolNote;shifted[3]+=offset;
      addNote(item,shifted,[`gc-pool-v1:${sources[index].storageId}`,cardKey(name,note)]);
    }
  }
  // Preserve the national notebook's reviewed concepts, examples and extra
  // textbook recall prompts. The latter intentionally have no fabricated citation.
  if(common.national){
  const national=examNotebook(common.national.slug,common.national.note)!;
  const nationalStorage=`gcnote:general:concepts:v1:${national.slug}`;
  const nationalIndex=sources.findIndex(source=>source.stem.startsWith("9급-국가직-공무원-"));
  if(nationalIndex<0)throw Error(`Missing national pool: ${title}`);
  const nationalPapers=new Map(pools[nationalIndex].dates.map(([id],p)=>[id,p+offsets[nationalIndex]]));
  for(const unit of national.units){
    for(const concept of unit.concepts){
      const item=group(concept.answer);
      const refs:PoolRef[]=concept.citations.map(([i,n,mask])=>{
        const u=national.units[i],recent=u.questions[n],old=u.archive[n-u.questions.length];
        const id=recent?.id??old.id,num=recent?.question.questionNumber??old.number;
        const p=nationalPapers.get(id);if(p===undefined)throw Error(`Missing national paper: ${id}`);
        return [p,num,mask];
      });
      refs.forEach(ref=>addRef(item,ref));
      const [p,n]=refs[0]??[-1,0];
      for(const [i,prompt] of [concept,...concept.examples].entries()){
        const body=prompt.prompt.includes("___")?prompt.prompt.replace("___",prompt.answer):`${prompt.prompt} → ${prompt.answer}`;
        addNote(item,[body,prompt.answer,prompt.other,i===0?p:-1,i===0?n:0,""],[nationalStorage,`${concept.key}-${i}`]);
      }
    }
    for(const drill of unit.drills){
      const item=group(drill.answer);
      const body=drill.prompt.includes("___")?drill.prompt.replace("___",drill.answer):`${drill.prompt} → ${drill.answer}`;
      addNote(item,[body,drill.answer,drill.other,-1,0,""],[nationalStorage,drill.key]);
    }
  }
  }
  // The same authored blank may have been stored under different concept labels
  // in different exams. Keep a single practice card and retain its source links.
  const seenCards=new Map<string,{item:ReturnType<typeof group>;note:PoolNote}>();
  for(const [name,item] of groups){
    const owners=new Set<ReturnType<typeof group>>();
    for(const [key,note] of item.notes){
      if(note[7]==="summary")continue;
      const existing=seenCards.get(key);
      if(!existing){seenCards.set(key,{item,note});continue;}
      const oldKey=commonLanguageCardKey(item.name,note),newKey=commonLanguageCardKey(existing.item.name,existing.note);
      (legacyProgress[newKey]??=[]).push(...(legacyProgress[oldKey]??[]));
      delete legacyProgress[oldKey];
      const ref=item.refs.get(`${note[3]}:${note[4]}`);
      if(ref)addRef(existing.item,ref);
      owners.add(existing.item);
      item.notes.delete(key);
    }
    if(!item.notes.size&&owners.size){
      const owner=owners.values().next().value!;
      for(const ref of item.refs.values())addRef(owner,ref);
      groups.delete(name);
    }
  }
  const concepts:PoolData["concepts"]=[...groups.values()].map(g=>[g.name,[...g.notes.values()],[...g.refs.values()]]);
  concepts.sort((a,b)=>b[2].length-a[2].length||a[0].localeCompare(b[0],"ko"));
  const total=(key:"questions"|"choices"|"images"|"ocr"|"unread"|"sourceText")=>pools.reduce((n,pool)=>n+(Number(pool.meta[key])||0),0);
  const unlinked=pools.flatMap((pool,index)=>pool.unlinked.map(([p,n])=>[p+offsets[index],n] as [number,number]));
  const links=new Set(concepts.flatMap(([, ,refs])=>refs.map(([p,n])=>`${p}:${n}`)));
  const result:PoolData={stem,dates,paperSources,sources,concepts,unlinked,legacyProgress,meta:{
    questions:total("questions"),choices:total("choices"),images:total("images"),ocr:total("ocr"),unread:total("unread"),sourceText:total("sourceText"),
    linked:links.size,concepts:concepts.length,cards:concepts.reduce((n,c)=>n+c[1].length,0),rounds:dates.length,
    drills:concepts.reduce((n,c)=>n+c[1].filter(note=>note[7]!=="summary").length,0),
  }};
  if(result.dates.length!==new Set(result.dates.map(([id])=>id)).size)throw Error("Duplicate exam IDs in "+title);
  // Remove stale unlinked entries if supplemental reviewed national concepts
  // establish a real citation for them.
  result.unlinked=result.unlinked.filter(([p,n])=>!links.has(`${p}:${n}`));
  if(result.meta.linked+result.unlinked.length!==result.meta.questions)throw Error("Question coverage mismatch in "+title);
  fs.writeFileSync(`public/exam-pools/${id}.gz`,gzipSync(JSON.stringify(result),{level:6}));
  console.log(title,sources.length,result.meta.questions,result.meta.concepts,result.meta.drills);
}
