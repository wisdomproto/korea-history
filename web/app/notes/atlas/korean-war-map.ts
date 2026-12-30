import {warCounters} from "./war-counters";
import {MAP_WIDTH,MAP_HEIGHT} from "@/lib/history-map";
import {places,stages,type City} from "./korean-war-stages";
import {clamp,ease as smooth,mix,type XY} from "./goryeo-geometry";
import {advances,fronts,northOf,parallelY as parallelMapY,project,warFront} from "./korean-war-front";
import {locator,makeOverview,paintHistory} from "./campaign-overview";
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
  const korea=new Path2D(paths.korea),mainland=new Path2D(paths.mainland);
  const overview=makeOverview(korea,[korea],advances.map(outline),"korea");
  return {units,relief,korea,mainland,overview,context:new Path2D(paths.context),division:paths.division};
}

function outline(points:XY[]){
  const path=new Path2D();
  for(const p of points)path.lineTo(...p);
  path.closePath();
  return path;
}

const allied="#356a9f",opposing="#a6473d";
type Terrain=Awaited<ReturnType<typeof loadTerrain>>;

// Both views use one front in atlas coordinates. The historical layer can
// show through the current front as soon as the Incheon beachhead opens.
function territory(data:Terrain,index:number,frame:ReturnType<typeof warFront>){
  const {line,boundary,beachhead}=frame;
  const current=outline(northOf(line));
  const edge=new Path2D();
  for(const point of line)edge.lineTo(...point);
  const history=data.overview.history[index];
  return (c:CanvasRenderingContext2D,scale:number,small:boolean)=>{
    c.save();
    // Offshore islands keep their prewar colors. Ships never extend the land front.
    c.clip(data.korea);
    c.fillStyle=opposing;c.fillRect(0,0,MAP_WIDTH,parallelMapY);
    c.clip(data.mainland);
    c.fillStyle=allied;c.fillRect(0,0,MAP_WIDTH,MAP_HEIGHT);
    c.save();
    c.beginPath();c.rect(0,parallelMapY,MAP_WIDTH,MAP_HEIGHT-parallelMapY);c.clip();
    paintHistory(c,data.overview,history,scale,small);
    c.restore();
    c.save();
    if(beachhead){
      c.beginPath();c.rect(0,0,MAP_WIDTH,MAP_HEIGHT);
      c.moveTo(beachhead.center[0]+beachhead.rx,beachhead.center[1]);
      c.ellipse(...beachhead.center,beachhead.rx,beachhead.ry,0,0,Math.PI*2);c.clip("evenodd");
    }
    c.fillStyle=opposing;c.fill(current);
    c.restore();
    c.lineJoin="round";c.lineCap="round";
    if(!small){
      c.globalAlpha=.33;c.globalCompositeOperation="multiply";
      c.drawImage(data.relief,0,0,MAP_WIDTH,MAP_HEIGHT);
      c.globalAlpha=1;c.globalCompositeOperation="source-over";
      c.strokeStyle="#fff8dd";c.lineWidth=5/scale;c.stroke(edge);
    }
    c.strokeStyle=boundary?"#ffd679":"#ffb876";c.lineWidth=(small?3.5:2.5)/scale;c.stroke(edge);
    c.restore();
  };
}
export function drawCampaign(el:HTMLCanvasElement,data:Terrain,index:number,t:number,previous:number,travel:number,wide:boolean){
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
  const land=new Path2D(),other=new Path2D();
  land.addPath(data.korea,transform);other.addPath(data.context,transform);
  c.fillStyle="#27343d";c.fill(other);
  c.fillStyle=allied;c.fill(land);
  const parallelY=y+parallelMapY*scale;
  const frame=warFront(index,t,data.division);
  const {progress,boundary}=frame;
  const front=frame.line.map(view);
  const paint=territory(data,index,frame);
  c.save();c.translate(x,y);c.scale(scale,scale);
  paint(c,scale,false);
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
  const inset=wide?null:locator(c,data.overview,paint,compact,center,[w/scale,(h-clearance)/scale],w);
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
  if(inset)boxes.push({x:inset.x+inset.w/2,y:inset.h/2,rx:inset.w/2,ry:inset.h/2});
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
    const margin=fontSize*1.25;
    const left=b<insetY+margin?insetX+4:8;
    const right=inset&&b<inset.h+margin?inset.x-4:w-8;
    if(a-half<left||a+half>right){
      if(right-left>=half*2)a=Math.min(right-half,Math.max(left+half,a));
      else b=Math.max(b,(a-half<left?insetY:0)+margin,(a+half>right&&inset?inset.h:0)+margin);
    }
    const offset=sign*fontSize*.73;
    // The caption is on the outer side, leaving more room for places
    // between the two numbers around the front itself.
    boxes.push({x:a,y:b+offset*.3,rx:half,ry:fontSize*.85});
    c.translate(a,b);
    const angle=Math.atan2(front[6][1]-front[3][1],front[6][0]-front[3][0]);
    c.rotate(boundary?0:Math.max(-.18,Math.min(.18,angle)));
    c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";
    c.shadowColor="#07111c";c.shadowBlur=5;c.shadowOffsetY=2;
    c.strokeStyle=side===0?"#102e50":"#56211b";c.lineWidth=4;
    c.strokeText(value,0,0);c.fillStyle="#fff";c.fillText(value,0,0);
    const caption=counters[side].name+" 병력";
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
  if(parallelY>52&&parallelY<h-15){
    const right=inset&&parallelY-22<inset.h?inset.x:w;
    label("38선",right-29,parallelY-11);
  }
  if(boundary){
    const [east,north]=front[front.length-1];
    const right=inset&&north-18<inset.h?inset.x:w;
    label("군사분계선",Math.min(right-48,east+42),north-8);
  }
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
    const pad=city.length*7,near=dir*(pad+10),far=dir*(pad+54);
    let lx=a,ly:number|undefined;
    // Retain the focus label even between two large strength counters.
    for(const dx of active?[near,-near,far,-far]:[near,-near]){
      lx=Math.min(w-pad-6,Math.max(pad+6,a+dx));
      ly=[b,b-18,b+18,b-36,b+36,b-54,b+54].find(v=>v>10&&v<h-10&&!avoid(lx,v,pad)&&used.every(([u,z])=>Math.abs(v-z)>17||Math.abs(lx-u)>48));
      if(ly!==undefined)break;
    }
    if(ly===undefined)continue;
    if(clear&&(Math.abs(ly-b)>22||Math.abs(lx-a)>45))line([[a,b],[lx,ly]],"#ffffff9c",1);
    used.push([lx,ly]);label(city,lx,ly,active?"#ffdf88":"#ecf5fa");
  }
}
