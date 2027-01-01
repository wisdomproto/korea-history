import { ReviewSync, type Change, type Exchange } from "./review-sync";
// Guest data uses the original keys. Never infer ownership from a browser.
//
// v3 (per-subject): keys are namespaced by (examSlug, subjectSlug).
//   wrong-answers:한능검:한국사
//   wrong-answers:9급-국가직:국어
//   wrong-answers:9급-국가직:행정법
//
// Auto-migration:
//   "wrong-answers"          (v1) → "wrong-answers:한능검:한국사"
//   "wrong-answers:한능검"    (v2) → "wrong-answers:한능검:한국사"

export interface WrongAnswer {
  questionId: number;
  examId: number;
  paperId?: string;
  examNumber: number;
  questionNumber: number;
  selectedAnswer: number;
  correctAnswer: number;
  acceptedAnswers?: number[];
  questionContent: string;
  era: string;
  category: string;
  points: number;
  createdAt: string;
  resolved: boolean;
  resolvedAt?: string;
}

const LEGACY_V1_KEY = "wrong-answers";
const KEY_PREFIX = "wrong-answers:";
const DEFAULT_EXAM_SLUG = "한능검";
const DEFAULT_SUBJECT_SLUG = "한국사";

const compoundKey = (examSlug: string, subjectSlug: string) =>
  `${KEY_PREFIX}${examSlug}:${subjectSlug}`;

// Preserve newer records if a browser still has more than one storage version.
function migrate() {
  if (typeof window === "undefined") return;
  const keys = [LEGACY_V1_KEY];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(KEY_PREFIX) && !key.slice(KEY_PREFIX.length).includes(":")) keys.push(key);
  }
  for (const key of keys) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    const exam = key === LEGACY_V1_KEY ? DEFAULT_EXAM_SLUG : key.slice(KEY_PREFIX.length);
    const target = compoundKey(exam, DEFAULT_SUBJECT_SLUG);
    try {
      const prior = JSON.parse(raw);
      const current = JSON.parse(localStorage.getItem(target) ?? "[]");
      if (!Array.isArray(prior) || !Array.isArray(current)) continue;
      const merged = new Map([...prior,...current].map(row => [row.questionId,row]));
      localStorage.setItem(target, JSON.stringify([...merged.values()]));
      localStorage.removeItem(key);
    } catch { /* Leave unreadable data untouched. */ }
  }
}

function guestAnswers(
  examSlug: string = DEFAULT_EXAM_SLUG,
  subjectSlug: string = DEFAULT_SUBJECT_SLUG,
): WrongAnswer[] {
  if (typeof window === "undefined") return [];
  try {
    migrate();
    const raw = localStorage.getItem(compoundKey(examSlug, subjectSlug));
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}


let account: ReviewSync | null = null;
const listeners = new Set<() => void>();
let snapshot = { version: 0, status: "guest" as "guest" | ReviewSync["status"], owner: null as string | null };
function changed() {
  snapshot = { version: snapshot.version+1, status: account?.status ?? "guest", owner: account?.owner ?? null };
  for (const notify of listeners) notify();
}
export const getReviewState = () => snapshot;
export function observeReviews(notify: () => void) {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
}

function acknowledgeImport(changes: Change[]) {
  // Only remove the exact guest entries the user chose and the server acknowledged.
  const grouped = new Map<string, Map<number,string>>();
  for (const {exam,subject,answer,id} of changes) {
    const key = compoundKey(exam,subject);
    const selected = grouped.get(key) ?? new Map<number,string>();
    selected.set(id,JSON.stringify(answer));
    grouped.set(key,selected);
  }
  for (const [key,selected] of grouped) {
    try {
      const entries: WrongAnswer[] = JSON.parse(localStorage.getItem(key) || "[]");
      const rest = entries.filter(a => selected.get(a.questionId) !== JSON.stringify(a));
      if (rest.length !== entries.length) localStorage.setItem(key,JSON.stringify(rest));
    } catch { /* Never discard data after a failed local read. */ }
  }
}

export function setReviewOwner(owner: string | null, exchange: Exchange) {
  if (owner === (account?.owner ?? null)) return;
  account?.stop();
  let store: Storage | null = null;
  try { store = window.localStorage; } catch {}
  account = owner ? new ReviewSync(owner, exchange, changed, acknowledgeImport, store) : null;
  changed();
}
export function syncReviews() { return account?.sync(); }
export function guestReviewCount(exam: string, subject: string) {
  return guestAnswers(exam, subject).length;
}
export function importReviews(exam: string, subject: string) {
  const records = guestAnswers(exam, subject);
  account?.enqueue(records.map(answer => ({ kind: "import", exam, subject, id: answer.questionId, answer })));
}

export function getWrongAnswers(exam = DEFAULT_EXAM_SLUG, subject = DEFAULT_SUBJECT_SLUG): WrongAnswer[] {
  if (!account) return guestAnswers(exam, subject);
  return account.entries().flatMap(row => row.exam === exam && row.subject === subject && row.answer ? [row.answer] : []);
}

function writeGuest(answers: WrongAnswer[], exam: string, subject: string) {
  try { localStorage.setItem(compoundKey(exam,subject), JSON.stringify(answers)); } catch {}
  changed();
}

// Compare with the snapshot the user actually edited. Never replace a subject
// on the server: another device may have added questions in the meantime.
export function saveWrongAnswers(answers: WrongAnswer[], exam = DEFAULT_EXAM_SLUG, subject = DEFAULT_SUBJECT_SLUG,
  previous = getWrongAnswers(exam, subject)) {
  if (!account) return writeGuest(answers, exam, subject);
  const after = new Map(answers.map(a => [a.questionId, a]));
  const changes: Change[] = [];
  for (const old of previous) {
    const id = old.questionId;
    const item = after.get(id);
    if (!item) changes.push({ kind: "delete", exam, subject, id });
    else if (old.resolved !== item.resolved) changes.push({ kind: item.resolved ? "resolve" : "reopen", exam, subject, id });
    after.delete(id);
  }
  for (const [id, answer] of after) changes.push({ kind: "wrong", exam, subject, id, answer });
  account.enqueue(changes);
}

export function addWrongAnswer(entry: Omit<WrongAnswer, "createdAt" | "resolved">,
  exam = DEFAULT_EXAM_SLUG, subject = DEFAULT_SUBJECT_SLUG) {
  const answer = { ...entry, createdAt: new Date().toISOString(), resolved: false };
  if (account) return account.enqueue([{ kind: "wrong", exam, subject, id: entry.questionId, answer }]);
  const rest = guestAnswers(exam,subject).filter(a => a.questionId !== entry.questionId);
  writeGuest([...rest, answer], exam, subject);
}

export function resolveWrongAnswer(id: number, exam = DEFAULT_EXAM_SLUG, subject = DEFAULT_SUBJECT_SLUG) {
  // An answer from another device may not have been downloaded yet.
  if (account) return account.enqueue([{ kind: "resolve", exam, subject, id }]);
  const answers = guestAnswers(exam,subject);
  const entry = answers.find(a => a.questionId === id);
  if (entry && !entry.resolved) {
    entry.resolved = true;
    entry.resolvedAt = new Date().toISOString();
    writeGuest(answers,exam,subject);
  }
}

/**
 * Handle answer submission — auto-save wrong / auto-resolve.
 */
export function handleAnswerResult(
  questionId: number,
  examId: number,
  examNumber: number,
  questionNumber: number,
  selectedAnswer: number,
  correctAnswer: number,
  isCorrect: boolean,
  questionContent: string,
  era: string,
  category: string,
  points: number,
  examSlug: string = DEFAULT_EXAM_SLUG,
  subjectSlug: string = DEFAULT_SUBJECT_SLUG,
  paperId?: string,
  acceptedAnswers?: number[],
): void {
  // Per-device exam scores must not include mistakes from other devices.
  if (account && examSlug === DEFAULT_EXAM_SLUG) {
    try {
      const key = "gcnote:score:" + account.owner + ":" + examNumber;
      const score = JSON.parse(localStorage.getItem(key) || "{}");
      score[questionNumber] = isCorrect ? null : era;
      localStorage.setItem(key, JSON.stringify(score));
    } catch {}
  }
  if (isCorrect) {
    resolveWrongAnswer(questionId, examSlug, subjectSlug);
  } else {
    addWrongAnswer(
      {
        questionId,
        paperId,
        examId,
        examNumber,
        questionNumber,
        selectedAnswer,
        correctAnswer,
        acceptedAnswers,
        questionContent,
        era,
        category,
        points,
      },
      examSlug,
      subjectSlug,
    );
  }
}

/**
 * (examSlug, subjectSlug) tuples that have stored wrong answers.
 */
export interface WrongAnswerSlot {
  examSlug: string;
  subjectSlug: string;
  count: number;
  unresolvedCount: number;
}

export function listWrongAnswerSlots(): WrongAnswerSlot[] {
  if (typeof window === "undefined") return [];
  if (account) {
    const slots = new Map<string, WrongAnswerSlot>();
    for (const {exam,subject,answer} of account.entries()) {
      if (!answer) continue;
      const k = compoundKey(exam,subject);
      const slot = slots.get(k) ?? { examSlug:exam, subjectSlug:subject, count:0, unresolvedCount:0 };
      slot.count++;
      if (!answer.resolved) slot.unresolvedCount++;
      slots.set(k,slot);
    }
    return [...slots.values()];
  }
  migrate();
  const out: WrongAnswerSlot[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k || !k.startsWith(KEY_PREFIX)) continue;
    const rest = k.slice(KEY_PREFIX.length);
    const idx = rest.indexOf(":");
    if (idx < 0) continue; // skip legacy v2 (already migrated by migrate())
    const examSlug = rest.slice(0, idx);
    const subjectSlug = rest.slice(idx + 1);
    try {
      const arr = JSON.parse(localStorage.getItem(k) || "[]") as WrongAnswer[];
      out.push({
        examSlug,
        subjectSlug,
        count: arr.length,
        unresolvedCount: arr.filter((a) => !a.resolved).length,
      });
    } catch {
      // ignore corrupt
    }
  }
  return out;
}

/**
 * 시험 단위로 모든 과목 오답 합산.
 */
export function getWrongAnswersByExam(examSlug: string): WrongAnswerSlot[] {
  return listWrongAnswerSlots().filter((s) => s.examSlug === examSlug);
}
