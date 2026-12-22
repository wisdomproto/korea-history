import test from "node:test";
import assert from "node:assert/strict";
import {kingCards,plans} from "../lib/board-plans";
import {getAllNoteIds,getNoteById} from "../lib/notes";
import {getTopics} from "../lib/note-lesson";
import {noteEvents} from "../lib/atlas-navigation";
import {recordResult,streak} from "../lib/quiz-streak";
import {scenes,timelines} from "../app/notes/lesson/board-scenes";
import {heritageSources} from "../lib/heritage-photos";
import {atlasPlace} from "../lib/atlas-places";
import {existsSync} from "node:fs";

test("Every overview has a curated scene, valid map anchors and credited local images",()=>{
  assert.deepEqual(Object.keys(scenes).sort(),getAllNoteIds().sort());
  for(const [id,[title,,caption,slug,places=[]]] of Object.entries(scenes)){
    assert.ok(title&&caption,id);
    assert.ok(places.length<=4,id);
    for(const [key] of places){
      const point=atlasPlace(key);
      assert.ok(Number.isFinite(point.lat)&&Number.isFinite(point.lon),id);
    }
    if(timelines[id])assert.equal(timelines[id].length,plans[id][1].flatMap(g=>g[2]).length,id);
    if(!slug)continue;
    const source=heritageSources(new Map([[id,{id,title}]])).find(p=>p.key==="heritage-"+slug);
    assert.ok(source?.photo?.license&&source.photo.credit&&existsSync("public"+source.src),id);
  }
});

test("Board groups cover each recall term once and keep their local event targets",()=>{
  const ids=getAllNoteIds().filter(id=>id!=="s3-07"); // bespoke Sarim sheet
  assert.deepEqual(Object.keys(plans).sort(),ids.sort());
  for(const id of ids){
    const cards=id==="s1-04"?kingCards:getTopics(id).flatMap(t=>t.cards);
    const [,groups]=plans[id];
    assert.ok(groups.length>=2&&groups.length<=3,id);
    assert.ok(groups.every(([,seq,terms])=>typeof seq==="boolean"&&terms.length>0&&terms.length<=4),id);
    const terms=groups.flatMap(g=>g[2]);
    assert.deepEqual(terms.sort(),cards.map(c=>c.answer).sort(),id);
    const events=noteEvents(id);
    assert.ok(cards.every(c=>events.some(e=>e.id===c.event)),id);
    const html=getNoteById(id)!.content;
    for(const tag of ["details","table","div","tr","td"]) {
      const opens=html.match(new RegExp("<"+tag+"[ >]","g"))?.length??0;
      assert.equal(opens,html.split("</"+tag+">").length-1,id+" "+tag);
    }
    const text=html.replace(/<[^>]*>|[\s·.,()]/g,"");
    if(id!=="s1-04")for(const term of terms)assert.ok(text.includes(term.replace(/[\s·.,()]/g,"")),id+" "+term);
  }
});

test("A retry cannot increase or erase a run of first answers",()=>{
  const before=Object.getOwnPropertyDescriptor(globalThis,"sessionStorage");
  let value:string|null=null;
  Object.defineProperty(globalThis,"sessionStorage",{configurable:true,value:{
    setItem:(_:string,item:string)=>{value=item},getItem:()=>value
  }});
  try{
    assert.equal(streak(),0);
    recordResult("one",true);
    recordResult("one",false);
    assert.equal(streak(),1);
    recordResult("two",true);
    assert.equal(recordResult("three",true),3);
    assert.equal(streak(),3);
    recordResult("four",false);
    recordResult("four",true);
    assert.equal(streak(),0);
  } finally {
    if(before)Object.defineProperty(globalThis,"sessionStorage",before);
    else Reflect.deleteProperty(globalThis,"sessionStorage");
  }
});
