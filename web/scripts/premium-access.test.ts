import assert from "node:assert/strict";
import test from "node:test";

// Run against a local Next server. No cookies, accounts or database writes.
import { beforeLaunch } from "../lib/launch";
const preview = beforeLaunch();
const base = process.env.TEST_SITE_URL ?? "http://localhost:3000";
const read = (path: string, init?: RequestInit) => fetch(new URL(path, base), init);

test("guests can read the exam, answers and related titles without embedded notes", async () => {
  const page = await read("/exam/81/1");
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.doesNotMatch(html, /noteContents|noteStyleCSS/);
  const response = await read("/api/study/questions", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids: [81001, 81002, 81003] }),
  });
  assert.equal(response.status, 200);
  const { questions } = await response.json();
  assert.equal(questions.length, 3);
  assert.ok(questions[0].explanation);
  const links = questions.flatMap((q: { relatedNotes: unknown[] }) => q.relatedNotes);
  assert.ok(links.length);
  for (const item of links) {
    assert.ok(item.title);
    assert.ok(!("content" in item) && !("html" in item));
  }
  assert.equal((await read("/api/study/sources?question=81001")).status, 200);
});

test("direct visits and Next navigation respect the launch window", async () => {
  for (const path of [
    "/notes", "/notes/s3-02", "/notes/s1-04?view=summary", "/notes/atlas?note=s1-04",
    "/civil-notes", "/civil-notes/korean", "/civil-notes/korean/grammar",
    "/9급-국가직-일반행정/국어/notes", "/wrong-answers",
    "/9급-국가직-일반행정/wrong-answers", "/9급-국가직-일반행정/국어/wrong-answers",
  ]) {
    for (const rsc of [false, true]) {
      const res = await read(path, rsc ? { headers: { RSC: "1" } } : {});
      assert.equal(res.status, 200, path);
      assert.match(res.headers.get("cache-control") ?? "", /no-store/, path);
      const body = await res.text();
      if (path.startsWith("/notes")) {
        const payload = body.replaceAll('\\"', '"');
        assert.equal(/"search":"[^"]{20,}"/.test(payload), preview, path + " sidebar index");
      }
      if (preview) {
        assert.match(body, /public-preview/, path);
        continue;
      }
      assert.match(body, /이용권 확인 중|"member":null/, path);
      assert.doesNotMatch(body, /NoteLesson\.tsx|WrongAnswers\.tsx|ExamWrongSummary\.tsx|noteContents|noteStyleCSS|NationalNotebook\.tsx|PoolNotebook\.tsx/, path);
    }
  }
});

test("guest note endpoints and notebook downloads respect launch", async () => {
  for (const path of [
    "/api/notes?id=s3-02", "/api/notes?slug=korean&id=logic&course=1",
    "/api/study/sources?note=s3-02&image=0", "/api/study/sources?note=s3-02&question=81001",
    "/api/study/sources?practice&question=81001", "/api/study/sources?counts&question=81001",
    "/exam-pools/000b926ee35ee904.gz",
    ...(preview ? [] : ["/r2/notes/index.json", "/r2/civil-notes/korean.json", "/r2/civil-notes-auto/meta.json"]),
  ]) {
    const res = await read(path);
    if (preview) {
      assert.notEqual(res.status, 401, path);
      assert.notEqual(res.status, 403, path);
      if (path.startsWith("/api/notes?id=")) assert.equal(res.status, 200, path);
      continue;
    }
    assert.equal(res.status, 401, path);
    assert.match(res.headers.get("cache-control") ?? "", /private.*no-store/);
    assert.equal(await res.text(), "");
  }
});

test("banners require server authorization even during public preview", async () => {
  for (const [method, path] of [
    ["POST", "/api/banners/verify"], ["POST", "/api/banners"], ["DELETE", "/api/banners"],
    ["POST", "/api/banners/upload"],
  ]) {
    const body = path.endsWith("/upload") ? new FormData() : "{}";
    const result = await read(path, { method, body });
    assert.ok([403, 503].includes(result.status), method + " " + path);
    assert.match(result.headers.get("cache-control") ?? "", /private.*no-store/);
  }
});

test("a cross-origin request cannot write the session cookie", async () => {
  const res = await read("/api/auth/session", {
    method: "POST", headers: { origin: "https://example.org", "x-gcnote-session": "sync" },
  });
  assert.equal(res.status, 403);
  assert.equal(res.headers.get("set-cookie"), null);
});

test("invitation server proof accepts a lookup without granting any reward", async () => {
  const res = await read("/api/invite", {
    method: "POST",
    headers: { Origin: new URL(base).origin, "Content-Type": "application/json" },
    body: JSON.stringify({ action: "start", code: "0000000000000000" }),
  });
  assert.equal(res.status, 404, "unknown invitation should return 404, check REFERRAL_SERVER_KEY if 503");
  assert.equal(await res.json(), null);
});
