import {clamp,ease,mix,project,type XY} from "./goryeo-geometry";
import {stages} from "./mongol-stages";

export const sites={
  의주:project(124.54,40.2),철주:project(124.66,39.82),귀주성:project(125.18,39.97),
  안북부:project(125.8,39.62),서경:project(125.75,39.04),황주:project(125.78,38.67),
  개경:project(126.55,37.97),강화도:project(126.48,37.75),연안:project(126.16,37.91),
  한양:project(126.98,37.57),광주성:project(127.18,37.48),처인성:project(127.22,37.16),
  충주성:project(127.93,36.99),춘주:project(127.73,37.88),원주:project(127.94,37.34),
  상주:project(127.9,36.28),대구:project(128.6,35.87),경주:project(129.23,35.84),
  전주:project(127.15,35.82),나주:project(126.72,35.02),남해:project(127.9,34.82),
  진도:project(126.31,34.49),용장성:project(126.338,34.53),
  제주도:project(126.53,33.42),항파두리성:project(126.409,33.45)
};
export type Site=keyof typeof sites;

// Interpolate the edges back to the earlier route in fixed steps, so that
// passing a waypoint never abruptly adds a rectangular strip of territory.
export function flanks(front:XY[],head:XY,route:XY[],radius:number){
  const back=route.filter(p=>p[1]<head[1]).reverse();
  const depth=Math.max(radius*2.3,head[1]-(back.at(-1)?.[1]??head[1]));
  const edges:XY[][]=[[],[]];
  for(let j=1;j<=48;j++){
    const u=j/48,north=depth*u,y=head[1]-north;
    let x=head[0]-.4*north,src=head;
    for(const next of back){
      if(next[1]>=src[1])continue;
      x=mix(src,next,clamp((src[1]-y)/(src[1]-next[1])))[0];
      if(next[1]<y)break;
      src=next;
    }
    for(const sign of [-1,1]){
      const r=radius*(1.17+.25*Math.sin(Math.PI*u)+.08*Math.sin(17*u+sign)+.036*Math.sin(61*u));
      const start=sign===1?front[front.length-1]:front[0];
      edges[sign===1?0:1].push(mix(start,[x+r*sign,y],ease(north/radius,0,1.13)));
    }
  }
  return {depth,points:[...edges[0],...edges[1].reverse()]};
}
type Shot={target:Site;focus:XY;span:number;labels:Site[];path?:[number,XY][];follow?:boolean};
const s=sites;
const shore:XY=[711,988.5],harbour:XY=[685,1330],island:XY=[707,1435];
const shots:Record<typeof stages[number]["id"],Shot>={
  guiju:{target:"귀주성",focus:project(125.12,40.03),span:108,labels:["의주","철주","안북부"],
    path:[[0,project(124.93,40.09)],[.41,s.귀주성],[.7,s.귀주성],[1,project(125,40.12)]]},
  capital:{target:"개경",focus:project(126.44,38.11),span:147,labels:["안북부","서경","황주","강화도"],follow:true,
    path:[[0,s.안북부],[.24,s.서경],[.58,s.개경],[.74,s.개경],[1,s.황주]]},
  transfer:{target:"강화도",focus:project(126.53,37.86),span:64,labels:["개경","연안"],
    path:[[0,s.개경],[.39,[712,986]],[.53,shore],[.89,s.강화도]]},
  cheoin:{target:"처인성",focus:project(127.22,37.29),span:101,labels:["광주성","한양","강화도","충주성"],
    path:[[0,s.광주성],[.43,s.처인성],[.69,s.처인성],[1,project(126.99,37.53)]]},
  blocks:{target:"강화도",focus:project(126.67,37.82),span:92,labels:["개경","한양","남해"]},
  pagoda:{target:"경주",focus:project(128.99,35.93),span:129,labels:["대구","상주"],
    path:[[0,s.대구],[.49,project(129.12,35.91)],[.8,s.경주]]},
  coast:{target:"개경",focus:project(126.42,37.97),span:97,labels:["강화도","연안","황주"],
    path:[[0,project(126.12,38.26)],[.5,s.개경],[1,s.연안]]},
  chungju:{target:"충주성",focus:project(127.92,37.06),span:114,labels:["춘주","원주","처인성","상주"],
    path:[[0,project(127.82,37.26)],[.32,s.충주성],[.73,s.충주성],[1,project(127.72,37.3)]]},
  sangju:{target:"상주",focus:project(127.97,36.37),span:137,labels:["충주성","대구","전주"],follow:true,
    path:[[0,s.충주성],[.39,s.상주],[.62,s.상주],[1,s.대구]]},
  peace:{target:"강화도",focus:project(126.34,38.1),span:125,labels:["개경","서경","황주","의주"],follow:true,
    path:[[0,s.강화도],[.26,s.강화도],[.43,s.개경],[.71,s.황주],[1,s.서경]]},
  restore:{target:"개경",focus:project(126.53,37.86),span:64,labels:["강화도","연안"],
    path:[[0,s.강화도],[.24,s.강화도],[.54,shore],[.65,[712,986]],[.92,s.개경]]},
  jindo:{target:"용장성",focus:s.용장성,span:100,labels:["강화도","전주","나주","개경"],follow:true,
    path:[[0,shore],[.13,shore],[.23,[661,1002]],[.45,[625,1144]],[.7,[615,1306]],[.88,harbour]]},
  escape:{target:"용장성",focus:s.용장성,span:87,labels:["항파두리성","나주"],follow:true,
    path:[[0,s.용장성],[.52,s.용장성],[.63,[679,1354]],[.83,[689,1406]],[1,island]]},
  jeju:{target:"항파두리성",focus:project(126.43,33.54),span:92,labels:["용장성","제주도"],
    path:[[0,[709,1407]],[.42,island],[.67,s.항파두리성]]}
};

export function position(index:number,t:number){
  const id=stages[index].id;
  const {target,focus,span,labels,path,follow}=shots[id];
  let head=path?.[0][1]??focus;
  const trail:XY[]=[];
  if(path)for(let i=1;i<path.length;i++){
    const [a,p]=path[i-1],[b,q]=path[i];
    trail.push(p);
    head=mix(p,q,ease(t,a,b));
    if(t<b)break;
  }
  // Keep the coast visible from the convoys and settle on the destination.
  const distance=Math.hypot(head[0]-focus[0],head[1]-focus[1]);
  const track=follow?ease(distance,span*.11,span*.69):0;
  const coast=id==="jindo"?Math.sin(Math.PI*clamp((t-.16)/.73)):0;
  const center=mix(focus,head,track);
  center[0]+=coast*25;
  return {target,labels,head,trail,center,span:span+track*47+coast*62};
}
