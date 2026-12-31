import { apiGet, apiPost } from '../../../lib/axios';
import type {
  DashboardData, Audience,
  LiveBannerData,
  DailyData,
  PresetsData,
  SearchConsoleData,
  PWAFunnelData,
} from '../types/analytics.types';

const BASE = '/analytics';

export function fetchLiveBanners(audience: Audience) {
  return apiGet<LiveBannerData | null>(`${BASE}/banners/live?audience=${audience}`);
}

export async function fetchSearchConsole(start: string, end: string): Promise<SearchConsoleData | null> {
  return apiGet<SearchConsoleData | null>(`${BASE}/search-console?start=${start}&end=${end}`);
}

export async function fetchGscSetup(): Promise<{ serviceAccountEmail: string | null; siteUrl: string }> {
  return apiGet<{ serviceAccountEmail: string | null; siteUrl: string }>(`${BASE}/gsc-setup`);
}

export async function fetchDashboard(start: string, end: string, audience: Audience): Promise<DashboardData | null> {
  return apiGet<DashboardData | null>(`${BASE}/dashboard?start=${start}&end=${end}&audience=${audience}`);
}

export async function fetchPresets(): Promise<PresetsData> {
  return apiGet<PresetsData>(`${BASE}/presets`);
}

export type DailyScope = 'all' | 'korean-history' | 'civil-9';

export async function fetchDailyTrend(
  start: string,
  end: string,
  scope: DailyScope, audience: Audience
): Promise<DailyData[] | null> {
  const scopeParam = scope === 'all' ? '' : `&scope=${scope}`;
  return apiGet<DailyData[] | null>(`${BASE}/daily?start=${start}&end=${end}&audience=${audience}${scopeParam}`);
}

export async function fetchPWAEvents(start: string, end: string, audience: Audience): Promise<PWAFunnelData | null> {
  return apiGet<PWAFunnelData | null>(`${BASE}/pwa-events?start=${start}&end=${end}&audience=${audience}`);
}

export async function refreshCache(): Promise<void> {
  return apiPost<void>(`${BASE}/refresh`);
}
