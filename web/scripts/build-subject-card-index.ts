import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { gunzipSync } from "node:zlib";
import { commonCivilSubjects } from "../lib/common-civil";
import { certificateSections, certificateSectionPool } from "../lib/cert-sections";
import poolIndex from "../lib/pool-index.json";
import type { PoolData } from "../lib/pool-notes";

type Counts = {questions:number;cards:number;drills:number};
const counts=(pool:PoolData):Counts => ({
  questions:pool.meta.questions,
  cards:pool.meta.cards,
  drills:pool.meta.drills ?? pool.concepts.reduce((sum,[,notes])=>sum+notes.filter(note=>note[7]!=="summary").length,0),
});
const published=process.argv.includes("--published");
function load(id:string):PoolData {
  const path="public/exam-pools/"+id+".gz";
  const source=published ? execFileSync("git",["show","HEAD:web/"+path],{maxBuffer:50*1024*1024}) : fs.readFileSync(path);
  return JSON.parse(gunzipSync(source).toString());
}
const common:Record<string,Counts>={};
for(const group of commonCivilSubjects()){
  const pool=load(group.id);
  common[group.id]=counts(pool);
}
const sections:Record<string,Array<{id:string;title:string}&Counts>>={};
for(const [stem,meta] of Object.entries(poolIndex)){
  const list=certificateSections(stem);
  if(!list.length)continue;
  const pool=load(meta.id);
  sections[stem]=list.map(section=>({...section,...counts(certificateSectionPool(pool,section.id))}));
}
fs.writeFileSync("lib/subject-card-index.json",JSON.stringify({common,sections},null,1)+"\n");
console.log(Object.keys(common).length+" common pools; "+Object.keys(sections).length+" certificate groups; "+Object.values(sections).flat().length+" subject sections");
