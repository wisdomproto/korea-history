import { MAP_WIDTH as W, MAP_HEIGHT as H, mapProject } from "@/lib/history-map";
import type { Snapshot } from "@/lib/study-regions";

type Props = {
  flat:boolean; scale:number; snapshot?:Snapshot|null;
  showBorders:boolean; territory?:string|null;
  coast?:string;
  failed?:boolean;
  frame?:{x:number;y:number;width:number;height:number};
};

const tiles=Array.from({length:72},(_,i)=>{
  const col=i%8,row=Math.floor(i/8);
  return {x:col*200,y:row*200,src:`/history-map/hd/${col}-${row}.webp`};
});

export function AtlasBase({flat,scale,snapshot,showBorders,territory,coast,failed,frame}:Props){
  const st=(n:number)=>n*scale;
  return <>
        <defs>{!coast&&<mask id="atlas-land-mask"><image href="/history-map/east-asia-land-mask.png" width={W} height={H}/></mask>}<pattern id="atlas-strategy-paper" width="31" height="29" patternUnits="userSpaceOnUse"><path d="M2 9l5 -2M19 22l4 -2M24 5l2 1" stroke="#554725" strokeWidth="1" opacity=".17"/><circle cx="14" cy="13" r="1" fill="#fff5d0" opacity=".45"/></pattern><filter id="atlas-label-shadow"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#112927" floodOpacity=".9"/></filter></defs>
        {coast&&<defs>
          <path id="shore" d={coast} fillRule="evenodd" clipRule="evenodd" strokeLinejoin="round"/>
          <clipPath id="land"><use href="#shore" clipRule="evenodd"/></clipPath>
        </defs>}
        {flat&&!failed?<g>
          <rect width={W} height={H} fill="#2c5e76"/>
          <image href="/history-map/hd/water.webp" width={W} height={H}/>
          <image href="/history-map/hd/waves.svg" width={W} height={H}/>
          {coast?<use href="#shore" fill="#e7dab0" fillRule="evenodd" stroke="#e0ce91" strokeWidth={st(6)}/>:<rect width={W} height={H} mask="url(#atlas-land-mask)" fill="#e7dab0"/>}
        </g>:<image href={!flat?"/history-map/east-asia-relief.webp":"/history-map/east-asia-strategy.webp"} width={W} height={H}/>}
        {!flat&&frame&&scale<.65&&tiles.map(({x,y,src})=>
          x<frame.x+frame.width&&y<frame.y+frame.height&&x+200>frame.x&&y+200>frame.y?
          <image key={src} href={src} x={x} y={y} width={200.08} height={Math.min(200,H-y)+.08} preserveAspectRatio="none"/>:null)}
        <g opacity={flat ? ".08" : ".16"} stroke="#dbe4dc" fill="none" strokeWidth={st(1)}>{[120,125,130,135].map(lon=>{const[x]=mapProject({lon,lat:40});return <path key={lon} d={`M${x} 0V${H}`}/>;})}{[35,40,45].map(lat=>{const[,y]=mapProject({lon:125,lat});return <path key={lat} d={`M0 ${y}H${W}`}/>;})}</g>
        {showBorders&&snapshot&&<g mask={coast?undefined:"url(#atlas-land-mask)"} clipPath={coast?"url(#land)":undefined}>{snapshot.features.map(b=><g key={b.name} pointerEvents="none">
          <path d={b.d} fill={b.color} fillOpacity={territory===b.name ? .8 : territory ? .24 : flat ? .72 : .59} stroke={flat ? b.color : "#604530"} strokeOpacity={flat ? ".8" : ".9"} strokeWidth={st(flat ? 5 : 2.6)} strokeLinejoin="round" fillRule="evenodd" />
          {flat && <><path d={b.d} fill="url(#atlas-strategy-paper)" fillRule="evenodd" stroke="#f7e7b6" strokeOpacity=".85" strokeWidth={st(4.4)} strokeLinejoin="round"/><path d={b.d} fill="none" stroke={territory===b.name?"#fff0be":"#4c4737"} strokeWidth={st(2)} strokeLinejoin="round"/></>}
        </g>)}</g>}
        {flat&&(coast?<g pointerEvents="none">
          <use href="#shore" fill="none" stroke="#283f37" strokeWidth={st(3.8)} strokeLinejoin="round"/>
          <image href="/history-map/hd/hills.svg" width={W} height={H} clipPath="url(#land)"/>
        </g>:failed&&<image href="/history-map/east-asia-strategy-coast.png" width={W} height={H} pointerEvents="none"/>)}
  </>;
}
