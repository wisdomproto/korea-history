import { archiveStem } from "../lib/pool-stem";
import { getAllExamTypes, getSubjectById } from "../lib/exam-types";
import { getCbtExam, getCbtManifest } from "../lib/cbt-data";
import fs from "node:fs";
import { HISTORY_EVENTS, eventDate } from "../lib/history-events";
const stems = new Set<string>();
for (const e of getAllExamTypes()) {
  if (
    !["civil", "cert", "driver", "other"].includes(e.category) ||
    e.status === "coming-soon"
  )
    continue;
  for (const r of [...e.subjects.required, ...(e.subjects.selectable ?? [])]) {
    const stem = archiveStem(
      e.slug,
      r.subjectId,
      r.stem || getSubjectById(r.subjectId)?.questionPool?.stem,
    );
    if (stem && !/^(수능|운전면허|한국사능력검정시험)/.test(stem))
      stems.add(stem);
  }
}
const root = ".exam-sources/pools";
fs.mkdirSync(root, { recursive: true });
const timeline = HISTORY_EVENTS.flatMap((event) =>
  event.keywords
    .filter((k) => k.length >= 3 && event.title.includes(k))
    .map((k) => [
      k,
      eventDate(event) +
        " · " +
        event.title +
        (event.summary ? " — " + event.summary : ""),
    ]),
);
fs.writeFileSync(
  ".exam-sources/timeline.json",
  JSON.stringify(
    timeline.filter(
      ([key]) => timeline.filter(([k]) => k === key).length === 1,
    ),
  ),
);
fs.writeFileSync(
  ".exam-sources/civil-history-events.json",
  JSON.stringify(HISTORY_EVENTS.map(e => ({
    id:e.id, title:e.title, summary:e.summary, date:eventDate(e), keywords:e.keywords,
  }))),
);
fs.writeFileSync(root + "/index.json", JSON.stringify([...stems]));
const failures: string[] = [];
async function worker(list: string[]) {
  for (let stem = list.shift(); stem; stem = list.shift()) {
    const dest = root + "/" + stem + ".json";
    if (fs.existsSync(dest)) continue;
    try {
      const m = await getCbtManifest(stem);
      if (!m?.exams.length) throw Error("manifest");
      const rows = [];
      for (const { exam_id: id } of m.exams) {
        const file = root + "/cache/" + stem + "/" + id + ".json";
        let exam = fs.existsSync(file)
          ? JSON.parse(fs.readFileSync(file, "utf8"))
          : null;
        for (let i = 0; i < 4 && !exam; i++) exam = await getCbtExam(stem, id, { archiveSource: true });
        if (!exam || exam.exam_id !== id || !exam.questions.length)
          throw Error(id);
        if (!fs.existsSync(file)) {
          fs.mkdirSync(root + "/cache/" + stem, { recursive: true });
          fs.writeFileSync(file, JSON.stringify(exam));
        }
        rows.push(exam);
      }
      fs.writeFileSync(dest + ".part", JSON.stringify(rows));
      fs.renameSync(dest + ".part", dest);
      console.log(list.length, stem, rows.length);
    } catch (e) {
      failures.push(stem);
      console.error(stem, e);
    }
  }
}
const list = [...stems];
Promise.all(Array.from({ length: 16 }, () => worker(list))).then(() => {
  console.log("failed", failures);
  if (failures.length) process.exitCode = 1;
});
