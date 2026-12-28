import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {coastWindows,COAST_Y_SCALE} from "../lib/atlas-coast";

test("coast clips past the viewport and preserves islands and interior water",()=>{
  const coast=coastWindows("M0,0L800,0L800,800L0,800ZM171,135L172,135L172,136ZM250,200L250.01,200L250,200.02Z");
  const area=coast(130,115,150,150);
  assert.match(area,/M171,135L172,135L172,136Z/);
  assert.match(area,/M250,200L250.01,200L250,200.02Z/);
  assert.equal(area.split("M").length,4);
  assert.equal(coast(139,120,150,150),area);
  assert.equal(coast(1100,0,100,150),"M0 0Z");
  assert.match(coast(0,0,1200,1400),/250.01,200/);
});

test("a crossing coastline remains visible without any vertex inside the viewport",()=>{
  const coast=coastWindows("M0,0L900,0L900,270L0,270Z");
  const path=coast(300,200,130,110);
  assert.match(path,/500,270/);
  assert.match(path,/200,270/);
  assert.doesNotMatch(path,/NaN|Infinity/);
});

test("packed shore preserves every original coordinate",()=>{
  const original=coastWindows(readFileSync("public/history-map/hd/coast.txt","utf8"));
  const packed=coastWindows(readFileSync("public/history-map/hd/coast-v1.bin"));
  for(let x=0;x<1600;x+=200) {
    assert.equal(packed(x,0,200,1800),original(x,0,200,1800));
  }
});

test("HD coast coordinates can be projected onto the atlas height",()=>{
  const coast=coastWindows("M0,0L10,0L10,1800L0,1800Z",COAST_Y_SCALE);
  assert.match(coast(0,0,20,1783),/10,1783/);
});
