export type DatePreset = 'today' | '7d' | '30d' | '90d';

export interface DateRange {
  startDate: string;
  endDate: string;
}

export interface SeasonPreset {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
}

export interface PresetsData {
  dates: Array<{ id: string; name: string; startDate: string; endDate: string }>;
  seasons: SeasonPreset[];
}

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

export interface ChannelData { channel: string; sessions: number; percentage: number; }
export interface PageData { path: string; pageViews: number; }
export interface CampaignData { source: string; medium: string; campaign: string; sessions: number; }
export interface DeviceData { device: string; sessions: number; percentage: number; }
export interface HourlyData { hour: number; sessions: number; }
export interface DayOfWeekData { dayOfWeek: number; name: string; sessions: number; }
export interface DailyData { date: string; sessions: number; users: number; newUsers: number; returningUsers: number; pageViews: number; avgSessionDuration: number; }

export interface VideoEventsData {
  play: number;
  complete: number;
  completionRate: number;
  bySurface: Array<{ surface: string; play: number; complete: number }>;
  topVideos: Array<{ videoId: string; title: string; play: number; complete: number }>;
}

export interface PWAFunnelData {
  totals: {
    clicked: number;
    modalOpened: number;
    accepted: number;
    dismissed: number;
    appInstalled: number;
    alreadyInstalledDismissed: number;
  };
  byEnv: Array<{ env: string; clicks: number; accepted: number; appInstalled: number }>;
  daily: Array<{ date: string; clicked: number; appInstalled: number }>;
  androidConversionRate: number;
  installConversionRate: number;
}

export interface SearchKeywordData {
  term: string;
  source: string;
  sessions: number;
  users: number;
}

export interface GscQueryRow {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GscPageRow {
  page: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GscTotals {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface SearchConsoleData {
  siteUrl: string;
  totals: GscTotals;
  queries: GscQueryRow[];
  pages: GscPageRow[];
  cachedAt?: string;
}

export interface BannerMetrics {
  clicks: number;
  measuredClicks: number;
  impressions: number;
}

export interface LiveBannerData extends BannerMetrics {
  placements: Record<'inline' | 'left' | 'right', BannerMetrics>;
  site: { activeUsers: number; pageViews: number } | null;
  checkedAt: string;
}

export interface BannerClicks extends BannerMetrics {
  users: number;
  placements: Record<'inline' | 'left' | 'right' | 'unknown', BannerMetrics>;
  daily: (BannerMetrics & { date: string })[];
  pages: { path: string; clicks: number }[];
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
export type Audience = 'kr' | 'all' | 'clean' | 'suspect';
export interface AudienceSummary {
  audience: Audience;
  users: number;
  secondsPerActiveUser: number;
}
