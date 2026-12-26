import fs from "node:fs";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
const source = ".exam-sources/pools/";
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const index = read("lib/pool-index.json");
const stems = read(source + "index.json");
assert.equal(Object.keys(index).length, stems.length);
const total = {
  pools: 0,
  rounds: 0,
  questions: 0,
  choices: 0,
  concepts: 0,
  cards: 0,
  linked: 0,
  images: 0,
  ocr: 0,
  unread: 0,
  duo: 0,
  drills: 0,
  sourceText:0,
};
for (const stem of stems) {
  const { id, ...stats } = index[stem];
  const pool = JSON.parse(
    gunzipSync(fs.readFileSync("public/exam-pools/" + id + ".gz")),
  );
  assert.equal(pool.stem, stem);
  assert.deepEqual(stats, pool.meta);
  const raw = read(source + stem + ".json");
  const numbers = raw.map(
    (p) => new Map(p.questions.map((q) => [q.number, q.choices.length])),
  );
  assert.equal(raw.length, stats.rounds);
  assert.equal(
    raw.reduce((n, p) => n + p.questions.length, 0),
    stats.questions,
  );
  assert.equal(
    raw.flatMap((p) => p.questions).reduce((n, q) => n + q.choices.length, 0),
    stats.choices,
  );
  assert.equal(pool.concepts.length, stats.concepts);
  assert.ok(stats.cards >= 0 && stats.concepts >= 0);
  assert.equal(stats.ocr + stats.unread, stats.images);
  assert.equal(new Set(raw.map((p) => p.exam_id)).size, raw.length);
  raw.forEach((p, i) => assert.equal(p.exam_id, pool.dates[i][0]));
  const linked = new Set();
  let count = 0;
  let drillCount=0;
  for (const [term, notes, refs] of pool.concepts) {
    const seen = new Set();
    assert.ok(term && notes.length && refs.length);
    for (const [p, n, mask] of refs) {
      const key = p + ":" + n;
      assert.ok(
        numbers[p]?.has(n) && mask > 0 && mask < 2 ** (numbers[p].get(n) + 2),
        stem + ":" + key + " " + mask,
      );
      assert.ok(!seen.has(key));
      seen.add(key);
      linked.add(key);
    }
    for (const [body, answer, other, p, n, img,,mode] of notes) {
      assert.ok(seen.has(p + ":" + n) && body && answer && answer !== other);
      if (img) assert.ok(img.startsWith("/cbt-images/") && !img.includes(".."));
      if(mode!=="summary"){drillCount++;if(other)total.duo++;}
      count++;
    }
  }
  assert.equal(count, stats.cards);
  if(stats.drills!==undefined)assert.equal(drillCount,stats.drills);
  assert.equal(linked.size, stats.linked);
  for (const [p, n] of pool.unlinked) {
    assert.ok(numbers[p]?.has(n) && !linked.has(p + ":" + n));
    linked.add(p + ":" + n);
  }
  assert.equal(linked.size, stats.questions);
  total.pools++;
  for (const k of Object.keys(stats)) total[k] += stats[k];
}
console.log(JSON.stringify(total));
fs.writeFileSync(
  ".exam-sources/pool-audit.json",
  JSON.stringify(total, null, 2),
);
await import("./pool-report.mjs");
