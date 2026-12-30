import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { addDays, koreaToday } from '../../src/features/analytics/dashboardDates.js';
import BannerClicksCard from '../../src/features/analytics/components/BannerClicksCard.js';
import { summarizeBannerClicks } from './banner-clicks.js';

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
  ]);
  assert.equal(data.clicks, 11);
  assert.equal(data.users, 5);
  assert.deepEqual(data.placements, { inline: 6, left: 1, right: 2, unknown: 2 });
  assert.deepEqual(data.daily, [{ date: '2026-12-30', clicks: 2 }, { date: '2026-12-29', clicks: 9 }]);
  assert.deepEqual(data.pages[0], { path: '/notes', clicks: 6 });
});

test('empty report differs from unavailable data', () => {
  const range = { startDate: '2026-12-01', endDate: '2026-12-07' };
  const empty = summarizeBannerClicks([{}, {}, {}]);
  assert.equal(empty.clicks, 0);
  assert.throws(() => summarizeBannerClicks([]), /Incomplete/);
  assert.match(renderToStaticMarkup(createElement(BannerClicksCard, { data: empty, range })), /기록된 클릭이 없어요/);
  assert.match(renderToStaticMarkup(createElement(BannerClicksCard, { data: null, range })), /불러오지 못했어요/);
});

test('report dates roll over at midnight in Korea and span year boundaries', () => {
  assert.equal(koreaToday(new Date('2026-12-31T15:00:00Z')), '2027-01-01');
  assert.equal(addDays('2027-01-01', -6), '2026-12-26');
});
