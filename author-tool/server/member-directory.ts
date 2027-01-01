import express from 'express';

const filters = new Set(['all', 'active', 'soon', 'expired', 'none', 'pending', 'trial', 'paid', 'referral', 'adjusted', 'converted']);
const sorts = new Set(['study_desc', 'study_asc', 'grades_desc', 'grades_asc',
  'invites_desc', 'invites_asc', 'joined_desc', 'joined_asc', 'expiry_desc', 'expiry_asc']);
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;

async function call(res: express.Response, rpc: 'author_directory' | 'author_member_action', params: object) {
  try {
    const { url, publishableKey, proof } = JSON.parse(process.env.MEMBER_DIRECTORY_CONFIG || '{}');
    if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) || !publishableKey || !/^[a-f0-9]{64}$/.test(proof)) {
      res.sendStatus(503);
      return;
    }
    const upstream = await fetch(url + '/rest/v1/rpc/' + rpc, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10_000),
      headers: { apikey: publishableKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...params, proof }),
    });
    if (!upstream.ok) {
      res.sendStatus(502);
      return;
    }
    res.json(await upstream.json());
  } catch {
    // Never forward database error bodies or the server credential.
    res.sendStatus(503);
  }
}

// Mount only behind protectAdmin, never in the unauthenticated development server.
export function registerDirectory(app: express.Express) {
  app.get('/api/admin-session', (_req, res) => { res.sendStatus(204); });
  app.post('/api/member-directory', express.json({ limit: '4kb' }), async (req, res) => {
    const { query_text, filter_key, page_no, detail_id, sort_key = 'joined_desc' } = req.body ?? {};
    if (typeof query_text !== 'string' || query_text.length > 254 || !filters.has(filter_key)
        || !sorts.has(sort_key)
        || !Number.isInteger(page_no) || page_no < 1 || page_no > 1_000_000
        || (detail_id !== null && (typeof detail_id !== 'string' || !uuid.test(detail_id)))) {
      res.sendStatus(400);
      return;
    }
    await call(res, 'author_directory', { query_text, filter_key, page_no, detail_id, sort_key });
  });
  app.post('/api/member-action', express.json({ limit: '8kb' }), async (req, res) => {
    const { target, action, request_id, content, expected_until } = req.body ?? {};
    if (typeof target !== 'string' || !uuid.test(target)) return void res.sendStatus(400);
    if (action === 'overview') {
      await call(res, 'author_member_action', { target, action, request_id: null, content: null, expected_until: null });
      return;
    }
    if (typeof request_id !== 'string' || !uuid.test(request_id) || typeof content !== 'string'
        || !['message', 'expiry'].includes(action)) return void res.sendStatus(400);
    if (action === 'message') {
      if (!content.trim() || content.length > 1000) return void res.sendStatus(400);
    } else if (!/^20\d\d-\d\d-\d\d$/.test(content) || !Number.isFinite(Date.parse(content))
        || new Date(content).toISOString().slice(0,10) !== content
        || (expected_until !== null && (typeof expected_until !== 'string' || !Number.isFinite(Date.parse(expected_until))))) {
      return void res.sendStatus(400);
    }
    await call(res, 'author_member_action', {
      target, action, request_id, content: content.trim(), expected_until: action === 'expiry' ? expected_until : null,
    });
  });
}
