import { reigns } from "./king-study";
import { eventById } from "./atlas-navigation";
import { historyAutoConcepts } from "./history-auto-study";

export const connectionLabels = { direct: "직접 출제", trap: "함정 선지", compare: "비교 문제" };
export type Connection = keyof typeof connectionLabels;
export interface KingLink { id: number; kind: Connection; event: string; choice?: number }

// A direct link requires a clue in the source or the answer. A trap records the
// actual incorrect option. Sequence and regional comparisons stay separate.
type Evidence = { direct?: number[]; trap?: [id:number, choice:number][]; compare?: number[] };
const evidence: Record<string, Evidence> = {
  "n102-3": { trap:[[65005,1]], compare:[44005] },
  "n104-100": { trap:[[45004,3]] },
  "n104-194": { direct:[64003], trap:[[78006,5],[68008,5],[61004,4],[60005,3],[57002,3]] },
  "n104-260": { compare:[78006] },
  "n104-270-b": { trap:[[57002,4]] },
  "n103-313": { trap:[[70004,2],[66004,5],[61004,3],[60005,2]] },
  "n104-342": { compare:[41005] },
  "n104-360": { trap:[[47004,4],[44003,4],[40005,4]] },
  "n104-370-1": { trap:[[74007,1],[72002,2]] },
  "n104-371": { direct:[73005], trap:[[69004,3],[70003,3]], compare:[76003,71005,65005,45004] },
  "n104-372": { direct:[70004,65005], trap:[[60005,5]], compare:[46006] },
  "n104-372-1": { direct:[68008,56003], trap:[[61004,2]] },
  "n104-373": { direct:[65005], compare:[56003] },
  "n104-375": { direct:[73005], trap:[[78004,4],[77005,2],[67003,3],[64006,4],[45006,5]] },
  "n104-384": { trap:[[77005,4],[73005,5],[67003,5],[55004,3],[45006,2]], compare:[71005] },
  "n104-391-b": { direct:[66004,61004], trap:[[70004,3],[68008,4],[60005,4]], compare:[73006,40004] },
  "n104-396": { direct:[45004] },
  "n104-400": { direct:[66004], trap:[[56003,5],[70003,5]], compare:[65004,46003] },
  jangsu: { direct:[60005,61006,40004,72003], trap:[[66004,2],[68008,2],[56003,1],[70003,1]], compare:[77050] },
  "n104-475": { direct:[58003,70003], compare:[76003,65003,55004,45004,40004] },
  "n104-475-1": { direct:[65003], trap:[[78004,1],[45004,2]], compare:[77050,72004,55004] },
  "n104-502": { direct:[71006,46007] },
  "n104-503": { direct:[71006,51003] },
  "n104-510": { direct:[77005,57005,55004,46004], trap:[[66004,3],[49005,3]], compare:[65003] },
  "n104-512": { direct:[71006,51003,46007], trap:[[63007,1],[54004,1],[43004,1],[40007,2]] },
  "n104-517": { direct:[54004], trap:[[71006,1]] },
  "n104-520": { direct:[54004,43004] },
  "n104-521-b": { direct:[69004,53004], compare:[77005] },
  "n104-527": { direct:[54004,43004], trap:[[63007,5],[45004,1]] },
  "n104-531": { trap:[[71006,1]] },
  "n104-532": { direct:[71003,60003,49005], trap:[[58003,1]], compare:[75004] },
  "n104-536": { direct:[49005] },
  "n104-538": { direct:[64006,67003,59005,45006,75009,49004,77050], trap:[[73005,3],[57005,2]], compare:[72004,71005] },
  "n104-545-b": { direct:[69002,47004,63007,40005], trap:[[54004,5],[43004,3]] },
  "silla-hangang": { compare:[50007,64006,72003] },
  "n104-554": { direct:[68004,78004,50007,64006], trap:[[65003,3]], compare:[76003,55004] },
  "n104-562": { direct:[75004,73003,74004,45003,40005], trap:[[66004,1]] },
  "n104-576": { direct:[63007,44003,47004] },
  "n104-600": { trap:[[70004,5],[41005,3]] },
  salsu: { direct:[66005,50005], trap:[[70004,4]], compare:[69005] },
  "n104-631": { direct:[59004], trap:[[61004,5]], compare:[75007] },
  "n104-635": { trap:[[42005,1]] },
  "n104-639": { trap:[[78004,3],[77005,1],[67003,2],[73005,1]] },
  "n104-642": { direct:[75007,69005], compare:[73002] },
  "n104-642-1": { direct:[44007], trap:[[73005,2],[67003,4],[65003,4],[64006,3]], compare:[68005,59003,47007] },
  "n104-645": { direct:[68005], compare:[69005,64007] },
  "n104-645-1": { direct:[48009], trap:[[43004,5],[49005,5]] },
  "n104-647": { trap:[[58003,3]] },
  "n104-648": { direct:[73002,64007,47007], trap:[[58003,5],[41007,3]] },
  hwangsan: { direct:[78007,42008,41007], trap:[[65003,5],[55004,5]], compare:[77006] },
  "n104-660": { direct:[59003], compare:[78007,77006] },
  "n104-668": { compare:[64007,73002] },
  "n104-670": { compare:[71008,65006] },
  "n104-674": { direct:[71008,67005,61007] },
  "n107-675": { direct:[40007], trap:[[71006,4],[41007,1]], compare:[65006] },
  "silla-unification": { compare:[69007,77006] },
};

// One question may test several events. When viewing a broader subject, prefer
// its direct evidence over any distractor. Counts use distinct question IDs.
export function kingLinks(events = [...new Set([...Object.keys(evidence), ...historyAutoConcepts("s1-04").flatMap(row=>row.event?[row.event]:[])])], only?: Connection): KingLink[] {
  const seen = new Map<number, KingLink>();
  for (const kind of ["direct", "trap", "compare"] as const) {
    if (only && kind !== only) continue;
    for (const event of events) {
      for (const item of evidence[event]?.[kind] ?? []) {
        const [id, choice] = typeof item === "number" ? [item] : item;
        if (!seen.has(id)) seen.set(id, { id, kind, event, choice });
      }
    }
  }
  for(const row of historyAutoConcepts("s1-04")) {
    if(!row.event||!events.includes(row.event))continue;
    for(const [id,mask,answer] of row.refs) {
      const choice=Array.from({length:5},(_,i)=>i+1).find(n=>mask&(1<<n));
      const kind:Connection=(mask&1)||(answer!==undefined&&(mask&(1<<answer)))?"direct":choice?"trap":"compare";
      if((!only||only===kind)&&!seen.has(id))seen.set(id,{id,kind,event:row.event,choice:kind==="trap"?choice:undefined});
    }
  }
  return [...seen.values()];
}

export const linksForKing = (name: string, only?: Connection) => kingLinks(reigns[name] ?? [],only);

export function eventLinks(id: string, only?: Connection) {
  // Accession entries introduce a reign. Label them as king-level practice.
  const ruler = eventById(id)?.title.endsWith("즉위")
    ? Object.keys(reigns).find(name => reigns[name].includes(id)) : undefined;
  return { ruler, links: ruler ? linksForKing(ruler,only) : kingLinks([id],only) };
}
