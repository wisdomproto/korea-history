"use client";
import { NotebookBuddy } from "./HomeIcons";
import {useSyncExternalStore} from "react";
import {soundEnabled,toggleSound,watchSound} from "@/lib/sounds";
import {streak,subscribeRun} from "@/lib/quiz-streak";
import styles from "./study-game.module.css";

const icons=["correct","wrong","crown","star","book","scroll","brush","next","noti","retry","bell","silent"] as const;
export function GameIcon({name,size=26}:{name:typeof icons[number];size?:number}){
  if (name === "noti") return (
    <span aria-hidden="true" style={{display:"inline-block", width:size, maxWidth:"100%", flexShrink:0}}>
      <NotebookBuddy compact />
    </span>
  );
  const i=icons.indexOf(name);
  return <span aria-hidden="true" className={styles.icon} style={{
    width:size,backgroundPosition:(i%4*100/3)+"% "+Math.floor(i/4)*50+"%"
  }}/>;
}

export function SoundSwitch(){
  const enabled=useSyncExternalStore(watchSound,soundEnabled,()=>true);
  return <button type="button" className={styles.sound} aria-pressed={enabled} aria-label="효과음"
    onClick={toggleSound}><GameIcon name={enabled?"bell":"silent"} size={23}/> 효과음 {enabled?"켬":"끔"}</button>;
}

export function Combo(){
  const count=useSyncExternalStore(subscribeRun,streak,()=>0);
  return <span className={styles.combo} title="이 탭에서 처음 채점한 문제만 연속 정답에 반영돼요">
    <GameIcon name={count>=3?"crown":"noti"} size={34}/>
    <span>연속 정답 <b key={count}>{count}</b></span>
  </span>;
}

export function Verdict({right,choice,answer,acceptedAnswers,points,animate,run}:{run:number|null;right:boolean;choice:number;answer:number;acceptedAnswers?:number[];points?:number;animate:boolean}){
  return <div role="status" className={styles.result} data-win={right} data-play={animate}>
    <span className={styles.medal}><NotebookBuddy mood={right?"win":"retry"}/></span>
    <div><strong>{right?(run&&run>1?run+"연속 정답!":"정답!"):"오답"}</strong>
      <p>{right?choice+"번을 정확히 골랐어요.":"내 선택 "+choice+"번　·　정답 "+(acceptedAnswers??[answer]).join("·")+"번"}</p>
    </div>
    {right&&!!points&&<b><GameIcon name={run&&run%3===0?"crown":"star"} size={34}/>{run?"+":""}{points}점</b>}
  </div>;
}
