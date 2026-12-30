import test from "node:test";
import assert from "node:assert/strict";
import {lossesAt,lossRecords,benchmarks,campaignDate,strengthsAt,warCounters} from "../app/notes/atlas/war-counters";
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

test("지도에 표시된 기준일 내내 해당 진영의 기록값을 유지한다",()=>{
  for(const [date,blue,red] of benchmarks){
    for(const offset of [-43199999,0,43199999]){
      const values=strengthsAt(Date.parse(date)+offset);
      if(blue!==null)assert.equal(values[0],blue);
      if(red!==null)assert.equal(values[1],red);
    }
  }
  assert.deepEqual(warCounters(0,0).map(c=>c.strength),[96140,196680]);
  assert.deepEqual(warCounters(2,0).map(c=>c.strength),[221469,70000]);
  assert.deepEqual(warCounters(7,1).map(c=>c.strength),[932539,1130000]);
});
test("인천 상륙 후 서울 수복과 북진 사이에도 날짜에 맞춰 보간한다",()=>{
  const t=.32*2/7;
  assert.equal(campaignDate(3,t).toISOString().slice(0,10),"1950-09-30");
  assert.deepEqual(warCounters(3,t).map(c=>c.strength),[349331,60000]);
  const [blue,red]=strengthsAt(Date.parse("1950-09-22"));
  assert.ok(blue>221469&&blue<349331);
  assert.ok(red>60000&&red<70000);
});

test("사상자는 부분 기록을 합계에 중복 반영하지 않고 양측 기록에 맞는다",()=>{
  const at=(date:string)=>lossesAt(Date.parse(date));
  assert.equal(at("1951-12-31")[0],230411);
  assert.equal(at("1950-10-31")[1],200000+Math.round(10700*6.5/11));
  assert.ok(at("1950-11-24")[1]-at("1950-11-05")[1]<7000);
  assert.deepEqual(at("1953-07-27"),[733423,866000]);
  assert.deepEqual(lossRecords.filter(p=>p.source===4).map(p=>p.value),
    [10700,41400,49900,102900,187900]);
});
