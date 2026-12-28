import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import express from 'express';
import { protectAdmin } from './admin-auth.js';

test('only an active administrator session can read protected resources', async t => {
  const app = express();
  protectAdmin(app);
  app.use((_req, res) => { res.send('protected'); });
  const server = app.listen(0, '127.0.0.1');
  const previous = process.env.RAILWAY_ADMIN_PASSWORD;
  process.env.RAILWAY_ADMIN_PASSWORD = 'local-only-fixture';
  t.after(() => {
    server.close();
    if (previous === undefined) delete process.env.RAILWAY_ADMIN_PASSWORD;
    else process.env.RAILWAY_ADMIN_PASSWORD = previous;
  });
  await new Promise(resolve => server.once('listening', resolve));
  const address = server.address();
  assert(address && typeof address !== 'string');
  const host = '127.0.0.1:' + address.port;
  const request = (path: string, opts: RequestInit = {}) =>
    fetch('http://' + host + path, { redirect: 'manual', ...opts });
  const login = (password: string) => request('/admin/login', { method: 'POST',
    headers: { Origin: 'https://' + host }, body: new URLSearchParams({ password }) });
  assert.match(await (await request('/admin/')).text(), /type="password"/);
  assert.equal((await request('/docs/strategy.html')).status, 303);
  assert.equal((await request('/api/projects')).status, 401);
  assert.equal((await login('wrong')).status, 401);
  const response = await login('local-only-fixture');
  assert.equal(response.status, 303);
  const header = response.headers.get('set-cookie')!;
  assert.match(header, /HttpOnly; Secure; SameSite=Lax/);
  const cookie = header.split(';')[0];
  for (const path of ['/admin/', '/docs/strategy.html', '/api/projects']) {
    const result = await request(path, { headers: { cookie } });
    assert.equal(await result.text(), 'protected');
    assert.match(result.headers.get('cache-control')!, /no-store/);
  }
  assert.equal((await request('/api/projects', { method: 'POST', headers: { cookie, Origin: 'https://other.invalid' } })).status, 403);
  assert.equal((await request('/admin/logout', { method: 'POST', headers: { cookie, Origin: 'https://' + host } })).status, 303);
  assert.equal((await request('/api/projects', { headers: { cookie } })).status, 401);
  for (let n = 0; n < 8; n++) assert.equal((await login('wrong')).status, 401);
  assert.equal((await login('wrong')).status, 429);
});
