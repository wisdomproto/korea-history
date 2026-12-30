import test from "node:test";
import assert from "node:assert/strict";
import {estimatedLosses,lossPlan,reports} from "../app/notes/atlas/historic-losses";

for(const [war,count] of [["imjin",13],["byungja",7]] as const){
  test(war+" 이동과 교전 중 양측 누계가 이어지며 재생 속도와 반복에 무관하다",()=>{
    assert.equal(lossPlan[war].length,count);
    let previous:readonly number[]=[0,0];
    for(let scene=0;scene<count;scene++){
      const start=previous;
      assert.deepEqual(estimatedLosses(war,scene,0,0),previous);
      for(let i=1;i<=200;i++){
        const progress=Math.max(0,(i-100)/100);
        const travel=Math.min(1,i/100);
        const current=estimatedLosses(war,scene,progress,travel);
        assert.ok(current.every((n,side)=>Number.isInteger(n)&&n>=previous[side]));
        previous=current;
      }
      assert.ok(previous.every((n,side)=>n>start[side]));
      assert.deepEqual(estimatedLosses(war,scene,1,1),previous);
      assert.deepEqual(estimatedLosses(war,scene,0,0),start);
    }
  });
  test(war+" 전투별 참고 기록을 누계에 이중 합산하지 않는다",()=>{
    for(const [scene,blue,red] of reports[war]){
      const {action}=lossPlan[war][scene];
      const atStart=estimatedLosses(war,scene,0,1);
      const atEnd=estimatedLosses(war,scene,1,1);
      assert.ok(action[0]>=blue&&action[1]>=red);
      assert.deepEqual(atEnd.map((v,i)=>v-atStart[i]),action);
    }
  });
}
test("한산도 포격과 쌍령의 대열 붕괴 때 피해 증가 속도가 빨라진다",()=>{
  for(const [war,scene,side] of [["imjin",5,1],["byungja",3,0],["byungja",4,1]] as const){
    const at=(t:number)=>estimatedLosses(war,scene,t,1)[side];
    assert.ok(at(.2)>at(0));
    assert.ok(at(.8)-at(.6)>at(.2)-at(0));
    assert.ok(at(1)>at(.8));
  }
});
test("임진왜란 시기별 규모를 유지하고 명량과 노량 사이의 육전 피해를 분리한다",()=>{
  assert.deepEqual(estimatedLosses("imjin",9,1,1),[75000,88000]);
  assert.deepEqual(estimatedLosses("imjin",12,1,1),[153700,117000]);
  const start=estimatedLosses("imjin",12,0,0);
  const arriving=estimatedLosses("imjin",12,0,.5);
  const arrived=estimatedLosses("imjin",12,0,1);
  assert.ok(start[0]<arriving[0]&&arriving[0]<arrived[0]);
  assert.equal(estimatedLosses("imjin",12,1,1)[0]-arrived[0],900);
});
test("삼전도 이동 중 김화 전투까지 반영하고 항복 때 누계를 고정한다",()=>{
  const final=estimatedLosses("byungja",6,0,1);
  assert.ok(final.every((n,i)=>n>estimatedLosses("byungja",5,1,1)[i]));
  assert.deepEqual(estimatedLosses("byungja",6,1,1),final);
});
