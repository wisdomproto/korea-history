"use client";
import Link from "next/link";
import { useState } from "react";

export type Entry = {
  label: string;
  subject: string;
  path: string;
  count: number;
};
const clean = (s: string) => s.toLowerCase().replace(/[\s-]/g, "");
export default function PoolDirectory({ entries }: { entries: Entry[] }) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(12);
  const items = entries.filter((e) =>
    clean(e.label + e.subject).includes(clean(query)),
  );
  return (
    <section className="my-8">
      <h2 className="text-xl font-bold">시험별 요약노트 · 빈칸 도전</h2>
      <input
        className="my-4 w-full rounded-xl border border-slate-200 bg-white p-4"
        type="search"
        placeholder="시험명 또는 과목명 검색"
        aria-label="시험별 요약노트 검색"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setLimit(12);
        }}
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.slice(0, limit).map((e) => (
          <Link
            key={e.path}
            prefetch={false}
            href={e.path}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-violet-400"
          >
            <small className="block text-slate-500">{e.label}</small>
            <strong className="block py-2">{e.subject}</strong>
            <span className="text-sm font-bold text-violet-800">
              기출 {e.count.toLocaleString()}문항 살펴보기 →
            </span>
          </Link>
        ))}
      </div>
      {items.length === 0 ? (
        <p>검색 결과가 없습니다.</p>
      ) : (
        items.length > limit && (
          <button
            className="mt-4 rounded-xl bg-white px-5 py-3 font-bold"
            onClick={() => setLimit(limit + 24)}
          >
            더 보기 ({limit} / {items.length})
          </button>
        )
      )}
    </section>
  );
}
