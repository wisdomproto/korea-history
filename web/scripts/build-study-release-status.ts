import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { commonCivilFor } from "../lib/common-civil";
import { poolFor, type PoolData } from "../lib/pool-notes";
import history from "../lib/history-auto-review.json";

const digest=(numbers:number[])=>createHash("sha256").update([...new Set(numbers)].sort((a,b)=>a-b).join(",")).digest("hex");
const directory="../data/study-reviews/pool";
const result:{pools:Record<string,{count:number;source:string;common?:string}>;history:Record<string,{count:number;digest:string}>}={pools:{},history:{}};
const cache=new Map<string,PoolData>();
function load(id:string){let value=cache.get(id);if(!value){value=JSON.parse(gunzipSync(fs.readFileSync(`public/exam-pools/${id}.gz`)).toString()) as PoolData;cache.set(id,value);}return value;}
function linked(id:string,exam:string,numbers:number[]){
  const pool=load(id),p=pool.dates.findIndex(([key])=>key===exam);
  if(p<0)throw Error(`Missing reviewed paper ${exam} in ${id}`);
  const actual=new Set(pool.concepts.flatMap(([, ,refs])=>refs.filter(([index])=>index===p).map(([,number])=>number)));
  if(numbers.some(n=>!actual.has(n)))throw Error(`Incomplete reviewed paper ${exam} in ${id}`);
  return digest(numbers);
}
if(fs.existsSync(directory))for(const filename of fs.readdirSync(directory).filter(file=>file.endsWith(".json"))){
  const audit=JSON.parse(fs.readFileSync(`${directory}/${filename}`,"utf8"));
  const numbers=audit.reviewed.map((row:{id:number})=>row.id),id=poolFor(audit.stem)?.id;
  if(!id)throw Error(`Missing reviewed pool ${audit.stem}`);
  const common=commonCivilFor(audit.stem);
  result.pools[filename.slice(0,-5)]={count:numbers.length,source:linked(id,audit.exam,numbers),...(common?{common:linked(common.id,audit.exam,numbers)}:{})};
}
const byRound=new Map<number,Set<number>>();
for(const rows of Object.values(history) as Array<Array<{refs:[number,number][]}>>)for(const row of rows)for(const [id] of row.refs){const round=Math.floor(id/1000);const set=byRound.get(round)??new Set<number>();set.add(id);byRound.set(round,set);}
for(const [round,ids] of byRound)result.history[round]={count:ids.size,digest:digest([...ids])};
fs.writeFileSync("public/study-review-status.json",JSON.stringify(result)+"\n");
