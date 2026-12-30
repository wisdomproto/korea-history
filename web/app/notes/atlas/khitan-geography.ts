import {ease,mix,project,type XY} from "./goryeo-geometry";
import {stages} from "./khitan-stages";

// Approximate historical sites, projected onto the same relief as the atlas.
export const sites={
  흥화진:project(124.65,40.11), 용주:project(124.47,39.99), 철주:project(124.66,39.82),
  통주:project(124.92,39.81), 곽주:project(125.23,39.68), 귀주:project(125.18,39.97),
  봉산:project(125.35,39.93), 안융진:project(125.56,39.5), 안주:project(125.81,39.62),
  서경:project(125.74,39.04), 신은현:project(126.53,38.49), 개경:project(126.55,37.97),
  황주:project(125.78,38.67), 자주:project(125.91,39.41)
};
export type Site=keyof typeof sites;
export const six:Site[]=["흥화진","용주","철주","통주","곽주","귀주"];

const crossing=project(124.48,40.29);
const anyung=project(125.5,39.63);
const bypass=project(124.84,39.98);
const kwok=project(125.25,39.7);
const ford=project(124.77,40.1);
const returnRoad=project(125.57,39.77);
const battle=project(125.3,39.97);

type Shot={
  focus:XY;
  span:number;
  target:Site;
  march:[number,XY][];
  labels:Site[];
};
const shots: Record<typeof stages[number]["id"],Shot>={
  anyung:{
    focus:project(125.48,39.73),span:119,target:"안융진",
    march:[[0,sites.봉산],[.57,project(125.56,39.55)],[.86,anyung]],
    labels:["봉산","안주","서경"]
  },
  talks:{
    focus:project(125.02,39.82),span:161,target:"안융진",
    march:[[0,anyung],[.34,anyung],[.77,crossing]],
    labels:six
  },
  defense:{
    focus:project(124.68,40.07),span:102,target:"흥화진",
    march:[[0,crossing],[.33,project(124.59,40.16)],[.62,project(124.6,40.16)],[.92,bypass]],
    labels:["귀주","용주","철주","통주"]
  },
  tongju:{
    focus:project(125.01,39.85),span:103,target:"통주",
    march:[[0,bypass],[.35,project(124.99,39.87)],[.56,project(125.05,39.84)],[.96,kwok]],
    labels:["곽주","귀주","철주","흥화진"]
  },
  capital:{
    focus:sites.개경,span:143,target:"개경",
    march:[[0,kwok],[.18,sites.안주],[.32,project(125.94,39.02)],[.5,sites.황주],[.79,sites.개경]],
    labels:["서경","황주","안주","곽주","신은현"]
  },
  rescue:{
    focus:sites.귀주,span:130,target:"귀주",
    march:[[0,sites.개경],[.19,sites.서경],[.32,sites.안주],[.54,battle],[.72,sites.귀주],[.99,crossing]],
    labels:["곽주","통주","흥화진","안주","서경","개경"]
  },
  ambush:{
    focus:ford,span:87,target:"흥화진",
    march:[[0,crossing],[.41,ford],[.68,ford],[.98,project(124.86,40.02)]],
    labels:["용주","귀주","통주"]
  },
  scorched:{
    focus:project(126.47,38.29),span:167,target:"신은현",
    march:[[0,project(124.86,40.02)],[.19,sites.자주],[.47,sites.신은현],[.69,sites.신은현],[1,returnRoad]],
    labels:["개경","자주","서경","안주","귀주","흥화진"]
  },
  guiju:{
    focus:battle,span:111,target:"귀주",
    march:[[0,returnRoad],[.31,battle],[.6,battle],[.97,crossing]],
    labels:["안주","곽주","통주","흥화진"]
  }
};

// Both the ranks and the area swept by them use the same curved front.
export function khitanFront(front:XY,collapse=0){
  const reach=(44+Math.max(0,front[1]-730)*.16)*(1-.48*collapse);
  function edge(side:number,depth=0):XY {
    const along=side*reach;
    const ahead=depth-reach*(.57*side*side+.025*Math.sin(side*14)+.018*Math.sin(side*25));
    return [front[0]+along*.8+ahead*.6,front[1]-along*.6+ahead*.8];
  }
  const border=Array.from({length:61},(_,i)=>edge(i/30-1));
  return {reach,edge,border};
}

// These campaigns advance from the Yalu towards the south-east. The opening
// shot already starts at Bongsan. Holds, withdrawals and the flight to Guiju
// add no new ground to the accumulated extent.
export const advances=[
  {index:0,start:0,end:0,from:crossing,to:sites.봉산},
  ...stages.flatMap(({id},index)=>{
    const {march}=shots[id];
    return march.slice(1).flatMap(([end,to],i)=>{
      const [start,from]=march[i];
      return to[1]>from[1]?[{index,start,end,from,to}]:[];
    });
  })
];

// The integer part indexes a cached union. The fraction grows the next
// strip with the active front, regardless of playback speed or seek order.
export function advanceProgress(index:number,t:number){
  let count=0;
  for(const segment of advances){
    if(segment.index>index)break;
    if(segment.index===index&&t<segment.end){
      return count+ease(t,segment.start,segment.end);
    }
    count++;
  }
  return count;
}

export function position(index:number,t:number) {
  const id=stages[index].id;
  const {focus,span,march,target,labels}=shots[id];
  let front=march[0][1];
  for (let i=1;i<march.length;i++) {
    const [a,from]=march[i-1], [b,to]=march[i];
    front=mix(from,to,ease(t,a,b));
    if (t<b) break;
  }
  // Follow long marches, settling over the battlefield for the engagement.
  const distance=Math.hypot(front[0]-focus[0],front[1]-focus[1]);
  const hold=(id==="guiju"||id==="rescue") ? .72*ease(t,.65,.97) : 0;
  const track=ease(distance,span*.17,span*.73)*(1-hold);
  const trail=march.filter(([time])=>time<t).map(([,p])=>p);
  if(id==="anyung")trail.unshift(crossing);
  return {front,center:mix(focus,front,track),span:span+track*55,target,labels,trail};
}
