import test from "node:test";
import assert from "node:assert/strict";
import {countsFor} from "../lib/answer-counts";
import {POST} from "../app/api/study/stats/route";

test("a read doesn't create an object, first vote stores counts only",async()=>{
  const calls:RequestInit[]=[];
  const store=async(init:RequestInit)=>{
    calls.push(init);
    return new Response(null,{status:init.method==="GET"?404:200});
  };
  assert.deepEqual(await countsFor(store),[0,0,0,0,0]);
  assert.equal(calls.length,1);
  assert.deepEqual(await countsFor(store,3),[0,0,1,0,0]);
  assert.equal(calls[2].body,"[0,0,1,0,0]");
  assert.equal(new Headers(calls[2].headers).get("if-none-match"),"*");
});
test("a concurrent update is never overwritten",async()=>{
  let n=0;
  const counts=await countsFor(async init=>{
    if(init.method==="GET")return Response.json([n,0,0,0,0],{headers:{etag:'"v'+n+'"'}});
    assert.equal(new Headers(init.headers).get("if-match"),'"v'+n+'"');
    return new Response(null,{status:n++===0?412:200});
  },5);
  assert.deepEqual(counts,[1,0,0,0,1]);
});
test("bad data and out-of-range answers never overwrite counters",async()=>{
  const store=async(init:RequestInit)=>{
    assert.equal(init.method,"GET");
    return Response.json([1,-1,0,0,0]);
  };
  await assert.rejects(countsFor(store,1),/Invalid counters/);
  await assert.rejects(countsFor(store,6),/Invalid choice/);
});
test("a submission requires consent, same origin and a valid choice",async()=>{
  const send=(consent:boolean,choice:number,origin="https://site.test")=>POST(new Request("https://site.test/api/study/stats",{
    method:"POST",headers:{origin,"content-type":"application/json"},body:JSON.stringify({id:81036,consent,choice})
  }));
  assert.equal((await send(false,1)).status,400);
  assert.equal((await send(true,1,"https://other.test")).status,403);
  assert.equal((await send(true,0)).status,400);
});
