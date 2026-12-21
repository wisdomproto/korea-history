"use client";

const storageKey="notes.board.sound";
let audio:AudioContext|undefined;
let enabled=true;
const listeners=new Set<()=>void>();

export function soundEnabled(){
  try {return localStorage.getItem(storageKey)!=="off"} catch {return enabled}
}
export function watchSound(listener:()=>void){
  listeners.add(listener);
  window.addEventListener("storage",listener);
  return ()=>{listeners.delete(listener);window.removeEventListener("storage",listener)};
}
export function toggleSound(){
  enabled=!soundEnabled();
  try {localStorage.setItem(storageKey,enabled?"on":"off")} catch {}
  listeners.forEach(fn=>fn());
  if(enabled)chime([784,1047]);
}

function chime(notes:number[],spacing=.048,duration=.22,volume=.065){
  if(typeof window==="undefined"||!soundEnabled()||!window.AudioContext)return;
  try {
    const ctx=audio??=new AudioContext();
    if(ctx.state==="suspended")void ctx.resume().catch(()=>{});
    notes.forEach((hz,i)=>{
      const start=ctx.currentTime+i*spacing;
      const tone=ctx.createOscillator(),gain=ctx.createGain();
      tone.frequency.value=hz;
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(volume,start+.006);
      gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
      tone.connect(gain).connect(ctx.destination);
      tone.start(start);
      tone.stop(start+duration+.01);
    });
  } catch { /* Audio can be blocked in webviews. */ }
}
export const playSelectSound=()=>chime([740],0,.085);
export const playCorrectSound=(bonus=false)=>chime(bonus?[523,659,784,1047,1319,1568,2093]:[523,659,784,1047,1568],.072,.38,.09);
export const playWrongSound=()=>chime([392,294,247],.085,.22,.085);
export const playMarkSound=()=>chime([988,1319],.055);
export const playRetrySound=()=>chime([440,660],.065);
export const playNextSound=()=>chime([523,784],.035,.12);
export const playBlankSound=(opening:boolean)=>opening?chime([659,988]):chime([523,392],.048,.13);
