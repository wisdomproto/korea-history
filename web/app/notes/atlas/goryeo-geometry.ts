import {mapProject} from "@/lib/history-map";

export type XY=[number,number];
export const clamp=(n:number)=>Math.min(1,Math.max(0,n));
export function ease(t:number, start=0, end=1) {
  const u=clamp((t-start)/(end-start));
  return u*u*(3-2*u);
}
export const mix=([x,y]:XY,[u,v]:XY,t:number):XY=>[x+(u-x)*t,y+(v-y)*t];
export const project=(lon:number,lat:number)=>mapProject({lon,lat});
