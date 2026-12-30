import assert from "node:assert/strict";
import test from "node:test";
import {noteEvents,noteTarget} from "../lib/atlas-navigation";
import {mongolCounters,mongolSceneFor,stages} from "../app/notes/atlas/mongol-stages";
import {position,sites} from "../app/notes/atlas/mongol-geography";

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
