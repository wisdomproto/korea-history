import test from "node:test";
import assert from "node:assert/strict";
import {historyNotices} from "../lib/history-notices";
import schedule from "../lib/history-schedule.json";
for (const r of schedule.rounds) test("announcement transitions "+r.round,()=>{
  function check(iso:string,offset:number,stage:string,available:number[]=[]){
    const time=new Date(Date.parse(iso)+offset);
    const item=historyNotices(time,available).find(n=>n.id==="history-"+r.round+"-"+stage);
    assert.ok(item,stage+" "+time.toISOString());
    if(stage==="ready")assert.equal(item.href,"/exam/"+r.round+"/1");
    else assert.ok(!item.href.startsWith("/exam/"));
  }
  check(r.start,-1,"soon"); check(r.start,0,"open"); check(r.end,0,"extra-soon");
  check(r.extra,-1,"extra-soon"); check(r.extra,0,"extra"); check(r.until,0,"study");
  const noon=r.date+"T12:00:00+09:00";
  check(noon,-1,"today");check(noon,0,"waiting");check(noon,0,"ready",[r.round]);
});
