import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import express from 'express';
import { protectAdmin } from './admin-auth.js';
import { registerDirectory } from './member-directory.js';

test('only an active administrator session can read protected resources', async t => {
  const app = express();
  protectAdmin(app);
  registerDirectory(app);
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
  assert.match(await (await request('/admin/members')).text(), /name="next" value="members"/);
  const directory = (cookie = '', params = {}, origin = 'https://' + host) =>
    request('/api/member-directory', { method: 'POST',
      headers: { cookie, origin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query_text: '', filter_key: 'all', page_no: 1, detail_id: null, ...params }) });
  assert.equal((await directory()).status, 401);
  const action = (cookie: string, data: object, origin = 'https://' + host) =>
    request('/api/member-action', { method: 'POST', headers: { cookie, origin, 'Content-Type': 'application/json' },
      body: JSON.stringify(data) });
  assert.equal((await action('', {})).status, 401);
  assert.equal((await request('/api/admin-session')).status, 401);
  assert.equal((await request('/docs/strategy.html')).status, 303);
  assert.equal((await request('/api/projects')).status, 401);
  assert.equal((await login('wrong')).status, 401);
  const response = await login('local-only-fixture');
  assert.equal(response.status, 303);
  const header = response.headers.get('set-cookie')!;
  assert.match(header, /HttpOnly; Secure; SameSite=Lax/);
  const cookie = header.split(';')[0];
  assert.equal((await request('/api/admin-session', { headers: { cookie } })).status, 204);
  assert.equal((await directory(cookie, {}, 'https://other.invalid')).status, 403);
  for (const params of [{ sort_key: 'bad' }, { filter_key: 'unknown' }, { page_no: 0 }, { detail_id: 'abc' }, { query_text: 'x'.repeat(255) }]) {
    assert.equal((await directory(cookie, params)).status, 400);
  }
  const originalConfig = process.env.MEMBER_DIRECTORY_CONFIG;
  const originalFetch = globalThis.fetch;
  try {
    delete process.env.MEMBER_DIRECTORY_CONFIG;
    assert.equal((await directory(cookie)).status, 503);
    const url = 'https://fixture.supabase.co';
    const proof = 'a'.repeat(64);
    process.env.MEMBER_DIRECTORY_CONFIG = JSON.stringify({ url, publishableKey: 'fixture', proof });
    const calls: unknown[] = [];
    globalThis.fetch = async (input, options) => {
      if (!String(input).startsWith(url)) return originalFetch(input, options);
      calls.push([input, JSON.parse(String(options?.body))]);
      if (calls.length === 3) return new Response(proof, { status: 403 });
      return Response.json({ total: 0, rows: [] });
    };
    const id = '00000000-0000-4000-8000-000000000001';
    for (const detail_id of [null, id]) {
      const result = await directory(cookie, { proof: 'ignored', detail_id, rpc: 'other' });
      assert.match(result.headers.get('cache-control')!, /no-store/);
      assert.deepEqual(await result.json(), { total: 0, rows: [] });
      assert.deepEqual(calls.at(-1), [url + '/rest/v1/rpc/author_directory',
        { query_text: '', filter_key: 'all', page_no: 1, detail_id, sort_key: 'joined_desc', proof }]);
    }
    const failed = await directory(cookie);
    assert.equal(failed.status, 502);
    assert.equal((await failed.text()).includes(proof), false);
    for (const sort_key of ['study_desc','study_asc','grades_desc','grades_asc','invites_desc','invites_asc','joined_desc','joined_asc','expiry_desc','expiry_asc']) {
      const sorted = { query_text: 'sample', filter_key: 'active', page_no: 2, detail_id: null, sort_key };
      assert.equal((await directory(cookie, sorted)).status, 200);
      assert.deepEqual(calls.at(-1), [url + '/rest/v1/rpc/author_directory', { ...sorted, proof }]);
    }
    assert.equal((await directory(cookie, { filter_key: 'pending' })).status, 200);
    assert.equal((calls.at(-1) as [string, {filter_key: string}])[1].filter_key, 'pending');
    const params = { target: id, request_id: id, action: 'message', content: 'hello', expected_until: null };
    assert.equal((await action(cookie, params, 'https://other.invalid')).status, 403);
    for (const invalid of [
      { content: '   ' }, { content: 'x'.repeat(1001) }, { target: 'all' }, { action: 'delete' },
      { action: 'expiry', content: '2027-02-29' }, { action: 'expiry', content: '2027-02-25', expected_until: 'bad' },
    ]) assert.equal((await action(cookie, { ...params, ...invalid })).status, 400);
    for (const body of [params, { ...params, action: 'expiry', content: '2028-02-29' }]) {
      assert.equal((await action(cookie, { ...body, proof: 'ignored' })).status, 200);
      assert.deepEqual(calls.at(-1), [url + '/rest/v1/rpc/author_member_action', { ...body, proof }]);
    }
    assert.equal((await action(cookie, { ...params, action: 'overview' })).status, 200);
    assert.deepEqual(calls.at(-1), [url + '/rest/v1/rpc/author_member_action',
      { target: id, action: 'overview', request_id: null, content: null, expected_until: null, proof }]);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalConfig === undefined) delete process.env.MEMBER_DIRECTORY_CONFIG;
    else process.env.MEMBER_DIRECTORY_CONFIG = originalConfig;
  }
  for (const path of ['/admin/', '/docs/strategy.html', '/api/projects']) {
    const result = await request(path, { headers: { cookie } });
    assert.equal(await result.text(), 'protected');
    assert.match(result.headers.get('cache-control')!, /no-store/);
  }
  assert.equal((await request('/api/projects', { method: 'POST', headers: { cookie, Origin: 'https://other.invalid' } })).status, 403);
  assert.equal((await request('/admin/logout', { method: 'POST', headers: { cookie, Origin: 'https://' + host } })).status, 303);
  assert.equal((await request('/api/projects', { headers: { cookie } })).status, 401);
  assert.equal((await directory(cookie)).status, 401);
  assert.equal((await action(cookie, {})).status, 401);
  const resume = await request('/admin/login', { method: 'POST', headers: { Origin: 'https://' + host },
    body: new URLSearchParams({ password: 'local-only-fixture', next: 'members' }) });
  assert.equal(resume.headers.get('location'), '/admin/members');
  for (let n = 0; n < 8; n++) assert.equal((await login('wrong')).status, 401);
  assert.equal((await login('wrong')).status, 429);
});
