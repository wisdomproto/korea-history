import papers from "./civil-national.json";
import type { CbtCategoryManifest, CbtExamData } from "./cbt-data";

const source = "https://gongmuwon.gosi.kr/oprut/EvmArPrblmCransGdDtl.do?bbsId=BBSMSTR_000000000138&pstId=";

// 인사혁신처 국가직 9급 공식 책형 순서. 기존 저장소의 일부 누락된 회차는 통째로 대체한다.
const entries = Object.entries(papers).map(([exam_id, paper]) => {
  const date = exam_id.slice(-8).replace(/(....)(..)(..)/, "$1-$2-$3");
  const stem = "9급-국가직-공무원-" + paper.subject;
  const label = `9급 국가직 공무원 ${paper.subject} (${date})`;
  const meta = {exam_id, date, label, question_count: paper.questions.length};
  return {stem, meta, paper};
});

export const nationalSeries = ["국어","영어","행정법총론","행정학개론"].map(label => ({
  label, slug: label.replace(/총론|개론/, ""),
  rounds: entries.filter(e => e.paper.subject === label).map(e => e.meta).sort((a,b) => b.date.localeCompare(a.date)),
}));

export function mergeNational(stem: string, remote: CbtCategoryManifest | null): CbtCategoryManifest | null {
  const local = entries.filter(entry => entry.stem === stem);
  if (!local.length) return remote;
  const byId = new Map(remote?.exams.map(e => [e.exam_id, e]));
  for (const {meta} of local) byId.set(meta.exam_id, meta);
  const exams = [...byId.values()].sort((a,b) => b.date.localeCompare(a.date));
  return {
    category: {
      ...(remote?.category ?? {name: stem.replaceAll("-", " "), code: exams[0].exam_id.slice(0,2), url: source + "5986"}),
      examCount: exams.length,
      questionCount: exams.reduce((total,e) => total + e.question_count, 0),
    },
    exams,
  };
}

export function nationalExam(stem: string, id: string): CbtExamData | null {
  const entry = entries.find(e => e.stem === stem && e.meta.exam_id === id);
  if (!entry) return null;
  const {meta, paper} = entry;
  const year = meta.date.slice(0,4);
  return {
    ...meta,
    url: source + (year === "2025" ? "4689" : "5986"),
    questions: paper.questions.map(({topic,text,options,answer,reasons}, i) => ({
      question_id: `${id}-official-${i+1}`,
      number: i+1,
      text: `${paper.subject} · ${topic} · ${paper.booklet}책형`,
      originalText: text,
      answerSource: source + (year === "2025" ? "4704" : "5993"),
      images: [{url: `/civil-exams/${id}/${i+1}.webp`, local_path: null}],
      choices: [1,2,3,4].map(number => ({
        number, text: options[number-1] ?? "", is_correct: answer === number, images: null,
      })),
      correct_answer: answer,
      answer_rate: null,
      choiceReasons: reasons,
      explanation: reasons.map((reason,index) => "①②③④"[index] + " " + reason).join("\n"),
    })),
  };
}
