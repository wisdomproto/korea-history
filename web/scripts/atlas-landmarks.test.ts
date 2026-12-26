import test from "node:test";
import assert from "node:assert/strict";
import {landmarksAt,siteKinds} from "../lib/atlas-landmarks";
import {getStudySources} from "../lib/study-sources";
import {isVisualSource} from "../lib/source-types";
import {mountainRanges,watercourses} from "../lib/study-regions";
import {getQuestion} from "../lib/data";

test("atlas figures use the reviewed question and stay within the scan width",()=>{
  const all=landmarksAt(2026);
  assert.equal(all.find(s=>s.name==="백두산정계비")?.image?.[1],"s5-04-1");
  const figures=all.flatMap(s=>s.evidence?.figure?[s.evidence.figure]:[]);
  assert.ok(figures.length>=10);
  for(const {id,src,box} of figures){
    assert.equal(getQuestion(Math.floor(id/1000),id%1000)?.question.imageUrl,src);
    const [x,y,w,h]=box.split(" ").map(Number);
    assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=430);
  }
});

test("map sites follow foundations, renaming, loss and relocation",()=>{
  const names=(y:number)=>landmarksAt(y).map(s=>s.name);
  assert.ok(!names(413).includes("광개토왕릉비"));
  assert.ok(names(414).includes("광개토왕릉비"));
  assert.ok(!names(560).includes("창녕 진흥왕 척경비"));
  assert.equal(landmarksAt(561).find(s=>s.name==="창녕 진흥왕 척경비")?.photos.length,3);
  assert.ok(names(1237).includes("황룡사"));
  assert.ok(names(1238).includes("황룡사지"));
  assert.ok(!landmarksAt(1542).some(s=>s.kind==="서원"));
  assert.ok(names(1543).includes("백운동서원"));
  assert.ok(names(1550).includes("소수서원"));
  assert.ok(!names(1550).includes("백운동서원"));
  assert.ok(names(1972).includes("북한산 진흥왕 순수비 터"));
});
test("landmark catalog has unique references, map coordinates and credited photos",()=>{
  const all=landmarksAt(2026);
  assert.ok(all.length>=200);
  assert.equal(new Set(all.map(s=>s.ref)).size,all.length);
  assert.deepEqual(new Set(all.map(s=>s.kind)),new Set(siteKinds));
  for(const s of all){
    assert.ok(s.lon>118 && s.lon<137 && s.lat>30 && s.lat<46.5,s.name);
    assert.ok(s.photos.length||s.image||s.article,s.name);
    for(const p of s.photos){
      assert.ok(p.url.startsWith("https://")&&p.source.startsWith("https://")&&p.credit&&p.license,s.name);
    }
  }
});
test("Every linked atlas image is a credited visual source or an explicit note reference",()=>{
  const linked=landmarksAt(2026).flatMap(s=>s.image?[s.image]:[]);
  assert.ok(linked.length>=6);
  for(const [note,key,event] of linked){
    const item=getStudySources(note,event).find(i=>i.key===key);
    assert.ok(item, key);
    if (item.kind === "note") {
      assert.ok(["s5-04-1", "s6-04-0"].includes(key), key);
      assert.ok(!isVisualSource(item), key);
    } else {
      assert.ok(isVisualSource(item) && item.photo, key);
    }
  }
});
test("river confluence and named ridge geometry",()=>{
  const join=watercourses.북한강.split("L").at(-1)!;
  assert.ok(watercourses.한강.startsWith("M"+join+"L"));
  assert.ok(watercourses.남한강.endsWith("L"+join));
  for(const d of Object.values({...mountainRanges,...watercourses})){
    assert.match(d,/^M[-.\d,ML]+$/);
  }
});
