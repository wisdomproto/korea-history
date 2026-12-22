import test from "node:test";
import assert from "node:assert/strict";
import {topicSheets,type Page} from "../app/notes/lesson/board-pages";
import {composeLeaves,paginate} from "../app/notes/lesson/board-pagination";
import {detailLayout,detailRoutes} from "../app/notes/lesson/detail-layout";

test("Post-Jeongjo politics uses the in-law rule diagram",()=>{
  assert.deepEqual(detailRoutes("s4-01",4,"세도 정치 (정조 사후)"),[["외척 권력 독점","삼정 문란","농민 봉기"]]);
  assert.equal(detailRoutes("s4-01",3,"정조")?.[0][0],"준론 탕평");
});

function table(title:string,columns:string[],...terms:string[]):Page{
  return {title,columns,answers:terms,rows:terms.map((text,blank)=>[[{text,blank}],[{text:"시대"}],[{text:"특징"}]])};
}
test("Continued tables share a drawing, while distinct header sets keep their axes",()=>{
  const [topic]=topicSheets([
    table("왕별 업적 (1/3)",["왕","시기","업적"],"광종"),
    table("왕별 업적 (2/3)",["왕","시기","업적"],"성종"),
    table("왕별 업적 (3/3)",["연도","사건","결과"],"귀주 대첩"),
  ]);
  const [sheet]=paginate("s2-03",topic);
  assert.deepEqual(sheet.blocks.map(b=>[b.start,detailLayout(b.page)]),[[0,"reigns"],[2,"sequence"]]);
  assert.deepEqual(sheet.answers,["광종","성종","귀주 대첩"]);
});
test("A4 topic boundaries keep the compared pair together and restart recall and playback",()=>{
  const [topic]=topicSheets([table("시대별 대표 석탑 총정리",["석탑명","시대","특징"],
    "미륵사지 석탑","정림사지 석탑","석가탑","다보탑")]);
  const sheets=paginate("s1-12",topic);
  assert.deepEqual(sheets.map(s=>s.answers),[["미륵사지 석탑","정림사지 석탑"],["석가탑","다보탑"]]);
  for(const sheet of sheets){
    assert.equal(sheet.blocks[0].start,0);
    assert.deepEqual(sheet.rows.map(r=>r[0][0].blank),[0,1]);
    assert.equal(detailLayout(sheet.blocks[0].page),"objects");
  }
  assert.equal(topic.rows[2][0][0].blank,2);
});

test("Portrait compositions preserve each subject and rebase all interactive steps",()=>{
  const topics=topicSheets(["고려","조선"].map(t=>table(t,["연도","사건","결과"],t+" 건국",t+" 제도")));
  const [sheet]=composeLeaves("s7-14",topics);
  assert.deepEqual(sheet.blocks.map(b=>b.start),[0,2]);
  assert.deepEqual(sheet.blocks.map(b=>b.page.title),["고려","조선"]);
  assert.deepEqual(sheet.rows.map(r=>r[0][0].blank),[0,1,2,3]);
  assert.deepEqual(sheet.answers,["고려 건국","고려 제도","조선 건국","조선 제도"]);
});
