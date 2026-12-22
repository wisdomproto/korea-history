import test from "node:test";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {getAllNoteIds} from "../lib/notes";
import {pairs} from "../app/notes/lesson/board-pairs";
import {evidence} from "../app/notes/lesson/board-evidence";
import {topicSheets,type Page} from "../app/notes/lesson/board-pages";

test("Each overview has contrasting cues or the three-kingdom chronology",()=>{
  assert.deepEqual([...Object.keys(pairs),"s1-04"].sort(),getAllNoteIds().sort());
  for(const id of getAllNoteIds()){
    for(const item of evidence(id)){
      assert.ok(existsSync("public"+item.src),item.src);
      if(item.src.includes("/web"))assert.ok(item.source?.every(Boolean),id);
    }
  }
});

test("Continuous topics preserve local diagrams and have unique blank indices",()=>{
  const pages:Page[]=["역사서 (1/2)","역사서 (2/2)","유학"].map((title,i)=>({
    title,columns:[],answers:[String(i)],rows:[[[{text:String(i),blank:0}]]]
  }));
  const result=topicSheets(pages);
  assert.deepEqual(result.map(t=>t.title),["역사서","유학"]);
  assert.deepEqual(result[0].blocks.map(b=>b.start),[0,1]);
  assert.deepEqual(result[0].answers,["0","1"]);
  assert.deepEqual(result[0].rows.flat(2).map(p=>p.blank),[0,1]);
  assert.equal(result[1].rows[0][0][0].blank,0);
  assert.equal(pages[1].rows[0][0][0].blank,0);
});
