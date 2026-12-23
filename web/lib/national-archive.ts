import raw from "./national-archive.json";

// The first topic is the primary learning objective. Additional topics come from
// the prompt, passage and alternatives. Preserve both CBT and printed numbers.
type Row=[routeNumber:number,printedNumber:number,topics:string[],preview:string];
const records=raw as unknown as Record<string,Row[]>;
export const subjects:Record<string,string>={g3:"국어",w9:"영어",cy:"행정법총론",cz:"행정학개론"};
export function archivedRow(id:string,n:number){
  return Object.hasOwn(records,id)?records[id].find(row=>row[0]===n):undefined;
}
export function archivedPapers(subject:string){
  return Object.entries(records).filter(([id])=>subjects[id.slice(0,2)]===subject)
    .sort(([a],[b])=>b.localeCompare(a))
    .flatMap(([id,rows])=>rows.map(([number,printed,units,topic])=>({
      id,number,printed,units,topic,year:id.slice(2,6),
    })));
}
