"use client";
import { useEffect, useState } from "react";

export function useResource<T>(url: string) {
  const [result, setResult] = useState<{ url: string; data?: T; failed?: boolean }>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!url) return;
    const ctrl = new AbortController();
    fetch(url, {signal: ctrl.signal}).then(r => {
      if (!r.ok) throw Error("source");
      return r.json();
    }).then(data => { if (!ctrl.signal.aborted) setResult({ url, data }); })
      .catch(() => { if (!ctrl.signal.aborted) setResult({ url, failed: true }); });
    return () => ctrl.abort();
  }, [url, attempt]);
  const data = result?.url === url ? result.data : undefined;
  const wait = result?.url === url && result.failed
    ? <p role="alert">자료를 불러올 수 없습니다. <button onClick={() => {setResult(undefined);retry(n => n+1);}}>다시 시도</button></p>
    : <p role="status">자료를 불러오는 중…</p>;
  return { data, wait };
}
