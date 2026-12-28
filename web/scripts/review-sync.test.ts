import { test } from "node:test";
import assert from "node:assert/strict";
import { ReviewSync, type Change, type Exchange, type ReviewPage } from "../lib/review-sync";
import { getWrongAnswers, guestReviewCount, handleAnswerResult, importReviews,
  setReviewOwner, syncReviews, saveWrongAnswers, type WrongAnswer } from "../lib/wrong-answers";

function memory(): Storage {
  const values = new Map<string,string>();
  return {
    get length() { return values.size; },
    clear: () => values.clear(),
    key: i => [...values.keys()][i] ?? null,
    getItem: key => values.get(key) ?? null,
    setItem: (key,value) => { values.set(key,value); },
    removeItem: key => { values.delete(key); },
  };
}

const answer: WrongAnswer = {
  questionId: 81001, examId: 81, examNumber: 81, questionNumber: 1,
  selectedAnswer: 2, correctAnswer: 4, questionContent: "예시", era: "선사", category: "문화",
  points: 2, createdAt: "2026-01-01T00:00:00Z", resolved: false,
};
const wrong: Change = { exam: "한능검", subject: "한국사", id: answer.questionId, kind: "wrong", answer };
const noop = () => {};
const done = () => new Promise<void>(resolve => setImmediate(resolve));

// Independent browser caches and storage, using a shared mock RPC. The real
// database's authorization and merge rules are tested by wrong-answers-check.sql.
function database() {
  const records = new Map<string, ReviewPage["rows"][number]>();
  let revision = 0;
  const rpc: Exchange = async (owner, cursor, changes) => {
    assert.ok(changes.length <= 100);
    for (const {kind, exam, subject, id, answer} of changes) {
      const key = [owner,exam,subject,id].join(":");
      const old = records.get(key)?.answer;
      if (kind === "import" && records.has(key)) continue;
      const next = kind === "delete" ? null : answer ?? (old && {...old, resolved: kind === "resolve"});
      if (next !== undefined) records.set(key, {exam,subject,id,answer:next,revision:++revision});
    }
    const rows = [...records].filter(([key,row]) => key.startsWith(owner+":") && row.revision>cursor)
      .map(([,row])=>row).sort((a,b)=>a.revision-b.revision).slice(0,200);
    return {premium:true, rows};
  };
  return rpc;
}

test("two devices share attempts, edits and deletions without replacing other subjects", async () => {
  const rpc = database();
  const phone = new ReviewSync("a",rpc,noop,noop,memory());
  const laptop = new ReviewSync("a",rpc,noop,noop,memory());
  phone.enqueue([wrong]);
  laptop.enqueue([{...wrong,subject:"국어"}]);
  await done();
  await laptop.sync();
  assert.equal(laptop.entries().length,2);
  laptop.enqueue([{...wrong,answer:undefined,kind:"resolve"}]);
  await done();
  await phone.sync();
  assert.equal(phone.entries().find(r=>r.subject==="한국사")?.answer?.resolved,true);
  phone.enqueue([{...wrong,answer:undefined,kind:"delete"}]);
  await done();
  await laptop.sync();
  assert.deepEqual(laptop.entries().map(r=>r.subject),["국어"]);
});

test("offline writes survive restart, and are only retried by their own account", async () => {
  const storage = memory(), rpc = database();
  const offline = new ReviewSync("a",async()=>{throw Error("offline");},noop,noop,storage);
  offline.enqueue([wrong]);
  await done();
  assert.equal(offline.status,"error");
  assert.equal(offline.entries().length,1);
  offline.stop();
  const other = new ReviewSync("b",rpc,noop,noop,storage);
  await other.sync();
  assert.equal(other.entries().length,0);
  assert.equal(storage.length,1);
  const resumed = new ReviewSync("a",rpc,noop,noop,storage);
  await resumed.sync();
  assert.equal(resumed.entries()[0].answer?.questionId,81001);
  assert.equal(storage.length,0);
});

test("logout during upload ignores the delayed response and retains unconfirmed work", async () => {
  let release!: (value: ReviewPage) => void;
  const storage = memory();
  const pending = new ReviewSync("a",()=>new Promise(resolve=>{release=resolve;}),noop,noop,storage);
  pending.enqueue([wrong]);
  pending.stop();
  release({premium:true,rows:[]});
  await done();
  assert.equal(storage.length,1);
});

test("multiple pages download, then loss of entitlement clears the account cache", async () => {
  const rpc = database();
  const first = new ReviewSync("a",rpc,noop,noop,memory());
  first.enqueue(Array.from({length:415},(_,id)=>({...wrong,id,answer:{...answer,questionId:id}})));
  await done();
  let active = true;
  const second = new ReviewSync("a",(...args)=>active ? rpc(...args) : Promise.resolve({premium:false,rows:[]}),noop,noop,memory());
  await second.sync();
  assert.equal(second.entries().length,415);
  active=false;
  await second.sync();
  assert.equal(second.entries().length,0);
  active=true;
  await second.sync();
  assert.equal(second.entries().length,415);
});

test("legacy guest entries require explicit import and remain local until confirmed", async () => {
  const storage = memory();
  Object.defineProperty(globalThis,"window",{value:{localStorage:storage},configurable:true});
  Object.defineProperty(globalThis,"localStorage",{value:storage,configurable:true});
  const rpc = database();
  storage.setItem("wrong-answers",JSON.stringify([answer]));
  setReviewOwner("a",rpc);
  await syncReviews();
  assert.equal(getWrongAnswers().length,0);
  assert.equal(guestReviewCount("한능검","한국사"),1);
  importReviews("한능검","한국사");
  assert.equal(guestReviewCount("한능검","한국사"),1);
  await done();
  assert.equal(guestReviewCount("한능검","한국사"),0);
  assert.equal(getWrongAnswers().length,1);
  handleAnswerResult(81001,81,81,1,4,4,true,"예시","선사","문화",2);
  await done();
  assert.equal(getWrongAnswers()[0].resolved,true);
  setReviewOwner("b",rpc);
  await syncReviews();
  assert.equal(getWrongAnswers().length,0);
  setReviewOwner("a",rpc);
  await syncReviews();
  saveWrongAnswers([]);
  await done();
  assert.equal(getWrongAnswers().length,0);
  setReviewOwner(null,rpc);
  assert.equal(getWrongAnswers().length,0);
});
