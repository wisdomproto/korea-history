import type { BetaAnalyticsDataClient, protos } from '@google-analytics/data';
import type { BannerClicks } from '../../src/features/analytics/types/analytics.types.js';

type Report = protos.google.analytics.data.v1beta.IRunReportResponse;

// Enhanced Measurement already records these links. Do not add a second click event.
const product = 'https://smartstore.naver.com/skykid/products/13981369086';

export async function readBannerClicks(
  client: BetaAnalyticsDataClient, property: string, startDate: string, endDate: string,
): Promise<BannerClicks> {
  const exact = (fieldName: string, value: string) => ({
    filter: { fieldName, stringFilter: { matchType: 'EXACT' as const, value } },
  });
  const common = {
    dateRanges: [{ startDate, endDate }],
    dimensionFilter: {
      andGroup: {
        expressions: [
          exact('eventName', 'click'),
          { filter: { fieldName: 'hostName', inListFilter: { values: ['gcnote.co.kr', 'www.gcnote.co.kr'] } } },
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
    ],
  }, { timeout: 8000 });
  return summarizeBannerClicks(batch.reports ?? []);
}

export function summarizeBannerClicks(reports: Report[]): BannerClicks {
  const [total, breakdown, topPages] = reports;
  if (!total || !breakdown || !topPages) throw new Error('Incomplete banner report');
  const metrics = total.rows?.[0]?.metricValues;
  const placements = { inline: 0, left: 0, right: 0, unknown: 0 };
  const days = new Map<string, number>();
  for (const row of breakdown.rows ?? []) {
    const raw = row.dimensionValues?.[0]?.value ?? '';
    const classes = row.dimensionValues?.[1]?.value ?? '';
    const count = Number(row.metricValues?.[0]?.value ?? 0);
    // Next CSS module hashes change between builds. Only match the role suffix.
    const has = (role: string) => classes.split(/\s+/).some(c => c.endsWith('__' + role));
    const placement = has('banner') ? 'inline' : has('rail') ? (has('gold') ? 'right' : 'left') : 'unknown';
    placements[placement] += count;
    if (/^\d{8}$/.test(raw)) {
      const date = raw.replace(/^(\d{4})(\d\d)(\d\d)$/, '$1-$2-$3');
      days.set(date, (days.get(date) ?? 0) + count);
    }
  }
  return {
    clicks: Number(metrics?.[0]?.value ?? 0),
    users: Number(metrics?.[1]?.value ?? 0),
    placements,
    daily: [...days].sort(([a], [b]) => b.localeCompare(a)).map(([date, clicks]) => ({ date, clicks })),
    pages: (topPages.rows ?? []).map(row => ({
      path: row.dimensionValues?.[0]?.value || '(not set)',
      clicks: Number(row.metricValues?.[0]?.value ?? 0),
    })),
  };
}
