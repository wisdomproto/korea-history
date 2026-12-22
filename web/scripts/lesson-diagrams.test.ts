import test from "node:test";
import assert from "node:assert/strict";
import {diagrams,sequence} from "../app/notes/lesson/lesson-diagrams";
import {getTopics} from "../lib/note-lesson";
import {getAllNoteIds} from "../lib/notes";

test("Every lesson except the dedicated royal chronicle and Sarim tree has a complete diagram",()=>{
  const ids=getAllNoteIds().filter(id=>id!=="s1-04"&&id!=="s3-07");
  assert.deepEqual(Object.keys(diagrams).sort(),ids.sort());
  for(const id of ids){
    const cards=getTopics(id).flatMap(topic=>topic.cards);
    const names=sequence(diagrams[id]);
    assert.equal(names.length,new Set(names).size,id);
    assert.deepEqual(names.sort(),cards.map(c=>c.answer).sort(),id);
    for(const block of diagrams[id]){
      if(block.kind==="matrix"){
        for(const row of block.rows)assert.equal(row.length,block.columns.length+1,id);
      }else assert.ok(block.nodes.length>=2,id);
    }
  }
});
test("Replay follows the front lines and the branches of the source diagram",()=>{
  assert.deepEqual(sequence(diagrams["s3-08"]),["임진왜란","한산도 대첩","평양성 탈환","정유재란","명량 대첩","노량 해전"]);
  assert.equal(diagrams["s3-16"][0].kind,"fork");
  assert.deepEqual(sequence(diagrams["s3-16"]),["남인","북인","노론","소론"]);
});
