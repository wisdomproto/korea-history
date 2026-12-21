import test from "node:test";
import assert from "node:assert/strict";
import {planFor,divide,lead,words} from "../app/notes/lesson/diagram-plan";
import type {Page,Piece} from "../app/notes/lesson/board-pages";
import {pathsFor} from "../app/notes/lesson/opening-paths";

const page=(columns:string[],title="",n=2):Page=>({
  columns,title,answers:[],
  rows:Array.from({length:n},()=>Array.from({length:columns.length||1},()=>[{text:"시험"}]))
});

test("The relationship between fields determines how a sheet is read",()=>{
  assert.equal(planFor(page(["구분","훈구파","사림파"])).kind,"compare");
  assert.equal(planFor(page(["시기","분화","계기"])).kind,"split");
  assert.equal(planFor(page(["왕","재위","업적"])).kind,"time");
  assert.equal(planFor(page(["키워드","설명"])).kind,"pairs");
  assert.deepEqual(planFor(page(["정책","내용","목적"])),{kind:"fan",effect:2});
  assert.equal(planFor(page([],"세종 (재위 1418~1450) (2/2)",1)).kind,"story");
  const plan=planFor(page([],"태종 이방원 (재위 1400~1418)",8));
  assert.equal(plan.kind,"crown");
  assert.deepEqual(plan.reign.arms.flatMap(([, ...ids])=>ids).sort(),[1,2,3,4,5,6,7]);
  assert.equal(pathsFor("s1-11",16,"발해의 고분")?.length,2);
});

test("Flow breaks never duplicate or divide a quiz answer, image or source link",()=>{
  const term={text:"왕권 강화",blank:0};
  const link={text:"자료 → 원문",href:"/notes/atlas"};
  const image={text:"도식",image:"map.webp"};
  const row:Piece[]=[{text:"목표: "},term,{text:" → "},link,image];
  const [head,body]=lead(row);
  assert.equal(words(head),"목표");
  const nodes=divide(body,/→/);
  assert.equal(nodes.length,2);
  assert.deepEqual(nodes.flat().filter(p=>p.blank!==undefined||p.href||p.image),[term,link,image]);
});
