import {ease,mix,project,type XY} from "./goryeo-geometry";
import {position,sites as s} from "./mongol-geography";
import {stages} from "./mongol-stages";

type Id=typeof stages[number]["id"];
const border=project(124.47,40.35);
const north=[border,s.의주,s.안북부,s.서경];
const west=[...north,s.황주,s.개경];

// Each entry starts at the Yalu. A change of camera is not a change of army.
// The 3rd and 6th invasions also continue behind the scenes set on Ganghwa.
const marches:Partial<Record<Id,{wave:number;via:XY[];peaks:number[]}>>={
  guiju:{wave:1,via:[border,s.의주],peaks:[.5]},
  capital:{wave:1,via:[border,s.의주],peaks:[.25,.62]},
  cheoin:{wave:2,via:[...west,s.한양],peaks:[.5]},
  blocks:{wave:3,via:north,peaks:[1]},
  pagoda:{wave:3,via:[...west,s.충주성],peaks:[0,.82]},
  coast:{wave:4,via:[...north,s.황주],peaks:[.5,1]},
  chungju:{wave:5,via:[...north,s.춘주,s.원주],peaks:[.53]},
  sangju:{wave:6,via:west,peaks:[.5,.84,1]},
  peace:{wave:6,via:north,peaks:[0]}
};
export type Front={head:XY;via:XY[];radius:number;bend:number;wave:number;opacity:number};

function marchAlong(points:XY[],fraction:number):XY{
  const lengths=points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));
  let left=lengths.reduce((a,b)=>a+b,0)*fraction;
  for(const [i,len] of lengths.entries()){
    if(len&&left<=len)return mix(points[i],points[i+1],left/len);
    left-=len;
  }
  return points[points.length-1];
}
export function fighting(id:Id){
  return id==="guiju"||id==="chungju"||id==="cheoin"||id==="sangju"||id==="capital";
}
export function fieldAt(index:number,t:number):Front|undefined {
  const {id}=stages[index],march=marches[id];
  if(!march)return;
  const shot=position(index,t);
  const relief=id==="peace",inland=id==="blocks";
  const head=inland?mix(s.황주,s.개경,ease(t,.06,.92)):
    relief?marchAlong(west,1-ease(t,.29,.93)):shot.head;
  const via=relief?west.slice(0,-1):inland?march.via:[...march.via,...shot.trail];
  const contact=ease(t,.13,.42)*(1-ease(t,.68,.92));
  return {head,via,radius:Math.min(56,shot.span*.38),wave:march.wave,
    bend:fighting(id) ? .51*contact : -.24,opacity:relief?1-ease(t,.68,.93):1};
}
export function across(front:Front,z:number,depth:number):XY {
  const {head,radius,bend}=front;
  const forward=depth+radius*(bend*z*z+.045*Math.sin(z*11)+.018*Math.cos(z*23));
  return [head[0]+.888*z*radius+.46*forward,head[1]-.46*z*radius+.888*forward];
}

// Keep the largest advances, not just the positions at the ends of battles.
// Sampling from the timeline also makes seek, replay and a shared URL agree.
export const advances=stages.flatMap(({id},index)=>
  (marches[id]?.peaks??[]).map(t=>({index,t,front:fieldAt(index,t)!})));
export function reached(index:number,t:number){
  return advances.filter(a=>a.index<index||a.index===index&&a.t<=t).length;
}

// Between invasions the troops draw back up the same corridor. Within an
// invasion, carry the lead edge to the next theatre without a blank frame.
export function movingFront(index:number,t:number,previous:number,travel:number,previousT=1):Front|undefined {
  const to=fieldAt(index,t);
  if(travel>=1||previous===index)return to;
  const from=fieldAt(previous,previousT);
  if(travel<=0)return from;
  if(from&&to&&from.wave===to.wave&&index===previous+1){
    const p=ease(travel);
    const via=from.head[1]<=to.head[1]?to.via:from.via;
    const between=via.filter(v=>v[1]>Math.min(from.head[1],to.head[1])&&v[1]<Math.max(from.head[1],to.head[1]));
    const head=marchAlong([from.head,...(from.head[1]<=to.head[1]?between:between.reverse()),to.head],p);
    return {...to,head,via,radius:from.radius*(1-p)+to.radius*p,bend:from.bend*(1-p)+to.bend*p};
  }
  const split=from&&to ? .48 : from?1:0;
  const leaving=travel<split;
  const f=leaving?from:to;
  if(!f)return;
  const p=leaving?1-ease(travel,0,split):ease(travel,split,1);
  const route=[...f.via.filter(v=>v[1]<f.head[1]),f.head];
  return {...f,head:marchAlong(route,p),opacity:f.opacity*ease(p,0,.16)};
}

// Direct administration started separately from the field campaigns.
export function controlAt(index:number,t:number){
  const {id,resistance}=stages[index];
  return {
    ssangseong:id==="peace"?ease(t,.12,.31):id==="restore"||resistance?1:0,
    dongnyeong:id==="restore"||resistance?1:0,
    tamna:id==="jeju"?ease(t,.86,1):0,
    ganghwa:id==="jindo"?1-ease(t,.1,.35):0,
    jindo:id==="jindo"?ease(t,.71,.92):id==="escape"?1-ease(t,.32,.58):0,
    jeju:id==="jeju"?1-ease(t,.6,.94):id==="escape"?ease(t,.69,.96):0
  };
}
