import {coastWindows,COAST_URL,COAST_Y_SCALE} from "@/lib/atlas-coast";
import {studyRegions} from "@/lib/study-regions";
import {MAP_HEIGHT,MAP_WIDTH,mapProject} from "@/lib/history-map";
import {point,stages,type Place} from "./byungja-stages";
import {crossingPosition,north,qingReach,qingTerritory} from "./byungja-front";
import {locator,makeOverview} from "./campaign-overview";

type XY=[number,number];
const files={
  qing:"/byungja/qing.webp",joseon:"/byungja/joseon.webp",
  royal:"/imjin/icons/royal-banner.webp",fort:"/imjin/icons/fortress.webp",
  ruins:"/imjin/icons/fortress-ruined.webp",fire:"/imjin/icons/fortress-fire.webp",
  hills:"/history-map/hd/hills.svg",
  north:"/history-map/hd/3-4.webp",south:"/history-map/hd/3-5.webp",
  northeast:"/history-map/hd/4-4.webp",southeast:"/history-map/hd/4-5.webp",
};
type Icon=keyof typeof files;
const colors={qing:"#ae3929",joseon:"#185e9b",royal:"#b57a12"};
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const ease=(n:number)=>clamp(n)**2*(3-2*clamp(n));
const mix=(a:XY,b:XY,t:number):XY=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

export async function loadTerrain(){
  const images={} as Record<Icon,HTMLImageElement>;
  await Promise.all((Object.keys(files) as Icon[]).map(async key=>{
    const img=new Image();
    img.src=files[key];
    await img.decode();
    images[key]=img;
  }));
  const provinces=studyRegions(1636)?.features.map(feature=>new Path2D(feature.d))??[];
  const shores=await fetch(COAST_URL).then(async response=>{
    if(!response.ok)throw Error("지도 데이터를 불러올 수 없습니다.");
    const coast=coastWindows(new Uint8Array(await response.arrayBuffer()),COAST_Y_SCALE);
    return {overview:new Path2D(coast(110,510,1110,760)),local:new Path2D(coast(610,910,279,245)),
      country:new Path2D(coast(0,300,1600,1400))};
  });
  // The regional coastline omits narrow channels. Keep the enlarged waterways
  // in map coordinates so drawing and troop placement use the same footprint.
  const water=new Path2D();
  for(const channel of [
    [[126.51,37.80],[126.53,37.76],[126.52,37.73],[126.535,37.70],[126.54,37.65],[126.52,37.61],[126.53,37.55]],
    [[126.53,37.78],[126.62,37.77],[126.68,37.69],[126.74,37.63],[126.81,37.60],[126.91,37.54],[126.96,37.515],[127.01,37.535],[127.07,37.526],[127.11,37.53],[127.16,37.57],[127.22,37.58],[127.24,37.53],[127.3,37.51]],
  ]){
    const points=channel.map(([lon,lat])=>mapProject({lon,lat}));
    points.forEach((p,i)=>{
      if(i===0)water.moveTo(...p);
      else if(i===points.length-1)water.lineTo(...p);
      else water.quadraticCurveTo(...p,...mix(p,points[i+1],.5));
    });
  }
  const country=new Path2D();
  for(const province of provinces)country.addPath(province);
  const overview=makeOverview(shores.country,provinces,[],"joseon");
  return {images,provinces,shores,water,country,overview,base:document.createElement("canvas"),key:""};
}

export function drawCampaign(canvas:HTMLCanvasElement,terrain:Awaited<ReturnType<typeof loadTerrain>>,index:number,t:number,previous:number,travel:number,wide:boolean,previousT=1){
  const ctx=canvas.getContext("2d")!;
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height)return;
  const ratio=Math.min(window.devicePixelRatio,2);
  if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){
    canvas.width=Math.round(width*ratio);
    canvas.height=Math.round(height*ratio);
  }
  const stage=stages[index],last=stages[previous];
  // Leave room for Gaeseong below the casualty counter and for the siege
  // beside the inset on narrow screens. Pan both endpoints on the same curve.
  function focus(i:number):XY {
    const [x,y]=point(stages[i].place);
    if(width<height*1.55){
      if(i===1)return [x-3,y-14];
      if(i===4)return [x+6,y-3.5];
    }
    return [x,y];
  }
  const center=mix(focus(previous),focus(index),ease((travel-.22)/.55));
  const regional=Math.min(245,Math.max(96,last.width,stage.width));
  const span=travel<.3?last.width+(regional-last.width)*ease(travel/.3):regional+(stage.width-regional)*ease((travel-.72)/.28);
  const scale=Math.min(width,height)/ (wide?470:span);
  const [cx,cy]=wide?point("황주"):center;
  const x=width/2-cx*scale,y=height/2-cy*scale;
  const screen=([px,py]:XY):XY=>[x+px*scale,y+py*scale];
  const at=(name:Place)=>screen(point(name));
  const {images,shores,provinces,base,water}=terrain;
  const shore=span<80&&!wide?shores.local:shores.overview;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  const key=[canvas.width,canvas.height,x,y,scale].join("/");
  if(terrain.key!==key){
    ctx.fillStyle="#94bdcf";
    ctx.fillRect(0,0,width,height);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    if(shore){
      ctx.strokeStyle="#568e98";ctx.lineWidth=2/scale;ctx.stroke(shore);
      ctx.clip(shore,"evenodd");
    }
    ctx.fillStyle="#ecdfbf";ctx.fillRect(0,0,MAP_WIDTH,MAP_HEIGHT);
    ctx.fillStyle="#c4d9c6";ctx.strokeStyle="#96b6a8";ctx.lineWidth=1/scale;
    for(const path of provinces){ctx.fill(path);ctx.stroke(path);}
    ctx.globalAlpha=.38*clamp((span-70)/90);
    ctx.drawImage(images.hills,0,0,MAP_WIDTH,MAP_HEIGHT);
    ctx.globalAlpha=wide?0:.39*clamp((78-span)/32);
    ctx.drawImage(images.north,600,800,200,200);
    ctx.drawImage(images.south,600,1000,200,200);
    ctx.drawImage(images.northeast,800,800,200,200);
    ctx.drawImage(images.southeast,800,1000,200,200);
    ctx.restore();
    base.width=canvas.width;base.height=canvas.height;
    base.getContext("2d")!.drawImage(canvas,0,0);
    terrain.key=key;
  }else ctx.drawImage(base,0,0,width,height);
  const reach=qingReach(index,t,previous,travel,previousT);
  const paint=qingTerritory(terrain.overview,reach,index,t);
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  ctx.clip(shore,"evenodd");
  ctx.clip(terrain.country);
  paint(ctx,scale);
  if(!wide&&span<160){
    const river=ctx.createLinearGradient(770,0,783,0);
    river.addColorStop(0,"#94bdcf");river.addColorStop(1,"#94bdcf00");
    ctx.globalAlpha=clamp((160-span)/60);ctx.lineWidth=.86;ctx.lineJoin="round";
    ctx.strokeStyle=river;ctx.stroke(water);
  }
  ctx.restore();
  const size=Math.min(44,width*.079,height*.095)*(wide?.62:1);
  const onLand=([px,py]:XY)=>{
    const u=(px-x)/scale*ratio,v=(py-y)/scale*ratio;
    ctx.lineWidth=1.08;
    return ctx.isPointInPath(shore,u,v,"evenodd")&&!ctx.isPointInStroke(water,u,v);
  };
  function icon(name:Icon,p:XY,s=size,angle=0){
    ctx.save();ctx.translate(...p);ctx.rotate(angle);
    ctx.drawImage(images[name],-s/2,-s/2,s,s);ctx.restore();
  }
  function line(points:XY[],color:string,weight:number,dashed=false){
    ctx.save();ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.lineCap="round";ctx.lineJoin="round";
    if(dashed)ctx.setLineDash([6,6]);
    ctx.beginPath();points.forEach(([a,b])=>ctx.lineTo(a,b));ctx.stroke();ctx.restore();
  }
  function route(names:Place[],side:keyof typeof colors,progress:number,count:number){
    const path=names.map(at);
    line(path,"#fff8e5",5);line(path,colors[side],3,true);
    const distance=clamp(progress)*(path.length-1);
    const step=Math.min(path.length-2,Math.floor(distance));
    const head=mix(path[step],path[step+1],distance-step);
    const covered=[...path.slice(0,step+1),head];
    line(covered,colors[side]+"35",size*.9);
    for(let i=count-1;i>=0;i--){
      const d=distance-i*(index===1?.48:.24);
      if(d<0)continue;
      const j=Math.min(path.length-2,Math.floor(d));
      const pos=mix(path[j],path[j+1],d-j);
      if(onLand(pos)||side==="royal")icon(side,pos,i===0?size*1.15:size*.82);
    }
  }
  if(index===0){
    route(north.slice(0,4),"qing",reach.main/3,5);
    const [a,b]=at("의주");
    icon("fort",[a+size,b],size*1.35);
    icon("joseon",[a+size*1.5,b+size*.35]);
  }else{
    route(index===1?north.slice(0,7):north,"qing",reach.main/(index===1?6:8),index===1?5:0);
  }
  if(index===1){
    if(reach.west>0)route(["홍제원","양천"],"qing",reach.west,1);
    route(["한양","강화도"],"royal",ease(t*2.7),1);
    route(["한양","남한산성"],"royal",ease((t-.45)*2),1);
  }
  if(wide&&index>=2){
    const focus=at(stage.place);
    ctx.beginPath();ctx.arc(...focus,size*.88,0,2*Math.PI);
    ctx.fillStyle="#fff9e0";ctx.fill();
    ctx.strokeStyle=colors.qing;ctx.lineWidth=2;ctx.stroke();
    icon(index===6?"royal":index===2?"fort":"qing",focus,size*1.35);
  }else if(index>=2&&index<6){
    const [a,b]=at("남한산성");
    icon("fort",[a,b],size*(index===2&&!wide?2.45:1.4));
    for(let i=0;i<10;i++){
      const angle=i*Math.PI/5;
      const radius=size*(index===2&&!wide?4.4-2.25*ease(t*1.7):1.35);
      const pos:XY=[a+Math.cos(angle)*radius,b+Math.sin(angle)*radius*.83];
      if(onLand(pos))icon("qing",pos,size*(index===2&&!wide?.9:.55));
    }
    if(index===2&&!wide){
      for(let i=-2;i<=2;i++){
        const pos:XY=[a+i*size*.58,b+size*.64];
        icon("joseon",pos,size*.7);
        if(t>.4)line([pos,mix(pos,[a+i*size,b+size*1.7],(t*7+i+3)%1)],"#fff2a4",2);
      }
    }
  }
  if(!wide&&(index===3||index===4)){
    const victory=index===4;
    const [a,b]=at(stage.place);
    route([victory?"수원":"이천",stage.place],"joseon",ease(t*2),0);
    for(let i=0;i<6;i++){
      const row=(i-2.5)*size*.95;
      const retreat=ease((t-.58-i*.018)*3.5);
      const advance=1-ease(t*2);
      const red:XY=[a+row+Math.sin(i)*retreat*size,b-size*(.63+advance*2+(victory?retreat*1.6:-retreat*.7))];
      const blue:XY=[a+row+Math.cos(i)*retreat*size,b+size*(.7+advance*2+retreat*(victory?.8:1.9))];
      const fallen=i%3===1&&t>.55;
      icon("qing",fallen&&victory?[a+row,b-size*.63]:red,size*.9,fallen&&victory?retreat*1.5:0);
      icon("joseon",fallen&&!victory?[a+row,b+size*.7]:blue,size*.9,fallen&&!victory?retreat*1.5:0);
      if(t>.3&&t<.7)line([mix(red,blue,(t*9+i*.3)%1),mix(red,blue,(t*9+i*.3)%1+.13)],"#fff8cf",3);
    }
  }
  if(!wide&&index===5){
    const fort=at("강화도");
    const crossing=[at("김포"),at("갑곶"),fort];
    line(crossing,colors.qing,3,true);
    icon(t>.79?"ruins":"fort",fort,size*1.8);
    for(let i=-1;i<=1;i++){
      const pos:XY=[fort[0]+size*(.45-2*ease((t-.55)*3)),fort[1]+size*i*.8];
      if(onLand(pos)&&t<.91)icon("joseon",pos,size*.8);
    }
    for(let i=0;i<4;i++){
      const d=crossingPosition(t-i*.055);
      const pos=d<1?mix(crossing[0],crossing[1],d):mix(crossing[1],fort,d-1);
      pos[1]+=(i-1.5)*size*.55;
      if(onLand(pos)&&(d<.8||d>1.3))icon("qing",pos,size*.72);
      else {ctx.fillStyle="#993c29";ctx.beginPath();ctx.arc(...pos,4,0,Math.PI*2);ctx.fill();}
    }
    if(t>.74)icon("fire",fort,size*1.9*ease((t-.74)*6));
  }
  if(!wide&&index===6){
    icon("fort",at("남한산성"),size*1.6);
    const [a,b]=at("삼전도");
    for(let i=-2;i<=2;i++)icon("qing",[a+i*size*.78,b+size*1.55],size*.8);
    route(["남한산성","삼전도"],"royal",ease((t-.15)*1.75),1);
  }
  const inset=wide?null:locator(ctx,terrain.overview,paint,width<=540,[cx,cy],[width/scale,height/scale],width);
  const labels=wide?["의주","평양","개성","강화도","한양",index>=2&&index!==5?stage.place:"남한산성"] as Place[]:stage.labels;
  const font=Math.max(13,size*.4);
  ctx.font="bold "+font+"px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.lineJoin="round";ctx.lineWidth=4;
  for(const label of labels){
    const [a,b]=at(label);
    const focus=label===stage.place;
    const offset=wide&&focus?size*1.35:!wide&&focus&&index>=2&&index<=4?size*3.55:size*.95;
    let baseline=b+(label==="한양"||label==="개성"||(!wide&&label==="삼전도")?-offset:offset);
    if(baseline<10||baseline>height-10||a<12||a>width-12)continue;
    if(inset&&baseline-font<inset.h&&a+ctx.measureText(label).width/2>=inset.x)baseline=inset.h+font;
    ctx.strokeStyle="#fffae9";ctx.fillStyle=focus?"#92381f":"#203e42";
    ctx.strokeText(label,a,baseline);ctx.fillText(label,a,baseline);
  }
}
