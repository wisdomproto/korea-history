import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { certificateSectionFor, certificateSectionPool, certificateSections } from "../lib/cert-sections";
import { groupPoolConcepts } from "../lib/pool-units";
import index from "../lib/pool-index.json";
import type { PoolData } from "../lib/pool-notes";

test("historic second-stage real estate papers retain their actual subject order", () => {
  const source = { stem: "공인중개사-2차", dates: [["old", "2016-10-29"], ["new", "2017-10-28"]] as [string, string][] };
  assert.equal(certificateSectionFor(source, 0, 41), "s3");
  assert.equal(certificateSectionFor(source, 1, 41), "s2");
  assert.equal(certificateSectionFor(source, 1, 121), undefined);
});

test("historical electrician papers classify power engineering by learning topic", () => {
  const source = { stem: "전기기능사", dates: [["jo20051002", "2005-10-02"], ["jo20160710", "2016-07-10"]] as [string, string][] };
  assert.equal(certificateSectionFor(source, 0, 18), "s1");
  assert.equal(certificateSectionFor(source, 0, 19), "s3");
  assert.equal(certificateSectionFor(source, 0, 44), "s2");
  assert.equal(certificateSectionFor(source, 0, 45), "s3");
  assert.equal(certificateSectionFor(source, 1, 21), "s2");
  assert.equal(certificateSectionFor(source, 1, 41), "s3");
  assert.equal(certificateSectionFor(source, 1, 61), undefined);
});

test("the mixed 2001 information craft paper retains original numbers and subjects", () => {
  const source = { stem: "정보처리기능사", dates: [["j120010429", "2001-04-29"], ["j120111009", "2011-10-09"]] as [string, string][] };
  const counts = [0, 0, 0, 0];
  for (let number = 1; number <= 60; number++) {
    const section = certificateSectionFor(source, 0, number);
    assert.ok(section);
    counts[Number(section.slice(1)) - 1]++;
  }
  assert.deepEqual(counts, [20, 10, 19, 11]);
  assert.equal(certificateSectionFor(source, 0, 2), "s2");
  assert.equal(certificateSectionFor(source, 1, 2), "s1");
  assert.equal(certificateSectionFor(source, 1, 51), "s4");
});

for (const stem of ["컴퓨터활용능력-1급", "컴퓨터활용능력-2급"] as const) {
  test(`${stem} partitions the source references and notes, then groups each subject into units`, () => {
    const pool: PoolData = JSON.parse(gunzipSync(fs.readFileSync(new URL(`../public/exam-pools/${index[stem].id}.gz`, import.meta.url))).toString());
    const sections = certificateSections(stem);
    const partitions = sections.map(section => certificateSectionPool(pool, section.id));
    assert.equal(partitions.reduce((sum, partition) => sum + partition.meta.questions, 0), pool.meta.questions);
    partitions.forEach((partition, i) => {
      const section = sections[i];
      for (const [, notes, refs] of partition.concepts) {
        assert.ok(notes.every(note => certificateSectionFor(pool, note[3], note[4]) === section.id));
        assert.ok(refs.every(ref => certificateSectionFor(pool, ref[0], ref[1]) === section.id));
      }
      const units = groupPoolConcepts(partition, `컴활-${section.title}`);
      assert.equal(units.flatMap(unit => unit.concepts).length, partition.concepts.length);
      assert.equal(units.reduce((sum, unit) => sum + unit.drills, 0), partition.meta.drills);
    });
  });
}
