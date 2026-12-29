import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const Members = lazy(() => import('./Members'));
const members = /^\/admin\/members\/?$/.test(location.pathname);
if (members) document.title = '회원 관리 | 기출노트 저작도구';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {members ? <Suspense fallback={<p>회원 목록을 불러오는 중…</p>}><Members /></Suspense> : <App />}
  </StrictMode>,
);
