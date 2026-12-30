import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {advances,fronts,northOf,parallelY,project,warFront} from "../app/notes/atlas/korean-war-front";
import {places,stages,type City} from "../app/notes/atlas/korean-war-stages";
import type {XY} from "../app/notes/atlas/goryeo-geometry";

const {division}=JSON.parse(readFileSync("public/korean-war/land.json","utf8")) as {division:XY[]};
function contains(polygon:XY[],[x,y]:XY){
  let inside=false;
  for(const [i,[a,b]] of polygon.entries()){
    const [c,d]=polygon[(i+1)%polygon.length];
    if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))inside=!inside;
  }
  return inside;
}
function occupied(index:number,t:number,city:City){
  const p=project(places[city]);
  const {beachhead,line}=warFront(index,t,division);
  if(beachhead&&Math.hypot((p[0]-beachhead.center[0])/beachhead.rx,(p[1]-beachhead.center[1])/beachhead.ry)<=1)return false;
  return contains(northOf(line),p);
}
function earlier(index:number,city:City){
  const point=project(places[city]);
  return point[1]>parallelY&&advances.slice(0,index).some(area=>contains(area,point));
}

test("전선은 다음 장면의 첫 지점으로 이어지고 정전 때 실제 군사분계선으로 바뀐다",()=>{
  assert.equal(fronts.length,stages.length+1);
  assert.equal(advances.length,stages.length);
  assert.ok(fronts[0].every(([,y])=>y===project([127,38])[1]));
  for(let i=1;i<stages.length;i++){
    const end=warFront(i-1,1,division).line;
    assert.deepEqual(end,warFront(i,0,division).line);
    assert.deepEqual(northOf(end),advances[i-1]);
  }
  assert.equal(warFront(7,.5,division).boundary,false);
  assert.deepEqual(warFront(7,.94,division).line,division);
});

test("낙동강 방어선은 부산·대구를 지키고 수복 이후에도 대전·광주의 침입 기록이 남는다",()=>{
  for(const city of ["대전","광주"] as const){
    assert.ok(occupied(1,1,city));
    assert.ok(!occupied(2,1,city));
    for(let i=2;i<stages.length;i++)assert.ok(earlier(i,city));
  }
  for(const city of ["대구","부산"] as const){
    for(const i of stages.keys()){
      assert.ok(!earlier(i,city));
      for(let j=0;j<=50;j++)assert.ok(!occupied(i,j/50,city),city);
    }
  }
});

test("인천 상륙으로 열린 지역은 주 전선이 오기 전에 수복되고 침입 기록은 유지된다",()=>{
  const port=project(places.인천);
  assert.ok(occupied(2,.2,"인천"));
  assert.ok(contains(northOf(warFront(2,.5,division).line),port));
  assert.ok(!occupied(2,.5,"인천"));
  assert.ok(earlier(2,"인천"));
  assert.equal(warFront(4,.75,division).beachhead,undefined);
});

test("서울 재수복과 정전 뒤에도 이남의 누적 범위가 남고 되감으면 훗날의 전선이 사라진다",()=>{
  assert.ok(!occupied(2,1,"서울"));
  assert.ok(occupied(5,1,"서울"));
  assert.ok(!occupied(6,1,"서울"));
  for(const i of [7,6,5,4,3,2,1])assert.ok(earlier(i,"서울"));
  assert.ok(!earlier(1,"대전"));
  assert.ok(!earlier(0,"서울"));
  assert.ok(!occupied(0,0,"서울"));
});

test("국군·유엔군 북진과 흥남 철수로 38선 이북이 누적 침입 지역에 들어가지 않는다",()=>{
  assert.ok(!occupied(3,1,"평양"));
  assert.ok(occupied(4,1,"평양"));
  for(const i of stages.keys()){
    for(const city of ["평양","흥남","원산","초산","철원"] as const)assert.ok(!earlier(i,city),city);
  }
});
