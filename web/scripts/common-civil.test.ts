import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {gunzipSync} from "node:zlib";
import {commonCivilSubjects,commonCivilFor} from "../lib/common-civil";
import {commonCivilTheory} from "../lib/common-civil-theory";
import {commonLanguageCardKey} from "../lib/common-language";
import {groupPoolConcepts} from "../lib/pool-units";
import {poolFor,type PoolData} from "../lib/pool-notes";

const load=(id:string):PoolData=>JSON.parse(gunzipSync(fs.readFileSync(`public/exam-pools/${id}.gz`)).toString());

test("shared civil pools preserve sources, question evidence, drills and progress references",()=>{
  const groups=commonCivilSubjects();
  assert.ok(groups.length>=40);
  const registered=new Set<string>();
  for(const group of groups){
    const combined=load(group.id);
    assert.equal(combined.stem,group.stem);
    assert.equal(combined.sources?.length,group.sources.length);
    assert.equal(combined.paperSources?.length,combined.dates.length);
    const refs=new Map<string,number>();
    const cards=new Set<string>();
    const signatures=new Set<string>();
    for(const [name,notes,rows] of combined.concepts){
      for(const [paper,number,mask] of rows){
        assert.ok(combined.dates[paper]);
        const key=`${combined.dates[paper][0]}:${number}`;
        refs.set(key,(refs.get(key)??0)|mask);
      }
      for(const note of notes){
        assert.ok(note[3]===-1||combined.dates[note[3]]);
        if(note[7]==="summary")continue;
        const card=commonLanguageCardKey(name,note);
        assert.ok(!cards.has(card));cards.add(card);
        const signature=JSON.stringify([note[0].normalize("NFC").trim().replace(/\s+/g," "),note[1].normalize("NFC").trim().replace(/\s+/g," "),note[5],note[6]??null,note[7]??null]);
        assert.ok(!signatures.has(signature),`${group.title}: duplicate blank`);signatures.add(signature);
      }
    }
    assert.equal(cards.size,combined.meta.drills);
    assert.equal(refs.size,combined.meta.linked);
    assert.equal(refs.size+combined.unlinked.length,combined.meta.questions);
    assert.ok(Object.keys(combined.legacyProgress??{}).every(key=>cards.has(key)));
    let questionCount=0;
    for(const [index,source] of group.sources.entries()){
      assert.ok(!registered.has(source.stem));registered.add(source.stem);
      assert.equal(commonCivilFor(source.stem)?.id,group.id);
      const original=load(poolFor(source.stem)!.id);
      questionCount+=original.meta.questions;
      assert.deepEqual(combined.dates.filter((_,paper)=>combined.paperSources?.[paper]===index),original.dates);
      for(const [, ,rows] of original.concepts)for(const [paper,number,mask] of rows){
        const key=`${original.dates[paper][0]}:${number}`;
        assert.equal((refs.get(key)??0)&mask,mask,`${source.stem}: ${key}`);
      }
    }
    assert.equal(combined.meta.questions,questionCount);
    const units=groupPoolConcepts(combined);
    assert.equal(units.reduce((sum,unit)=>sum+unit.concepts.length,0),combined.concepts.length);
    for(const unit of Object.keys(commonCivilTheory(group).theory??{}))assert.ok(units.some(u=>u.id===unit));
  }
});
