import test from "node:test";
import assert from "node:assert/strict";
import {recordedLosses} from "../app/notes/atlas/historic-losses";

for(const [war,count] of [["imjin",13],["byungja",7]] as const){
  test(war+" 장면 사이에 누계가 이어지고 다시 재생해도 중복 집계하지 않는다",()=>{
    let previous=[0,0];
    for(let scene=0;scene<count;scene++){
      assert.deepEqual(recordedLosses(war,scene,0),previous);
      for(let step=1;step<=100;step++){
        const current=recordedLosses(war,scene,step/100);
        assert.ok(current.every((n,i)=>n>=previous[i]));
        previous=current;
      }
      assert.deepEqual(recordedLosses(war,scene,1),previous);
    }
  });
}
test("해전의 함선 감소와 인명 피해를 구분한다",()=>{
  assert.deepEqual(recordedLosses("imjin",4,1),recordedLosses("imjin",4,0));
  assert.deepEqual(recordedLosses("imjin",5,1),[1640,3000]);
  assert.deepEqual(recordedLosses("imjin",12,1),recordedLosses("imjin",9,1));
});
