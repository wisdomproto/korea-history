"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getReviewState, guestReviewCount, importReviews, observeReviews, syncReviews } from "@/lib/wrong-answers";

const initial = { version: 0, owner: null, status: "loading" as const };
export function useReviewState() {
  return useSyncExternalStore(observeReviews, getReviewState, () => initial);
}

export default function ReviewStatus({ exam, subject }: { exam?: string; subject?: string }) {
  const { status, owner } = useReviewState();
  useEffect(() => {
    if (!owner) return;
    void syncReviews();
    const id = setInterval(() => {
      if (!document.hidden) void syncReviews();
    }, 30000);
    return () => clearInterval(id);
  }, [owner]);
  const count = owner && exam && subject ? guestReviewCount(exam, subject) : 0;
  const failed = status === "error";
  const busy = status === "syncing" || status === "loading";
  if (status === "guest") return <p className="mb-5 mt-2 text-xs text-slate-500">이 브라우저에만 저장됩니다. 로그인 후 이 기기의 오답을 가져올 수 있어요.</p>;
  return <div className="mb-5 mt-2">
    <div className="flex items-center gap-2 text-xs text-slate-500" role="status">
      <svg className={failed ? "text-amber-600" : "text-blue-600"} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M6 18a5 5 0 0 1-1-9.9 7 7 0 0 1 13.3 1A4.5 4.5 0 0 1 18 18H6Z"/>
        {status === "saved" && <path d="m9 12 2 2 4-4"/>}
      </svg>
      <span>{failed ? "동기화가 지연되고 있어요. 연결되면 다시 시도합니다."
        : status === "saved" ? "계정에 저장됨 · 다른 기기에서도 이어서 복습할 수 있어요"
        : status === "locked" ? "이용권을 확인해 주세요" : "오답노트 동기화 중…"}</span>
      {!busy && <button className="ml-auto shrink-0 font-semibold text-blue-700" onClick={() => void syncReviews()}>
        {failed ? "다시 시도" : "새로고침"}
      </button>}
    </div>
    {count > 0 && exam && subject && <section className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-slate-700">
      <div><strong>이 기기에만 저장된 오답 {count}개</strong>
        <p className="mt-1 text-xs">내 기록이 맞으면 현재 계정으로 옮겨 주세요. 중복된 문제는 계정의 기록을 유지합니다.</p>
      </div>
      <button className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
        disabled={status !== "saved"} onClick={() => {
          if (confirm(`${exam} · ${subject} 오답 ${count}개를 현재 계정으로 옮길까요? 저장이 끝나면 이 기기의 비회원 목록에서 사라집니다.`))
            importReviews(exam, subject);
        }}>이 기기 오답 가져오기</button>
    </section>}
  </div>;
}
