import test from "node:test";
import assert from "node:assert/strict";
import {candidates,makePair} from "../app/notes/lesson/challenge-pair";

test("a site must not be compared with its kingdom or its occupant",()=>{
  const sheet=["무령왕릉","백제","무령왕","사비","남조"];
  const unit=[...sheet,"천마총","장수왕","신라"];
  assert.deepEqual(candidates("무령왕릉",sheet,unit),["천마총"]);
  assert.deepEqual(candidates("무령왕",sheet,unit),["장수왕"]);
  assert.deepEqual(candidates("남조",sheet,unit),["북조"]);
  assert.deepEqual(candidates("백제",sheet,unit),["신라"]);
  assert.equal(makePair("무령왕릉",sheet,sheet),null);
  assert.deepEqual(candidates("생소한 단어",sheet,unit),[]);
});

test("prefer countries over capitals and vary answer position",()=>{
  const terms=["백제","사비","고구려","웅진"];
  assert.deepEqual(makePair("백제",["사비"],terms,()=>0),["백제","고구려"]);
  assert.deepEqual(makePair("사비",["백제"],terms,()=>.9),["웅진","사비"]);
});
test("avoid duplicate spellings, aliases and subsets",()=>{
  assert.equal(makePair("신라",[],["신 라","신라(新羅)","통일 신라"]),null);
  assert.deepEqual(makePair("정조",[],["정조","영조","정조 대왕"],()=>0),["정조","영조"]);
});
