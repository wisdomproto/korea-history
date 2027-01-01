import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";

const read = file => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), "utf8").replace(/^\uFEFF/, ""));
const index = read("../lib/pool-index.json");
const groups = [
  ["accounting", ["전산회계-1급","전산회계-2급","전산세무-1급","전산세무-2급"]],
  ["diat", ["diat-정보통신상식","diat-정보통신상식구"]],
  ["culinary", ["한식조리기능사","제빵기능사","제과기능사"]],
];
const manifest = {};
const updates = [];
const counts = {};
for (const [group, stems] of groups) {
  const decisions = read(group+"-training-review.json");
  const restored = read("../lib/"+group+"-training-restorations.json");
  const excludedKeys = new Set();
  for (const stem of stems) {
    const path = "web/public/exam-pools/"+index[stem].id+".gz";
    // Always start from the published pool so reruns are deterministic.
    const pool = JSON.parse(gunzipSync(execFileSync("git", ["show","99604ef:"+path],{maxBuffer: 100*1024*1024})));
    const papers = read("../.exam-sources/pools/"+stem+".json");
    const excluded = pool.invalidQuestions;
    let multiple=0, corrected=0, revised=0;
    pool.invalidQuestions = excluded.filter(([p,n]) => {
      const paper = papers[p];
      const question = paper.questions.find(q=>q.number===n);
      const id = paper.exam_id+":"+n;
      excludedKeys.add(id);
      if (!decisions[id]?.decision || !decisions[id]?.reason) throw Error("Missing decision: "+id);
      const item = restored[id];
      if (!item) return true;
      const {answers,reasons,message,choices,text} = item;
      if (!Array.isArray(answers) || !answers.length || new Set(answers).size!==answers.length ||
          !answers.every(answer=>question.choices.some(choice=>choice.number===answer)) ||
          !Array.isArray(reasons) || reasons.length!==question.choices.length || reasons.some(reason=>typeof reason!=="string"||!reason.trim()) ||
          typeof message!=="string"||!message.trim() ||
          (choices && Object.keys(choices).some(key=>!question.choices.some(choice=>String(choice.number)===key)||typeof choices[key]!=="string"||!choices[key].trim())) ||
          (text!==undefined&&(typeof text!=="string"||!text.trim()))) throw Error("Invalid restoration: "+id);
      const images = values => (values??[]).map(value=>value.local_path??value.url);
      const fingerprint = createHash("sha256").update(JSON.stringify([
        question.text,images(question.images),question.choices.map(choice=>[choice.number,choice.text,images(choice.images)]),question.correct_answer,
      ])).digest("hex");
      // Remove archive-site editorial answer hints while preserving the question itself.
      const cleanText = (text ?? question.text).replace(/\s*\((?:문제\s*오류|오류\s*신고)[^()]*?(?:정답|해설|답안|정답처리)[^()]*?\)\s*$/u, "").trim();
      manifest[stem+":"+id] = {
        ...item,
        ...(cleanText !== question.text ? {text:cleanText} : {}),
        sourceUrl: item.sourceUrl || paper.url,
        fingerprint,
      };
      multiple += Number(answers.length>1);
      corrected += Number(!answers.includes(question.correct_answer));
      revised += Number(Boolean(text||choices));
      return false;
    });
    counts[stem]={excluded:excluded.length,restored:excluded.length-pool.invalidQuestions.length,remaining:pool.invalidQuestions.length,multiple,corrected,revised};
    updates.push([new URL("../public/exam-pools/"+index[stem].id+".gz",import.meta.url),pool]);
  }
  for (const id of Object.keys(restored)) if(!excludedKeys.has(id)) throw Error("Unexpected restoration: "+id);
}
const total=Object.values(counts).reduce((sum,row)=>sum+row.excluded,0);
if(total!==980)throw Error("Unexpected baseline count: "+total);
fs.writeFileSync(new URL("../lib/certificate-training-restorations.json",import.meta.url),JSON.stringify(manifest,null,2)+"\n");
for (const [path,pool] of updates) fs.writeFileSync(path,gzipSync(JSON.stringify(pool),{level:6}));
console.log(JSON.stringify(counts,null,2));
