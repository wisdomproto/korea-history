import type { protos } from '@google-analytics/data';
import type { Audience } from '../../src/features/analytics/types/analytics.types.js';

type Filter = protos.google.analytics.data.v1beta.IFilterExpression;
const exact = (fieldName: string, value: string): Filter =>
  ({ filter: { fieldName, stringFilter: { matchType: 'EXACT', value } } });
const country = exact('country', 'South Korea');
const host: Filter = { filter: { fieldName: 'hostName', inListFilter: {
  values: ['gcnote.co.kr', 'www.gcnote.co.kr'],
} } };

// This is a reporting segment only. It cannot identify an individual visitor as a bot.
const suspected: Filter = { andGroup: { expressions: [
  { notExpression: country }, exact('language', 'English'), exact('deviceCategory', 'desktop'),
  exact('sessionSourceMedium', '(direct) / (none)'),
] } };

export function parseAudience(value: unknown): Audience {
  return value === 'all' || value === 'clean' || value === 'suspect' ? value : 'kr';
}

export function audienceFilter(audience: Audience, previous?: Filter | null): Filter {
  const expressions = [host];
  if (audience === 'kr') expressions.push(country);
  if (audience === 'suspect') expressions.push(suspected);
  if (audience === 'clean') expressions.push({ notExpression: suspected });
  if (previous) expressions.push(previous);
  return expressions.length === 1 ? host : { andGroup: { expressions } };
}

// Realtime has country but not the complete set of fields used by the segment.
export function liveFilter(domestic: boolean, previous?: Filter): Filter | undefined {
  if (!domestic) return previous;
  return previous ? { andGroup: { expressions: [country, previous] } } : country;
}
