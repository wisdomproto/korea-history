import fs from "node:fs";
import { gunzipSync } from "node:zlib";
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const idx = read("lib/pool-index.json");
const tidy = (s) => (s || "").normalize("NFC").replace(/\s+/g, " ").trim();
const negative =
  /옳지 않|틀린|잘못된|맞지 않|적절하지 않|바르지 않|옳지 못|적합하지 않|잘못 설명|아닌 것|거리가 (?:가장 )?먼|아니한|관련이 없|않는 것|않은 것/;
const stats = {
  cards: 0,
  exact: 0,
  wrong: 0,
  ambiguous: 0,
  imageOptions: 0,
  imageWrong: 0,
  missingImage: 0,
  sourceChoiceMissing: 0,
  comparisonWrong: 0,
};
const problems = [];
for (const [stem, meta] of Object.entries(idx)) {
  const pool = JSON.parse(
    gunzipSync(fs.readFileSync("public/exam-pools/" + meta.id + ".gz")),
  );
  const source = read(".exam-sources/pools/" + stem + ".json").map(
    (e) => new Map(e.questions.map((q) => [q.number, q])),
  );
  for (const [concept, notes, refs] of pool.concepts) {
    const masks = new Map(refs.map(([p, n, m]) => [p + ":" + n, m]));
    for (const [body, answer, other, p, n, img, imageKind, mode] of notes) {
      stats.cards++;
      const q = source[p].get(n);
      const flag = (category) => {
        stats[category]++;
        if (problems.length < 200)
          problems.push({
            category,
            stem,
            id: pool.dates[p][0],
            n,
            concept,
            body,
            answer,
          });
      };
      const matchesImage = (v) => {
        try {
          return new URL(v.url).pathname === img;
        } catch {
          return false;
        }
      };
      if (img && imageKind === "choice") {
        const choices = q.choices.filter((c) => c.images?.some(matchesImage));
        if (!choices.length) flag("missingImage");
        else if (
          !choices.some((c) => c.is_correct !== negative.test(tidy(q.text)))
        )
          flag("wrong");
        else if (
          !choices.some((c) => masks.get(p + ":" + n) & (1 << (c.number + 1)))
        )
          flag("sourceChoiceMissing");
      } else if (img && !q.images?.some(matchesImage)) flag("missingImage");
      if(mode==="comparison"){
        const good=q.choices.filter(c=>tidy(c.text)===tidy(answer));
        const bad=q.choices.filter(c=>tidy(c.text)===tidy(other));
        const neg=negative.test(tidy(q.text));
        if(good.length!==1||bad.length!==1||good[0].is_correct===neg||bad[0].is_correct!==neg||tidy(body)!==tidy(answer))flag("comparisonWrong");
        else if(!(masks.get(p+":"+n)&(1<<(good[0].number+1)))||!(masks.get(p+":"+n)&(1<<(bad[0].number+1))))flag("sourceChoiceMissing");
      }
      const matching = q.choices.filter((c) => tidy(c.text) === tidy(body));
      if (matching.length) {
        stats.exact++;
        if (matching.length > 1) flag("ambiguous");
        else {
          const c = matching[0];
          if (c.is_correct === negative.test(tidy(q.text))) flag("wrong");
          if (!(masks.get(p + ":" + n) & (1 << (c.number + 1))))
            flag("sourceChoiceMissing");
        }
      }
      if (img && other && imageKind !== "reference") {
        stats.imageOptions++;
        if (
          !q.choices.some(
            (c) =>
              c.is_correct &&
              (tidy(c.text) === tidy(answer) ||
                tidy(c.text).replace(/\s*\([a-zA-Z][^()]*\)$/, "") ===
                  tidy(answer)),
          )
        )
          flag("imageWrong");
      }
    }
  }
}
const result = { date: new Date().toISOString(), stats, problems };
fs.writeFileSync(
  ".exam-sources/pool-content-audit.json",
  JSON.stringify(result, null, 2),
);
console.log(JSON.stringify(stats));
if (stats.wrong || stats.imageWrong || stats.missingImage || stats.comparisonWrong) process.exitCode = 1;
