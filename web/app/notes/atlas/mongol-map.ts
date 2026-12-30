import {ease,mix,type XY} from "./goryeo-geometry";
import {landscape,loadTerrain as goryeoTerrain,picture,riverLabels} from "./goryeo-terrain";
import {flanks,position,sites,type Site} from "./mongol-geography";
import {civilianCaptives,mongolCounters,stages} from "./mongol-stages";

export async function loadTerrain(){
  const [base,army,art]=await Promise.all([
    goryeoTerrain(true),picture("/goryeo-mongol/units.webp"),picture("/goryeo-mongol/people.webp")
  ]);
  return {...base,army,art};
}
type Terrain=Awaited<ReturnType<typeof loadTerrain>>;
const gold="#ffe39c",sky="#b9e5ff",vermilion="#ffbc94";
const fmt=new Intl.NumberFormat("ko-KR");
const add=([x,y]:XY,dx:number,dy:number):XY=>[x+dx,y+dy];
const dist=(a:XY,b:XY)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const tau=Math.PI*2;
const paths={
  guiju:[sites.의주],capital:[sites.의주,sites.안북부],cheoin:[sites.개경,sites.한양,sites.광주성],
  pagoda:[sites.개경,sites.충주성,sites.대구],coast:[sites.서경,sites.황주],
  chungju:[sites.서경,sites.춘주,sites.원주],sangju:[sites.개경,sites.충주성]
};

export function drawCampaign(canvas:HTMLCanvasElement,terrain:Terrain,index:number,t:number,previous:number,travel:number,wide:boolean){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(2,devicePixelRatio);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  }
  const c=canvas.getContext("2d")!;
  c.setTransform(dpr,0,0,dpr,0,0);
  const stage=stages[index],{id,resistance}=stage;
  const old=position(previous,1),shot=position(index,t),slide=ease(travel);
  const compact=w<=540;
  const location=mix(old.center,shot.center,slide);
  const span=old.span*(1-slide)+shot.span*slide+Math.min(122,dist(old.center,shot.center)*.42)*Math.sin(slide*Math.PI);
  const inset=wide?(compact?104:34):(compact?83:22);
  const scale=wide?Math.min(w/494,(h-inset-62)/806):Math.min(w,h-inset)/span;
  const [cx,cy]=wide?[747,1090]:location;
  const x=w/2-cx*scale,y=(h+inset-(wide?55:0))/2-cy*scale;
  const view=([a,b]:XY):XY=>[x+a*scale,y+b*scale];
  const at=(name:Site)=>view(sites[name]);
  const world=([a,b]:XY):XY=>[(a-x)/scale,(b-y)/scale];
  const visible=([a,b]:XY,r=0)=>a>=r&&a<w-r&&b>=r&&b<h-r;
  const ground=(p:XY,sea=false)=>terrain.onLand(...world(p),sea);
  const detailed=!wide&&cx-w/(2*scale)>506&&cx+w/(2*scale)<896&&cy-h/(2*scale)>910;
  const shore=(wide?terrain.coast.wide:detailed?terrain.coast.islands:null)??terrain.shore;
  landscape(c,terrain,x,y,scale,dpr,shore);
  const size=Math.min(49,w*.097,h*.092)*(wide ? .54:1);
  const head=view(shot.head),target=at(shot.target);
  const carried:XY[]=[];
  function line(points:XY[],color:string,width:number,dash:number[]=[]){
    c.beginPath();for(const p of points)c.lineTo(...p);
    c.lineJoin="round";c.lineCap="round";c.strokeStyle=color;c.lineWidth=width;
    c.setLineDash(dash);c.stroke();c.setLineDash([]);
  }
  function dot(p:XY,r:number,color:string) {
    c.fillStyle=color;c.beginPath();c.arc(...p,r,0,tau);c.fill();
  }
  function trace(points:XY[],color:string){
    if(points.length<2)return;
    c.save();c.lineDashOffset=-t*68;
    line(points,"#14273488",4);line(points,color,2,[6,6]);
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      if(dist(a,b)<56)continue;
      c.save();c.translate(...mix(a,b,.55));c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
      line([[-5,-5],[2,0],[-5,5]],color,2.4);c.restore();
    }
    c.restore();
  }
  function icon(image:HTMLImageElement,[a,b]:XY,s:number) {
    c.drawImage(image,a-s/2,b-s/2,s,s);
  }
  function sprite(sheet:HTMLImageElement,n:number,p:XY,s:number,flip=false,angle=0){
    c.save();c.translate(...p);c.rotate(angle);if(flip)c.scale(-1,1);
    c.shadowBlur=3;c.shadowColor="#071b2988";
    c.drawImage(sheet,n%2*384,Math.floor(n/2)*384,384,384,-s/2,-s/2,s,s);c.restore();
  }
  function fire(p:XY,s:number,amount:number){
    if(amount<=0)return;
    c.save();c.globalAlpha*=amount;
    icon(terrain.fire,add(p,0,-s*.22),s*(.92+.11*Math.sin(t*88)));
    for(let i=0;i<18;i++){
      const q=(t*3+i*.618)%1;
      const pos=add(p,(q*.31+Math.sin(i*7)*.2)*s,-(.35+q*1.12)*s);
      dot(pos,s*(.04+q*.11),"rgba(37,28,26,"+(.49*(1-q))+")");
      dot(add(pos,7*Math.sin(i),0),1.6,"#ffbf55");
    }
    c.restore();
  }

  // A broad moving front joins the invasion corridor. Coastal clips keep
  // the islands outside the Mongol advance even when the capital is besieged.
  const landWar=id in paths;
  const route=landWar?paths[id as keyof typeof paths]:[];
  const siege=id==="guiju"||id==="chungju"||id==="cheoin"||id==="sangju"||id==="capital";
  const contact=ease(t,.13,.42)*(1-ease(t,.68,.92));
  const routed=(id==="guiju"||id==="cheoin"||id==="chungju")?ease(t,.66,.96):0;
  const radius=shot.span*.38;
  const across=(z:number,depth:number):XY=>{
    const bend=(siege ? .51*contact:-.24)*z*z+.045*Math.sin(z*11)+.018*Math.cos(z*23);
    const forward=depth+radius*bend;
    return [shot.head[0]+.888*z*radius+.46*forward,shot.head[1]-.46*z*radius+.888*forward];
  };
  const front=Array.from({length:61},(_,i)=>across(i/30-1,0));
  const incoming=wide||index===previous?1:ease(travel,.45,1);
  c.save();c.translate(x,y);c.scale(scale,scale);
  c.clip(shore,"evenodd");
  if(landWar){
    c.save();
    const mainland=new Path2D();
    mainland.rect(0,0,1600,1783);
    mainland.moveTo(701,986);mainland.bezierCurveTo(706,990,713,986,719.2,993.8);
    mainland.bezierCurveTo(716,1000,719,1005,719,1017);
    mainland.lineTo(681,1017);mainland.lineTo(689,996);mainland.closePath();
    c.clip(mainland,"evenodd");
    c.globalAlpha=incoming;
    const pressure=new Path2D();
    for(const point of front)pressure.lineTo(...point);
    const edge=new Path2D(pressure);
    const {points,depth}=flanks(front,shot.head,[...route,...shot.trail],radius);
    for(const p of points)pressure.lineTo(...p);
    pressure.closePath();
    const paint=c.createLinearGradient(...shot.head,shot.head[0],shot.head[1]-depth);
    paint.addColorStop(0,"#ce503abf");paint.addColorStop(.65,"#b23e31aa");paint.addColorStop(1,"#ad352500");
    c.fillStyle=paint;c.fill(pressure);
    c.lineWidth=5/scale;c.strokeStyle="#4c24169e";c.stroke(edge);
    c.lineWidth=2.1/scale;c.strokeStyle="#ffda91";c.stroke(edge);
    c.restore();
  }
  if(resistance){
    // The island strongholds change hands separately from the mainland.
    for(const point of [sites.강화도,sites.용장성,sites.항파두리성]){
      const isJindo=point===sites.용장성,isJeju=point===sites.항파두리성;
      const active=isJeju?id==="jeju"?1-ease(t,.6,.94):id==="escape"?ease(t,.69,.96):0:
        isJindo?id==="jindo"?ease(t,.71,.92):id==="escape"?1-ease(t,.32,.58):0:
        id==="jindo"?1-ease(t,.1,.35):0;
      if(active>0){
        c.save();c.fillStyle="#eea23acc";c.globalAlpha=active;
        c.beginPath();
        if(isJeju)c.rect(674,1420,99,65);
        else if(isJindo){
          c.moveTo(693,1324);c.bezierCurveTo(699,1324,703,1329,709,1333);
          c.lineTo(706,1346);c.lineTo(680,1353);c.lineTo(678,1332);
        }else{
          c.moveTo(702,987);c.lineTo(719,991);c.lineTo(719,1015);c.lineTo(704,1015);
        }
        c.closePath();c.fill();c.restore();
      }
    }
  }
  c.strokeStyle="#113c59";c.lineWidth=Math.max(2.6/scale,1.1);c.stroke(terrain.water);
  c.strokeStyle="#85d3e5";c.lineWidth=Math.max(1.3/scale,.59);c.stroke(terrain.water);
  c.restore();
  c.save();c.translate(x,y);c.scale(scale,scale);
  c.lineCap="round";c.lineWidth=2.22;c.strokeStyle="#7faeae";c.stroke(terrain.channels);
  c.lineWidth=1.94;c.strokeStyle="#193f54";c.stroke(terrain.channels);c.restore();
  if(wide){
    const margin=Math.max(0,x+4,w-x-1600*scale+4);
    if(margin>0)for(const dir of [-1,1]){
      const start=dir<0?w:0;
      const fade=c.createLinearGradient(start+dir*margin,0,start+dir*(margin+70),0);
      fade.addColorStop(0,"#112e40");fade.addColorStop(1,"#112e4000");
      c.fillStyle=fade;c.fillRect(0,0,w,h);
    }
  }

  c.save();c.globalAlpha=incoming;
  if(wide||!landWar||!siege||id==="capital"){
    trace([...route,...shot.trail,shot.head].map(view),resistance?gold:landWar?vermilion:sky);
  }
  const deployed:XY[]=[];
  // Anchor sprites by their feet or waterline. Search a small area around a
  // planned position rather than putting a horse in a river or a ship ashore.
  function anchor(p:XY,s:number,sea:boolean,search:number):XY|undefined{
    if(!visible(p,-s))return;
    for(let i=0;i<=(search>0?50:0);i++){
      const a=i*2.4,r=i===0?0:Math.sqrt(i/50)*search;
      const q=add(p,Math.cos(a)*r,Math.sin(a)*r);
      if(!visible(q,1)||deployed.some(pt=>dist(pt,q)<s*(sea ? .85:.61)))continue;
      if(sea){
        const clear=[-.34,-.16,0,.16,.34].every(k=>
          [-.18,-.08,0].every(l=>ground(add(q,k*s,l*s),true)));
        if(!clear)continue;
      }else{
        if(![-.2,0,.2].every(k=>ground(add(q,k*s,0))))continue;
        const [u,v]=world(q);
        if(id==="escape"&&(u<684||u>706||v<1326||v>1348))continue;
        if(id==="jeju"&&v<1430)continue;
      }
      deployed.push(q);return q;
    }
  }
  function soldier(p:XY,enemy:boolean,s:number,turned=false,fallen=0,archer=false) {
    const q=anchor(p,s,false,s*.33);
    if(!q)return;
    c.save();c.globalAlpha*=1-fallen*.85;
    const shift=.36-.21*fallen;
    const body=add(q,0,-s*shift+Math.sin(t*49+p[0])*.032*s);
    if(enemy)sprite(archer?terrain.art:terrain.army,archer?3:0,body,s,!turned,fallen*1.48);
    else sprite(terrain.units,s>size*.94?0:2,body,s,!turned,fallen*1.48);
    c.restore();
  }
  function missile(from:XY,to:XY,amount:number,stone=false){
    const point=(u:number)=>add(mix(from,to,u),0,-Math.sin(u*Math.PI)*size*(stone?1.6:.47));
    const p=point(amount);
    line([point(Math.max(amount-.1,0)),p],stone?"#fff2bb92":"#ffefb9",stone?2.4:1.65);
    if(stone){dot(p,4,"#261e19");dot(add(p,-1,-1),2.5,"#a59382");}
    if(amount>.77){
      const r=(amount-.77)*size*1.45;
      dot(to,Math.max(1,size*.14-r*.34),"#fff4b0");
      for(let i=0;i<7;i++){
        const a=i*tau/7+from[1];
        line([add(to,Math.cos(a)*r*.32,Math.sin(a)*r*.32),add(to,Math.cos(a)*r,Math.sin(a)*r)],i%2?"#ffad45":"#ffefc5",1.8);
      }
    }
  }

  function fortress(p:XY,burn=0,small=false){
    if(!visible(p,1)||!ground(p))return;
    const s=size*(small?1.02:1.71);
    icon(burn>.83?terrain.ruins:terrain.fort,p,s);
    fire(p,s,burn);
  }
  if(landWar){
    const count=wide?4:compact?4:6;
    const rout=id==="capital"?ease(t,.74,1):routed;
    const chief=id==="cheoin"&&t>.22?anchor(add(target,-size*1.65,-size*.64),size,false,size*.75):undefined;
    for(const enemy of [true,false]){
      if(!enemy&&(id==="coast"||id==="pagoda"))continue;
      const side=enemy?-1:1;
      for(let row=0;row<(wide?1:2);row++)for(let i=-count;i<=count;i++){
        if(row&&i%3===0)continue;
        const seed=i*4.3+row*2;
        const z=(i+row*.38)/count*.93+(enemy?rout*.25*Math.sin(seed):0);
        const depth=side*size/scale*(1.12+row*.82-.5*contact+(enemy?rout*(1+Math.sin(seed)*1.35):0));
        const p=view(across(z,depth));
        if(dist(p,target)<size*.95)continue;
        if(enemy&&((id==="coast"||id==="capital")&&p[1]>at("개경")[1]+size*.35))continue;
        const lost=enemy&&i%3===0?ease(rout,.04,.76):0;
        soldier(p,enemy,size*(row ? .77:1),enemy&&rout>.45,lost);
      }
    }
    if(siege&&t>.22&&t<.81){
      for(let i=-4;i<=4;i++){
        const z=i*.21;
        const a=view(across(z,-size*.96/scale)),b=view(across(z,size*.84/scale));
        if(ground(a)&&ground(b))missile(i%2?a:b,i%2?b:a,(t*8+i*.37+4)%1);
      }
    }
    if(id==="guiju"||id==="chungju"){
      for(const z of [-.74,.53]){
        const q=anchor(view(across(z,-size*1.95/scale)),size*1.18,false,size*1.38);
        if(!q)continue;
        const engine=add(q,0,-size*.45);
        sprite(terrain.army,1,engine,size*1.12,engine[0]<target[0]);
        if(t>.17&&t<.8)missile(engine,add(target,z*size*.64,0),(t*4+z+2)%1,true);
        if(id==="guiju"&&t>.4&&t<.89)missile(target,engine,(t*4.7+z+1)%1,true);
      }
    }
    if(id==="cheoin"&&t>.22){
      const archer=add(target,-size*.4,-size*.35);
      if(chief){
        const hit=ease(t,.64,.74);
        c.save();c.globalAlpha*=1-hit*.84;
        const pos=add(chief,0,-size*(.43-hit*.35));
        sprite(terrain.army,0,pos,size*1.24,true,hit*1.49);c.restore();
        if(t>.49&&t<.66)missile(archer,pos,ease(t,.49,.64));
      }
    }
    if(id==="pagoda"){
      const burn=ease(t,.45,.88);
      c.save();c.globalAlpha*=1-ease(t,.71,.97);
      sprite(terrain.art,0,add(target,0,-size*.35),size*2.5);c.restore();
      if(burn>.8)icon(terrain.ruins,target,size*1.5);
      fire(target,size*1.88,burn);
    }else{
      fortress(target);
      if(id==="guiju")fire(add(target,-size*.58,size*.17),size*.67,contact*(1-ease(t,.48,.71)));
      if(id==="coast"){
        fortress(at("강화도"),0,true);
        for(let i=-1;i<=1;i++)soldier(add(at("강화도"),i*size*.9,size*.76),false,size*.75);
      }
    }
  }

  function ship(p:XY,rebels:boolean,s:number,west:boolean,search=s*.98){
    let q=anchor(p,s,true,search);
    if(!q){s*=.7;q=anchor(p,s,true,search);}
    if(!q)return;
    const wake=(t*4+q[0])%1;
    c.save();c.globalAlpha*=1-wake*.78;
    line([add(q,-s*.38,s*wake*.16),q,add(q,s*.38,s*wake*.16)],"#bee9f4",1.4);c.restore();
    sprite(terrain.army,rebels?3:2,add(q,0,-s*.39),s,rebels===west,Math.sin(t*20+p[0])*.035);
  }
  if(id==="transfer"||id==="restore"||id==="peace"||id==="blocks"){
    fortress(at("개경"),0,true);fortress(at("강화도"),0,true);
    if(id==="blocks"){
      const book=add(target,Math.min(78,w*.22),size*1.45);
      line([target,book],"#f4d07e",1.5,[5,5]);
      sprite(terrain.art,1,book,size*(1.52+.56*ease(t,.19,.73)));
      if(wide)trace([target,at("남해")],gold);
    }else{
      const land=ground(head);
      const q=land?head:anchor(head,size*.47,true,size*.67);
      if(q){
        const pos=land?add(q,size*.45,-size*.58):add(q,0,-size*.22);
        carried.push(pos);
        if(land)sprite(terrain.art,2,pos,size*1.13,id!=="restore");
        else sprite(terrain.army,2,pos,size*.62);
        icon(terrain.royal,add(pos,-size*.61,-size*.2),size*.8);
      }
    }
  }
  if(resistance){
    const fortressPoint=at("용장성"),jeju=at("항파두리성");
    if(id==="jindo"){
      fortress(at("강화도"),0,true);
      if(t>.76)fortress(fortressPoint);
    }
    if(id==="escape"||id==="jeju"){
      const ending=id==="jeju",goal=ending?jeju:fortressPoint;
      const landing=ending?ease(t,.08,.58):ease(t,.02,.36);
      const fall=ending?ease(t,.64,.96):ease(t,.29,.59);
      const seaPoint=ending?view([707,1434]):view([696,1325]);
      const offshore=ending?view([713,1407]):view([681,1305]);
      const flagship=mix(offshore,seaPoint,landing);
      const n=wide?2:compact?3:5;
      for(let i=-n;i<=n;i++){
        const column=add(flagship,i*size*.94,-size*(Math.abs(i)%2+.35*Math.cos(i)));
        ship(column,false,size*(i===0?1.27:.89),i>=0,size*(ending?1.15:2.6));
      }
      if(landing>.37){
        for(let i=-5;i<=5;i++){
          const end=add(goal,i*size*.61,size*(.52+.49*Math.cos(i)));
          const p=mix(add(seaPoint,i*size*.6,-3),end,ease(t,ending ? .29:.11,ending ? .76:.4));
          soldier(p,false,size*.72);
          if(i%2&&fall<.96)missile(p,goal,(t*8+6+i*.45)%1);
        }
      }
      for(let i=-3;i<=3;i++){
        c.save();c.globalAlpha*=1-fall;
        soldier(add(goal,i*size*.78,size*(.45+Math.sin(i)*.24)),true,size*.78,false,fall,true);c.restore();
      }
      fortress(goal,fall);
      if(!ending&&t>.71)fortress(jeju,0,true);
    }
    if(id==="jindo"||id==="escape"&&t>.49){
      const escort=id==="jindo";
      const moving=escort?head:mix(view([682,1343]),head,ease(t,.5,.67));
      const n=wide?4:escort?8:5;
      for(let i=0;i<n;i++){
        const row=Math.floor((i+1)/2);
        const q=add(moving,(i%2?1:-1)*row*size*.66,-row*size*.89);
        ship(q,true,size*(i===0?1.18:.85),escort&&t<.58,size*1.32);
      }
    }
  }
  c.restore();

  // Reserve the tally and active site before fitting strength and place labels.
  const boxes:[number,number,number,number][]=[
    [0,0,compact?156:198,compact?132:158],[w-141,0,w,47]
  ];
  function free([a,b]:XY,rx:number,ry:number){
    return a-rx>3&&a+rx<w-3&&b-ry>5&&b+ry<h-6&&
      boxes.every(([l,u,r,d])=>a+rx<l||a-rx>r||b+ry<u||b-ry>d);
  }
  function reserve([a,b]:XY,rx:number,ry:number){
    boxes.push([a-rx,b-ry,a+rx,b+ry]);
  }
  for(const p of carried)reserve(p,size*.65,size*.54);
  function text(value:string,p:XY,font:number,color:string,stroke="#0d2539") {
    c.font="900 "+font+"px Arial, sans-serif";
    c.textAlign="center";c.textBaseline="middle";c.strokeStyle=stroke;c.lineWidth=Math.max(3,font*.18);c.lineJoin="round";
    c.strokeText(value,...p);c.fillStyle=color;c.fillText(value,...p);
  }
  function tag(value:string,p:XY,highlight=false){
    const font=compact?12:14;
    c.font="800 "+font+"px sans-serif";
    const half=c.measureText(value).width/2+9;
    if(!free(p,half,13))return false;
    reserve(p,half,13);
    c.fillStyle="#0c2338e8";
    c.beginPath();c.roundRect(p[0]-half,p[1]-12,2*half,24,6);c.fill();
    if(highlight){c.lineWidth=1;c.strokeStyle=gold;c.stroke();}
    text(value,p,font,highlight?gold:"#f2fbff");
    return true;
  }
  const cue={
    guiju:t<.33?"기록 · 별초군 250여 명 합류":t<.7?"기록 · 몽골 기병 300명 북문 공격":"귀주성 방어 성공",
    capital:t<.65?"개경을 향한 진격":"화의 · 다루가치 72명",
    transfer:"개경 → 강화도",cheoin:t<.65?"처인부곡 주민의 항전":"살리타이 전사",
    blocks:"재조대장경 · 1236~1251년",pagoda:t<.56?"경주 황룡사 9층 목탑":"황룡사 소실",
    coast:"강화도 맞은편에 주둔",chungju:t<.7?"충주성 포위 · "+Math.max(1,Math.round(70*ease(t,.04,.77)))+"일째":"70여 일 만에 철군",
    sangju:t<.64?"승려 홍지와 주민의 반격":"기록 · 전국 피랍 백성 "+fmt.format(civilianCaptives)+"여 명",
    peace:t<.32?"1258년 · 최씨 정권 붕괴":"1259년 · 태자 왕전의 입조",
    restore:"강화도 → 개경",jindo:"기록 · 가족과 물자를 실은 배 1천여 척",
    escape:t<.5?"진도 용장성 공방":"김통정 · 진도에서 제주로",
    jeju:t<.61?"기록 · 연합군 1만 명과 병선 160척":"1273년 · 삼별초 항쟁 종결"
  }[id];
  tag(cue,[w/2,h-25],true);
  const focus=id==="escape"&&t>.74?"항파두리성":shot.target;
  const point=at(focus);
  if(visible(point,8))reserve(point,size*.65,size*.52);
  const tally=mongolCounters(index,t,travel);
  for(const i of [1,0]){
    const value=tally[i].strength;
    if(value===undefined)continue;
    const side=(i===1?-1:1)*(id==="jeju"||id==="escape"&&t<.56?-1:1);
    const name=resistance?(i?"삼별초":"여몽 연합군"):(i?"몽골군":"고려군");
    const color=i?(resistance?gold:vermilion):sky;
    const font=compact?24:32;
    const rx=compact?53:70,ry=font*.9;
    const origin=resistance&&visible(point,1)?point:visible(head,1)?head:[w/2,h/2];
    const a=Math.max(rx+12,Math.min(w-rx-12,origin[0]+w*.27*side));
    const b=Math.max(ry+53,Math.min(h-ry-50,origin[1]+side*size*2.5));
    const slots=[a,side===1?w-rx-11:rx+11,w/2].flatMap(u=>
      [b,compact?165:192,h*.5,h*.68,h-ry-49,ry+54].map(v=>[u,v] as XY));
    const best=slots.find(p=>free(p,rx,ry))??[a,b];
    reserve(best,rx,ry);
    const stroke=i?(resistance?"#5f3e0b":"#5e1e17"):"#092c51";
    c.save();c.translate(...best);c.rotate(-.067);c.shadowColor="#061822aa";c.shadowBlur=5;c.shadowOffsetY=2;
    text(value===0?"진압":fmt.format(value),[0,6],font,"white",stroke);
    text(name,[0,-font*.57],compact?12:14,color,stroke);
    c.restore();
  }
  function site(name:Site,active=false){
    const p=at(name);
    if(!visible(p,6))return;
    if(!active&&free(p,4,4)){dot(p,5,"#102c3f");dot(p,3.4,"white");}
    const gap=active?size*.8+14:carried.some(q=>dist(q,p)<size*1.5)?size*1.45:19;
    const offsets=[[0,-gap],[0,gap],[gap+22,0],[-gap-22,0],[gap+18,-gap],[-gap-18,-gap],[0,gap+25]];
    for(const [dx,dy] of offsets){
      const q=add(p,dx,dy);
      if(tag(name,q,active)){
        if(Math.abs(dx)>10)line([p,mix(p,q,.48)],"#f6ebb0bc",1);
        return;
      }
    }
  }
  site(focus,true);
  const names=new Set<Site>(shot.labels);
  if(wide)for(const site of ["귀주성","서경","개경","강화도","충주성","경주","용장성","항파두리성"] as const)names.add(site);
  if(id==="escape"&&focus==="항파두리성")names.add("용장성");
  for(const name of names)if(name!==focus)site(name);
  if(!wide)for(const [name,pos,angle] of riverLabels){
    const p=view(pos);
    if(!free(p,40,18))continue;
    c.save();c.translate(...p);c.rotate(angle);text(name,[0,0],12,"#b9e9ff");c.restore();
  }
}
