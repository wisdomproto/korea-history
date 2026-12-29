import express from 'express';

const filters = new Set(['all', 'active', 'soon', 'expired', 'none']);
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;

// Mount only behind protectAdmin, never in the unauthenticated development server.
export function registerDirectory(app: express.Express) {
  app.get('/api/admin-session', (_req, res) => { res.sendStatus(204); });
  app.post('/api/member-directory', express.json({ limit: '4kb' }), async (req, res) => {
    const { query_text, filter_key, page_no, detail_id } = req.body ?? {};
    if (typeof query_text !== 'string' || query_text.length > 254 || !filters.has(filter_key)
        || !Number.isInteger(page_no) || page_no < 1 || page_no > 1_000_000
        || (detail_id !== null && (typeof detail_id !== 'string' || !uuid.test(detail_id)))) {
      res.sendStatus(400);
      return;
    }
    try {
      const { url, publishableKey, proof } = JSON.parse(process.env.MEMBER_DIRECTORY_CONFIG || '{}');
      if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) || !publishableKey || !/^[a-f0-9]{64}$/.test(proof)) {
        res.sendStatus(503);
        return;
      }
      const upstream = await fetch(url + '/rest/v1/rpc/author_directory', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10_000),
        headers: { apikey: publishableKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query_text, filter_key, page_no, detail_id, proof }),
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
  });
}
