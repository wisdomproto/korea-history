import type { BetaAnalyticsDataClient, protos } from '@google-analytics/data';
import type { BannerClicks, BannerMetrics } from '../../src/features/analytics/types/analytics.types.js';

type Report = protos.google.analytics.data.v1beta.IRunReportResponse;

// Enhanced Measurement already records these links. Do not add a second click event.
const product = 'https://smartstore.naver.com/skykid/products/13981369086';
const positions = ['inline', 'left', 'right'] as const;
const viewEvent = (position: string) => 'pdf_banner_view_' + position;

export async function readBannerClicks(
  client: BetaAnalyticsDataClient, property: string, startDate: string, endDate: string,
): Promise<BannerClicks> {
  const exact = (fieldName: string, value: string) => ({
    filter: { fieldName, stringFilter: { matchType: 'EXACT' as const, value } },
  });
  const host = { filter: { fieldName: 'hostName', inListFilter: { values: ['gcnote.co.kr', 'www.gcnote.co.kr'] } } };
  const common = {
    dateRanges: [{ startDate, endDate }],
    dimensionFilter: {
      andGroup: {
        expressions: [
          exact('eventName', 'click'),
          host,
          exact('linkUrl', product),
        ],
      },
    },
    metrics: [{ name: 'eventCount' }],
  };
  const [batch] = await client.batchRunReports({
    property,
    requests: [
      // Query users over the full range. Adding daily users would count repeat visitors twice.
      { ...common, metrics: [...common.metrics, { name: 'totalUsers' }] },
      { ...common, dimensions: [{ name: 'date' }, { name: 'linkClasses' }] },
      {
        ...common, dimensions: [{ name: 'pagePath' }], limit: 5,
        orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }, { dimension: { dimensionName: 'pagePath' } }],
      },
      {
        ...common,
        dimensions: [{ name: 'date' }, { name: 'eventName' }],
        dimensionFilter: {
          andGroup: { expressions: [
            host,
            { filter: { fieldName: 'eventName', inListFilter: { values: positions.map(viewEvent) } } },
          ] },
        },
      },
    ],
  }, { timeout: 8000 });
  return summarizeBannerClicks(batch.reports ?? []);
}

export function summarizeBannerClicks(reports: Report[]): BannerClicks {
  const [total, breakdown, topPages, views] = reports;
  if (!total || !breakdown || !topPages || !views) throw new Error('Incomplete banner report');
  const metrics = total.rows?.[0]?.metricValues;
  const empty = (): BannerMetrics => ({ clicks: 0, measuredClicks: 0, impressions: 0 });
  const placements = { inline: empty(), left: empty(), right: empty(), unknown: empty() };
  const days = new Map<string, BannerMetrics>();
  const totals = empty();
  function buckets(raw: string, position: keyof typeof placements) {
    const list = [totals, placements[position]];
    if (/^\d{8}$/.test(raw)) {
      const date = raw.replace(/^(\d{4})(\d\d)(\d\d)$/, '$1-$2-$3');
      const day = days.get(date) ?? empty();
      days.set(date, day);
      list.push(day);
    }
    return list;
  }
  for (const row of breakdown.rows ?? []) {
    const raw = row.dimensionValues?.[0]?.value ?? '';
    const classes = row.dimensionValues?.[1]?.value ?? '';
    const count = Number(row.metricValues?.[0]?.value ?? 0);
    const tokens = classes.split(/\s+/);
    const measured = positions.find(p => tokens.includes('pdf-v1-' + p));
    // Keep pre-release clicks in historical counts, never in the CTR numerator.
    const has = (role: string) => tokens.some(c => c.endsWith('__' + role));
    const legacy = has('banner') ? 'inline' : has('rail') ? (has('gold') ? 'right' : 'left') : 'unknown';
    for (const stats of buckets(raw, measured ?? legacy)) {
      stats.clicks += count;
      if (measured) stats.measuredClicks += count;
    }
  }
  for (const row of views.rows ?? []) {
    const raw = row.dimensionValues?.[0]?.value ?? '';
    const position = positions.find(p => viewEvent(p) === row.dimensionValues?.[1]?.value);
    if (!position) continue;
    for (const stats of buckets(raw, position)) {
      stats.impressions += Number(row.metricValues?.[0]?.value ?? 0);
    }
  }
  return {
    ...totals,
    clicks: Number(metrics?.[0]?.value ?? 0),
    users: Number(metrics?.[1]?.value ?? 0),
    placements,
    daily: [...days].sort(([a], [b]) => b.localeCompare(a)).map(([date, stats]) => ({ date, ...stats })),
    pages: (topPages.rows ?? []).map(row => ({
      path: row.dimensionValues?.[0]?.value || '(not set)',
      clicks: Number(row.metricValues?.[0]?.value ?? 0),
    })),
  };
}
