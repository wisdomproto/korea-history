import {warCounters} from "./war-counters";
import {mapProject,MAP_WIDTH,MAP_HEIGHT} from "@/lib/history-map";
import {places,stages,type City} from "./korean-war-stages";

type XY=[number,number];
const project=([lon,lat]:number[])=>mapProject({lon,lat});
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(x:number)=>clamp(x)**2*(3-2*clamp(x));
const mix=(a:XY,b:XY,t:number):XY=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
// Ordered west to east. These are schematic front positions, not control of every pocket.
const parallel=[[123,38],[125.9,38],[126.5,38],[126.9,38],[127.25,38],[127.55,38],[127.9,38],[128.3,38],[128.7,38],[132,38]];
const seoul=[[123,37.65],[126.2,37.55],[126.6,37.5],[126.98,37.42],[127.25,37.55],[127.6,37.72],[128,37.81],[128.45,37.7],[129,37.55],[132,37.5]];
const perimeter=[[127.8,33.8],[128.15,35.12],[128.46,35.35],[128.36,35.7],[128.42,36],[128.32,36.4],[128.68,36.44],[129,36.28],[129.45,36.15],[132,36.12]];
const recapture=[[123,37.93],[126,37.87],[126.55,37.79],[127,37.73],[127.3,37.76],[127.62,37.86],[127.95,37.78],[128.2,37.89],[128.7,37.95],[132,37.9]];
const north=[[123,39.8],[124.7,39.85],[125.4,40.12],[125.8,40.84],[126.14,40.23],[126.9,39.9],[127.3,40.53],[128.2,40.66],[129.35,41.34],[132,41.7]];
const january=[[123,36.87],[126.5,36.9],[126.85,37.04],[127.13,37.13],[127.57,37.29],[127.92,37.23],[128.4,37.25],[128.74,37.42],[129.15,37.41],[132,37.43]];
const stalemate=[[123,37.8],[126,37.9],[126.58,37.92],[126.93,38.05],[127.27,38.22],[127.55,38.12],[127.95,38.22],[128.25,38.16],[128.5,38.52],[132,38.55]];
const mdl=[[123,37.7],[126.13,37.76],[126.62,37.91],[126.91,38.02],[127.18,38.3],[127.53,38.32],[127.8,38.28],[128.14,38.31],[128.38,38.61],[132,38.61]];
const fronts=[parallel,seoul,perimeter,recapture,north,parallel,january,stalemate,mdl].map(row=>row.map(project));
const blue="#97d8ff";
const format=new Intl.NumberFormat("ko-KR");
// Track a point on each successive front, away from the two offshore endpoints.
const anchorIndices=[4,4,6,4,5,4,5,5,5];
export async function loadTerrain(){
  const units=new Image();
  const relief=new Image();
  relief.src="/history-map/east-asia-relief.webp";
  units.src="/korean-war/units.webp";
  const [paths]=await Promise.all([fetch("/korean-war/land.json").then(r=>{
    if(!r.ok)throw Error("해안선 로딩 실패");
    return r.json() as Promise<{korea:string;mainland:string;context:string;division:XY[]}>;
  }),units.decode(),relief.decode()]);
  return {units,relief,korea:new Path2D(paths.korea),mainland:new Path2D(paths.mainland),
    context:new Path2D(paths.context),division:paths.division};
}
export function drawCampaign(el:HTMLCanvasElement,data:Awaited<ReturnType<typeof loadTerrain>>,index:number,t:number,previous:number,travel:number,wide:boolean){
  const w=el.clientWidth,h=el.clientHeight,ratio=Math.min(devicePixelRatio,2);
  if(!w||!h)return;
  if(el.width!==Math.round(w*ratio)||el.height!==Math.round(h*ratio)){
    el.width=Math.round(w*ratio);el.height=Math.round(h*ratio);
  }
  const c=el.getContext("2d")!;
  const stage=stages[index],from=stages[previous].camera,to=stage.camera;
  const f=smooth(travel),center=wide?project([127.7,38.25]):mix(project(from),project(to),f);
  const compact=w<=540;
  const clearance=compact?121:0;
  const scale=Math.min(w,h-clearance)/(wide?1160:from[2]*(1-f)+to[2]*f+45*Math.sin(f*Math.PI));
  const x=w/2-center[0]*scale,y=(h+clearance)/2-center[1]*scale;
  const view=([u,v]:XY):XY=>[x+u*scale,y+v*scale];
  const at=(name:City)=>view(project(places[name]));
  const size=Math.min(39,Math.min(w,h)*(wide?.059:.086));
  c.setTransform(ratio,0,0,ratio,0,0);
  c.fillStyle="#0c2031";c.fillRect(0,0,w,h);
  function line(points:XY[],color:string,width:number,dash:number[]=[]){
    c.beginPath();c.lineJoin="round";c.lineCap="round";
    for(const p of points)c.lineTo(...p);
    c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([]);
  }
  const transform=new DOMMatrix([scale,0,0,scale,x,y]);
  const land=new Path2D(),other=new Path2D(),mainland=new Path2D();
  mainland.addPath(data.mainland,transform);
  land.addPath(data.korea,transform);other.addPath(data.context,transform);
  c.fillStyle="#27343d";c.fill(other);
  c.fillStyle="#356a9f";c.fill(land);
  const parallelY=view(fronts[0][0])[1];
  c.save();c.clip(land);c.fillStyle="#a6473d";c.fillRect(0,0,w,Math.max(0,parallelY));c.restore();
  const progress=smooth(index===2?(t-.22)/.78:index===1?t*1.32:t);
  const boundary=index===7&&t>.68;
  const front=boundary?data.division.map(view):fronts[index].map((p,i)=>view(mix(p,fronts[index+1][i],progress)));
  c.save();c.clip(mainland);
  c.fillStyle="#356a9f";c.fillRect(0,0,w,h);
  c.beginPath();
  for(const p of front)c.lineTo(...p);
  c.lineTo(w+2000,front[front.length-1][1]);c.lineTo(w+2000,-2000);c.lineTo(-2000,-2000);c.lineTo(-2000,front[0][1]);c.closePath();
  c.fillStyle="#a6473d";c.fill();
  if(index===2&&t>.21){
    c.fillStyle="#356a9f";c.beginPath();c.ellipse(...at("인천"),scale*53*smooth((t-.21)*1.6),scale*24*smooth((t-.21)*1.6),0,0,Math.PI*2);c.fill();
  }
  c.globalAlpha=.33;c.globalCompositeOperation="multiply";
  c.drawImage(data.relief,x,y,MAP_WIDTH*scale,MAP_HEIGHT*scale);
  c.globalAlpha=1;c.globalCompositeOperation="source-over";
  line(front,"#fff8dd",5);line(front,boundary?"#ffd679":"#ffb876",2.5);
  c.restore();
  c.strokeStyle="#192838";c.lineWidth=1;c.stroke(land);
  line([[0,parallelY],[w,parallelY]],"#ffffff88",1.35,[6,5]);
  const isLand=([a,b]:XY)=>c.isPointInPath(land,a*ratio,b*ratio);
  function icon(n:number,p:XY,s=size){
    c.save();c.shadowBlur=3;c.shadowColor="#ffffffa8";
    c.drawImage(data.units,n%2*384,Math.floor(n/2)*384,384,384,p[0]-s/2,p[1]-s/2,s,s);c.restore();
  }
  function unit(n:number,p:XY,s=size){
    if(isLand(p)&&[-.24,.24].every(d=>isLand([p[0]+d*s,p[1]+s*.2])))icon(n,p,s);
  }
  // Space the two lines of units along the visible front, including its near-vertical bends.
  const spacing=size*1.15;
  let offset=0;
  for(let i=1;!boundary&&i<front.length;i++){
    const a=front[i-1],b=front[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
    if(!len)continue;
    for(;offset<len;offset+=spacing){
      const p=mix(a,b,offset/len);
      if(p[0]<0||p[0]>w||p[1]<0||p[1]>h||!isLand(p))continue;
      const flank=(d:number):XY=>[p[0]-dy/len*size*d,p[1]+dx/len*size*d];
      if(!boundary){
        unit(index>=4&&i%3!==1?2:0,flank(-.65));
        unit(1,flank(.65));
        if(t>.05&&t<.95){
          const pulse=(t*8+p[0]*.01)%1;
          line([flank(pulse-.55),flank(pulse-.38)],"#fff8b6",2.8);
        }
      }
    }
    offset-=len;
  }
  function sea(a:XY,b:XY,progress:number){
    line([a,b],blue,2,[5,6]);
    for(let j=0;j<3;j++){
      const p=mix(a,b,clamp(progress-j*.17));p[1]+=(j-1)*size*.7;
      if([-1,0,1].every(d=>!isLand([p[0]+d*size*.35,p[1]]))&&!c.isPointInPath(other,p[0]*ratio,p[1]*ratio))icon(3,p,size*1.08);
    }
  }
  if(index===2){
    sea(view(project([125.25,37.37])),at("인천"),t*3.7);
    if(t>.21){
      for(const dest of [at("서울"),view(project([127.07,37.15]))]){
        line([at("인천"),dest],blue,3);
        unit(1,mix(at("인천"),dest,smooth((t-.22)*1.55)));
      }
    }
  }
  if(index===4){
    const route=[at("장진호"),at("흥남")];
    line(route,blue,3,[5,5]);unit(1,mix(route[0],route[1],smooth((t-.18)*2)));
    if(t>.48)sea(at("흥남"),view(project([129.95,38.72])),(t-.48)*2.6);
  }
  const marker=mix(fronts[index][anchorIndices[index]],fronts[index+1][anchorIndices[index+1]],progress);
  const [cx,cy]=view(marker);
  // Move the totals out of the bends in the Pusan perimeter and the Yalu front.
  const atFront=(n:number)=>index===n?1-progress:index+1===n?progress:0;
  const pocket=atFront(2);
  const yalu=atFront(4);
  const counters=warCounters(index,t);
  const fontSize=compact?24:Math.min(36,w*.047);
  const gap=size*1.28+fontSize*.6;
  const boxes:{x:number;y:number;rx:number;ry:number}[]=[];
  const avoid=(a:number,b:number,pad:number)=>boxes.some(box=>Math.abs(a-box.x)<box.rx+pad&&Math.abs(b-box.y)<box.ry+9);
  const insetX=compact?155:198,insetY=compact?121:160;
  boxes.push({x:insetX/2,y:insetY/2,rx:insetX/2,ry:insetY/2});
  // Project both totals onto their respective sides of the moving front.
  for(const side of [1,0]){
    const sign=side===0?1:-1;
    const value=format.format(counters[side].strength);
    c.save();
    c.font="900 "+fontSize+"px Arial, sans-serif";
    const half=c.measureText(value).width/2+10;
    const dx=side===0?scale*(pocket*92+atFront(0)*90+atFront(1)*52):scale*(yalu*60-pocket*28);
    const dy=side===1?-yalu*scale*82:pocket*size*.63;
    let a=Math.min(w-half-8,Math.max(half+8,cx+dx));
    let b=Math.min(h-fontSize-10,Math.max(42+fontSize,cy+sign*gap+dy));
    if(b<insetY+fontSize&&a-half<insetX){
      if(insetX+2*half+6<w)a=insetX+half+3;
      else b=insetY+fontSize;
    }
    boxes.push({x:a,y:b,rx:half,ry:fontSize});
    c.translate(a,b);
    const angle=Math.atan2(front[6][1]-front[3][1],front[6][0]-front[3][0]);
    c.rotate(boundary?0:Math.max(-.18,Math.min(.18,angle)));
    c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";
    c.shadowColor="#07111c";c.shadowBlur=5;c.shadowOffsetY=2;
    c.strokeStyle=side===0?"#102e50":"#56211b";c.lineWidth=4;
    c.strokeText(value,0,0);c.fillStyle="#fff";c.fillText(value,0,0);
    const caption=counters[side].name+" 병력";
    const offset=side===0?fontSize*.73:-fontSize*.73;
    c.font="800 "+(compact?11:13)+"px sans-serif";
    c.lineWidth=3;c.strokeText(caption,0,offset);
    c.fillStyle=side===0?"#bfebff":"#ffcfb5";c.fillText(caption,0,offset);
    c.restore();
  }
  function label(text:string,a:number,b:number,color="#f6fafb"){
    c.font="800 "+Math.max(12,size*.39)+"px sans-serif";
    c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";
    c.strokeStyle="#0b1a2bd9";c.lineWidth=3;c.strokeText(text,a,b);c.fillStyle=color;c.fillText(text,a,b);
  }
  if(parallelY>52&&parallelY<h-15)label("38선",w-29,parallelY-11);
  if(boundary)label("군사분계선",Math.min(w-48,front[front.length-1][0]+42),front[front.length-1][1]-8);
  const labels:City[]=wide?[...new Set<City>([stage.place,"서울","평양","부산","원산","대구"])]:stage.labels;
  const used:XY[]=[];
  for(const city of [stage.place,...labels.filter(city=>city!==stage.place)]){
    const [a,b]=at(city);
    if(a<5||a>w-5||b<5||b>h-5)continue;
    const active=city===stage.place;
    const clear=!avoid(a,b,0);
    if(clear){
      c.beginPath();c.arc(a,b,active?5:3,0,Math.PI*2);c.fillStyle=active?"#ffcb48":"#fff";c.fill();
      c.lineWidth=1.7;c.strokeStyle="#25394a";c.stroke();
    }
    const dir=city==="인천"||city==="평양"||city==="판문점"||a>w-50?-1:1;
    let lx=Math.min(w-23,Math.max(23,a+dir*(city.length*7+10)));
    const free=()=>[b,b-18,b+18,b-36,b+36,b-54,b+54].find(v=>v>10&&v<h-10&&!avoid(lx,v,city.length*7)&&used.every(([u,z])=>Math.abs(v-z)>17||Math.abs(lx-u)>48));
    let ly=free();
    if(ly===undefined){
      lx=Math.min(w-23,Math.max(23,a-dir*(city.length*7+10)));
      ly=free();
    }
    if(ly===undefined)continue;
    if(clear&&Math.abs(ly-b)>22)line([[a,b],[lx,ly]],"#ffffff9c",1);
    used.push([lx,ly]);label(city,lx,ly,active?"#ffdf88":"#ecf5fa");
  }
}
