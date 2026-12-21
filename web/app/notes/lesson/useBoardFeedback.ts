import { useEffect } from "react";
import css from "./sarim.module.css";

import {playBlankSound} from "@/lib/sounds";
export function useBoardFeedback(quiz:boolean){
  useEffect(()=>{
    if(quiz)new Image().src="/board-spark.webp";
  },[quiz]);

  function feedback(target:SVGElement,opening:boolean){
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
      const {x,y,width,height}=target.getBoundingClientRect();
      const fx=document.createElement("span");
      fx.className=css.spark;
      fx.setAttribute("aria-hidden","true");
      fx.style.left=x+width/2+"px";
      fx.style.top=y+height/2+"px";
      fx.style.animationDirection=opening?"normal":"reverse";
      if(!opening)fx.style.width="94px";
      document.body.append(fx);
      setTimeout(()=>fx.remove(),420);
    }
    playBlankSound(opening);
  }
  return {feedback};
}
