import test from "node:test";
import assert from "node:assert/strict";
import { createQuestionLimiter, questionRoute } from "../lib/question-traffic";
import ranges from "../lib/crawler-ranges.json";

test("question routes never classify gated notebooks as free", () => {
  for (const path of ["/exam/81/1", "/9급-국가직/국어/exam/paper/1", "/api/national-practice/paper/3",
    "/api/pool-practice", "/api/study/sources"]) assert.equal(questionRoute(path), "single");
  for (const path of ["/api/study/questions", "/r2/cbt/foo/exams/a.json", "/r2/questions/exam-81.json"])
    assert.equal(questionRoute(path), "batch");
  for (const path of ["/exam-pools/x.gz", "/r2/notes/exam/81/1", "/r2/civil-notes/a", "/r2/civil-notes-auto/a",
    "/exam-pools/x/exam/81/1", "/robots.txt", "/sitemap.xml", "/login", "/exam/81/result"])
    assert.equal(questionRoute(path), null);
});

test("separate budgets and retry after refill", () => {
  const limit = createQuestionLimiter();
  for (let i = 0; i < 120; i++) assert.equal(limit("192.0.2.1", "single", 0), 0);
  assert.equal(limit("192.0.2.1", "single", 0), 1);
  assert.equal(limit("192.0.2.1", "single", 500), 0);
  for (let i = 0; i < 12; i++) assert.equal(limit("192.0.2.1", "batch", 0), 0);
  assert.equal(limit("192.0.2.1", "batch", 0), 5);
  assert.equal(limit("192.0.2.2", "batch", 0), 0);
  assert.equal(limit("192.0.2.1", "batch", 5000), 0);
});

test("Google and Naver network ranges remain exempt even above the limit", () => {
  const limit = createQuestionLimiter();
  for (const cidr of Object.values(ranges).flat()) {
    for (let i = 0; i < 14; i++) assert.equal(limit(cidr.split("/")[0], "batch", 0), 0, cidr);
  }
});
