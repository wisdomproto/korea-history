const fs = require("node:fs");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
const assert = require("node:assert/strict");
const sharp = require("../web/node_modules/sharp");
const sample = require("../data/questions/exam-81.json");
const range = Array.from({length:50}, (_,i)=>i+1);
const text = s => typeof s === "string" && s.trim() && !/[<>]|https?:\/\/|TODO|작성 예정|해설 준비/.test(s);
const keys = (obj,model)=>assert.deepEqual(Object.keys(obj).sort(),Object.keys(model).sort());

async function validate({round,date}, data, audit, readImage) {
  assert.equal(audit.verified,true);
  assert.equal(audit.round,round);
  assert.equal(audit.paper,"https://www.historyexam.go.kr/pst/list.do?bbs=dat");
  {
    const url = new URL(audit.finalKey);
    assert.equal(url.origin,"https://www.historyexam.go.kr");
    assert.equal(url.pathname,"/pst/view.do");
    assert.ok(/^\d+$/.test(url.searchParams.get("pst_sno")));
    assert.equal(url.searchParams.get("bbs"),"noti");
  }
  assert.equal(audit.answers.length,50);
  assert.equal(audit.points.length,50);
  keys(data,sample);
  assert.deepEqual(data.exam,{...sample.exam,examNumber:round,examDate:date,id:round-5});
  assert.equal(data.questions.length,50);
  const files = new Map();
  const images = new Set();
  let total = 0;
  for(const n of range){
    const q = data.questions[n-1];
    keys(q,sample.questions[0]);
    assert.equal(q.questionNumber,n);
    assert.equal(q.id,round*1000+n);
    assert.equal(q.examId,data.exam.id);
    assert.ok([1,2,3,4,5].includes(q.correctAnswer));
    assert.equal(q.correctAnswer,audit.answers[n-1],"Answer mismatch #"+n);
    assert.ok([1,2,3].includes(q.points));
    assert.equal(q.points,audit.points[n-1]);
    total += q.points;
    assert.ok([1,2,3].includes(q.difficulty));
    assert.ok([q.content,q.era,q.category,q.explanation].every(text) && q.explanation.length>=30);
    assert.ok(Array.isArray(q.keywords) && q.keywords.length && q.keywords.every(text));
    assert.ok(Array.isArray(q.choices) && q.choices.length===5 && q.choices.every(text));
    assert.equal(q.fullQuestionImage,true);
    assert.equal(q.imageUrl,"/exam-questions/"+round+"/"+n+".webp");
    const buffer = readImage(n);
    const image = sharp(buffer,{limitInputPixels:25000000});
    const meta = await image.metadata();
    assert.ok(meta.format==="webp" && meta.width>=400 && meta.height>=200 && !meta.pages);
    const pixels = await image.resize(64,64).greyscale().raw().toBuffer();
    assert.ok(Math.max(...pixels)-Math.min(...pixels)>30);
    images.add(pixels.toString("base64"));
    files.set("web/public"+q.imageUrl,buffer);
  }
  assert.equal(total,100);
  assert.equal(images.size,50);
  files.set("data/questions/exam-"+round+".json", Buffer.from(JSON.stringify(data,null,2)+"\n"));
  return files;
}

// Never read the user's index or stage files from their worktree.
function publish(repo,job,base,round,files,remote) {
  const env = {...process.env,GIT_INDEX_FILE:path.join(job,"release.index"),GIT_TERMINAL_PROMPT:"0"};
  const git = (args,input)=>execFileSync("git",args,{cwd:repo,env,input,encoding:"utf8"}).trim();
  const added = ["data/questions/exam-"+round+".json",...range.map(n=>"web/public/exam-questions/"+round+"/"+n+".webp")];
  const studyFiles = ["web/lib/history-auto-review.json", "data/study-reviews/history/"+round+".json"];
  const withStudy = studyFiles.every(name=>files.has(name));
  const allowed = [...added,...(withStudy ? studyFiles : [])].sort();
  assert.deepEqual([...files.keys()].sort(),allowed);
  git(["read-tree",base]);
  for(const [name,bytes] of files){
    const oid = git(["hash-object","-w","--stdin"],bytes);
    git(["update-index","--add","--cacheinfo","100644,"+oid+","+name]);
  }
  const tree = git(["write-tree"]);
  const expected = added.map(x=>"A\t"+x);
  if(withStudy)expected.push("M\t"+studyFiles[0],"A\t"+studyFiles[1]);
  assert.deepEqual(git(["diff","--no-renames","--name-status",base,tree]).split(/\r?\n/).sort(),expected.sort());
  const id = git(["-c","user.name=wisdomproto","-c","user.email=wisdomproto@users.noreply.github.com","commit-tree",tree,"-p",base,"-m","Add verified advanced exam "+round]);
  git(["push",remote,id+":refs/heads/main"]);
  return id;
}
module.exports = {validate,publish};
