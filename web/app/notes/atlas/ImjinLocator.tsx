import {useLayoutEffect,useMemo,useRef,useState} from "react";
import type {coastWindows} from "@/lib/atlas-coast";
import type {XY} from "./goryeo-geometry";
import {locator,makeOverview,paintHistory} from "./campaign-overview";
import {boundary,pastOutlines} from "./imjin-territory";
import css from "./campaign-film.module.css";

type Props={
  coastFor:ReturnType<typeof coastWindows>|undefined;
  provinces:{d:string}[];
  index:number;
  camera:{x:number;y:number;width:number;height:number};
  occupied:XY[];
};

export default function ImjinLocator({coastFor,provinces,index,camera,occupied}:Props){
  const ref=useRef<HTMLCanvasElement>(null);
  const [view,setView]=useState({compact:false,aspect:1});
  const chart=useMemo(()=>{
    if(!coastFor)return;
    const coast=new Path2D(coastFor(0,300,1600,1400));
    const map=makeOverview(coast,provinces.map(p=>new Path2D(p.d)),[],"joseon");
    return {map,past:pastOutlines.map(d=>new Path2D(d))};
  },[coastFor,provinces]);
  useLayoutEffect(()=>{
    const el=ref.current!;
    const viewport=el.parentElement!;
    const resize=()=>{
      if(viewport.clientHeight&&viewport.clientWidth){
        setView({compact:el.clientWidth<100,aspect:viewport.clientWidth/viewport.clientHeight});
      }
    };
    resize();
    const observer=new ResizeObserver(resize);
    observer.observe(viewport);
    return ()=>observer.disconnect();
  },[]);
  useLayoutEffect(()=>{
    const el=ref.current;
    if(!chart||!el)return;
    const {clientWidth:w,clientHeight:h}=el;
    const ratio=Math.min(2,window.devicePixelRatio);
    if(el.width!==Math.round(w*ratio)||el.height!==Math.round(h*ratio)){
      el.width=Math.round(w*ratio);el.height=Math.round(h*ratio);
    }
    const c=el.getContext("2d")!;
    c.setTransform(ratio,0,0,ratio,0,0);
    c.clearRect(0,0,w,h);
    const {map,past}=chart;
    const {x,y,width,height}=camera;
    // SVG's default xMidYMid meet exposes extra terrain on its longer axis.
    const visibleWidth=Math.max(width,height*view.aspect);
    locator(c,map,(small,scale)=>{
      paintHistory(small,map,past[index],scale,true);
      small.fillStyle="#e9583e";
      small.fill(new Path2D(boundary(occupied)));
    },view.compact,[x+width/2,y+height/2],[visibleWidth,visibleWidth/view.aspect],w);
  },[camera,chart,index,occupied,view]);
  return <canvas ref={ref} className={css.locator} role="img" aria-label="일본군의 현재 전선, 누적 침입 지역과 지금 보고 있는 위치"/>;
}
