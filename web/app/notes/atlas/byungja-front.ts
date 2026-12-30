import {point,type Place} from "./byungja-stages";
import {clamp,ease,mix,type XY} from "./goryeo-geometry";
import {paintHistory,type Overview} from "./campaign-overview";
import {MAP_HEIGHT,MAP_WIDTH} from "@/lib/history-map";

export const north:Place[]=["의주","안주","평양","황주","개성","파주","홍제원","한양","남한산성"];
export function crossingPosition(t:number){
  const f=ease(t*1.25);
  return f<.6?f/.6:1+(f-.6)/.4;
}

// Use the same waypoint fractions as the advancing units. Civilian, royal
// and relief routes never contribute to these five Qing advances.
function position(index:number,t:number){
  return {
    main:index===0?clamp(t)*3:index===1?4+2*ease(t*1.7):north.length-1,
    west:index<1?0:index===1?ease((t-.38)*5):1,
    ssang:index<3?0:index===3?ease(t*2):1,
    ridge:index<4?0:index===4?ease(t*2):1,
    landing:index<5?0:index===5?crossingPosition(t):2
  };
}

type Positions=ReturnType<typeof position>;
export function qingReach(index:number,t:number,previous=index,travel=1,previousT=1){
  const now=position(index,t);
  if(travel>=1)return now;
  const prior=position(previous,previousT);
  for(const key of Object.keys(now) as (keyof Positions)[]){
    now[key]=prior[key]+(now[key]-prior[key])*ease(travel);
  }
  return now;
}

type Node={at:XY;radius:number};
const band=(names:Place[],radii:number[])=>names.map((name,i)=>({at:point(name),radius:radii[i]}));
// Schematic half-widths in atlas coordinates narrow towards the siege.
const marches={
  main:band(north,[10,17,23,20,11,9,6,6,5.6]),
  west:band(["홍제원","양천"],[4.7,4]),
  ssang:band(["남한산성","쌍령"],[4.5,4]),
  ridge:band(["남한산성","광교산"],[4.3,3.8]),
  landing:band(["김포","갑곶","강화도"],[2.7,1.1,3.5])
};

// Keep the edges tied to each leg, even when only its leading section is
// visible. The relief of the outline is schematic, not a surveyed border.
function addBand(path:Path2D,nodes:Node[],start:number,end:number){
  if(end<=start)return;
  for(let i=Math.floor(start);i<end;i++){
    const a=nodes[i],b=nodes[i+1];
    const angle=Math.atan2(b.at[1]-a.at[1],b.at[0]-a.at[0]);
    const from=Math.max(0,start-i),to=Math.min(1,end-i);
    const seed=a.at[0]+b.at[1];
    function edge(t:number,turn:number):XY{
      const theta=angle+turn;
      const r=a.radius+(b.radius-a.radius)*t;
      const spread=1+.17*Math.sin(seed+9*t+turn)+.09*Math.cos(17*t+3*turn)+.055*Math.sin(seed+28*t-5*turn);
      const [x,y]=mix(a.at,b.at,t);
      return [x+Math.cos(theta)*r*spread,y+Math.sin(theta)*r*spread];
    }
    const half=Math.PI/2;
    // Trace the two banks in opposite directions with clockwise ends.
    path.moveTo(...edge(from,-half));
    const steps=32;
    for(let j=Math.floor(from*steps)+1;j<to*steps;j++)path.lineTo(...edge(j/steps,-half));
    for(let j=0;j<=18;j++)path.lineTo(...edge(to,-half+Math.PI*j/18));
    for(let j=Math.ceil(to*steps)-1;j>from*steps;j--)path.lineTo(...edge(j/steps,half));
    for(let j=0;j<=18;j++)path.lineTo(...edge(from,half+Math.PI*j/18));
    path.closePath();
  }
}

export function qingTerritory(map:Overview,reach:Positions,index:number,t:number){
  const past=new Path2D(),active=new Path2D();
  for(const key of Object.keys(marches) as (keyof Positions)[]){
    addBand(past,marches[key],0,reach[key]);
  }
  const {main,west,ssang,ridge,landing}=reach;
  addBand(active,marches.main,Math.max(0,main-1.35),main);
  if(index===1)addBand(active,marches.west,0,west);
  if(index===3)addBand(active,marches.ssang,0,ssang);
  if(index===4)addBand(active,marches.ridge,0,ridge*(1-ease(t,.59,.94)));
  if(index===5)addBand(active,marches.landing,0,landing);
  const held=new Path2D();
  held.rect(0,0,MAP_WIDTH,MAP_HEIGHT);
  // Preserve the fortress inside the encirclement and the far bank of
  // Yeomha until the first column has made the crossing.
  const fort=point("남한산성");
  held.moveTo(fort[0]+1.65,fort[1]);held.arc(...fort,1.65,0,2*Math.PI);
  if(landing<=1){
    const [x,y]=point("갑곶");
    held.moveTo(x-12,y-6);
    held.quadraticCurveTo(x+.5,y-7,x+.5,y);
    held.lineTo(x+1.4,y+8);held.lineTo(x-12,y+8);held.closePath();
  }
  const intensity=index===6?1-ease(t,.65,1):1;
  return (c:CanvasRenderingContext2D,scale:number,small=false)=>{
    c.save();c.clip(held,"evenodd");
    paintHistory(c,map,past,scale,small);
    c.globalAlpha=clamp(intensity);
    c.fillStyle=small?"#ee543a":"#df5e41ad";c.fill(active);
    if(small){
      // Keep narrow fronts discernible under the location marker.
      c.strokeStyle=c.fillStyle;c.lineJoin="round";c.lineWidth=5/scale;c.stroke(active);
    }
    c.restore();
  };
}
