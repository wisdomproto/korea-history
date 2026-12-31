import assert from 'node:assert/strict';
import test from 'node:test';
import { parseAudience, audienceFilter, liveFilter } from './analytics-audience.js';

test('domestic by default and restrict period reports to production', () => {
  for (const value of [undefined, 'oops', ['all'], 'kr']) assert.equal(parseAudience(value), 'kr');
  for (const value of ['all', 'clean', 'suspect'] as const) assert.equal(parseAudience(value), value);
  assert.match(JSON.stringify(audienceFilter('kr')), /South Korea/);
  assert.match(JSON.stringify(audienceFilter('all')), /gcnote.co.kr/);
  assert.doesNotMatch(JSON.stringify(audienceFilter('all')), /country/);
});

test('suspect and clean are complements and retain original event and page filters', () => {
  const event = { filter: { fieldName: 'eventName', stringFilter: { value: 'click' } } };
  const suspect = audienceFilter('suspect', event).andGroup!.expressions!;
  const clean = audienceFilter('clean', event).andGroup!.expressions!;
  assert.deepEqual(clean[1].notExpression, suspect[1]);
  assert.deepEqual(suspect[2], event);
  assert.deepEqual(clean[2], event);
  assert.deepEqual(liveFilter(false, event), event);
  assert.deepEqual(liveFilter(true, event)?.andGroup?.expressions?.[1], event);
});
