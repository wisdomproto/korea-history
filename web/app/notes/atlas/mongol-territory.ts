import {ease,project,type XY} from "./goryeo-geometry";
import {flanks} from "./mongol-geography";
import {across,advances,controlAt,movingFront,reached,type Front} from "./mongol-front";
import type {Terrain} from "./goryeo-terrain";
import {makeOverview,paintHistory} from "./campaign-overview";

type Context=CanvasRenderingContext2D;
function outline(front:Front){
  const points=Array.from({length:61},(_,i)=>across(front,i/30-1,0));
  const edge=new Path2D();
  for(const p of points)edge.lineTo(...p);
  const area=new Path2D(edge);
  const back=flanks(points,front.head,front.via,front.radius);
  for(const p of back.points)area.lineTo(...p);
  area.closePath();
  return {area,edge,depth:back.depth};
}
function region(points:XY[]){
  const p=new Path2D();
  for(const point of points)p.lineTo(...project(...point));
  p.closePath();
  return p;
}
export function makeTerritory(terrain:Terrain){
  const overview=makeOverview(terrain.coast.wide,terrain.goryeo,advances.map(({front})=>outline(front).area),"mongol");
  // Mask the mainland campaigns out of Ganghwa even in a close-up.
  const mainland=new Path2D();
  mainland.rect(0,0,1600,1783);
  mainland.moveTo(701,986);mainland.bezierCurveTo(706,990,713,986,719.2,993.8);
  mainland.bezierCurveTo(716,1000,719,1005,719,1017);
  mainland.lineTo(681,1017);mainland.lineTo(689,996);mainland.closePath();

  const ganghwa=new Path2D();
  ganghwa.moveTo(702,987);ganghwa.lineTo(719,991);ganghwa.lineTo(719,1015);ganghwa.lineTo(704,1015);ganghwa.closePath();
  const jindo=new Path2D();
  jindo.moveTo(693,1324);jindo.bezierCurveTo(699,1324,703,1329,709,1333);
  jindo.lineTo(706,1346);jindo.lineTo(680,1353);jindo.lineTo(678,1332);jindo.closePath();
  const jeju=new Path2D();
  jeju.rect(674,1420,99,65);
  const areas={
    ssangseong:region([[126.94,39.84],[127.48,39.98],[128.02,39.85],[127.79,39.41],[127.32,39.3],[127.08,39.37]]),
    dongnyeong:region([[124.2,39.84],[124.56,40.24],[125.45,40.16],[126.76,39.94],[126.62,39.51],[126.68,39.14],[126.5,38.84],[126.42,38.64],[126.12,38.62],[125.81,38.56],[125.43,38.7],[124.8,38.56]]),
    tamna:jeju,ganghwa,jindo,jeju
  };
  return {...overview,mainland,areas};
}

type Territory=ReturnType<typeof makeTerritory>;
export function territoryFrame(terrain:Territory,index:number,t:number,previous:number,travel:number,previousT:number){
  const front=movingFront(index,t,previous,travel,previousT);
  const active=front&&front.opacity>0?{...front,...outline(front)}:undefined;
  const current=reached(index,t),prior=travel===1?current:reached(previous,previousT);
  const slide=ease(travel);
  // Direct seeks can span many campaigns. Use their chronological outlines
  // instead of blending overlapping tints (which darkens the old front).
  const seen=terrain.history[Math.round(prior+(current-prior)*slide)];
  const held=controlAt(index,t),before=controlAt(previous,previousT);
  const zones=(Object.keys(held) as (keyof typeof held)[]).map(key=>({
    area:terrain.areas[key],rebel:key==="ganghwa"||key==="jindo"||key==="jeju",
    strength:held[key]*slide+before[key]*(1-slide)
  }));
  function paint(c:Context,scale:number,small=false){
    c.save();c.clip(terrain.mainland,"evenodd");
    paintHistory(c,terrain,seen,scale,small);
    if(active){
      c.globalAlpha=active.opacity;
      const {head,depth}=active;
      const color=c.createLinearGradient(...head,head[0],head[1]-depth);
      color.addColorStop(0,"#da4a31e0");color.addColorStop(.58,"#b63c2ebb");color.addColorStop(1,"#98392c55");
      c.fillStyle=small?"#f26045":color;c.fill(active.area);
      if(!small){c.lineWidth=5/scale;c.strokeStyle="#4c24169e";c.stroke(active.edge);}
      c.lineWidth=(small?2.8:2.1)/scale;c.strokeStyle="#ffda91";c.stroke(active.edge);
    }
    c.restore();
    for(const {area,rebel,strength} of zones)if(strength>0){
      c.save();c.globalAlpha=strength;
      c.fillStyle=rebel?"#eea23ae6":small?"#b7314e":"#942642e0";c.fill(area);
      if(!rebel){
        c.strokeStyle="#ffa28e";c.lineWidth=1.6/scale;c.stroke(area);
      }
      c.restore();
    }
  }
  return {paint,held,active};
}
