import fs from "node:fs";
import { reviewed } from "./reviewed-pools.mjs";
const root = ".exam-sources/pools/";
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const stems = read(root + "index.json");
const cache = new Map();
const unresolved = [];
const manual = new Map();
const totals = {
  imageOccurrences: 0,
  sourceText: 0,
  text: 0,
  empty: 0,
  missing: 0,
  invalid: 0,
};
const perPool = {};
for (const stem of stems) {
  const totalsForPool = {
    imageOccurrences: 0,
    sourceText: 0,
    text: 0,
    empty: 0,
    missing: 0,
    invalid: 0,
  };
  for (const paper of read(root + stem + ".json"))
    for (const q of paper.questions) {
      const positions = [
        [0, q.images || []],
        ...q.choices.map((c) => [c.number, c.images || []]),
      ];
      for (const [position, images] of positions)
        for (const img of images) {
          totalsForPool.imageOccurrences++;
          const url = img.url || "";
          let status;
          if (url.startsWith("/civil-exams/") && q.originalText)
            status = "sourceText";
          else if (!URL.canParse(url)) status = "invalid";
          else {
            const name = new URL(url).pathname.split("/").pop();
            if (!cache.has(name)) {
              const file = root + "ocr/" + name + ".txt";
              cache.set(
                name,
                !fs.existsSync(file)
                  ? "missing"
                  : fs.readFileSync(file, "utf8").trim()
                    ? "text"
                    : "empty",
              );
            }
            status = cache.get(name);
          }
          totalsForPool[status]++;
          if (
            status === "missing" ||
            status === "invalid" ||
            status === "empty"
          ) {
            const alreadyReviewed = !!reviewed[paper.exam_id]?.some(
              (row) => row[0] === q.number,
            );
            unresolved.push({
              stem,
              exam: paper.exam_id,
              number: q.number,
              position,
              url,
              status,
              alreadyReviewed,
            });
            if (!alreadyReviewed) {
              const key = stem + "|" + paper.exam_id + "|" + q.number;
              if (!manual.has(key))
                manual.set(key, {
                  stem,
                  exam: paper.exam_id,
                  date: paper.date,
                  number: q.number,
                  questionId: q.question_id,
                  text: q.text,
                  choices: q.choices.map((c) => ({
                    number: c.number,
                    text: c.text,
                    images: c.images?.map((i) => i.url) || [],
                  })),
                  correctAnswer: q.correct_answer,
                  images: [],
                });
              manual.get(key).images.push({ position, url, status });
            }
          }
        }
    }
  for (const key of Object.keys(totals)) totals[key] += totalsForPool[key];
  perPool[stem] = totalsForPool;
}
const result = { date: new Date().toISOString(), totals, perPool };
fs.writeFileSync(
  ".exam-sources/pool-image-audit.json",
  JSON.stringify(result, null, 2),
);
fs.writeFileSync(
  ".exam-sources/pool-image-review.jsonl",
  unresolved.map((r) => JSON.stringify(r)).join("\n") + "\n",
);
fs.writeFileSync(
  ".exam-sources/pool-manual-review.jsonl",
  [...manual.values()].map((r) => JSON.stringify(r)).join("\n") + "\n",
);
console.log("manual review questions:", manual.size);
console.log(JSON.stringify(totals));
await import("./pool-report.mjs");
