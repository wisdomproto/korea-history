import assert from "node:assert/strict";
import test from "node:test";
import {places} from "../public/imjin/scenes";
import {mapProject} from "../lib/history-map";
import {boundary,pastOutlines,previousReach,reached,territoryAt} from "../app/notes/atlas/imjin-territory";
import {north,qingReach} from "../app/notes/atlas/byungja-front";
import {stages} from "../app/notes/atlas/byungja-stages";

function contains(outline:typeof reached[number],city:keyof typeof places){
  const [lon,lat]=places[city];
  const [x,y]=mapProject({lon,lat});
  let inside=false;
  for(const [i,[a,b]] of outline.entries()){
    const [c,d]=outline[(i+1)%outline.length];
    if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))inside=!inside;
  }
  return inside;
}

test("임진왜란 수복 순서에 맞춰 전선은 후퇴해도 평양과 한양의 침입 기록은 남는다",()=>{
  assert.equal(pastOutlines[0],"");
  for(const [city,index] of [["평양",7],["한양",9]] as const){
    assert.ok(contains(reached[index-1],city));
    assert.ok(!contains(reached[index],city));
    for(let i=index;i<reached.length;i++){
      assert.ok(previousReach(i).some(area=>contains(area,city)));
      assert.ok(pastOutlines[i].includes(boundary(reached[2])));
    }
  }
});

test("해전은 육상 범위를 늘리지 않고 정유재란 이전으로 되감으면 남원에 침입 흔적이 없다",()=>{
  for(let i=4;i<=7;i++)assert.equal(pastOutlines[i],pastOutlines[3]);
  assert.ok(contains(reached[10],"남원"));
  assert.ok(previousReach(12).some(area=>contains(area,"남원")));
  assert.ok(!previousReach(10).some(area=>contains(area,"남원")));
  assert.ok(!contains(reached[9],"남원"));
  assert.deepEqual(previousReach(0),[]);
});

test("전선 보간의 양 끝은 각 시기의 침입 범위와 일치한다",()=>{
  for(let i=1;i<reached.length;i++){
    const a=reached[i-1],b=reached[i];
    assert.equal(a.length,b.length);
    assert.deepEqual(territoryAt(a,b,0),a);
    assert.deepEqual(territoryAt(a,b,1),b);
  }
});

test("병자호란의 모든 진격로는 장면 이동 중에도 누적되고 항복 뒤까지 남는다",()=>{
  let last=qingReach(0,0);
  const check=(now:typeof last)=>{
    for(const key of Object.keys(now) as (keyof typeof now)[])assert.ok(now[key]>=last[key],key);
    last=now;
  };
  for(let i=0;i<stages.length;i++){
    if(i)for(let j=0;j<=50;j++)check(qingReach(i,0,i-1,j/50));
    for(let j=0;j<=50;j++)check(qingReach(i,j/50));
  }
  assert.deepEqual(last,{main:north.length-1,west:1,ssang:1,ridge:1,landing:2});
  assert.deepEqual(last,qingReach(5,1));
  assert.deepEqual(qingReach(1,0),{main:4,west:0,ssang:0,ridge:0,landing:0});
});

test("강화도 왕실 피란과 도하 전에는 청군의 섬 상륙을 표시하지 않는다",()=>{
  for(let i=0;i<5;i++)assert.equal(qingReach(i,1).landing,0);
  assert.equal(qingReach(5,0).landing,0);
  assert.ok(qingReach(5,.4).landing<1);
  assert.ok(qingReach(5,.5).landing>1);
  assert.equal(qingReach(5,1).landing,2);
});

test("청군 이동은 직전 시점에서 이어지며 되감으면 나중 경로가 사라진다",()=>{
  assert.deepEqual(qingReach(1,0,0,0,.5),qingReach(0,.5));
  assert.equal(qingReach(1,0,0,.5).main,3.5);
  assert.deepEqual(qingReach(1,0,0,1),qingReach(1,0));
  assert.deepEqual(qingReach(3,0,6,1),qingReach(3,0));
  assert.equal(qingReach(3,0).ridge,0);
  assert.equal(qingReach(3,0).landing,0);
});
