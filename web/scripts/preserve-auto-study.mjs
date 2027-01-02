import fs from "node:fs";
import {gunzipSync} from "node:zlib";

const directory = new URL("../../data/study-reviews/pool/", import.meta.url);
const reviewFiles = fs.existsSync(directory) ? fs.readdirSync(directory).filter(name=>name.endsWith(".json")) : [];
const audited = reviewFiles.map(name=>JSON.parse(fs.readFileSync(new URL(name,directory),"utf8")));
export function includeReviewedPapers(stem,papers){
  const byId=new Map(papers.map(p=>[p.exam_id,p]));
  for(const review of audited.filter(r=>r.stem===stem && r.paper)){
    const existing=byId.get(review.exam);
    if(!existing||existing.question_count<review.paper.question_count)byId.set(review.exam,review.paper);
  }
  return [...byId.values()];
}

// Rebuilding a pool must retain the source-bound, directly reviewed concepts.
export function preserveReviewedStudy(data,filename){
  if(!fs.existsSync(filename))return data;
  const prior=JSON.parse(gunzipSync(fs.readFileSync(filename)).toString());
  if(!prior.reviewedPapers?.length)return data;
  const target=new Map(data.dates.map(([id],p)=>[id,p]));
  const reviewed=new Set(prior.reviewedPapers.filter(id=>target.has(id)));
  if(!reviewed.size)return data;
  const remap=(p)=>target.get(prior.dates[p]?.[0]);
  const reviewedIndex=new Set([...reviewed].map(id=>target.get(id)));
  const groups=new Map(data.concepts.map(g=>[g[0],g]));
  for(const group of groups.values()){
    const remaining=group[2].filter(([p])=>!reviewedIndex.has(p));
    let notes=group[1].filter(note=>!reviewedIndex.has(note[3]));
    if(!notes.length&&remaining.length&&group[1].length){const copy=[...group[1][0]];copy[3]=remaining[0][0];copy[4]=remaining[0][1];notes=[copy];}
    group[1]=notes;group[2]=remaining;
  }
  for(const [title,notes,refs] of prior.concepts){
    const selected=refs.filter(([p])=>reviewed.has(prior.dates[p]?.[0]));
    if(!selected.length)continue;
    let group=groups.get(title);
    if(!group){group=[title,[],[]];groups.set(title,group);}
    group[2].push(...selected.map(([p,n,mask])=>[remap(p),n,mask]));
    const retained=notes.filter(note=>reviewed.has(prior.dates[note[3]]?.[0]));
    for(const note of retained){const copy=[...note];copy[3]=remap(note[3]);if(!group[1].some(n=>n[0]===copy[0]&&n[1]===copy[1]))group[1].push(copy);}
    if(!group[1].length&&notes.length){const copy=[...notes[0]];copy[3]=remap(selected[0][0]);copy[4]=selected[0][1];group[1].push(copy);}
  }
  data.concepts=[...groups.values()].filter(g=>g[1].length||g[2].length);
  const linked=new Set(data.concepts.flatMap(g=>g[2].map(([p,n])=>`${p}:${n}`)));
  data.unlinked=data.unlinked.filter(([p,n])=>!linked.has(`${p}:${n}`));
  data.meta.linked=linked.size;data.meta.concepts=data.concepts.length;
  data.meta.cards=data.concepts.reduce((n,g)=>n+g[1].length,0);
  data.meta.drills=data.concepts.reduce((n,g)=>n+g[1].filter(note=>note[7]!=="summary").length,0);
  if(data.meta.linked+data.unlinked.length!==data.meta.questions)throw Error("Reviewed source coverage mismatch: "+data.stem);
  data.reviewedPapers=[...reviewed];
  return data;
}
