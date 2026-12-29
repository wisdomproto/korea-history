import test from "node:test";
import assert from "node:assert/strict";
import {warCounters} from "../app/notes/atlas/war-counters";
import {stages} from "../app/notes/atlas/korean-war-stages";

test("전황 전환 시 병력이 이어지고 양측 사상자는 정전까지 누적된다",()=>{
  let prev=warCounters(0,0);
  assert.deepEqual(prev.map(c=>c.loss),[0,0]);
  for(let i=0;i<stages.length;i++){
    const start=warCounters(i,0);
    assert.deepEqual(start.map(c=>[c.strength,c.loss]),prev.map(c=>[c.strength,c.loss]));
    for(let j=1;j<=100;j++){
      const now=warCounters(i,j/100);
      for(const side of [0,1]){
        assert.ok(now[side].strength>0);
        assert.ok(now[side].loss>=prev[side].loss);
      }
      prev=now;
    }
  }
  assert.deepEqual(prev.map(c=>c.loss),[733423,866000]);
  assert.deepEqual(warCounters(7,.68),prev);
});
test("인천 상륙 뒤 북한군 감소와 중국군 참전 뒤 증가를 반영한다",()=>{
  assert.ok(warCounters(2,1)[1].strength<warCounters(2,0)[1].strength);
  assert.ok(warCounters(4,1)[1].strength>warCounters(4,0)[1].strength);
});
