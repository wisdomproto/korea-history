// Clip outside a padded viewport so artificial closing edges are never visible.
// Keep full coordinates at close zoom. Quantized windows let nearby pans share a path.
import {MAP_HEIGHT} from "./history-map";
type Point=[number,number];
type Ring={points:Point[]; minX:number;minY:number;maxX:number;maxY:number};

export const COAST_URL = "/history-map/hd/coast-v1.bin";
export const COAST_Y_SCALE = MAP_HEIGHT / 1800;

// Unsigned varints for ring lengths, zigzag deltas in hundredths of a map unit.
function unpack(bytes:Uint8Array):Ring[]{
  let i=0;
  function read(){
    let n=0;
    for(let shift=0;shift<=21 && i<bytes.length;shift+=7){
      const b=bytes[i++];
      n|=(b&127)<<shift;
      if(b<128)return n;
    }
    throw Error("Invalid coastline");
  }
  function delta(){
    const n=read();
    return (n>>>1)^-(n&1);
  }
  const rings:Ring[]=[];
  while(i<bytes.length){
    const count=read();
    if(count<3||count*2>bytes.length-i)throw Error("Invalid ring");
    let x=0,y=0,minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    const points:Point[]=[];
    for(let j=0;j<count;j++){
      x+=delta(); y+=delta();
      points.push([x/100,y/100]);
      minX=Math.min(minX,x); minY=Math.min(minY,y);
      maxX=Math.max(maxX,x); maxY=Math.max(maxY,y);
    }
    rings.push({points,minX:minX/100,minY:minY/100,maxX:maxX/100,maxY:maxY/100});
  }
  if(!rings.length)throw Error("Empty coastline");
  return rings;
}

function parse(d:string):Ring[]{
  const rings:Ring[]=[];
  for(const path of d.split("M")){
    if(!path)continue;
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    const points:Point[]=[];
    for(const pair of path.split("Z")[0].split("L")){
      const comma=pair.indexOf(",");
      const x=Number(pair.slice(0,comma)),y=Number(pair.slice(comma+1));
      minX=Math.min(minX,x);minY=Math.min(minY,y);
      maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
      points.push([x,y]);
    }
    rings.push({points,minX,minY,maxX,maxY});
  }
  return rings;
}

function cut(points:Point[],axis:0|1,limit:number,lower:boolean){
  const result:Point[]=[];
  let prev=points.at(-1);
  if(!prev)return result;
  for(const pt of points){
    const inside=lower?pt[axis]>=limit:pt[axis]<=limit;
    if(inside!==(lower?prev[axis]>=limit:prev[axis]<=limit)){
      const t=(limit-prev[axis])/(pt[axis]-prev[axis]);
      const other=1-axis;
      const v=prev[other]+(pt[other]-prev[other])*t;
      result.push(axis===0?[limit,v]:[v,limit]);
    }
    if(inside)result.push(pt);
    prev=pt;
  }
  return result;
}

export function coastWindows(source:string|Uint8Array,yScale=1){
  const raw=typeof source==="string"?parse(source):unpack(source);
  // The HD DEM coastline was generated in a 1600×1800 grid. Project it
  // to the atlas' 1600×1783 Mercator canvas before clipping local windows.
  const rings=yScale===1?raw:raw.map(r=>({...r,points:r.points.map(([x,y])=>[x,y*yScale] as Point),minY:r.minY*yScale,maxY:r.maxY*yScale}));
  const cache=new Map<string,string>();
  return (x:number,y:number,w:number,h:number)=>{
    const left=Math.floor((x-8)/100)*100,top=Math.floor((y-8)/100)*100;
    const right=Math.ceil((x+w+8)/100)*100,bottom=Math.ceil((y+h+8)/100)*100;
    const step=w>1000 ? 1 : w>550 ? .45 : w>300 ? .2 : 0;
    const key=[left,top,right,bottom,step].join("/");
    const saved=cache.get(key);
    if(saved)return saved;
    let path="";
    for(const r of rings){
      if(r.maxX<left||r.minX>right||r.maxY<top||r.minY>bottom)continue;
      let pts=r.points;
      if(r.minX<left)pts=cut(pts,0,left,true);
      if(r.maxX>right)pts=cut(pts,0,right,false);
      if(r.minY<top)pts=cut(pts,1,top,true);
      if(r.maxY>bottom)pts=cut(pts,1,bottom,false);
      if(pts.length<3)continue;
      let part="",px=Infinity,py=Infinity,count=0;
      for(const [u,v] of pts){
        if(Math.abs(u-px)<step&&Math.abs(v-py)<step)continue;
        part+=(count?"L":"M")+u+","+v;
        count++;px=u;py=v;
      }
      if(count>=3)path+=part+"Z";
      else if(pts.length>=3)path+="M"+pts.map(p=>p.join(",")).join("L")+"Z";
    }
    if(cache.size>=14)cache.delete(cache.keys().next().value!);
    // Non-empty sentinel keeps the sea background for an ocean-only viewport.
    cache.set(key,path||"M0 0Z");
    return path||"M0 0Z";
  };
}
