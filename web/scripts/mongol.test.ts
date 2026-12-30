import assert from "node:assert/strict";
import test from "node:test";
import {noteEvents,noteTarget} from "../lib/atlas-navigation";
import {mongolCounters,mongolSceneFor,stages} from "../app/notes/atlas/mongol-stages";
import {position,sites} from "../app/notes/atlas/mongol-geography";
import {advances,controlAt,fieldAt,movingFront,reached} from "../app/notes/atlas/mongol-front";

const sceneIndex=(id:typeof stages[number]["id"])=>stages.findIndex(s=>s.id===id);

test("철수한 뒤에도 그 시점까지 침입을 겪은 지역이 누적되고, 되감으면 이후 침입은 사라진다",()=>{
  const waves=(id:typeof stages[number]["id"],t:number)=>
    [...new Set(advances.slice(0,reached(sceneIndex(id),t)).map(a=>a.front.wave))];
  assert.deepEqual(waves("jeju",1),[1,2,3,4,5,6]);
  assert.deepEqual(waves("transfer",.5),[1]);
  assert.equal(fieldAt(sceneIndex("transfer"),.5),undefined);
  assert.deepEqual(waves("blocks",0),[1,2]);
  assert.deepEqual(waves("coast",0),[1,2,3]);
  assert.equal(reached(sceneIndex("peace"),1),reached(sceneIndex("jeju"),.9));
  let before=0;
  for(const [index] of stages.entries())for(let step=0;step<=100;step++){
    const now=reached(index,step/100);
    assert.ok(now>=before);
    before=now;
  }
});

test("같은 침입의 장면 전환은 끊기지 않고, 차수가 바뀌면 전선이 북상한 뒤 다시 남하한다",()=>{
  for(const [index] of stages.entries()){
    if(!index)continue;
    for(const t of [.24,1]){
      assert.deepEqual(movingFront(index,0,index-1,0,t),fieldAt(index-1,t));
      assert.deepEqual(movingFront(index,0,index-1,1,t),fieldAt(index,0));
    }
  }
  for(const id of ["capital","pagoda","peace"] as const){
    const index=sceneIndex(id);
    let last=fieldAt(index-1,1)!;
    for(let step=1;step<=100;step++){
      const current=movingFront(index,0,index-1,step/100)!;
      assert.equal(current.opacity,1);
      assert.equal(current.wave,last.wave);
      assert.ok(Math.hypot(current.head[0]-last.head[0],current.head[1]-last.head[1])<10);
      last=current;
    }
  }
  for(const id of ["blocks","coast","chungju","sangju"] as const){
    const index=sceneIndex(id);
    const path=[0,.25,.48,.75,1].map(p=>movingFront(index,0,index-1,p)!);
    assert.ok(path[0].head[1]>path[1].head[1]&&path[1].head[1]>path[2].head[1]);
    assert.ok(path[2].head[1]<path[3].head[1]&&path[3].head[1]<path[4].head[1]);
    assert.equal(path[2].opacity,0);
    assert.equal(path[0].wave+1,path[4].wave);
  }
});

test("화주와 서경의 직할지는 삼별초 항쟁 중에도 남고 제주도는 항쟁 종결 뒤에만 전환된다",()=>{
  const get=(id:typeof stages[number]["id"],t=1)=>controlAt(sceneIndex(id),t);
  assert.equal(get("sangju").ssangseong,0);
  assert.equal(get("peace").ssangseong,1);
  assert.equal(get("peace").dongnyeong,0);
  assert.equal(get("restore").dongnyeong,1);
  for(const id of ["jindo","escape","jeju"] as const){
    const inBattle=get(id,.5);
    assert.deepEqual([inBattle.ssangseong,inBattle.dongnyeong,inBattle.tamna],[1,1,0]);
  }
  assert.equal(get("escape").jeju,1);
  assert.equal(get("jeju").jeju,0);
  assert.equal(get("jeju").tamna,1);
});

test("고려 대몽 항쟁 연대표와 전황 복귀 주소가 같은 장면을 가리킨다",()=>{
  for(const [index,stage] of stages.entries()){
    for(const event of stage.events){
      const target=noteTarget("s2-06",event);
      assert.equal(target.event?.id,event);
      assert.ok(stage.date.includes(String(target.year)));
      assert.equal(mongolSceneFor(event,index),index);
    }
  }
  for(const e of noteEvents("s2-04").filter(e=>e.year>=1231&&e.year<=1270)){
    assert.ok(mongolSceneFor(e.id,-1)>=0);
  }
  assert.equal(mongolSceneFor("n204-1231",-1),0);
  assert.equal(mongolSceneFor("n204-1231",1),1);
  assert.equal(mongolSceneFor("guiju",0),-1);
  assert.equal(mongolSceneFor(undefined,0),-1);
});

test("주요 거점과 천도·환도·삼별초 항로를 전황과 맞춘다",()=>{
  const scene=(id:string,t:number)=>position(stages.findIndex(s=>s.id===id),t);
  assert.deepEqual(scene("transfer",0).head,sites.개경);
  assert.deepEqual(scene("transfer",1).head,sites.강화도);
  assert.deepEqual(scene("restore",1).head,sites.개경);
  assert.deepEqual(scene("cheoin",.5).head,sites.처인성);
  assert.deepEqual(scene("chungju",.5).head,sites.충주성);
  assert.ok(scene("jindo",1).head[1]>scene("jindo",0).head[1]);
  assert.ok(scene("escape",1).head[1]>sites.용장성[1]);
  assert.deepEqual(scene("jeju",1).head,sites.항파두리성);
  for(const [index] of stages.entries())for(let step=0;step<=100;step++){
    const {head,center,span}=position(index,step/100);
    assert.ok([...head,...center,span].every(Number.isFinite)&&span>0);
  }
});

test("전쟁별 군인 피해는 교전에서만 증가하며 민간인 포로와 별도로 집계된다",()=>{
  let losses=[0,0];
  for(const [index,stage] of stages.entries()){
    if(stage.resistance!==stages[index-1]?.resistance)losses=[0,0];
    const prior=mongolCounters(index,0,0);
    if(stage.forces&&stages[index-1]?.forces){
      assert.deepEqual(prior,mongolCounters(index-1,1));
    }
    assert.deepEqual(prior.map(c=>c.loss),losses);
    if(stage.id==="jeju")assert.equal(mongolCounters(index,0)[0].strength,10000);
    for(let j=0;j<=100;j++){
      const stats=mongolCounters(index,j/100);
      stats.forEach(({strength,loss},k)=>{
        if(stage.forces)assert.ok(strength!==undefined&&strength>=0);
        else assert.equal(strength,undefined);
        assert.ok(loss>=losses[k]);
        if(!stage.combat)assert.equal(loss,losses[k]);
        losses[k]=loss;
      });
    }
    assert.deepEqual(losses,prior.map((c,k)=>c.loss+(stage.losses?.[k]??0)));
  }
  assert.deepEqual(losses,[1530,2070]);
});
