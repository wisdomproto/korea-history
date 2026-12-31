import type { BetaAnalyticsDataClient, protos } from '@google-analytics/data';
import type { Audience } from '../../src/features/analytics/types/analytics.types.js';
import { audienceFilter, liveFilter } from './analytics-audience.js';
import type { BannerClicks, BannerMetrics, LiveBannerData } from '../../src/features/analytics/types/analytics.types.js';

type Report = protos.google.analytics.data.v1beta.IRunReportResponse;

// Period reports use only GA4's outbound clicks. Realtime has no linkUrl dimension.
const product = 'https://smartstore.naver.com/skykid/products/13981369086';
const positions = ['inline', 'left', 'right'] as const;
const viewEvent = (position: string) => 'pdf_banner_view_' + position;
const clickEvent = (position: string) => 'pdf_banner_click_' + position;
const empty = (): BannerMetrics => ({ clicks: 0, measuredClicks: 0, impressions: 0 });

export async function readLiveBanners(
  client: BetaAnalyticsDataClient, property: string,
  domestic = false,
): Promise<LiveBannerData> {
  const range = { property, minuteRanges: [{ startMinutesAgo: 29, endMinutesAgo: 0 }] };
  const [events, site] = await Promise.all([
    client.runRealtimeReport({
      ...range,
      dimensions: [{ name: 'eventName' }],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: liveFilter(domestic, { filter: {
        fieldName: 'eventName',
        inListFilter: { values: positions.flatMap(p => [viewEvent(p), clickEvent(p)]) },
      } }),
    }, { timeout: 6000 }),
    // Count visitors once across all pages in the same region.
    client.runRealtimeReport({
      ...range, dimensionFilter: liveFilter(domestic),
      metrics: [{ name: 'activeUsers' }, { name: 'screenPageViews' }],
    }, { timeout: 6000 }).then(([report]) => {
      const values = report.rows?.[0]?.metricValues;
      return { activeUsers: Number(values?.[0]?.value ?? 0), pageViews: Number(values?.[1]?.value ?? 0) };
    }).catch(() => null),
  ]);
  const placements = { inline: empty(), left: empty(), right: empty() };
  const total = empty();
  for (const row of events[0].rows ?? []) {
    const name = row.dimensionValues?.[0]?.value;
    const count = Number(row.metricValues?.[0]?.value ?? 0);
    const position = positions.find(p => name === viewEvent(p) || name === clickEvent(p));
    if (!position) continue;
    for (const stats of [placements[position], total]) {
      if (name === viewEvent(position)) stats.impressions += count;
      else {
        stats.clicks += count;
        stats.measuredClicks += count;
      }
    }
  }
  return { ...total, placements, site, checkedAt: new Date().toISOString() };
}

export async function readBannerClicks(
  client: BetaAnalyticsDataClient, property: string, startDate: string, endDate: string,
  audience: Audience = 'all',
): Promise<BannerClicks> {
  const exact = (fieldName: string, value: string) => ({
    filter: { fieldName, stringFilter: { matchType: 'EXACT' as const, value } },
  });
  const host = audienceFilter(audience);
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
