import {comparisons} from "./challenge-terms";

function stem(s:string){
  return s.normalize("NFKC").replace(/\([^)]*\)|[^\p{L}\p{N}]/gu,"").toLowerCase();
}
const peers=new Map<string,Set<string>>();
for(const group of comparisons){
  for(const term of group){
    const key=stem(term), set=peers.get(key)??new Set<string>();
    for(const candidate of group)set.add(candidate);
    peers.set(key,set);
  }
}
function family(s:string){
  if(/^\d+(년|세기|년대)?$/.test(s))return "date"+s.replace(/\d/g,"");
  if(/^\d{4}~\d{4}$/.test(s))return "period";
  if(/^\d{4}\.\d{1,2}(\.\d{1,2})?\.?$/.test(s))return "calendar";
  if(/(전투|대첩|해전)$/.test(s))return "battle";
  if(/^[가-힣]{1,5}(여왕|왕|대왕)$/.test(s))return "king";
  if(/(왕릉|공주묘|대총|마총|고분군|고분|대묘|무용총|각저총|장군총)$/.test(s))return "tomb";
  if(/(삼존불|여래입상|보살입상|본존불|반가사유상|철불|좌상)$/.test(s))return "statue";
  return s.match(/(?:석탑|무덤|전쟁|조약|협정|협약|운동|개헌|개혁|혁명|항쟁|봉기|참변|정변|선언|고속도로|통치|위원회|회담|군단|총선거|교육령|전시과|공화국|독립군|총독부|사화|환국|경전|학파|왕조|왕국|시대|사건)$/)?.[0];
}
function distinct(key:string,other:string){
  return other&&other!==key&&!other.includes(key)&&!key.includes(other);
}
export function candidates(answer:string,local:string[],unit:string[],extend=true){
  const key=stem(answer),kind=family(answer.replace(/\s/g,"")),set=peers.get(key);
  if(!key)return [];
  const matches=new Map<string,{text:string;score:number}>();
  const nearby=new Set(local),inUnit=new Set(unit);
  const same=new Set(Array.from(set??[],stem));
  for(const text of [...inUnit,...(extend&&set?set:[])]){
    const other=stem(text);
    if(!distinct(key,other)||matches.has(other))continue;
    const related=same.has(other);
    if(!related&&(!kind||kind!==family(text.replace(/\s/g,""))))continue;
    const score=(related?6:0)+(inUnit.has(text)?6:0)+(nearby.has(text)?2:0)
      -Math.min(6,Math.abs(text.length-answer.length));
    matches.set(other,{text,score});
  }
  const ranked=Array.from(matches.values()).sort((a,b)=>b.score-a.score);
  return ranked.filter(x=>x.score>=ranked[0].score-1).map(x=>x.text);
}
export function makePair(answer:string,local:string[],unit:string[],random=Math.random){
  return choose(answer,candidates(answer,local,unit,false),random);
}
export function choose(answer:string,pool:string[],random=Math.random){
  if(!pool.length)return null;
  const other=pool[Math.floor(random()*pool.length)];
  return random()<.5?[answer,other]:[other,answer];
}
