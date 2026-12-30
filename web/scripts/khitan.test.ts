import assert from "node:assert/strict";
import test from "node:test";
import {khitanCounters, khitanSceneFor, stages} from "../app/notes/atlas/khitan-stages";
import {position, six, sites} from "../app/notes/atlas/khitan-geography";
import {noteTarget} from "../lib/atlas-navigation";

test("고려 연대표에서 같은 사건을 공유하는 장면까지 복원한다",()=>{
  for(const [i,stage] of stages.entries()){
    const {event,year}=noteTarget("s2-03",stage.event);
    assert.equal(event?.id,stage.event);
    assert.equal(year,parseInt(stage.date));
    assert.equal(khitanSceneFor(event?.id,i),i);
  }
  assert.equal(stages[khitanSceneFor("guiju",-1)].id,"guiju");
  assert.equal(stages[khitanSceneFor("n203-1018",8)].id,"ambush");
  assert.equal(khitanSceneFor(undefined,-1),-1);
  assert.equal(khitanSceneFor("goryeo",0),-1);
});

test("전선은 직전 장면에서 이어지고 흥화진 수공과 귀주대첩은 서로 다른 위치다",()=>{
  for(const [i,stage] of stages.entries()){
    if(i)assert.deepEqual(position(i,0).front,position(i-1,1).front);
    const {target,labels,front}=position(i,.5);
    if(stage.id==="talks")assert.deepEqual(new Set(labels),new Set(six));
    if(stage.id==="ambush"){
      assert.equal(target,"흥화진");
      assert.ok(front[0]>sites.흥화진[0]);
    }
    if(stage.id==="guiju")assert.equal(target,"귀주");
    for(let j=0;j<=100;j++){
      const p=position(i,j/100);
      assert.ok([...p.center,...p.front,p.span].every(Number.isFinite));
      assert.ok(p.span>0);
    }
  }
});

test("기록상 동원 규모는 침입별로 적용하고 사상자는 전 차수에 걸쳐 누적한다",()=>{
  let last=khitanCounters(0,0);
  assert.deepEqual(last.map(s=>s.loss),[0,0]);
  const anchors=[[undefined,undefined],[300000,400000],[208300,100000]];
  for(const [i,stage] of stages.entries()){
    const initial=khitanCounters(i,0);
    if(stages[i-1]?.invasion===stage.invasion)assert.deepEqual(initial,last);
    else assert.deepEqual(initial.map(s=>s.strength),anchors[stage.invasion-1]);
    assert.deepEqual(initial.map(s=>s.loss),last.map(s=>s.loss));
    for(let j=1;j<=100;j++){
      const current=khitanCounters(i,j/100);
      for(const side of [0,1]){
        const {loss,strength}=current[side];
        assert.ok(loss>=last[side].loss);
        if(stage.invasion===1)assert.equal(strength,undefined);
        else assert.ok(strength&&strength>0);
      }
      last=current;
    }
    if(stage.id==="talks")assert.deepEqual(last,initial);
    if(stage.id==="guiju"){
      const lost=last[1].loss-initial[1].loss;
      assert.ok(lost<initial[1].strength!-last[1].strength!);
    }
  }
});
