"use client";

import css from "./campaign-film.module.css";
import {campaignLosses} from "./campaign-losses";

type XY = [number,number];
type Side = "B"|"R";
type Kind = "hansan"|"naval"|"strait"|"siege"|"field";
type Battle = {kind:Kind; blue:string; red:string; phases:[string,string,string]; winner?:Side; defender?:Side};
const battles: Record<number,Battle> = {
  0:{kind:"siege",blue:"정발·송상현",red:"고니시 유키나가",defender:"B",winner:"R",phases:["일본군 상륙과 포위","성벽에서 펼쳐진 결사 항전","부산진·동래성 함락"]},
  1:{kind:"field",blue:"신립의 기병",red:"일본 선봉 부대",winner:"R",phases:["충주 탄금대 집결","일본군의 공격과 조선군 항전","신립의 군대 패배"]},
  3:{kind:"field",blue:"곽재우·고경명·조헌의 의병",red:"일본군",phases:["각지에서 의병 봉기","일본군의 길목과 보급로 공격","의병 항전 지속"]},
  4:{kind:"naval",blue:"이순신·원균",red:"옥포의 일본 함대",winner:"B",phases:["조선 수군 옥포 접근","정박한 일본 함선 공격","옥포 해전 승리"]},
  5:{kind:"hansan",blue:"이순신의 조선 수군",red:"와키자카의 일본 수군",winner:"B",phases:["견내량의 일본 함대를 넓은 바다로 유인","좌우 날개를 펼쳐 학익진 형성","여러 방향에서 집중 포격, 일본 함대 패퇴"]},
  6:{kind:"siege",blue:"김시민과 진주성 수비군",red:"일본군",defender:"B",winner:"B",phases:["일본군 진주성 포위","성벽을 이용한 방어와 포격","제1차 진주성 전투 승리"]},
  7:{kind:"siege",blue:"이여송의 조명 연합군",red:"고니시의 일본군",defender:"R",winner:"B",phases:["조명 연합군 평양성 접근","평양성 공격","일본군 후퇴, 평양성 탈환"]},
  8:{kind:"siege",blue:"권율의 행주산성 수비군",red:"일본군",defender:"B",winner:"B",phases:["일본군 행주산성 접근","지형과 화포를 활용한 방어","행주 대첩 승리"]},
  9:{kind:"siege",blue:"진주성 수비군",red:"일본군",defender:"B",winner:"R",phases:["일본군의 두 번째 진주성 공격","성벽을 둘러싼 치열한 공방","제2차 진주성 함락"]},
  10:{kind:"naval",blue:"원균의 조선 수군",red:"일본 수군",winner:"R",phases:["칠천량의 조선 수군","일본 수군의 공격","조선 수군에 큰 피해"]},
  11:{kind:"strait",blue:"이순신의 조선 수군",red:"일본 수군",winner:"B",phases:["울돌목의 좁은 해협 방어","밀려드는 일본 함대 상대","조선 수군의 반격과 명량 대첩"]},
  12:{kind:"naval",blue:"이순신·진린의 조명 수군",red:"일본 구원 함대",winner:"B",phases:["일본 구원 함대 노량으로 접근","조명 수군과 격돌","일본군 철수, 이순신 전사"]},
};
export const hasBattleScene=(index:number)=>!!battles[index];
const colors:Record<Side,string>={B:"#397ca7",R:"#bc5c46"};
const mix=(a:XY,b:XY,t:number):XY=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const smooth=(n:number)=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t);};
function travel(start:XY,middle:XY,end:XY,t:number):XY{
  return t<.62?mix(start,middle,smooth(t/.62)):mix(middle,end,smooth((t-.62)/.38));
}
function Sprite({side,naval,xy,size=46,opacity=1}:{side:Side;naval:boolean;xy:XY;size?:number;opacity?:number}){
  return <g opacity={opacity}>
    <ellipse cx={xy[0]} cy={xy[1]+size*.23} rx={size*.42} ry={size*.18} fill={side==="B"?"#d7f2ff":"#ffdbcc"} stroke={colors[side]} strokeWidth="2"/>
    <image href={`/imjin/icons/${side==="B"?"joseon":"japan"}-${naval?"warship":"infantry"}.webp`} x={xy[0]-size/2} y={xy[1]-size/2} width={size} height={size}/>
  </g>;
}
type ShipOutcome = "sinking" | "captured" | "disabled";

function shipOutcome(index:number,side:Side,position:number,count:number){
  const loss=campaignLosses[index]?.[side];
  if(!loss||loss.unit!=="척")return null;
  const lostGroups=Math.round(count*(1-loss.remaining/loss.initial));
  const rank=count-1-position;
  if(rank>=lostGroups)return null;
  // The icons represent groups of ships. Capture, destruction and withdrawal
  // are staged separately where the historical outcome distinguishes them.
  const outcome:ShipOutcome=index===5&&rank===0?"captured":
    index===12&&rank>=Math.round(count*200/500)?"disabled":
    index===10&&rank%3===2?"disabled":"sinking";
  const start=lostGroups===1?.63:.55+rank/(lostGroups-1)*.25;
  return {outcome,start};
}

function ShipDamage({index,side,position,xy,size,t,outcome,start}:{index:number;side:Side;position:number;xy:XY;size:number;t:number;outcome:ShipOutcome;start:number}){
  const f=Math.max(0,Math.min(1,(t-start)/(.99-start)));
  const dip=smooth((f-.35)/.58);
  const flame=smooth(f/.13)*(1-smooth((f-.70)/.30));
  const smoke=smooth(f/.17)*(1-smooth((f-.82)/.18));
  const flicker=Math.sin(t*150+position*3);
  const clip=`ship-water-${index}-${side}-${position}`;
  const tilt=(position%2?1:-1)*dip*42;
  if(outcome==="captured")return <g transform={`translate(${xy.join(" ")})`}>
    <Sprite side={side} naval xy={[0,0]} size={size} opacity={1-f*.3}/>
    <g opacity={smooth(f/.4)}><path d="M10 -18V-35L26 -31L10 -26" fill="#397ca7" stroke="#fff4d6" strokeWidth="1.5"/><text x="0" y="29" textAnchor="middle" fill="#235471" stroke="#eaf5f2" strokeWidth="3" paintOrder="stroke" fontWeight="900" fontSize="12">나포</text></g>
  </g>;
  return <g transform={`translate(${xy.join(" ")})`}>
    <defs><clipPath id={clip}><rect x={-size} y={-size*2} width={size*2} height={size*2.25}/></clipPath></defs>
    {outcome==="sinking"?<>
      <ellipse cy={size*.24} rx={size*(.35+dip*.23)} ry={size*.12} fill="#284f65" opacity={dip*.46}/>
      <g clipPath={`url(#${clip})`} opacity={1-smooth((f-.85)/.15)}>
        <g transform={`translate(0 ${dip*size*.93}) rotate(${tilt})`}><Sprite side={side} naval xy={[0,0]} size={size}/></g>
      </g>
      <g opacity={dip*(1-f*.63)} fill="none" stroke="#e3f7fa" strokeWidth="2.2"><ellipse cy={size*.23} rx={size*(.42+dip*.24)} ry={size*.14}/><path d={`M${-size*.38} ${size*.23}q${size*.20} -7 ${size*.4} 0t${size*.35} 0`} strokeLinecap="round"/></g>
      <g opacity={dip*.8} fill="#754d32" stroke="#493a2c" strokeWidth="1"><path d="M-17 8l11 4-3 3-12-3Z"/><path d="M10 16l9-5 4 4-10 4Z"/></g>
    </>:<g opacity={1-smooth((f-.50)/.5)} transform={`translate(${dip*size*.5} ${-dip*size*.24}) rotate(${tilt*.30})`}><Sprite side={side} naval xy={[0,0]} size={size}/></g>}
    <g opacity={smoke*.86} fill="#42454a">
      {[0,1,2,3].map(i=><circle key={i} cx={-3+i*5+Math.sin(t*24+i)*3} cy={-size*.26-i*9-f*10} r={5+i*2.5} opacity={1-i*.18}/>)}
    </g>
    <g transform={`translate(0 ${outcome==="sinking"?dip*size*.4:0})`} opacity={flame}>
      <ellipse cy="3" rx="21" ry="10" fill="#ff9638" opacity=".35"/>
      <path d={`M-17 6Q-21 -2 -13 -12Q-12 -4 -7 -9L-2 ${-30-flicker*4}Q5 -20 4 -11Q11 -17 12 -24Q21 -11 18 2Q10 13 -2 10Z`} fill="#e65b28" stroke="#a93423" strokeWidth="1.5"/>
      <path d={`M-10 5Q-13 -2 -5 -12L0 ${-20+flicker*3}Q5 -7 7 -12Q13 -3 10 5Q0 12 -10 5Z`} fill="#ffb333"/>
      <path d="M-4 6Q-6 0 1 -8Q7 0 5 6Z" fill="#fff2a3"/>
      {[0,1,2].map(i=><circle key={i} cx={-12+i*12+flicker*2} cy={-12-((t*80+i*7)%23)} r="1.6" fill="#ffe7a0"/>)}
    </g>
  </g>;
}
function Impact({xy,t,delay=0}:{xy:XY;t:number;delay?:number}){
  if(t<.54||t>.97)return null;
  const f=((t-.54)*15+delay)%1;
  const radius=4+f*15;
  return <g transform={`translate(${xy.join(" ")})`} opacity={(1-f)*.9}>
    <circle r={radius*1.2} fill="#fff2c0" opacity=".38"/>
    <circle cx={f*10} cy={-f*14} r={radius*.72} fill="#e4d8c4" opacity=".65"/>
    <path d={`M0 ${-radius}L${radius*.25} ${-radius*.3}L${radius} 0L${radius*.24} ${radius*.24}L0 ${radius}L${-radius*.25} ${radius*.24}L${-radius} 0L${-radius*.24} ${-radius*.25}Z`} fill="#ffd46e" stroke="#b65737" strokeWidth="1.3"/>
  </g>;
}
function Volley({from,to,t,delay=0}:{from:XY;to:XY;t:number;delay?:number}){
  if(t<.54||t>.95)return null;
  const f=((t-.54)*12+delay)%1;
  const head=mix(from,to,f),tail=mix(from,to,Math.max(0,f-.12));
  return <g><path d={`M${tail.join(" ")}L${head.join(" ")}`} stroke="#ffeac0" strokeWidth="4" strokeLinecap="round"/><circle cx={head[0]} cy={head[1]} r="2" fill="#a7462d"/></g>;
}
const shipPositions=(kind:Kind,t:number,winner?:Side)=>{
  const blue:XY[]=[],red:XY[]=[];
  if(kind==="hansan"){
    for(let i=0;i<9;i++){
      const n=i-4;
      const start:XY=[380+n*30,330-Math.abs(n)*4];
      const wing:XY=[380+n*56,310-Math.abs(n)*Math.abs(n)*10];
      const bait=i===3||i===4;
      blue.push(bait?mix([330+(i-3)*70,151],wing,smooth(t/.45)):mix(start,wing,smooth((t-.17)/.44)));
    }
    for(let i=0;i<8;i++){
      const x=330+(i%4)*34,y=Math.floor(i/4)*40;
      red.push(travel([x,85+y],[x,192+y],[x+(i%2?18:-18),94+y],t));
    }
  }else if(kind==="strait"){
    for(let i=0;i<5;i++)blue.push([320+i*30,300+Math.abs(i-2)*9]);
    for(let i=0;i<9;i++){
      const x=337+(i%3)*41,y=Math.floor(i/3)*42;
      red.push(travel([x,70+y],[x,175+y],[x,85+y],t));
    }
  }else{
    for(let i=0;i<8;i++){
      const x=190+(i%4)*54,y=278+Math.floor(i/4)*48;
      blue.push(travel([x-76,y+30],[x+155,y-38],winner==="R"?[x-50,y+30]:[x+155,y-38],t));
    }
    for(let i=0;i<8;i++){
      const x=459+(i%4)*48,y=91+Math.floor(i/4)*48;
      red.push(travel([x+48,y],[x-90,y+75],winner==="B"?[x+45,y-20]:[x-140,y+100],t));
    }
  }
  return {blue,red};
};
function Naval({battle,t,index}:{battle:Battle;t:number;index:number}){
  const layout=shipPositions(battle.kind,t,battle.winner);
  // In the real NW–SE Uldolmok channel, the approaching Japanese ships are
  // represented on the southeast side and the defending fleet to the northwest.
  const orient=(xy:XY):XY=>{
    if(battle.kind!=="strait")return xy;
    const a=135*Math.PI/180,dx=xy[0]-380,dy=xy[1]-215;
    return [380+dx*Math.cos(a)-dy*Math.sin(a),215+dx*Math.sin(a)+dy*Math.cos(a)];
  };
  const blue=layout.blue.map(orient),red=layout.red.map(orient);
  const fleets=[{side:"R" as const,positions:red,size:46},{side:"B" as const,positions:blue,size:51}];
  const ships=fleets.flatMap(({side,positions,size})=>positions.map((xy,i)=>{
    const damage=shipOutcome(index,side,i,positions.length);
    const hit=damage&&t>=damage.start?damage:null;
    const hitLayout=hit?shipPositions(battle.kind,hit.start,battle.winner):null;
    const location=hitLayout?orient((side==="B"?hitLayout.blue:hitLayout.red)[i]):xy;
    return {side,i,size,xy:location,hit};
  }));
  const active=(side:Side,i:number)=>!ships.find(ship=>ship.side===side&&ship.i===i)?.hit;
  return <>
    {battle.kind==="hansan"&&t>.3&&<path d={`M${blue.map(p=>p.join(" ")).join("L")}`} stroke="#427f9f" strokeWidth="3" strokeDasharray="7 9" fill="none" opacity=".65"/>}
    {ships.filter(ship=>!ship.hit).map(({side,i,xy,size})=><Sprite key={`${side}${i}`} xy={xy} side={side} naval size={size}/>)}
    {red.slice(0,6).map((xy,i)=><g key={i} opacity={active("R",i)&&active("B",i%blue.length)?1:0}><Volley from={blue[i%blue.length]} to={xy} t={t} delay={i*.19}/><Volley from={xy} to={blue[(i+2)%blue.length]} t={t} delay={i*.31}/><Impact xy={xy} t={t} delay={i*.21}/></g>)}
    {ships.map(({side,i,xy,size,hit})=>hit&&<ShipDamage key={`${side}${i}`} index={index} side={side} position={i} xy={xy} size={size} t={t} {...hit}/>)}
    {battle.kind==="hansan"&&t<.37&&<text x="380" y={Math.min(blue[3][1],blue[4][1])+39} fill="#235471" stroke="#eaf5f2" strokeWidth="3" paintOrder="stroke" fontSize="14" fontWeight="900" textAnchor="middle">미끼 함대 · 유인</text>}
    {battle.kind==="hansan"&&t>.38&&<g fill="#235471" fontWeight="900" fontSize="14" textAnchor="middle" stroke="#eaf5f2" strokeWidth="3" paintOrder="stroke"><text x={blue[0][0]} y={blue[0][1]-26}>좌익</text><text x={blue[8][0]} y={blue[8][1]-26}>우익</text></g>}
  </>;
}
type LandRoute = {start:XY;contact:XY;end:XY};

function FortressScene({t,captured}:{t:number;captured:boolean}){
  const breach=captured?smooth((t-.62)/.24):0;
  const gateDamage=captured?smooth((t-.69)/.15):0;
  const gateShake=Math.sin(t*170)*Math.sin(Math.PI*gateDamage)*5;
  const gap=breach*7;
  return <g>
    <rect x="259" y="147" width="242" height="142" rx="12" fill="#ddd2b0" stroke="#8d8770" strokeWidth="8" pathLength="100" strokeDasharray={breach>0?`9 ${gap} ${23-gap} ${gap} ${27-gap} ${gap} ${41-gap}`:undefined}/>
    <rect x="259" y="147" width="242" height="142" rx="12" fill="none" stroke="#f0e3c2" strokeWidth="3" strokeDasharray="12 7" opacity={1-breach}/>
    <g transform={`translate(${gateShake} 0)`}>
      <image href="/imjin/icons/fortress.webp" x="284" y="114" width="192" height="192" opacity={1-gateDamage}/>
      {captured&&<image href="/imjin/icons/fortress-ruined.webp" x="284" y="114" width="192" height="192" opacity={gateDamage}/>}
    </g>
    {captured&&[[364,147],[501,185],[395,289]].map(([x,y],i)=>{
      const fall=smooth((t-.62-i*.045)/.19);
      return <g key={i} opacity={fall} transform={`translate(${x} ${y+(1-fall)*-24}) rotate(${(1-fall)*(i%2?18:-24)})`}>
        <image href="/imjin/icons/fortress-rubble.webp" x="-31" y="-27" width="62" height="54"/>
        <image href="/imjin/icons/fortress-rubble.webp" x="-42" y="-44" width="84" height="74" opacity={Math.sin(Math.PI*fall)*.5}/>
      </g>;
    })}
  </g>;
}

function FortressFire({t}:{t:number}){
  return <g>
    {[[303,203,70,.65],[453,205,82,.71],[382,235,92,.76],[420,173,61,.80]].map(([x,y,size,start],i)=>{
      const spread=smooth((t-start)/.13);
      const flicker=.95+Math.sin(t*135+i*2.4)*.05;
      const scale=spread*flicker;
      return <image key={i} href="/imjin/icons/fortress-fire.webp" x={x-size*scale/2} y={y-size*scale*.82} width={size*scale} height={size*scale} opacity={spread}/>;
    })}
  </g>;
}

function FallenSoldier({side,xy,size,progress,position}:{side:Side;xy:XY;size:number;progress:number;position:number}){
  const fall=smooth(progress);
  const direction=position%2===0?1:-1;
  return <g transform={`translate(${xy.join(" ")})`}>
    <ellipse cy={size*.23} rx={size*(.28+fall*.18)} ry={size*.13} fill="#554f43" opacity={.18+fall*.18}/>
    <g transform={`translate(0 ${fall*size*.13}) rotate(${direction*fall*88})`} opacity={1-fall*.35}>
      <image href={`/imjin/icons/${side==="B"?"joseon":"japan"}-infantry.webp`} x={-size/2} y={-size/2} width={size} height={size}/>
    </g>
    <g opacity={Math.sin(Math.PI*fall)} fill="#d6b78d" stroke="#ad9066" strokeWidth=".6"><circle cx="-12" cy="8" r="7"/><circle cx="8" cy="12" r="9"/><circle cx="17" cy="5" r="5"/></g>
  </g>;
}

function LandUnit({side,route,size,position,count,index,t,retreat}:{side:Side;route:LandRoute;size:number;position:number;count:number;index:number;t:number;retreat:boolean}){
  const loss=campaignLosses[index]?.[side];
  const lostGroups=loss?.unit==="명"?Math.round(count*(1-loss.remaining/loss.initial)):0;
  const rank=count-1-position;
  const fallStart=.62+rank/Math.max(1,lostGroups)*.22;
  if(rank<lostGroups&&t>=fallStart)return <FallenSoldier side={side} xy={route.contact} size={size} position={position} progress={(t-fallStart)/.13}/>;
  const retreatStart=.64+(position%4)*.035;
  const broken=retreat&&rank>=lostGroups&&t>=retreatStart;
  const base=travel(route.start,route.contact,retreat||rank<lostGroups?route.contact:route.end,t);
  if(!broken)return <Sprite side={side} naval={false} xy={base} size={size}/>;
  const scatter=smooth((t-retreatStart)/(1-retreatStart));
  const dx=route.end[0]-route.contact[0],dy=route.end[1]-route.contact[1];
  const length=Math.max(1,Math.hypot(dx,dy));
  const center=mix(route.contact,route.end,scatter);
  const bounded=(xy:XY):XY=>[Math.max(22,Math.min(738,xy[0])),Math.max(62,Math.min(402,xy[1]))];
  return <g>
    {position%2===0&&scatter>.03&&scatter<.98&&<g fill="#ccaf85" opacity={Math.sin(Math.PI*scatter)*.7}>
      {[0,1,2].map(i=><circle key={i} cx={center[0]-dx/length*(10+i*8)} cy={center[1]-dy/length*(10+i*8)} r={4+i*2}/>)}</g>}
    {[-1,1].map((direction,i)=>{
      const spread=scatter*(13+(position%3)*9)*direction;
      const offset=scatter*(i===0?8:-9);
      const xy=bounded([center[0]-dy/length*spread+dx/length*offset,center[1]+dx/length*spread+dy/length*offset]);
      return <Sprite key={i} side={side} naval={false} xy={xy} size={i===0?size*(1-.54*scatter):size*.46} opacity={i===0?1:smooth(scatter*3)}/>;
    })}
  </g>;
}

function Land({battle,t,index}:{battle:Battle;t:number;index:number}){
  const siege=battle.kind==="siege",defender=battle.defender??"B",attacker=defender==="B"?"R":"B";
  const captured=siege&&battle.winner===attacker;
  const jinju=index===6||index===9;
  const defenders:LandRoute[]=Array.from({length:7},(_,i)=>{
    const contact:XY=[270+i*37,214+Math.abs(i-3)*9];
    return {start:contact,contact,end:battle.winner===attacker?[190+i*61,340+(i%3)*20]:contact};
  });
  const attacking:LandRoute[]=Array.from({length:12},(_,i)=>{
    const angle=jinju?Math.PI+(i/11)*Math.PI:(i/12)*Math.PI*2;
    const start:XY=[380+Math.cos(angle)*285,220+Math.sin(angle)*160];
    const contact:XY=[380+Math.cos(angle)*154,220+Math.sin(angle)*97];
    return {start,contact,end:battle.winner===defender?start:[380+Math.cos(angle)*113,220+Math.sin(angle)*73]};
  });
  const lines=(side:Side):LandRoute[]=>Array.from({length:10},(_,i)=>{
    // The Chungju formation stays on the east bank throughout the retreat.
    if(index===1){
      const row=Math.floor(i/2);
      const column=i%2;
      const y=105+row*43;
      if(side==="B")return {
        start:[418+column*38-row*10,y],
        contact:[478+column*38,y],
        end:[432+column*38-row*8,y-row*3],
      };
      return {
        start:[651+column*43,y+32],
        contact:[576+column*38,y+8],
        end:[524+column*38,y],
      };
    }
    const blue=side==="B",y=85+Math.floor(i/2)*65;
    const start:XY=[blue?100+i%2*60:660-i%2*60,y];
    const contact:XY=[blue?320-i%2*38:440+i%2*38,y];
    const end:XY=battle.winner&&battle.winner!==side?[start[0]+(blue?-20:20),y+(i%3-1)*23]:[blue?360-i%2*35:400+i%2*35,y];
    return {start,contact,end};
  });
  const blueLine=lines("B"),redLine=lines("R");
  const formation=(side:Side,routes:LandRoute[],size:number)=>routes.map((route,i)=><LandUnit key={`${side}${i}`} side={side} route={route} size={size} position={i} count={routes.length} index={index} t={t} retreat={!!battle.winner&&battle.winner!==side}/>);
  const positionAt=(route:LandRoute)=>travel(route.start,route.contact,route.end,Math.min(t,.62));
  // A small fallen figure depicts combat damage where records do not resolve
  // an entire group of casualties. It is illustrative and never changes totals.
  const symbolicCasualties=(side:Side,routes:LandRoute[])=>{
    const loss=campaignLosses[index]?.[side];
    const knownGroups=loss?.unit==="명"?Math.round(routes.length*(1-loss.remaining/loss.initial)):0;
    if(t<.61||knownGroups>0||battle.winner===side)return null;
    return [2,Math.floor(routes.length/2)].map((i,n)=>{
      const start=.61+n*.13;
      const contact=routes[i].contact;
      return t>=start&&<FallenSoldier key={`${side}-fall-${i}`} side={side} position={i} xy={[contact[0]+(n?13:-13),contact[1]+17]} size={25} progress={(t-start)/.14}/>;
    });
  };
  return <>
    {siege?<>
      <FortressScene t={t} captured={captured}/>
      {jinju&&<text x="380" y="333" textAnchor="middle" fill="#24454a" stroke="#fff8e6" strokeWidth="3" paintOrder="stroke" fontWeight="900" fontSize="17">진주성 · 남강</text>}
      {symbolicCasualties(defender,defenders)}{symbolicCasualties(attacker,attacking)}
      {formation(defender,defenders,38)}{formation(attacker,attacking,41)}
      {attacking.filter((_,i)=>i%2===0).map((route,i)=>{const xy=positionAt(route),target=positionAt(defenders[i%defenders.length]);return <g key={i} opacity={1-smooth((t-.67)/.27)}><Volley from={xy} to={target} t={t} delay={i*.23}/><Volley from={target} to={xy} t={t} delay={i*.31}/><Impact xy={mix(xy,target,.52)} t={t} delay={i*.23}/></g>;})}
      {captured&&<FortressFire t={t}/>}
    </>:<>
      {symbolicCasualties("B",blueLine)}{symbolicCasualties("R",redLine)}
      {index===1&&<g fontSize="18" fontWeight="850" textAnchor="middle" paintOrder="stroke" strokeWidth="3" stroke="#edf6ed" fill="#24556b">
        <text x="304" y="99">남한강</text>
        <text x="135" y="320">달천</text>
        <text x="270" y="233" fill="#294838">탄금대</text>
        <text x="554" y="350" fill="#294838">충주</text>
      </g>}
      {formation("B",blueLine,index===1?38:46)}{formation("R",redLine,index===1?38:46)}
      {redLine.filter((_,i)=>i%2===0).map((route,i)=>{const xy=positionAt(route),target=positionAt(blueLine[i*2]);return <g key={i} opacity={1-smooth((t-.67)/.27)}><Volley from={xy} to={target} t={t} delay={i*.19}/><Impact xy={mix(xy,target,.5)} t={t} delay={i*.23}/></g>;})}
    </>}
  </>;
}
export function BattleControls({index,progress,onReplay,onPhase}:{index:number;progress:number;onReplay:()=>void;onPhase:(n:number)=>void}){
  const battle=battles[index];
  if(!battle)return null;
  const phase=progress<.23?0:progress<.62?1:2;
  return <div className={css.battlePhase} aria-label="전투 전개 애니메이션"><span>전투 개략 배치</span><strong>{battle.phases[phase]}</strong><div className={css.phaseSteps}>{battle.phases.map((label,i)=><button key={label} onClick={()=>onPhase(i)} aria-pressed={i===phase} title={label}>{i+1}</button>)}</div><button onClick={onReplay}>↻ 전투 재생</button></div>;
}
export function BattleOverlay({index,progress}:{index:number;progress:number}){
  const battle=battles[index];
  if(!battle)return null;
  const naval=["hansan","naval","strait"].includes(battle.kind);
  return <g>
      {naval?<Naval battle={battle} t={progress} index={index}/>:<Land battle={battle} t={progress} index={index}/>}
      {index===5&&<text x="380" y="64" fontSize="17" fontWeight="900" textAnchor="middle" fill="#24454a" stroke="#fff7dc" strokeWidth="3" paintOrder="stroke">한산도 앞바다</text>}
      {index===11&&<text x="380" y="64" fontSize="17" fontWeight="900" textAnchor="middle" fill="#24454a" stroke="#fff7dc" strokeWidth="3" paintOrder="stroke">울돌목</text>}
      <g transform="translate(16 15)"><rect width="228" height="34" rx="6" fill="#e2f2f8" stroke={colors.B} strokeWidth="2"/><text x="114" y="22" textAnchor="middle" fill="#235471" fontSize="15" fontWeight="800">{battle.blue}</text></g>
      <g transform="translate(516 15)"><rect width="228" height="34" rx="6" fill="#ffe3d7" stroke={colors.R} strokeWidth="2"/><text x="114" y="22" textAnchor="middle" fill="#943e2e" fontSize="15" fontWeight="800">{battle.red}</text></g>
  </g>;
}
