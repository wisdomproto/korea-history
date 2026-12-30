import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { addDays, koreaToday } from '../../src/features/analytics/dashboardDates.js';
import BannerClicksCard, { LiveBannerCard } from '../../src/features/analytics/components/BannerClicksCard.js';
import { readLiveBanners, summarizeBannerClicks } from './banner-clicks.js';

const row = (dimensions: string[], ...metrics: number[]) => ({
  dimensionValues: dimensions.map(value => ({ value })),
  metricValues: metrics.map(value => ({ value: String(value) })),
});

test('keeps period users distinct and groups historical CSS hashes, both rails and unknown locations', () => {
  const data = summarizeBannerClicks([
    { rows: [row([], 11, 5)] },
    { rows: [
      row(['20261229', 'PdfPromo-module__old__banner'], 5),
      row(['20261230', 'PdfPromo-module__new__banner'], 1),
      row(['20261230', 'PdfPromo-module__new__rail'], 1),
      row(['20261229', 'PdfPromo-module__old__rail PdfPromo-module__old__gold'], 2),
      row(['20261229', '(not set)'], 2),
    ] },
    { rows: [row(['/notes'], 6), row(['/'], 5)] },
    {},
  ]);
  assert.equal(data.clicks, 11);
  assert.equal(data.users, 5);
  assert.equal(data.measuredClicks, 0);
  assert.deepEqual(Object.values(data.placements).map(p => p.clicks), [6, 1, 2, 2]);
  assert.deepEqual(data.daily.map(d => [d.date, d.clicks]), [['2026-12-30', 2], ['2026-12-29', 9]]);
  assert.deepEqual(data.pages[0], { path: '/notes', clicks: 6 });
});

test('empty report differs from unavailable data', () => {
  const range = { startDate: '2026-12-01', endDate: '2026-12-07' };
  const empty = summarizeBannerClicks([{}, {}, {}, {}]);
  assert.equal(empty.clicks, 0);
  assert.throws(() => summarizeBannerClicks([]), /Incomplete/);
  assert.match(renderToStaticMarkup(createElement(BannerClicksCard, { data: empty, range })), /기록된 클릭이 없어요/);
  assert.match(renderToStaticMarkup(createElement(BannerClicksCard, { data: null, range })), /불러오지 못했어요/);
});

test('CTR uses measured clicks only, includes view-only days and does not average rates', () => {
  const range = { startDate: '2026-12-29', endDate: '2026-12-31' };
  const data = summarizeBannerClicks([
    { rows: [row([], 20, 10)] },
    { rows: [
      row(['20261229', 'PdfPromo-module__old__banner'], 17),
      row(['20261229', 'pdf-v1-inline PdfPromo-module__new__banner'], 2),
      row(['20261230', 'pdf-v1-right'], 1),
    ] },
    {},
    { rows: [
      row(['20261229', 'pdf_banner_view_inline'], 25),
      row(['20261230', 'pdf_banner_view_right'], 15),
      row(['20261231', 'pdf_banner_view_left'], 10),
    ] },
  ]);
  assert.equal(data.clicks, 20);
  assert.equal(data.measuredClicks, 3);
  assert.equal(data.impressions, 50);
  assert.deepEqual(data.placements.inline, { clicks: 19, measuredClicks: 2, impressions: 25 });
  assert.deepEqual(data.daily[0], { date: '2026-12-31', clicks: 0, measuredClicks: 0, impressions: 10 });
  const html = renderToStaticMarkup(createElement(BannerClicksCard, { data, range }));
  assert.match(html, /6\.00%/);
  assert.match(html, /8\.00%/);
  assert.match(html, /6\.67%/);
  assert.match(html, /0\.00%/);
  assert.doesNotMatch(html, /40\.00%/);
});

test('report dates roll over at midnight in Korea and span year boundaries', () => {
  assert.equal(koreaToday(new Date('2026-12-31T15:00:00Z')), '2027-01-01');
  assert.equal(addDays('2027-01-01', -6), '2026-12-26');
});

test('live reports isolate placement clicks and use one 30-minute window even if site totals fail', async () => {
  const requests: { minuteRanges: unknown; dimensionFilter?: unknown }[] = [];
  const client = {
    async runRealtimeReport(request: typeof requests[number]) {
      requests.push(request);
      if (!request.dimensionFilter) throw Error('site unavailable');
      return [{ rows: [
        row(['pdf_banner_view_inline'], 20), row(['pdf_banner_view_right'], 30),
        row(['click'], 57), row(['pdf_banner_click_right'], 1), row(['pdf_banner_click_inline'], 2),
      ] }];
    },
  } as unknown as Parameters<typeof readLiveBanners>[0];
  const data = await readLiveBanners(client, 'properties/test');
  assert.equal(requests.length, 2);
  for (const q of requests) assert.deepEqual(q.minuteRanges, [{ startMinutesAgo: 29, endMinutesAgo: 0 }]);
  assert.equal(data.clicks, 3);
  assert.equal(data.impressions, 50);
  assert.equal(data.placements.left.clicks, 0);
  assert.equal(data.placements.right.clicks, 1);
  assert.equal(data.site, null);
  const html = renderToStaticMarkup(createElement(LiveBannerCard, { data, failed: true, refreshing: false }));
  assert.match(html, /6\.00%/);
  assert.match(html, /마지막으로 확인한 수치/);
  assert.match(html, /최근 30분/);
  assert.doesNotMatch(html, /활성 사용자/);
});
