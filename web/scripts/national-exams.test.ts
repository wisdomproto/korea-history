import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { mergeNational, nationalSeries } from "../lib/national-exams";
import { getCbtExam } from "../lib/cbt-data";
import { adaptCbtQuestion } from "../lib/cbt-adapter";

// 인사혁신처 최종정답표 (2025 나책형, 2026 가책형)
const keys: Record<string,string> = {
  cz20250405:"42412123322314423111", w920250405:"21112243233444244334",
  g320250405:"34433222213412331244", cy20250405:"34124112313421444233",
  cz20260404:"23344241123413214322", w920260404:"23112433321144423124",
  g320260404:"31432314422342421431", cy20260404:"21334113434243231122",
};

test("국가직 4과목 공식 정답, 선지별 해설, 원본 이미지", async () => {
  const ids = new Set<number>();
  for (const {label, rounds} of nationalSeries) {
    const stem = "9급-국가직-공무원-" + label;
    assert.equal(rounds.length,2);
    for (const {exam_id} of rounds) {
      const paper = await getCbtExam(stem,exam_id);
      assert.ok(paper);
      assert.equal(paper.questions.map(q=>q.correct_answer).join(""),keys[exam_id]);
      for (const [i,q] of paper.questions.entries()) {
        const item = adaptCbtQuestion(q,1);
        ids.add(item.id);
        assert.equal(item.questionNumber,i+1);
        assert.equal(item.choiceCount,4);
        assert.equal(q.choices.filter(c=>c.is_correct).length,1);
        assert.equal(new Set(item.choiceReasons).size,4);
        assert.ok(item.choiceReasons?.every(s=>s.trim().length>8));
        assert.ok(item.fullQuestionImage && item.passage && item.answerSource);
        const image = await readFile("public"+item.imageUrl);
        const info = await sharp(image).metadata();
        assert.ok(info.width >= 700 && info.height > 150);
      }
    }
  }
  assert.equal(ids.size,160);
});

test("기존 회차 보존, 중복 제거 및 네트워크 실패 시에도 최신 회차 유지", () => {
  assert.equal(mergeNational("9급-지방직-공무원-국어",null),null);
  const stem = "9급-국가직-공무원-국어";
  const local = mergeNational(stem,null)!;
  assert.equal(local.category.questionCount,40);
  const old = {...local.exams[1],question_count:17};
  const merged = mergeNational(stem,{category:local.category,exams:[old,{...old,exam_id:"g320240323",date:"2024-03-23",question_count:20}]})!;
  assert.deepEqual(merged.exams.map(e=>e.exam_id),["g320260404","g320250405","g320240323"]);
  assert.equal(merged.category.questionCount,60);
});
