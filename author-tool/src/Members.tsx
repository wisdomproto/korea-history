import { useEffect } from 'react';
import DirectoryView, { type ReadDirectory } from '../../web/app/admin/members/DirectoryView';
import MemberTools from './MemberTools';

const read: ReadDirectory = async (params, signal) => {
  const response = await fetch('/api/member-directory', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params), cache: 'no-store', signal,
  });
  if (response.status === 401) location.reload();
  if (!response.ok) return { data: null, error: { code: String(response.status) } };
  return { data: await response.json() };
};

export default function Members() {
  useEffect(() => {
    const verify = async () => {
      try {
        const response = await fetch('/api/admin-session', { cache: 'no-store', redirect: 'error' });
        if (!response.ok) location.reload();
      } catch { location.reload(); }
    };
    const onVisible = () => { if (!document.hidden) void verify(); };
    const timer = setInterval(onVisible, 60_000);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onVisible);
    };
  }, []);
  return <main className="mx-auto max-w-6xl px-4 py-6">
    <DirectoryView read={read} tools={MemberTools} home="/admin/" passes="https://gcnote.co.kr/admin/passes" />
  </main>;
}
