import test from "node:test";
import assert from "node:assert/strict";
import {studyRegions,mapRivers,studyNetwork} from "../lib/study-regions";

const shape = (year:number, name:string) => studyRegions(year)?.features.find(b=>b.name===name)?.d;

test("early state comparison maps show the four northern states and the three Han areas",()=>{
  for(const year of [-37,1,3]){
    const features=studyRegions(year)!.features;
    assert.deepEqual(features.map(b=>b.name),["부여","고구려","옥저","동예","마한","진한","변한"]);
    assert.equal(new Set(features.map(b=>b.color)).size,7);
    for(const feature of features) assert.match(feature.d,/^M[\d.,]+(L[\d.,]+)+Z$/);
  }
  assert.equal(shape(100,"옥저"),undefined);
});

test("territorial changes follow the selected year",()=>{
  assert.notEqual(shape(474,"백제"),shape(475,"백제"));
  assert.notEqual(shape(552,"신라"),shape(553,"신라"));
  assert.ok(shape(561,"가야"));
  assert.equal(shape(562,"가야"),undefined);
  assert.equal(shape(660,"백제"),undefined);
  assert.equal(shape(668,"고구려"),undefined);
  assert.equal(shape(697,"발해"),undefined);
  assert.equal(new Set([698,730,830].map(y=>shape(y,"발해"))).size,3);
  assert.ok(shape(925,"발해"));
  assert.equal(shape(926,"발해"),undefined);
});

test("administrative regions have separate colors and valid paths",()=>{
  for(const year of [1000,1200,1398,1592,1880]){
    const {features}=studyRegions(year)!;
    assert.equal(features.length,8);
    assert.equal(new Set(features.map(b=>b.color)).size,8);
    assert.ok(shape(year,year<1392?"양광도":"충청도"));
    for(const f of features) assert.match(f.d,/^M[\d.,]+(L[\d.,]+)+Z$/);
  }
});

test("adjacent regions share all terrain samples in reverse order",()=>{
  for(const year of [400,475,553,698,830,920,1200,1398,1592]){
    const edges=new Map<string,string[]>();
    const {features}=studyRegions(year)!;
    for(const [i,{ring}] of studyNetwork(year)!.regions.entries()){
      const pts=features[i].d.slice(1,-1).split("L");
      assert.doesNotMatch(features[i].d,/NaN|Infinity/);
      for(const [j,p] of ring.entries()){
        const q=ring[(j+1)%ring.length];
        const start=pts.indexOf(String(p)), end=pts.indexOf(String(q));
        assert.ok(start>=0 && end>=0);
        const middle=pts.slice(start+1,end||pts.length);
        const other=edges.get(q+" "+p);
        if(other) assert.deepEqual(other,middle.slice().reverse());
        edges.set(p+" "+q,middle);
      }
    }
  }
});

test("northern Joseon borders trace mapped rivers and Sobaek follows the DEM",()=>{
  const tumen=mapRivers.split("M").find(s=>s.startsWith("858.4,"));
  assert.ok(tumen && tumen.length>1000 && shape(1592,"함경도")!.includes(tumen));
  assert.ok(shape(1592,"평안도")!.split("L").length>250);
  assert.ok(shape(1592,"경상도")!.split("L").length>70);
});
