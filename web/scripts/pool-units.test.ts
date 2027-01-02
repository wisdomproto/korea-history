import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { groupPoolConcepts } from "../lib/pool-units";
import type { PoolData } from "../lib/pool-notes";

const webRoot=path.resolve(__dirname,"..");
const index=JSON.parse(fs.readFileSync(path.join(webRoot,"lib/pool-index.json"),"utf8")) as Record<string,{id:string}>;
const civilStems=Object.keys(index).filter(stem=>/^(9급-(국가직|지방직)-공무원-|경찰공무원순경-|소방공무원|계리직-?공무원-|psat-)/.test(stem));
function load(stem:string):PoolData {
  return JSON.parse(gunzipSync(fs.readFileSync(path.join(webRoot,"public/exam-pools",index[stem].id+".gz"))).toString("utf8"));
}

test("all civil pools group every concept and its original learning material exactly once",()=>{
  assert.ok(civilStems.length>=178);
  for(const stem of civilStems){
    const pool=load(stem),units=groupPoolConcepts(pool);
    if (!pool.concepts.length) {
      assert.equal(pool.meta.questions,0,stem);
      assert.equal(units.length,0,stem);
      continue;
    }
    assert.ok(units.length>=2,stem);
    assert.ok(units.length<=15,stem);
    const concepts=units.flatMap(unit=>unit.concepts);
    assert.equal(concepts.length,pool.concepts.length,stem);
    assert.equal(new Set(concepts).size,pool.concepts.length,stem);
    for(const concept of pool.concepts)assert.ok(concepts.includes(concept),stem);
    assert.equal(units.reduce((sum,unit)=>sum+unit.drills,0),pool.concepts.flatMap(c=>c[1]).filter(note=>note[7]!=="summary").length,stem);
    for(const unit of units)assert.equal(unit.questions,new Set(unit.concepts.flatMap(c=>c[2].map(([p,n])=>`${p}:${n}`))).size);
  }
});

test("election law groups the high-frequency concepts into substantive units",()=>{
  const units=groupPoolConcepts(load("9급-국가직-공무원-공직선거법"));
  for(const [name,title] of [["득표율과 의석률","선거구와 의석 배분"],["선거운동","선거운동과 선거공보"],["기부행위","선거비용과 기부행위"],["선거쟁송","선거관리와 선거쟁송"]]){
    assert.equal(units.find(unit=>unit.concepts.some(c=>c[0]===name))?.title,title);
  }
});

test("applied mechanics has separate reactions, stresses, beams and truss units",()=>{
  const units=groupPoolConcepts(load("9급-국가직-공무원-응용역학개론"));
  for(const [name,title] of [["영률","단면의 성질과 응력·변형"],["단순보","보의 전단력·휨모멘트"],["평면 트러스","트러스와 정정·부정정구조"]]){
    assert.equal(units.find(unit=>unit.concepts.some(c=>c[0]===name))?.title,title);
  }
});
