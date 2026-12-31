import { audienceFilter } from './analytics-audience.js';
import type { Audience, AudienceSummary } from '../../src/features/analytics/types/analytics.types.js';
import { BetaAnalyticsDataClient } from '@google-analytics/data';
import type { BannerClicks } from '../../src/features/analytics/types/analytics.types.js';
import { addDays, koreaToday } from '../../src/features/analytics/dashboardDates.js';
import { readBannerClicks, readLiveBanners } from './banner-clicks.js';
import { config } from '../config.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ─── Types ───

export interface KpiData {
  sessions: number;
  users: number;
  pageViews: number;
  avgSessionDuration: number;
  changes: {
    sessions: number;
    users: number;
    pageViews: number;
    avgSessionDuration: number;
  };
}

export interface ChannelData {
  channel: string;
  sessions: number;
  percentage: number;
}

export interface PageData {
  path: string;
  pageViews: number;
}

export interface CampaignData {
  source: string;
  medium: string;
  campaign: string;
  sessions: number;
}

export interface DeviceData {
  device: string;
  sessions: number;
  percentage: number;
}

export interface HourlyData {
  hour: number;
  sessions: number;
}

export interface DayOfWeekData {
  dayOfWeek: number;
  name: string;
  sessions: number;
}

export interface VideoEventsData {
  play: number;
  complete: number;
  completionRate: number;
  bySurface: Array<{ surface: string; play: number; complete: number }>;
  topVideos: Array<{ videoId: string; title: string; play: number; complete: number }>;
}

export interface SearchKeywordData {
  term: string;
  source: string;
  sessions: number;
  users: number;
}

export interface PWAFunnelData {
  /** 합계 — funnel step 별 */
  totals: {
    clicked: number;        // amber 버튼 클릭
    modalOpened: number;    // iOS/inapp/desktop 가이드 모달 노출
    accepted: number;       // Android native prompt 수락
    dismissed: number;      // Android native prompt 거부
    appInstalled: number;   // 브라우저 appinstalled 이벤트 (실제 설치 완료)
    alreadyInstalledDismissed: number; // 모달 "이미 설치했어요" 클릭 (iOS 보완)
  };
  /** env (android/ios/inapp/desktop) 별 클릭 수 */
  byEnv: Array<{ env: string; clicks: number; accepted: number; appInstalled: number }>;
  /** 일자별 추이 */
  daily: Array<{ date: string; clicked: number; appInstalled: number }>;
  /** Android 전환율 (accepted / clicked) % */
  androidConversionRate: number;
  /** 전체 install 전환율 (appInstalled / clicked) % */
  installConversionRate: number;
}

export interface DashboardData {
  audiences: AudienceSummary[] | null;
  bannerClicks: BannerClicks | null;
  overview: KpiData;
  channels: ChannelData[];
  topPages: PageData[];
  campaigns: CampaignData[];
  devices: DeviceData[];
  hourly: HourlyData[];
  dayOfWeek: DayOfWeekData[];
  videoEvents: VideoEventsData;
  searchKeywords: SearchKeywordData[];
  cachedAt?: string;
}

// ─── Cache ───

const cache = new Map<string, { data: unknown; expiry: number }>();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry || Date.now() > entry.expiry) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCache(key: string, data: unknown, ttlMs: number): void {
  cache.set(key, { data, expiry: Date.now() + ttlMs });
}

export function clearCache(): void {
  cache.clear();
}

// ─── Client ───

let client: BetaAnalyticsDataClient | null = null;

function getClient(): BetaAnalyticsDataClient {
  if (client) return client;
  const keyValue = config.ga4.serviceAccountKey;

  let credentials: Record<string, string>;
  if (config.ga4.clientEmail && config.ga4.privateKey) {
    // Individual env vars (Railway-friendly)
    credentials = {
      client_email: config.ga4.clientEmail,
      private_key: config.ga4.privateKey.replace(/\\n/g, '\n'),
    };
  } else if (!keyValue) {
    throw new Error('GA4 credentials not configured');
  } else if (keyValue.startsWith('{')) {
    // Raw JSON string
    credentials = JSON.parse(keyValue);
  } else if (keyValue.endsWith('.json')) {
    // File path
    const keyPath = path.isAbsolute(keyValue)
      ? keyValue
      : path.resolve(__dirname, '../../', keyValue);
    credentials = JSON.parse(fs.readFileSync(keyPath, 'utf-8'));
  } else {
    // Base64 encoded JSON
    credentials = JSON.parse(Buffer.from(keyValue, 'base64').toString('utf-8'));
  }
  client = new BetaAnalyticsDataClient({ credentials });
  return client;
}

function getPropertyId(): string {
  const id = config.ga4.propertyId;
  if (!id) throw new Error('GA4_PROPERTY_ID not configured');
  return `properties/${id}`;
}

export function isConfigured(): boolean {
  const hasKeyFile = !!config.ga4.serviceAccountKey;
  const hasIndividual = !!(config.ga4.clientEmail && config.ga4.privateKey);
  return !!(config.ga4.propertyId && (hasKeyFile || hasIndividual));
}

// ─── Helpers ───

function getCacheTtl(startDate: string, endDate: string): number {
  const today = koreaToday();
  if (startDate === today && endDate === today) return 0;
  return 60 * 60 * 1000;
}

function getComparisonDates(
  startDate: string,
  endDate: string
): { prevStart: string; prevEnd: string } {
  const days = (Date.parse(endDate) - Date.parse(startDate)) / 86400000 + 1;
  return {
    prevStart: addDays(startDate, -days),
    prevEnd: addDays(startDate, -1),
  };
}

function calcChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

// ─── Query Methods ───

function report(audience: Audience, options: NonNullable<Parameters<BetaAnalyticsDataClient['runReport']>[0]>) {
  return getClient().runReport({ ...options, dimensionFilter: audienceFilter(audience, options.dimensionFilter) });
}

export async function getOverview(
  startDate: string,
  endDate: string,
  audience: Audience = 'all'
): Promise<KpiData> {
  const cacheKey = `${audience}:overview:${startDate}:${endDate}`;
  const cached = getCached<KpiData>(cacheKey);
  if (cached) return cached;

  const property = getPropertyId();

  const [response] = await report(audience, {
    property,
    dateRanges: [{ startDate, endDate }],
    metrics: [
      { name: 'sessions' },
      { name: 'totalUsers' },
      { name: 'screenPageViews' },
      { name: 'averageSessionDuration' },
    ],
  });

  const row = response.rows?.[0];
  const sessions = Number(row?.metricValues?.[0]?.value ?? 0);
  const users = Number(row?.metricValues?.[1]?.value ?? 0);
  const pageViews = Number(row?.metricValues?.[2]?.value ?? 0);
  const avgSessionDuration = Math.round(
    Number(row?.metricValues?.[3]?.value ?? 0)
  );

  // Comparison period
  const { prevStart, prevEnd } = getComparisonDates(startDate, endDate);
  const [prevResponse] = await report(audience, {
    property,
    dateRanges: [{ startDate: prevStart, endDate: prevEnd }],
    metrics: [
      { name: 'sessions' },
      { name: 'totalUsers' },
      { name: 'screenPageViews' },
      { name: 'averageSessionDuration' },
    ],
  });

  const prevRow = prevResponse.rows?.[0];
  const prevSessions = Number(prevRow?.metricValues?.[0]?.value ?? 0);
  const prevUsers = Number(prevRow?.metricValues?.[1]?.value ?? 0);
  const prevPageViews = Number(prevRow?.metricValues?.[2]?.value ?? 0);
  const prevAvgDuration = Math.round(
    Number(prevRow?.metricValues?.[3]?.value ?? 0)
  );

  const result: KpiData = {
    sessions,
    users,
    pageViews,
    avgSessionDuration,
    changes: {
      sessions: calcChange(sessions, prevSessions),
      users: calcChange(users, prevUsers),
      pageViews: calcChange(pageViews, prevPageViews),
      avgSessionDuration: calcChange(avgSessionDuration, prevAvgDuration),
    },
  };

  const ttl = getCacheTtl(startDate, endDate);
  if (ttl > 0) setCache(cacheKey, result, ttl);
  return result;
}

export async function getChannelBreakdown(
  startDate: string,
  endDate: string,
  audience: Audience = 'all'
): Promise<ChannelData[]> {
  const cacheKey = `${audience}:channels:${startDate}:${endDate}`;
  const cached = getCached<ChannelData[]>(cacheKey);
  if (cached) return cached;

  const [res] = await report(audience, {
    property: getPropertyId(),
    dateRanges: [{ startDate, endDate }],
    dimensions: [{ name: 'sessionDefaultChannelGroup' }],
    metrics: [{ name: 'sessions' }],
    orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
    limit: 10,
  });

  const rows = res.rows ?? [];
  const totalSessions = rows.reduce(
    (sum, r) => sum + Number(r.metricValues?.[0]?.value ?? 0),
    0
  );

  const result: ChannelData[] = rows.map((r) => {
    const sessions = Number(r.metricValues?.[0]?.value ?? 0);
    return {
      channel: r.dimensionValues?.[0]?.value ?? 'Unknown',
      sessions,
      percentage:
        totalSessions > 0
          ? Math.round((sessions / totalSessions) * 1000) / 10
          : 0,
    };
  });

  const ttl = getCacheTtl(startDate, endDate);
  if (ttl > 0) setCache(cacheKey, result, ttl);
  return result;
}

export async function getTopPages(
  startDate: string,
  endDate: string,
  limit: number = 10,
  audience: Audience = 'all'
): Promise<PageData[]> {
  const cacheKey = `${audience}:pages:${startDate}:${endDate}:${limit}`;
  const cached = getCached<PageData[]>(cacheKey);
  if (cached) return cached;

  const [res] = await report(audience, {
    property: getPropertyId(),
    dateRanges: [{ startDate, endDate }],
    dimensions: [{ name: 'pagePath' }],
    metrics: [{ name: 'screenPageViews' }],
    orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
    limit,
  });

  const rows = res.rows ?? [];
  const result: PageData[] = rows.map((r) => ({
    path: r.dimensionValues?.[0]?.value ?? '/',
    pageViews: Number(r.metricValues?.[0]?.value ?? 0),
  }));

  const ttl = getCacheTtl(startDate, endDate);
  if (ttl > 0) setCache(cacheKey, result, ttl);
  return result;
}

export async function getCampaigns(
  startDate: string,
  endDate: string,
  audience: Audience = 'all'
): Promise<CampaignData[]> {
  const cacheKey = `${audience}:campaigns:${startDate}:${endDate}`;
  const cached = getCached<CampaignData[]>(cacheKey);
  if (cached) return cached;

  const [res] = await report(audience, {
    property: getPropertyId(),
    dateRanges: [{ startDate, endDate }],
    dimensions: [
      { name: 'sessionSource' },
      { name: 'sessionMedium' },
      { name: 'sessionCampaignName' },
    ],
    metrics: [{ name: 'sessions' }],
    orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
    limit: 20,
  });

  const rows = res.rows ?? [];
  const result: CampaignData[] = rows.map((r) => ({
    source: r.dimensionValues?.[0]?.value ?? '(direct)',
    medium: r.dimensionValues?.[1]?.value ?? '(none)',
    campaign: r.dimensionValues?.[2]?.value ?? '(not set)',
    sessions: Number(r.metricValues?.[0]?.value ?? 0),
  }));

  const ttl = getCacheTtl(startDate, endDate);
  if (ttl > 0) setCache(cacheKey, result, ttl);
  return result;
}

export async function getDeviceBreakdown(
  startDate: string,
  endDate: string,
  audience: Audience = 'all'
): Promise<DeviceData[]> {
  const cacheKey = `${audience}:devices:${startDate}:${endDate}`;
  const cached = getCached<DeviceData[]>(cacheKey);
  if (cached) return cached;

  const [res] = await report(audience, {
    property: getPropertyId(),
    dateRanges: [{ startDate, endDate }],
    dimensions: [{ name: 'deviceCategory' }],
    metrics: [{ name: 'sessions' }],
    orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
  });

  const rows = res.rows ?? [];
  const totalSessions = rows.reduce(
    (sum, r) => sum + Number(r.metricValues?.[0]?.value ?? 0),
    0
  );

  const result: DeviceData[] = rows.map((r) => {
    const sessions = Number(r.metricValues?.[0]?.value ?? 0);
    return {
      device: r.dimensionValues?.[0]?.value ?? 'Unknown',
      sessions,
      percentage:
        totalSessions > 0
          ? Math.round((sessions / totalSessions) * 1000) / 10
          : 0,
    };
  });

  const ttl = getCacheTtl(startDate, endDate);
  if (ttl > 0) setCache(cacheKey, result, ttl);
  return result;
}

export async function getHourlyPattern(
  startDate: string,
  endDate: string,
  audience: Audience = 'all'
): Promise<HourlyData[]> {
  const cacheKey = `${audience}:hourly:${startDate}:${endDate}`;
  const cached = getCached<HourlyData[]>(cacheKey);
  if (cached) return cached;

  const [res] = await report(audience, {
    property: getPropertyId(),
    dateRanges: [{ startDate, endDate }],
    dimensions: [{ name: 'hour' }],
    metrics: [{ name: 'sessions' }],
    orderBys: [{ dimension: { dimensionName: 'hour' } }],
  });

  const rows = res.rows ?? [];
  const hourMap = new Map<number, number>();
  for (const r of rows) {
    const hour = Number(r.dimensionValues?.[0]?.value ?? 0);
    const sessions = Number(r.metricValues?.[0]?.value ?? 0);
    hourMap.set(hour, sessions);
  }

  const result: HourlyData[] = [];
  for (let h = 0; h < 24; h++) {
    result.push({ hour: h, sessions: hourMap.get(h) ?? 0 });
  }

  const ttl = getCacheTtl(startDate, endDate);
  if (ttl > 0) setCache(cacheKey, result, ttl);
  return result;
}

// ─── Daily Trend ───

export interface DailyData {
  date: string; // YYYY-MM-DD
  sessions: number;
  users: number;
  newUsers: number;
  returningUsers: number;
  pageViews: number;
  avgSessionDuration: number; // seconds
}

export type DailyScope = 'all' | 'korean-history' | 'civil-9';

/**
 * GA4 dimensionFilter regex 패턴 — 한글 URL은 percent-encoded와 raw 둘 다 매칭.
 * 한능검: 한능검 메인 + 글로벌 학습 라우트 (/exam, /notes, /study, /wrong-answers, /my-record)
 * 9급 공무원: 모든 /9급- prefix (국가직/지방직/서울시 + 자식 직렬 + 자식 과목/exam/notes)
 */
const SCOPE_REGEX: Record<Exclude<DailyScope, 'all'>, string> = {
  'korean-history':
    '^(/한능검|/%ED%95%9C%EB%8A%A5%EA%B2%80|/exam|/notes|/study|/wrong-answers|/my-record)(/|$|\\?)',
  'civil-9': '^(/9급-|/9%EA%B8%89-)',
};

export async function getDailyTrend(
  startDate: string,
  endDate: string,
  scope: DailyScope = 'all',
  audience: Audience = 'all'
): Promise<DailyData[]> {
  const cacheKey = `${audience}:daily:${scope}:${startDate}:${endDate}`;
  const cached = getCached<DailyData[]>(cacheKey);
  if (cached) return cached;

  const dimensionFilter =
    scope === 'all'
      ? undefined
      : {
          filter: {
            fieldName: 'pagePath',
            stringFilter: {
              matchType: 'PARTIAL_REGEXP' as const,
              value: SCOPE_REGEX[scope],
            },
          },
        };

  const [res] = await report(audience, {
    property: getPropertyId(),
    dateRanges: [{ startDate, endDate }],
    dimensions: [{ name: 'date' }],
    metrics: [
      { name: 'sessions' },
      { name: 'totalUsers' },
      { name: 'newUsers' },
      { name: 'screenPageViews' },
      { name: 'averageSessionDuration' },
    ],
    orderBys: [{ dimension: { dimensionName: 'date' } }],
    ...(dimensionFilter ? { dimensionFilter } : {}),
  });

  const result: DailyData[] = (res.rows ?? []).map((r) => {
    const raw = r.dimensionValues?.[0]?.value ?? '';
    // GA4 returns date as "YYYYMMDD" — format to YYYY-MM-DD
    const date = raw.length === 8
      ? `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`
      : raw;
    const users = Number(r.metricValues?.[1]?.value ?? 0);
    const newUsers = Number(r.metricValues?.[2]?.value ?? 0);
    return {
      date,
      sessions: Number(r.metricValues?.[0]?.value ?? 0),
      users,
      newUsers,
      returningUsers: Math.max(users - newUsers, 0),
      pageViews: Number(r.metricValues?.[3]?.value ?? 0),
      avgSessionDuration: Math.round(Number(r.metricValues?.[4]?.value ?? 0)),
    };
  });

  const ttl = getCacheTtl(startDate, endDate);
  if (ttl > 0) setCache(cacheKey, result, ttl);
  return result;
}

// ─── Day of Week ───

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];

export async function getDayOfWeekPattern(
  startDate: string,
  endDate: string,
  audience: Audience = 'all'
): Promise<DayOfWeekData[]> {
  const cacheKey = `${audience}:dayOfWeek:${startDate}:${endDate}`;
  const cached = getCached<DayOfWeekData[]>(cacheKey);
  if (cached) return cached;

  const [res] = await report(audience, {
    property: getPropertyId(),
    dateRanges: [{ startDate, endDate }],
    dimensions: [{ name: 'dayOfWeek' }],
    metrics: [{ name: 'sessions' }],
    orderBys: [{ dimension: { dimensionName: 'dayOfWeek' } }],
  });

  const dayMap = new Map<number, number>();
  for (const r of (res.rows ?? [])) {
    const day = Number(r.dimensionValues?.[0]?.value ?? 0);
    const sessions = Number(r.metricValues?.[0]?.value ?? 0);
    dayMap.set(day, sessions);
  }

  const result: DayOfWeekData[] = Array.from({ length: 7 }, (_, i) => ({
    dayOfWeek: i,
    name: DAY_NAMES[i],
    sessions: dayMap.get(i) ?? 0,
  }));

  const ttl = getCacheTtl(startDate, endDate);
  if (ttl > 0) setCache(cacheKey, result, ttl);
  return result;
}

// ─── Video Events ───

export async function getVideoEvents(
  startDate: string,
  endDate: string,
  audience: Audience = 'all'
): Promise<VideoEventsData> {
  const cacheKey = `${audience}:video:${startDate}:${endDate}`;
  const cached = getCached<VideoEventsData>(cacheKey);
  if (cached) return cached;

  const analyticsClient = getClient();
  const property = getPropertyId();

  // Totals always work; surface/video breakdowns require custom dimensions
  // registered in GA4 Admin (24~48h propagation) — gracefully degrade if missing.
  const tryReport = async (opts: Parameters<typeof analyticsClient.runReport>[0]) => {
    try {
      const [r] = await report(audience, opts ?? {});
      return r;
    } catch (err) {
      const msg = (err as Error).message || '';
      if (msg.includes('INVALID_ARGUMENT') || msg.includes('customEvent')) return null;
      throw err;
    }
  };

  const [totalsRes, surfaceRes, topVidRes] = await Promise.all([
    tryReport({
      property,
      dateRanges: [{ startDate, endDate }],
      dimensions: [{ name: 'eventName' }],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: {
        filter: {
          fieldName: 'eventName',
          inListFilter: { values: ['video_play', 'video_complete'] },
        },
      },
    }),
    tryReport({
      property,
      dateRanges: [{ startDate, endDate }],
      dimensions: [
        { name: 'eventName' },
        { name: 'customEvent:surface' },
      ],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: {
        filter: {
          fieldName: 'eventName',
          inListFilter: { values: ['video_play', 'video_complete'] },
        },
      },
    }),
    tryReport({
      property,
      dateRanges: [{ startDate, endDate }],
      dimensions: [
        { name: 'eventName' },
        { name: 'customEvent:video_id' },
        { name: 'customEvent:video_title' },
      ],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: {
        filter: {
          fieldName: 'eventName',
          inListFilter: { values: ['video_play', 'video_complete'] },
        },
      },
      orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }],
      limit: 40,
    }),
  ]);

  let play = 0;
  let complete = 0;
  for (const r of totalsRes?.rows || []) {
    const name = r.dimensionValues?.[0]?.value || '';
    const c = Number(r.metricValues?.[0]?.value || 0);
    if (name === 'video_play') play = c;
    else if (name === 'video_complete') complete = c;
  }

  const surfaceMap = new Map<string, { play: number; complete: number }>();
  for (const r of surfaceRes?.rows || []) {
    const name = r.dimensionValues?.[0]?.value || '';
    const surfaceRaw = r.dimensionValues?.[1]?.value || '(not set)';
    const surface = surfaceRaw === '(not set)' || !surfaceRaw ? '기타' : surfaceRaw;
    const c = Number(r.metricValues?.[0]?.value || 0);
    const entry = surfaceMap.get(surface) || { play: 0, complete: 0 };
    if (name === 'video_play') entry.play += c;
    else if (name === 'video_complete') entry.complete += c;
    surfaceMap.set(surface, entry);
  }

  const videoMap = new Map<string, { title: string; play: number; complete: number }>();
  for (const r of topVidRes?.rows || []) {
    const name = r.dimensionValues?.[0]?.value || '';
    const videoId = r.dimensionValues?.[1]?.value || '';
    const title = r.dimensionValues?.[2]?.value || '';
    if (!videoId || videoId === '(not set)') continue;
    const c = Number(r.metricValues?.[0]?.value || 0);
    const entry = videoMap.get(videoId) || { title, play: 0, complete: 0 };
    if (title && !entry.title) entry.title = title;
    if (name === 'video_play') entry.play += c;
    else if (name === 'video_complete') entry.complete += c;
    videoMap.set(videoId, entry);
  }

  const topVideos = Array.from(videoMap.entries())
    .map(([videoId, v]) => ({ videoId, title: v.title || videoId, play: v.play, complete: v.complete }))
    .sort((a, b) => b.play - a.play)
    .slice(0, 10);

  const bySurface = Array.from(surfaceMap.entries())
    .map(([surface, v]) => ({
      surface: surface === 'question' ? '문제풀이' : surface === 'note' ? '요약노트' : surface,
      play: v.play,
      complete: v.complete,
    }))
    .sort((a, b) => b.play - a.play);

  const result: VideoEventsData = {
    play,
    complete,
    completionRate: play > 0 ? Math.round((complete / play) * 1000) / 10 : 0,
    bySurface,
    topVideos,
  };

  const ttl = getCacheTtl(startDate, endDate);
  if (ttl > 0) setCache(cacheKey, result, ttl);
  return result;
}

// ─── Search Keywords (유입 검색어) ───

export async function getSearchKeywords(
  startDate: string,
  endDate: string,
  audience: Audience = 'all'
): Promise<SearchKeywordData[]> {
  const cacheKey = `${audience}:keywords:${startDate}:${endDate}`;
  const cached = getCached<SearchKeywordData[]>(cacheKey);
  if (cached) return cached;


  const property = getPropertyId();

  const [res] = await report(audience, {
    property,
    dateRanges: [{ startDate, endDate }],
    dimensions: [
      { name: 'sessionManualTerm' },
      { name: 'sessionSource' },
    ],
    metrics: [{ name: 'sessions' }, { name: 'totalUsers' }],
    orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
    limit: 50,
  });

  const rows = res.rows ?? [];
  const result: SearchKeywordData[] = rows
    .map((r) => ({
      term: r.dimensionValues?.[0]?.value ?? '',
      source: r.dimensionValues?.[1]?.value ?? '(direct)',
      sessions: Number(r.metricValues?.[0]?.value ?? 0),
      users: Number(r.metricValues?.[1]?.value ?? 0),
    }))
    .filter((k) => k.term && k.term !== '(not set)' && k.term !== '(none)')
    .slice(0, 30);

  const ttl = getCacheTtl(startDate, endDate);
  if (ttl > 0) setCache(cacheKey, result, ttl);
  return result;
}

// ─── PWA Install Funnel ───

const PWA_EVENT_NAMES = [
  'pwa_install_clicked',
  'pwa_install_modal_opened',
  'pwa_install_accepted',
  'pwa_install_dismissed',
  'pwa_app_installed',
  'pwa_install_already_installed_dismissed',
] as const;

export async function getPWAEvents(
  startDate: string,
  endDate: string,
  audience: Audience = 'all'
): Promise<PWAFunnelData> {
  const cacheKey = `${audience}:pwa:${startDate}:${endDate}`;
  const cached = getCached<PWAFunnelData>(cacheKey);
  if (cached) return cached;

  const analyticsClient = getClient();
  const property = getPropertyId();

  const tryReport = async (
    opts: Parameters<typeof analyticsClient.runReport>[0],
  ) => {
    try {
      const [r] = await report(audience, opts ?? {});
      return r;
    } catch (err) {
      const msg = (err as Error).message || '';
      // Custom dimension not registered in GA4 Admin yet → soft-fail.
      if (msg.includes('INVALID_ARGUMENT') || msg.includes('customEvent')) return null;
      throw err;
    }
  };

  const [totalsRes, dailyRes, byEnvRes] = await Promise.all([
    // ① Totals per event name
    tryReport({
      property,
      dateRanges: [{ startDate, endDate }],
      dimensions: [{ name: 'eventName' }],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: {
        filter: {
          fieldName: 'eventName',
          inListFilter: { values: [...PWA_EVENT_NAMES] },
        },
      },
    }),
    // ② Daily trend (date × eventName)
    tryReport({
      property,
      dateRanges: [{ startDate, endDate }],
      dimensions: [{ name: 'date' }, { name: 'eventName' }],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: {
        filter: {
          fieldName: 'eventName',
          inListFilter: {
            values: ['pwa_install_clicked', 'pwa_app_installed'],
          },
        },
      },
      orderBys: [{ dimension: { dimensionName: 'date' } }],
    }),
    // ③ env breakdown (custom param `env`) — 안 등록되면 graceful null
    tryReport({
      property,
      dateRanges: [{ startDate, endDate }],
      dimensions: [{ name: 'eventName' }, { name: 'customEvent:env' }],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: {
        filter: {
          fieldName: 'eventName',
          inListFilter: {
            values: ['pwa_install_clicked', 'pwa_install_accepted', 'pwa_app_installed'],
          },
        },
      },
    }),
  ]);

  // Totals
  const totals = {
    clicked: 0,
    modalOpened: 0,
    accepted: 0,
    dismissed: 0,
    appInstalled: 0,
    alreadyInstalledDismissed: 0,
  };
  for (const r of totalsRes?.rows || []) {
    const name = r.dimensionValues?.[0]?.value || '';
    const c = Number(r.metricValues?.[0]?.value || 0);
    if (name === 'pwa_install_clicked') totals.clicked = c;
    else if (name === 'pwa_install_modal_opened') totals.modalOpened = c;
    else if (name === 'pwa_install_accepted') totals.accepted = c;
    else if (name === 'pwa_install_dismissed') totals.dismissed = c;
    else if (name === 'pwa_app_installed') totals.appInstalled = c;
    else if (name === 'pwa_install_already_installed_dismissed')
      totals.alreadyInstalledDismissed = c;
  }

  // Daily
  const dailyMap = new Map<string, { clicked: number; appInstalled: number }>();
  for (const r of dailyRes?.rows || []) {
    const date = r.dimensionValues?.[0]?.value || '';
    const name = r.dimensionValues?.[1]?.value || '';
    const c = Number(r.metricValues?.[0]?.value || 0);
    if (!dailyMap.has(date)) dailyMap.set(date, { clicked: 0, appInstalled: 0 });
    const entry = dailyMap.get(date)!;
    if (name === 'pwa_install_clicked') entry.clicked = c;
    else if (name === 'pwa_app_installed') entry.appInstalled = c;
  }
  const daily = Array.from(dailyMap.entries())
    .map(([date, v]) => ({
      date: `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`,
      clicked: v.clicked,
      appInstalled: v.appInstalled,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // byEnv
  const envMap = new Map<
    string,
    { clicks: number; accepted: number; appInstalled: number }
  >();
  for (const r of byEnvRes?.rows || []) {
    const name = r.dimensionValues?.[0]?.value || '';
    const envRaw = r.dimensionValues?.[1]?.value || '';
    const env = envRaw === '(not set)' || !envRaw ? '기타' : envRaw;
    const c = Number(r.metricValues?.[0]?.value || 0);
    const entry = envMap.get(env) || { clicks: 0, accepted: 0, appInstalled: 0 };
    if (name === 'pwa_install_clicked') entry.clicks += c;
    else if (name === 'pwa_install_accepted') entry.accepted += c;
    else if (name === 'pwa_app_installed') entry.appInstalled += c;
    envMap.set(env, entry);
  }
  const byEnv = Array.from(envMap.entries())
    .map(([env, v]) => ({ env, ...v }))
    .sort((a, b) => b.clicks - a.clicks);

  const androidConversionRate =
    totals.clicked > 0
      ? Math.round((totals.accepted / totals.clicked) * 1000) / 10
      : 0;
  const installConversionRate =
    totals.clicked > 0
      ? Math.round((totals.appInstalled / totals.clicked) * 1000) / 10
      : 0;

  const result: PWAFunnelData = {
    totals,
    byEnv,
    daily,
    androidConversionRate,
    installConversionRate,
  };

  const ttl = getCacheTtl(startDate, endDate);
  if (ttl > 0) setCache(cacheKey, result, ttl);
  return result;
}

// ─── Dashboard (all-in-one) ───

const pendingLive = new Map<boolean, ReturnType<typeof readLiveBanners>>();

export async function getLiveBanners(domestic = false) {
  const key = 'banners:live:' + domestic;
  const result = getCached<Awaited<ReturnType<typeof readLiveBanners>>>(key);
  if (result) return result;
  let pending = pendingLive.get(domestic);
  if (!pending) {
    pending = readLiveBanners(getClient(), getPropertyId(), domestic)
      .then(data => {
        setCache(key, data, 15_000);
        return data;
      })
      .finally(() => { pendingLive.delete(domestic); });
    pendingLive.set(domestic, pending);
  }
  return pending;
}

async function audienceSummary(startDate: string, endDate: string) {
  const key = `audiences:${startDate}:${endDate}`;
  const cached = getCached<AudienceSummary[]>(key);
  if (cached) return cached;
  const groups: Audience[] = ['kr', 'clean', 'suspect', 'all'];
  const [batch] = await getClient().batchRunReports({
    property: getPropertyId(),
    requests: groups.map(group => ({
      dateRanges: [{ startDate, endDate }],
      dimensionFilter: audienceFilter(group),
      metrics: [{ name: 'totalUsers' }, { name: 'userEngagementDuration' }, { name: 'activeUsers' }],
    })),
  }, { timeout: 8000 });
  if (batch.reports?.length !== groups.length) throw Error('Incomplete GA4 segments');
  const rows = groups.map((audience, i) => {
    const metrics = batch.reports?.[i].rows?.[0]?.metricValues;
    const active = Number(metrics?.[2]?.value || 0);
    return { audience, users: Number(metrics?.[0]?.value || 0),
      secondsPerActiveUser: active ? Math.round(Number(metrics?.[1]?.value || 0) / active) : 0 };
  });
  setCache(key, rows, getCacheTtl(startDate, endDate) || 60_000);
  return rows;
}

export async function getDashboard(
  startDate: string,
  endDate: string,
  audience: Audience = 'all'
): Promise<DashboardData> {
  const cacheKey = `${audience}:dashboard:${startDate}:${endDate}`;
  const cached = getCached<DashboardData>(cacheKey);
  if (cached) return cached;

  const [overview, channels, topPages, campaigns, devices, hourly, dayOfWeek] =
    await Promise.all([
      getOverview(startDate, endDate, audience),
      getChannelBreakdown(startDate, endDate, audience),
      getTopPages(startDate, endDate, 10, audience),
      getCampaigns(startDate, endDate, audience),
      getDeviceBreakdown(startDate, endDate, audience),
      getHourlyPattern(startDate, endDate, audience),
      getDayOfWeekPattern(startDate, endDate, audience),
    ]);
  const [videoEvents, searchKeywords, audiences] = await Promise.all([
    getVideoEvents(startDate, endDate, audience),
    getSearchKeywords(startDate, endDate, audience),
    audienceSummary(startDate, endDate).catch(() => null),
  ]);

  // Run after the dashboard fan-out to stay within GA4's concurrency quota.
  const bannerClicks = await readBannerClicks(getClient(), getPropertyId(), startDate, endDate, audience)
    .catch(() => {
      console.warn('[GA4] PDF banner report unavailable');
      return null;
    });

  const result: DashboardData = {
    audiences,
    bannerClicks,
    overview,
    channels,
    topPages,
    campaigns,
    devices,
    hourly,
    dayOfWeek,
    videoEvents,
    searchKeywords,
    cachedAt: new Date().toISOString(),
  };

  const ttl = getCacheTtl(startDate, endDate);
  if (ttl > 0 && bannerClicks && audiences) setCache(cacheKey, result, ttl);
  return result;
}
