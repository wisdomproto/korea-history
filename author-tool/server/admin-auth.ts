import express from 'express';
import { randomBytes, timingSafeEqual } from 'node:crypto';

const lifetime = 8 * 60 * 60 * 1000;
const cookie = '__Host-gcnote-admin';
const options = { secure: true, httpOnly: true, sameSite: 'lax', path: '/' } as const;

async function checkPassword(password: string) {
  const local = process.env.RAILWAY_ADMIN_PASSWORD;
  if (local?.trim()) {
    const a = Buffer.from(local);
    const b = Buffer.from(password);
    return a.length === b.length && timingSafeEqual(a, b);
  }
  // Reuse the existing server-side administrator check until a dedicated secret is set.
  const response = await fetch('https://gcnote.co.kr/api/banners/verify', {
    method: 'POST', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(5000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminPassword: password }),
  });
  if (response.status === 403) return false;
  if (response.status !== 204) throw new Error('Administrator verification unavailable');
  return true;
}

function login(message = '', members = false) {
  return `<!doctype html><html lang="ko"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>기출노트 관리자 로그인</title>
<style>
*{box-sizing:border-box}body{background:#f2f6ff;color:#101c3d;margin:0;display:grid;min-height:100svh;place-items:center;font:16px system-ui,sans-serif;letter-spacing:-.03em}
main{background:white;width:min(400px,92vw);border:1px solid #dce5fa;border-radius:22px;padding:36px;box-shadow:0 12px 45px #183e9210}
strong{color:#204ee9}h1{margin:12px 0 26px;font-size:26px}label{font-size:14px;font-weight:600}
input,button{font:inherit;display:block;width:100%;padding:13px;border-radius:11px;border:1px solid #bac9e5;margin-top:8px}
button{cursor:pointer;font-weight:700;background:#204ee9;color:white;border:0;margin-top:18px}
p{color:#b72a32;font-size:14px}small{display:block;margin-top:18px;color:#596785;text-align:center}
</style><main><strong>기출노트</strong><h1>관리자 로그인</h1>
<form action="/admin/login" method="post"><label for="pw">관리자 비밀번호</label>
${members ? '<input type="hidden" name="next" value="members">' : ''}
<input id="pw" name="password" type="password" autocomplete="current-password" required autofocus maxlength="256">
${message ? '<p role="alert">' + message + '</p>' : ''}
<button>로그인</button></form><small>로그인 상태는 최대 8시간 유지됩니다.</small></main></html>`;
}

export function protectAdmin(app: express.Express) {
  const sessions = new Map<string, number>();
  const attempts = new Map<string, number[]>();
  const token = (req: express.Request) =>
    req.headers.cookie?.split(/;\s*/).find(c => c.startsWith(cookie + '='))?.slice(cookie.length + 1) ?? '';

  app.use(['/admin', '/api', '/docs'], (req, res, next) => {
    res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'same-origin' });
    if (!['GET', 'HEAD'].includes(req.method) && req.get('origin') !== 'https://' + req.get('host')) {
      res.sendStatus(403);
      return;
    }
    next();
  });
  app.post('/admin/login', express.urlencoded({ extended: false, limit: '4kb' }), async (req, res) => {
    const members = req.body?.next === 'members';
    const now = Date.now();
    for (const [key, expiry] of sessions) if (expiry <= now) sessions.delete(key);
    const windowStart = now - 5 * 60_000;
    for (const [key, times] of attempts) if (times[times.length - 1] <= windowStart) attempts.delete(key);
    const ip = req.get('x-forwarded-for')?.split(',').pop()?.trim() || req.ip || 'unknown';
    for (const [key, limit] of [['global', 60], ['ip:' + ip, 8]] as const) {
      const times = (attempts.get(key) ?? []).filter(time => time > windowStart);
      if (times.length >= limit) {
        res.status(429).send(login('시도 횟수가 많습니다. 5분 후 다시 시도해 주세요.', members));
        return;
      }
      attempts.set(key, [...times, now]);
    }
    const password = req.body?.password;
    try {
      if (typeof password !== 'string' || !password || !(await checkPassword(password))) {
        res.status(401).send(login('비밀번호를 확인해 주세요.', members));
        return;
      }
    } catch {
      res.status(503).send(login('인증 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.', members));
      return;
    }
    attempts.delete('ip:' + ip);
    sessions.delete(token(req));
    const id = randomBytes(32).toString('hex');
    sessions.set(id, now + lifetime);
    res.cookie(cookie, id, { ...options, maxAge: lifetime }).redirect(303, members ? '/admin/members' : '/admin/');
  });
  app.post('/admin/logout', (req, res) => {
    sessions.delete(token(req));
    res.clearCookie(cookie, options).redirect(303, '/admin/');
  });
  app.use(['/admin', '/api', '/docs'], (req, res, next) => {
    if ((sessions.get(token(req)) ?? 0) > Date.now()) {
      next();
    } else if (req.baseUrl.toLowerCase() === '/api') {
      res.status(401).json({ error: '관리자 로그인이 필요합니다. 새로고침 후 로그인해 주세요.' });
    } else if (req.baseUrl.toLowerCase() === '/admin' && (req.path === '/' || /^\/members\/?$/.test(req.path))) {
      res.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
      res.send(login('', req.path !== '/'));
    } else {
      res.redirect(303, '/admin/');
    }
  });
}
