import {advanceProgress, advances, khitanFront, position, sites, type Site} from "./khitan-geography";
import {clamp, ease, mix, project, type XY} from "./goryeo-geometry";
import {khitanCounters, stages} from "./khitan-stages";
import {landscape, loadTerrain as loadGoryeo, riverLabels} from "./goryeo-terrain";
import {locator,makeOverview,paintHistory} from "./campaign-overview";

function sweptArea(from:XY,to:XY){
  const area=new Path2D();
  for(const p of khitanFront(to).border)area.lineTo(...p);
  for(const p of khitanFront(from).border.reverse())area.lineTo(...p);
  area.closePath();
  return area;
}

export async function loadTerrain(){
  const terrain=await loadGoryeo();
  const country=new Path2D();
  for(const region of terrain.goryeo)country.addPath(region);
  // Leave room for the camera frame on both sides of the Yalu.
  const overview=makeOverview(terrain.coast.wide,terrain.goryeo,advances.map(a=>sweptArea(a.from,a.to)),"khitan");
  return {...terrain,country,overview};
}
type Terrain=Awaited<ReturnType<typeof loadTerrain>>;

type Box={x:number;y:number;w:number;h:number};
const format=new Intl.NumberFormat("ko-KR");
const tau=Math.PI*2;
const gold="#ffe099";
const add=([a,b]:XY,x:number,y:number):XY=>[a+x,b+y];

export function drawCampaign(canvas:HTMLCanvasElement, terrain:Terrain, index:number,t:number,previous:number,travel:number,wide:boolean,previousT=1) {
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h) return;
  const dpr=Math.min(window.devicePixelRatio,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  }
  const c=canvas.getContext("2d")!;
  c.setTransform(dpr,0,0,dpr,0,0);
  const compact=w<=540, clearance=compact?108:45;
  const stage=stages[index], {id}=stage;
  const talks=id==="talks",decisive=id==="guiju",retreat=id==="rescue"||decisive;
  const rout=decisive?ease(t,.58,.96):id==="rescue"?ease(t,.42,.95):0;
  const last=position(previous,previousT), scene=position(index,t);
  const slide=ease(travel), front=mix(last.front,scene.front,slide);
  const center=wide?project(125.67,38.98):mix(last.center,scene.center,slide);
  const span=wide?365:last.span*(1-slide)+scene.span*slide+42*Math.sin(Math.PI*slide);
  const scale=Math.min(w,h-clearance)/span;
  const x=w/2-center[0]*scale,y=(h+clearance)/2-center[1]*scale;
  const view=([u,v]:XY):XY=>[x+u*scale,y+v*scale];
  const at=(name:Site)=>view(sites[name]);
  const size=Math.min(46,w*.089,h*.086)*(wide?.62:1);
  const [fx,fy]=view(front);
  landscape(c,terrain,x,y,scale,dpr);

  function line(points:XY[],color:string,width:number,dash:number[]=[]){
    c.beginPath();
    for(const p of points)c.lineTo(...p);
    c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.lineJoin="round";
    c.setLineDash(dash);c.stroke();c.setLineDash([]);
  }
  function dot(p:XY,r:number,fill:string,stroke?:string){
    c.beginPath();c.arc(...p,r,0,tau);c.fillStyle=fill;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}
  }
  function icon(image:HTMLImageElement,[a,b]:XY,s:number){
    c.drawImage(image,a-s/2,b-s/2,s,s);
  }

  const {reach,edge,border}=khitanFront(front,decisive?rout:0);
  const now=advanceProgress(index,t);
  const prior=travel===1?now:advanceProgress(previous,previousT);
  const progress=prior+(now-prior)*slide;
  const completed=Math.floor(progress);
  let seen=terrain.overview.history[completed];
  if(progress>completed){
    const {from,to}=advances[completed];
    seen=new Path2D(seen);
    seen.addPath(sweptArea(from,mix(from,to,progress-completed)));
  }
  const zone=new Path2D();
  for(const p of border)zone.lineTo(...p);
  if(decisive) {
    // At Guiju the blocking force is to the north. Show the trapped column
    // between the two Goryeo forces shrinking as the cavalry breaks away.
    for(let i=29;i>=-30;i--){
      const side=i/30;
      const width=Math.sqrt(1-side**2)*(.67+.06*Math.sin(12*side)+.08*Math.cos(5*side));
      zone.lineTo(...edge(side,reach*width));
    }
  } else {
    zone.quadraticCurveTo(...edge(1.42,-40),...edge(1.85,-420));
    zone.lineTo(...edge(-1.85,-420));
    zone.quadraticCurveTo(...edge(-1.42,-40),...border[0]);
  }
  zone.closePath();
  const stroke=new Path2D();
  for(const p of border)stroke.lineTo(...p);
  const crossingY=advances[0].from[1];
  function paint(c:CanvasRenderingContext2D,scale:number,small=false){
    c.save();
    if(!small)c.clip(terrain.country,"evenodd");
    paintHistory(c,terrain.overview,seen,scale,small);
    c.restore();
    c.save();
    c.globalAlpha=decisive?1-rout:ease(front[1],crossingY,crossingY+16);
    const occupiedLand=c.createLinearGradient(...front,...edge(0,-Math.max(28,front[1]-710)*1.24));
    occupiedLand.addColorStop(0,"#cf5039ca");occupiedLand.addColorStop(.7,"#c94934a1");
    occupiedLand.addColorStop(1,"#cd483300");
    c.fillStyle=small?"#f26045":decisive?"#cd4734b8":occupiedLand;
    c.fill(zone);
    const frontLine=decisive?zone:stroke;
    if(!small){c.strokeStyle="#702e22a6";c.lineWidth=6/scale;c.stroke(frontLine);}
    c.strokeStyle="#ffd598";c.lineWidth=(small?2.8:2.6)/scale;c.stroke(frontLine);
    c.restore();
  }
  c.save();c.translate(x,y);c.scale(scale,scale);
  c.clip(terrain.shore,"evenodd");
  paint(c,scale);
  c.strokeStyle="#153e55";c.lineWidth=Math.max(3/scale,1.17);c.stroke(terrain.water);
  c.strokeStyle="#85d3e5";c.lineWidth=Math.max(1.4/scale,.64);c.stroke(terrain.water);
  c.restore();

  // Leave a direction cue on long marches, including the turn at Sineun.
  if(!talks&&scene.trail.length&&(wide||["capital","scorched","rescue","anyung"].includes(id))){
    const path=[...scene.trail.map(view),view(front)];
    c.save();
    c.globalAlpha=ease(travel,.64,1)*.78;
    c.lineDashOffset=-t*85;
    line(path,"#813128",3.5);
    line(path,"#ffdb9b",1.8,[6,6]);
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[u,v]=path[i];
      if(Math.hypot(a-u,b-v)<60)continue;
      c.save();c.translate((a+u)/2,(b+v)/2);c.rotate(Math.atan2(v-b,u-a));
      line([[-5,-5],[2,0],[-5,5]],gold,2.6);
      c.restore();
    }
    c.restore();
  }

  // The small tributary at Heunghwajin was dammed during the third invasion.
  const flood=id==="ambush"&&travel===1;
  const stream:XY[]=[];
  const wave=5+ease(t,.33,.58)*31;
  const swell=1-ease(t,.65,.99);
  const streamWidth=(i:number)=>i>wave?1.4:
    1.6+size*swell*(.086+.06*Math.sin(i*.92+t*19)+.18*Math.exp(-((wave-i)**2)/47));
  if(flood) {
    for(let i=-18;i<=18;i++)stream.push(view(project(
      124.77-i*.019-.028*Math.sin(i*.49),40.1-i*.017+.01*Math.sin(i*.91))));
    c.save();c.translate(x,y);c.scale(scale,scale);c.clip(terrain.shore,"evenodd");
    c.setTransform(dpr,0,0,dpr,0,0);
    for(const [band,color] of [[1,"#c1f6ffce"],[.8,"#2588bd"],[.45,"#52bde4"]] as const){
      for(let i=0;i<36;i++)line([stream[i],stream[i+1]],color,2*streamWidth(i)*band);
    }
    for(let i=0;i<55;i++){
      const pos=((i*.618+t*1.3)%1)*wave,k=Math.floor(pos);
      const p=mix(stream[k],stream[k+1],pos-k);
      const drift=Math.cos(i*14+t*10)*streamWidth(pos)*.84;
      dot(add(p,drift,drift*.65),swell*(.55+i%4*.32),"#ebfcff");
    }
    c.restore();
  }

  const defeat=id==="tongju"?ease(t,.46,.94):id==="capital"?ease(t,.46,.84):0;
  const contact=ease(t,stage.combat[0],stage.combat[0]+.26)*(1-ease(t,stage.combat[1]-.13,stage.combat[1]));
  const flash=contact*(talks?0:1)*ease(travel,.72,1);
  const range=Math.min(.93,span*.36/reach);
  const occupied:Box[]=[];
  const inFrame=([a,b]:XY,s:number)=>a>s&&a<w-s&&b>s&&b<h-s;
  const dry=([a,b]:XY)=>terrain.onLand((a-x)/scale,(b-y)/scale);
  function ground(p:XY,s:number) {
    if(!dry(p)||!dry(add(p,-s*.2,s*.34))||!dry(add(p,s*.2,s*.34)))return false;
    if(!flood)return true;
    const [a,b]=add(p,0,s*.3);
    return stream.slice(1).every(([u,v],i)=>{
      const [x0,y0]=stream[i];
      const f=clamp(((a-x0)*(u-x0)+(b-y0)*(v-y0))/((u-x0)**2+(v-y0)**2));
      const [sx,sy]=mix(stream[i],[u,v],f);
      return Math.hypot(a-sx,b-sy)>s*.24+streamWidth(i);
    });
  }
  const radius=wide?size*.85:size;
  const mainTarget=at(scene.target);
  const showFort=(p:XY)=>inFrame(p,9)&&dry(p);

  const deployed:XY[]=[];
  function soldier(enemy:boolean,p:XY,s:number,horse:boolean,facesRight=false,fallen=0) {
    if(!inFrame(p,2)||!ground(p,s))return;
    if(!talks&&showFort(mainTarget)&&Math.hypot(p[0]-mainTarget[0],p[1]-mainTarget[1])<size*.69)return;
    if(deployed.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<s*.63))return;
    deployed.push(p);
    c.save();
    c.translate(...p);
    if(enemy===facesRight)c.scale(-1,1);
    if(fallen){c.rotate(1.45*fallen);c.globalAlpha*=1-fallen*.92;}
    c.fillStyle="#0d20345e";c.beginPath();c.ellipse(0,s*.41,s*.4,s*.085,0,0,tau);c.fill();
    c.shadowColor=enemy?"#ffe1a4":"#c2f2ff";c.shadowBlur=2.5;
    c.drawImage(terrain.units,enemy?384:0,horse?0:384,384,384,-s/2,-s/2,s,s);
    c.restore();
  }
  // Each rank advances along the same moving edge as the shaded area.
  const n=wide?4:Math.min(6,Math.max(4,Math.floor(w/size*.41)));
  const direction=decisive?-1:1;
  // Keep the defenders around Guiju instead of dragging them across the
  // Yalu along with the fleeing troops.
  const rally=mix(front,sites.귀주,rout*.88);
  const formation=(enemy:boolean,side:number,depth:number)=>{
    const p=edge(side,depth);
    if(enemy||!retreat)return view(p);
    return view(add(p,rally[0]-front[0],rally[1]-front[1]));
  };
  for(const enemy of [true,false]) {
    const sign=(enemy?-1:1)*direction;
    const scattering=enemy?rout:defeat;
    const ranks=wide?1:2;
    for(let rank=0;rank<ranks;rank++)for(let i=-n;i<=n;i++){
      const seed=(i+n+rank*13)*7.17;
      const wing=(i+rank*.36)/n;
      if(talks&&(rank===1||Math.abs(i)%2||t>.66))continue;
      if(rank&&Math.abs(i)%3===1)continue;
      const hidden=flood&&!enemy&&t<.49;
      if(hidden&&Math.abs(wing)<.55)continue;
      const drift=(enemy&&flood?ease(t,.4,.62)*.16:0)+scattering*.29;
      const side=wing*range+Math.sin(seed)*drift;
      const disarray=scattering*(1.2+Math.cos(seed)*1.9);
      const flank=flood&&!enemy?(1-ease(t,.49,.8))*2.3:0;
      const gap=.72+(talks ? .9 : 0)+rank*.89+disarray+flank+(.58+Math.sin(seed)*.13)*(1-contact);
      const jitter=Math.sin(t*51+seed)*.067+Math.sin(seed)*.19;
      const depth=decisive&&enemy?gap+jitter-rout*2.4:gap+jitter;
      const p=formation(enemy,side,depth*sign*size/scale);
      const lost=(i+rank)%3===0?ease(scattering,.13,.69):0;
      const turned=(retreat&&enemy&&!decisive)||(!decisive&&scattering>.48)||(enemy&&id==="scorched"&&t>.68);
      c.save();
      c.globalAlpha=hidden ? .5 : talks ? 1-ease(t,.41,.66) : 1;
      if(decisive&&enemy&&i%4!==0)c.globalAlpha*=1-rout;
      soldier(enemy,p,radius*(rank ? .76 : .97),enemy?!rank||i%2===0:!!rank||i%3===0,
        (sign<0)!==turned,lost);
      c.restore();
    }
  }
  // Mounted reserves emerge from the sides at Samgyocheon. At Guiju a
  // separate column arrives from Gaegyeong behind the returning Khitan army.
  if(flood||decisive||id==="rescue"){
    const arrival=ease(t,flood ? .46 : .28,flood ? .8 : .68);
    for(const wing of [-1,1])for(let i=0;i<4;i++) {
      const depth=(decisive?1:-1)*(size/scale)*(.7+i*.66+(1-arrival)*5);
      const side=wing*(.2+(1-arrival)*.74+i*.058);
      const p=formation(false,side,depth);
      c.save();c.globalAlpha=arrival;
      soldier(false,p,size*.88,true,wing===-1);c.restore();
    }
  }
  if(flash>0) {
    c.save(); c.globalAlpha=flash;
    for(let i=-4;i<=4;i++){
      const u=(t*8+i*.37+5)%1;
      const side=i*range/5,sign=i%2?1:-1;
      const shot=(v:number)=>add(view(edge(side,sign*(v-.5)*size*2.2/scale)),0,-Math.sin(v*Math.PI)*size*.31);
      const p=shot(u);
      if(!dry(p))continue;
      line([shot(Math.max(0,u-.12)),p],"#ffe7b4",1.7);
      if(u<.55)continue;
      const center=view(edge(side,0));
      const r=(u-.55)*size*.74;
      dot(center,Math.max(.1,size*.15-r*.33),"#fff4cb");
      for(let k=0;k<7;k++){
        const a=k*tau/7+i;
        line([add(center,Math.cos(a)*r*.36,Math.sin(a)*r*.36),add(center,Math.cos(a)*r,Math.sin(a)*r)],k%2?"#ffab47":"#fff7db",2.1);
      }
    }
    c.restore();
  }

  const topLeft:Box={x:0,y:0,w:compact?156:197,h:compact?132:158};
  occupied.push(topLeft,{x:w-141,y:0,w:141,h:47});
  const inset=wide?null:locator(c,terrain.overview,paint,compact,
    [center[0],center[1]-clearance/(2*scale)],[w/scale,h/scale],w);
  if(inset)occupied.push(inset);
  function free(a:number,b:number,rx:number,ry:number) {
    return a>=rx+4&&a<=w-rx-4&&b>=ry+5&&b<=h-ry-7&&
      occupied.every(o=>a+rx<o.x||a-rx>o.x+o.w||b+ry<o.y||b-ry>o.y+o.h);
  }
  function reserve(a:number,b:number,rx:number,ry:number){
    occupied.push({x:a-rx,y:b-ry,w:2*rx,h:2*ry});
  }
  function label(value:string,p:XY,color:string,px=compact?12:14,outline="#0d263b") {
    c.font="900 "+px+"px Arial, sans-serif";
    c.textBaseline="middle";c.textAlign="center";c.lineJoin="round";
    c.lineWidth=Math.max(3,px*.17);c.strokeStyle=outline;c.strokeText(value,...p);
    c.fillStyle=color;c.fillText(value,...p);
  }
  function tag(value:string,[a,b]:XY,color:string,active=false) {
    const font=compact?12:14;
    c.font="800 "+font+"px sans-serif";
    const rx=c.measureText(value).width/2+8;
    if(!free(a,b,rx,13))return false;
    reserve(a,b,rx,13);
    c.beginPath();c.roundRect(a-rx,b-12,2*rx,24,5);
    c.fillStyle=active?"#142b3df5":"#152d40c9";c.fill();
    if(active){c.lineWidth=1;c.strokeStyle=color;c.stroke();}
    label(value,[a,b+.6],color,font);
    return true;
  }
  function place(name:Site,active=false,fort=false) {
    const p=at(name);
    if(!inFrame(p,5))return;
    const s=fort?(active?size*1.48:size*.83):0;
    if(!active&&!free(...p,Math.max(4,s*.45),Math.max(4,s*.43)))return;
    if(fort&&showFort(p)){
      const burn=id==="capital"&&name==="개경"&&t>.67;
      icon(burn&&t>.91?terrain.ruins:terrain.fort,p,s);
      if(burn){
        const flicker=.97+Math.sin(t*98)*.08;
        icon(terrain.fire,add(p,0,-s*.26),s*flicker);
        for(let k=0;k<9;k++){
          const d=(t*3+k*.31)%1;
          dot(add(p,d*s*.45,-s*(.45+d)),s*(.04+d*.11),"rgba(37,30,29,"+(.41*(1-d))+")");
        }
      }
    } else dot(p,active?5:3.5,active?gold:"white","#152539");
    const gap=fort?s*.48+12:17;
    for(const [dx,dy] of [[0,-gap],[0,gap],[gap+20,0],[-gap-20,0],[gap+24,-gap],[-gap-24,-gap]]) {
      const q=add(p,dx,dy);
      if(tag(name,q,active?gold:"#f0f8fa",active)){
        if(Math.abs(dx)>0)line([p,mix(p,q,.42)],"#ffecc78e",1);
        return;
      }
    }
  }

  // Keep the two force labels close to the moving ranks but clear of the HUD.
  const counters=khitanCounters(index,t);
  function strength(enemy:boolean) {
    const count=counters[enemy?1:0].strength;
    const value=count===undefined?(enemy?"80만 자칭":"규모 미상"):format.format(count);
    const sign=(enemy?-1:1)*(decisive&&rout<.72?-1:1);
    const f=count===undefined?(compact?20:24):(compact?25:32);
    const rx=compact?58:74,ry=f*.87;
    const dx=(wide?.22:.27)*w;
    const [anchorX,anchorY]=enemy?[fx,fy]:view(rally);
    let a=Math.max(rx+8,Math.min(w-rx-8,anchorX+sign*dx));
    let b=Math.max(ry+14,Math.min(h-ry-14,anchorY+sign*size*(wide?2.6:2.85)));
    if(a-rx<topLeft.w&&b-ry<topLeft.h) {
      if(anchorY-topLeft.h>size*2)b=topLeft.h+ry+3;
      else a=Math.min(w-rx-7,topLeft.w+rx+4);
    }
    if(b<ry+48&&a+rx>w-142)b=ry+48;
    if(!free(a,b,rx,ry)){
      const options=[topLeft.h+ry+4,h*.55,h*.7,h-ry-46,h-ry-16];
      const candidates=[a,rx+12,w-rx-12].flatMap(u=>options.map(v=>[u,v] as XY));
      const best=candidates.filter(([u,v])=>free(u,v,rx,ry))
        .sort(([u,v],[m,n])=>Math.hypot(a-u,b-v)-Math.hypot(a-m,b-n))[0];
      if(best)[a,b]=best;
    }
    reserve(a,b,rx,ry);
    const leader=stage.people[enemy?1:0][0].replace(/^거란 /,"");
    const caption=enemy&&(id==="rescue"||decisive)?"거란 · "+(decisive?"소배압":"성종"):(enemy?"거란 · ":"고려 · ")+leader;
    c.save();c.translate(a,b);c.rotate(-.08);
    c.shadowColor="#061822af";c.shadowBlur=5;c.shadowOffsetY=2;
    const stroke=enemy?"#681f1b":"#0a2c51";
    label(value,[0,6],"#fff",f,stroke);
    label(caption,[0,-f*.56],enemy?"#ffcfaf":"#baecff",compact?12:14,stroke);
    c.restore();
  }
  const sixShown=talks&&t>.56;
  const cue=talks?(t<.34?"소손녕의 요구":t<.65?"서희의 외교 담판":"994년부터 · 강동 6주"):
    flood?(t<.34?"삼교천 · 기병 매복":t<.68?"삼교천 · 수공":"기병 12,000명 기습"):
    decisive&&t>.35?(t<.7?"김종현의 원군 합류":t>.92?"귀주대첩 · 고려 승리":"거란군 패주"):
    id==="rescue"&&t>.64?"백성 3만여 명 구출":
    id==="capital"&&t>.45?"↓ 현종 · 나주 피란":
    id==="scorched"&&t>.33?"개경 · 청야 작전":null;
  if(cue)tag(cue,[w/2,h-25],gold,true);
  if(!sixShown&&showFort(mainTarget))reserve(...mainTarget,size*.68,size*.57);
  if(!sixShown){strength(true);strength(false);}
  if(sixShown){
    const reveal=ease(t,.56,.93);
    const ring=scene.labels.map(at);
    for(let i=0;i<ring.length;i++) {
      const p=ring[i],q=ring[(i+1)%ring.length];
      line([p,mix(p,q,clamp(reveal*ring.length-i))],gold,2.3,[4,4]);
    }
    // Keep all six names readable even when their symbols are just a few
    // pixels apart in the overview. Callouts follow the outer ring in order.
    const left=Math.max(35,Math.min(...ring.map(p=>p[0]))-45);
    const right=Math.min(w-35,Math.max(...ring.map(p=>p[0]))+45);
    const top=Math.max(left<topLeft.w+32?topLeft.h+16:56,ring[0][1]-9,
      inset&&right+32>inset.x?inset.h+16:0);
    const step=Math.max(32,(ring[4][1]-top)/2);
    for(const [i,name] of scene.labels.entries()){
      if(reveal*ring.length<i)continue;
      const p=ring[i];
      const q:XY=[i<3?left:right,top+step*[0,1,2,1,2,0][i]];
      line([p,q],"#ffedb7dd",1.4);
      tag(name,q,"#fff3cd");
    }
    for(const [i,p] of ring.entries()){
      if(reveal*ring.length<i)continue;
      if(wide)dot(p,4,gold,"#4b3519");
      else icon(terrain.fort,p,size*.83);
    }
  } else {
    place(scene.target,true,true);
    if(!talks)for(const name of scene.labels)place(name,false,name==="개경"||name==="흥화진");
  }
  if(wide)for(const name of ["흥화진","귀주","안주","서경","개경"] as const){
    if(name!==scene.target&&!scene.labels.includes(name))place(name);
  }
  if(id==="capital"&&t>.31) {
    const p=at("개경");
    const q=add(p,size*.73,Math.max(0,h-p[1]+10));
    const pos=mix(p,q,ease(t,.31,.89));
    line([p,pos],gold,2.6,[5,5]);
    if(inFrame(pos,0))icon(terrain.royal,pos,size*.93);
  }
  for (const [name,p,angle] of riverLabels) {
    const [a,b]=view(p);
    if(!free(a,b,34,22))continue;
    c.save();c.translate(a,b);c.rotate(angle);label(name,[0,0],"#adeaff",compact?11:13);c.restore();
  }
}
