import {places,scenes} from "./scenes.js";
const $=s=>document.querySelector(s),canvas=$("canvas"),c=canvas.getContext("2d"),map=document.createElement("canvas");
const symbols={};
let regions=[];
async function atlasImage(svg){
 const image=new Image();
 image.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
 await image.decode();
 return image
}
async function prepareAtlas(){
 const atlas=await (await fetch("./atlas-base.json")).json();
 atlas.base=atlas.base.replace("COAST_PATH",await (await fetch("/history-map/hd/coast.txt")).text());
 regions=atlas.labels;
 const files=[...new Set(Array.from(atlas.base.matchAll(/href="(\/history-map\/[^"]+)"/g),m=>m[1]))];
 await Promise.all(files.map(async path=>{
  const blob=await (await fetch(path)).blob();
  const data=await new Promise((resolve,reject)=>{
   const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;
   reader.readAsDataURL(blob)
  });
  atlas.base=atlas.base.replaceAll(path,data)
 }));
 const base=await atlasImage(atlas.base);
 map.width=base.naturalWidth;map.height=base.naturalHeight;
 map.getContext("2d").drawImage(base,0,0);
 await Promise.all(Object.entries(atlas.symbols).map(async ([k,svg])=>{symbols[k]=await atlasImage(svg)}))
}
const gold="#ffce78",ivory="#fff5d9",ink="#071a22",colors={R:"#ff735c",B:"#57e4ed",G:gold};
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,t)=>a+(b-a)*t;
const merc=lat=>Math.asinh(Math.tan(lat*Math.PI/180));
const points=Object.fromEntries(Object.entries(places).map(([k,[x,y]])=>[k,[(x-118)/19*1600,(merc(46.5)-merc(y))/(merc(46.5)-merc(30))*1783]]));
const shots=scenes.map(([date,title,summary,focus,labels,routes,inDepth,tactic])=>({
 date,title,summary,focus,labels:labels.split(" "),routes:routes?routes.split("|").map(r=>[r[0],r.slice(1).split(" ")]):[],inDepth,tactic
}));
const duration=shots.length*6;
let W,H,portrait,view,time=0,speed=1,running=false,last=0,index=-1;
function rect(x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function text(s,x,y,size,color=ivory,align="left",serif=false){
 c.font="bold "+size+"px "+(serif?"'Noto Serif KR',Batang,serif":"'Malgun Gothic',system-ui,sans-serif");
 c.textAlign=align;c.textBaseline="middle";c.fillStyle=color;c.fillText(s,x,y)
}
function line(coords,color,w){
 c.beginPath();coords.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function circle(x,y,r,color){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill()}
function fit(s){
 const coords=s.labels.concat(s.routes.flatMap(r=>r[1])).map(k=>points[k]);
 const [x,y,w,h]=view,xx=coords.map(a=>a[0]),yy=coords.map(a=>a[1]);
 const left=Math.min(...xx),right=Math.max(...xx),top=Math.min(...yy),bottom=Math.max(...yy);
 return [(left+right)/2,(top+bottom)/2,Math.min((w-140)/Math.max(right-left,110),(h-126)/Math.max(bottom-top,70),2.85)]
}
function route(nodes,p,color){
 const lengths=nodes.slice(1).map(([x,y],i)=>Math.hypot(x-nodes[i][0],y-nodes[i][1]));
 let length=p*lengths.reduce((a,b)=>a+b,0),path=[nodes[0]],angle=0;
 for(let i=0;i<lengths.length;i++){
  const [x,y]=nodes[i],[u,v]=nodes[i+1],r=clamp(length/lengths[i]);
  path.push([mix(x,u,r),mix(y,v,r)]);angle=Math.atan2(v-y,u-x);
  length-=lengths[i];if(length<=0)break;
 }
 line(path,"#07191eb0",10);line(path,color,5);
 c.setLineDash([3,16]);c.lineDashOffset=-time*23;line(path,"#fff7cc",2);c.setLineDash([]);
 const [x,y]=path.at(-1);c.save();c.translate(x,y);c.rotate(angle);
 c.beginPath();c.moveTo(15,0);c.lineTo(-8,-9);c.lineTo(-4,0);c.lineTo(-8,9);c.closePath();c.fillStyle=color;c.fill();c.restore()
}
function ship(x,y,red,angle){
 c.save();c.translate(x,y);c.rotate(angle);const color=red?colors.R:colors.B;
 line([[-20,-6],[-7,-3],[-7,3],[-20,6]],"#dbf7ff66",1);
 c.beginPath();c.moveTo(13,0);c.lineTo(5,-6);c.lineTo(-10,-5);c.lineTo(-10,5);c.lineTo(5,6);c.closePath();c.fillStyle=ink;c.fill();c.strokeStyle=color;c.lineWidth=2;c.stroke();
 rect(-5,-3,9,6,color);line([[1,-5],[1,5]],ivory,2);c.restore()
}
function fleet(mode,p,x,y,width){
 c.save();c.translate(x,y);c.scale(width/460,width/460);
 rect(0,0,460,186,"#051c29f7",14);c.strokeStyle="#e4cc8e75";c.lineWidth=1;c.stroke();
 text("전술도  /  "+mode,16,21,15,gold);
 text("● "+(mode==="연합 함대"?"조명 수군":"조선 수군"),282,21,13,colors.B);text("● 일본군",384,21,13,colors.R);
 for(let j=0;j<9;j++)for(let i=0;i<10;i++){
  const a=(i*50+p*65+j*17)%460,b=42+j*16;
  line([[a,b],[a+9,b-1],[a+13,b]],"#78c2d323",1)
 }
 const wing=mode==="학익진",strait=mode==="울돌목",advance=ease(p*2),spread=ease((p-.23)*2.3),hit=ease((p-.73)*4);
 if(strait)for(const sign of [1,-1]){
  const shore=[[6,105+sign*69],[124,105+sign*51],[220,105+sign*31],[300,105+sign*55],[454,105+sign*70]];
  line(shore,"#a6b885",2);c.fillStyle="#506747";c.fill()
 }
 for(let i=-3;i<=3;i++){
  const cx=wing?80+spread*i*i*16:strait?107+spread*34-Math.abs(i)*14:72+spread*85+Math.abs(i)*15;
  const cy=106+i*(strait?11:18);
  ship(cx,cy,false,wing?-i*spread*.44:-i*.15);
 }
 if(wing)ship(303-177*advance,106,false,Math.PI);
 for(let i=0;i<6;i++){
  const x=352+i%3*33-advance*(wing?132:111)+hit*(i%2?46:8);
  const y=106+(i<3?-1:1)*(12+(i%3)*6);
  c.save();c.globalAlpha=1-hit*(i%2?.25:1);ship(x,y,true,Math.PI-hit*(i%2?2.2:.8));c.restore();
  if(p>.55&&p<.93){
   const f=((p-.55)*6+i*.17)%1;
   const sx=wing?80+spread*((i-2.5)**2)*16:148,sy=106+(i-2.5)*14;
   line([[mix(sx,x,Math.max(0,f-.15)),mix(sy,y,Math.max(0,f-.15))],[mix(sx,x,f),mix(sy,y,f)]],gold,2);
   if(f>.8)circle(x,y,12*(1-f)*5,"#ffbc55aa");
  }
 }
 c.restore()
}
function resize(){
 const aspect=canvas.clientWidth/canvas.clientHeight;
 portrait=aspect<1.28;
 W=portrait?540:Math.max(1040,Math.min(1360,620*aspect));
 H=portrait?960:620;
 const k=Math.min(2,devicePixelRatio*canvas.clientWidth/W);
 canvas.width=Math.round(W*k);canvas.height=Math.round(H*k);
 canvas.style.objectFit="contain";
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 c.lineJoin=c.lineCap="round";draw(time)
}
function seek(t){
 time=Math.min(duration,Math.max(0,t));const i=Math.min(shots.length-1,Math.floor(time/6));
 if(index!==i){
  index=i;const s=shots[i];$("select").selectedIndex=i;
  $("#caption").textContent=s.date+" "+s.title+" "+s.summary;
  $("h2").textContent=s.title;$("#more").textContent=s.inDepth;
  const event=i<6?"imjin":i===6?"hansan":i<11?"pyongyang-recovery":i<13?"myeongnyang":"noryang";
  $("#note").href="/notes/s3-08?view=summary&event="+event;
  $("#back").href="/notes/atlas?note=s3-08&event="+event;
 }
 $("input").value=time;$("#time").textContent=Math.floor(time)+" / "+duration+"초";
 $("#end").hidden=time<duration;
 if(time===duration)pause();
 draw(time)
}
const narration=$("audio");
let voiced=false;
function setVoice(on){
 voiced=on;
 $("#voice").textContent=on?"내레이션 끄기":"내레이션 켜기";
 $("#voice").setAttribute("aria-pressed",String(on));
 if(!on)narration.pause()
}
function pause(){running=false;narration.pause();$("#play").textContent=time===duration?"다시":"재생"}
function toggle(){
 if(running)return pause();
 if(time>=duration)seek(0);
 if(voiced){
  narration.currentTime=time;
  narration.playbackRate=speed;
  narration.play().catch(e=>{
   if(e.name==="AbortError")return;
   setVoice(false);$("#voice").textContent="음성 재시도"
  })
 }
 running=true;last=performance.now();$("#play").textContent="일시정지"
}
function tick(now){
 if(running){const elapsed=Math.max(0,now-last);last=now;seek(voiced?narration.currentTime:time+elapsed*speed/1000)}
 requestAnimationFrame(tick)
}
async function init(){
 await prepareAtlas();
 shots.forEach((s,i)=>$("select").add(new Option((i+1)+". "+s.title.replace("\n"," "),i)));
 resize();addEventListener("resize",resize);seek(0);
 $("#play").onclick=toggle;
 narration.onended=()=>{if(voiced)seek(duration)};
 $("#voice").onclick=()=>{
  if(voiced)return setVoice(false);
  pause();setVoice(true);seek(time>=duration?0:index*6);toggle()
 };
 const jump=n=>{
  seek(Math.max(0,n)*6+(running||voiced?0:4.6));
  if(voiced)narration.currentTime=time
 };
 $("#prev").onclick=()=>jump(index-1);
 $("#next").onclick=()=>jump(index+1);
 $("select").onchange=e=>jump(Number(e.target.value));
 $("input").oninput=e=>{pause();seek(Number(e.target.value))};
 $("#speed").onclick=()=>{speed=speed===1?1.5:speed===1.5?2:speed===2?.75:1;$("#speed").textContent=speed+"×";narration.playbackRate=speed};
 $("#info").onclick=()=>{pause();$("dialog").showModal()};
 $("#close").onclick=()=>$("dialog").close();
 $("#share").onclick=async()=>{
  const url=location.origin+location.pathname;
  try{
   if(navigator.share)await navigator.share({title:document.title,url});
   else{await navigator.clipboard.writeText(url);$("#share").textContent="복사 완료"}
  }catch(e){if(e.name!=="AbortError")window.prompt("지도 주소",url)}
 };
 $("#full").onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
 if(!document.fullscreenEnabled)$("#full").hidden=true;
 document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
 addEventListener("keydown",e=>{
  if($("dialog").open||e.target.matches("input,select,button,a"))return;
  if(e.code==="Space"){e.preventDefault();toggle()}
  if(e.key==="ArrowRight")$("#next").click();
  if(e.key==="ArrowLeft")$("#prev").click()
 });
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches)toggle();
 requestAnimationFrame(tick)
}
init().catch(()=>$("#caption").outerHTML="<p>지도를 불러오지 못했습니다. 새로고침해 주세요.</p>");
function draw(t){
 const i=Math.min(shots.length-1,Math.floor(t/6)),s=shots[i],p=t/6-i;
 const panel=s.tactic?Math.min(W-52,450):0;
 view=portrait?[0,74,W,511-panel*.35]:[W*.39,72,W*.61,H-149-panel*.36];
 const [vx,vy,vw,vh]=view,cam=fit(s),old=fit(shots[Math.max(0,i-1)]);
 const a=ease(p*6),scale=mix(old[2]*1.03,cam[2],a)*(1+.03*p);
 const dx=vx+vw/2-mix(old[0],cam[0],a)*scale,dy=vy+vh/2-mix(old[1],cam[1],a)*scale;
 const project=k=>[dx+points[k][0]*scale,dy+points[k][1]*scale];
 c.save();rect(0,0,W,H,"#12425a");c.drawImage(map,dx,dy,1600*scale,1783*scale);c.globalAlpha=1;

 const shade=c.createLinearGradient(0,0,portrait?0:W,portrait?H:0);
 for(const [offset,alpha] of (portrait?[[0,.65],[.11,0],[.53,0],[.67,1],[1,1]]:[[0,1],[.32,1],[.46,.1],[.56,0],[1,0]]))shade.addColorStop(offset,"rgba(5,21,29,"+alpha+")");
 rect(0,0,W,H,shade);
 if(!portrait){
  const footer=c.createLinearGradient(0,H-100,0,H);
  footer.addColorStop(0,"#071a2200");footer.addColorStop(1,ink);
  rect(0,H-100,W,100,footer);
 }
 c.save();c.globalAlpha=i?ease((p-.075)*11):1;
 for(const [n,[side,keys]] of s.routes.entries()){
  const offset=i===3&&side==="G"?9:i===8&&side==="B"?-9:0;
  route(keys.map(k=>{const [x,y]=project(k);return [x+offset,y]}),ease((p-.09-n*.10)*1.62),colors[side]);
 }
 const markers=s.labels.map(project);
 const expanded={의령:"의령 · 곽재우",광주:"광주 · 고경명",충주:"충주 · 신립",의주:"의주 · 선조",행주산성:"행주 · 권율",진주성:"진주 · 김시민",명량:"명량 · 이순신"};
 if(i===4)expanded.금산="금산 · 조헌";
 const tags={부산진:[-1,1],동래성:[1,-1],한산도:[-1,1],견내량:[0,-1],행주산성:[-1,0],한양:[1,1],벽제관:[0,-1],노량:[1,1],진주성:[-1,-1],의령:[0,-1]};
 const boxes=[];
 for(const name of [s.focus,...s.labels.filter(k=>k!==s.focus)]){
  const [x,y]=project(name),active=name===s.focus;
  if(active||i===4||i===14){
   const r=(t*.72)%1;c.strokeStyle="rgba(255,215,137,"+(1-r)+")";c.lineWidth=3;c.beginPath();c.arc(x,y,9+r*33,0,Math.PI*2);c.stroke()
  }
  circle(x,y,active?10:7,ink);circle(x,y,active?6:4,active?gold:ivory);
  if(active&&i>0&&i!==3&&i!==4&&i!==14&&p>.57&&p<.87){
   const f=(p-.57)/.3;
   c.save();c.globalAlpha=1-f;
   for(let j=0;j<32;j++){
    const angle=j*2.4,dist=(20+f*(42+26*Math.sin(j*8)));
    const spark=r=>[x+r*Math.cos(angle),y+r*Math.sin(angle)];
    line([spark(dist-7),spark(dist)],j%3?gold:colors.R,2)
   }c.restore()
  }
  const label=((active&&i!==10&&i!==14)||i===4)?expanded[name]||name:name;
  const w=label.length*17+20;
  const [tx,ty]=tags[name]||[0,-1];
  const [lx,ly]=[[tx*(w/2+18),ty*40],[0,-36],[0,36],[w/2+18,0],[-w/2-18,0],[0,68],[0,-68],[-w/2-14,48],[w/2+14,-48]].map(([a,b])=>[x+a,y+b]).find(([a,b])=>a-w/2>vx+6&&a+w/2<W-6&&b>vy+10&&b<vy+vh-12&&!markers.some(([u,v])=>Math.abs(v-b)<28&&Math.abs(u-a)<w/2+10)&&!boxes.some(([u,v,l])=>Math.abs(v-b)<34&&Math.abs(u-a)<(w+l)/2+4))||[x,y-35];
  line([[x,y],[lx,ly]],"#fff2d69c",1);
  boxes.push([lx,ly,w]);
  const icon=active?(s.tactic||i===5||i===11?"sea":i===4?"militia":i===0||i===14?"capital":"battle"):name==="한양"?"capital":"city";
  const size=active?44:30;
  const [ax,ay]=project(s.focus);
  if(active||Math.hypot(x-ax,y-ay)>30)c.drawImage(symbols[icon],x-size/2,y-size*.58,size,size);
  c.font="bold 17px 'Malgun Gothic',system-ui,sans-serif";c.textAlign="center";c.textBaseline="middle";
  c.strokeStyle=active?"#2d382c":"#f4e7c5";c.lineWidth=active?5:4;
  c.strokeText(label,lx,ly);text(label,lx,ly,17,active?"#fff1ce":"#26362f","center")
 }
 for(const [name,u,v] of regions){
  const x=dx+u*scale,y=dy+v*scale;
  if(x<vx+45||x>W-45||y<vy+20||y>vy+vh-20||boxes.some(([a,b,w])=>Math.abs(x-a)<w/2+39&&Math.abs(y-b)<34)||markers.some(([a,b])=>Math.abs(x-a)<48&&Math.abs(y-b)<28))continue;
  const size=Math.min(21,13+scale*2);
  c.font="bold "+size+"px 'Noto Serif KR',Batang,serif";c.textAlign="center";c.textBaseline="middle";
  c.strokeStyle="#f0dfad";c.lineWidth=4;c.strokeText(name,x,y);
  text(name,x,y,size,"#343d2e","center",true)
 }
 if(panel)fleet(s.tactic,p,vx+(vw-panel)/2,vy+vh-2,panel);
 c.restore();
 const left=portrait?30:44,base=portrait?657:H*.31;
 rect(0,0,W,60,"#071c24ed");
 text("기출노트",left,30,21,gold,"left",true);text("임진왜란  /  7년의 전쟁",left+103,31,16);
 text(String(i+1).padStart(2,"0")+"   /   15",W-left,31,16,gold,"right");
 if(!s.tactic){
  const bx=portrait?W/2:W*.7,by=portrait?615:H-45;
  rect(bx-150,by-17,300,34,"#041b23da",17);
  text("● 일본군",bx-132,by,14,colors.R);text("● 조선·명",bx-47,by,14,colors.B);text("● "+(i===3?"피란길":"주요 전장"),bx+47,by,14,gold);
 }
 const max=portrait?W-60:W*.35;
 function wrap(str,y,size,bold){
  for(const row of str.split("\n")){
   let buf="";
   for(const token of row.split(" ")){
    const next=buf?buf+" "+token:token;
    c.font="bold "+size+"px "+(bold?"'Noto Serif KR',Batang,serif":"'Malgun Gothic',system-ui,sans-serif");
    if(buf&&c.measureText(next).width>max){text(buf,left,y,size,bold?ivory:"#d3e6e6","left",bold);y+=size*1.43;buf=token}else buf=next;
   }
   text(buf,left,y,size,bold?ivory:"#d3e6e6","left",bold);y+=size*1.43
  }return y
 }
 text(s.date,left,base,21,gold);line([[left+160,base],[left+max,base]],"#ffcc7955",1);
 const bottom=wrap(s.title,base+51+10*(1-a),portrait?34:35,true);
 wrap(s.summary,bottom+7,portrait?20:19,false);
 if(i===14)text("기출노트에서 직접 풀어보기  ·  gcnote.co.kr",left,portrait?867:H-94,17,gold);
 const seg=(W-left*2)/shots.length;
 for(let j=0;j<shots.length;j++){
  rect(left+seg*j,H-40,seg-4,4,"#345059",2);
  if(j<=i)rect(left+seg*j,H-40,(seg-4)*(j<i?1:p),4,gold,2)
 }
 text("기출노트   ·   지형 Mapzen   ·   이동 경로 및 전술은 개략도   ·   음력",left,H-18,12,"#a5b9bb");
 c.restore()
}
