import { useState, useCallback } from 'react';
import { useDashboard, useLiveBanners, useRefreshDashboard } from '../hooks/useAnalytics';
import type { Audience, DateRange } from '../types/analytics.types';
import DatePresetBar from './DatePresetBar';
import BannerClicksCard, { LiveBannerCard } from './BannerClicksCard';
import { addDays, koreaToday } from '../dashboardDates';
import NsmHeroCard from './NsmHeroCard';
import ChannelGroupCard from './ChannelGroupCard';
import FunnelCard from './FunnelCard';
import CounterMetricsCard from './CounterMetricsCard';
import ChannelChart from './ChannelChart';
import TopPagesTable from './TopPagesTable';
import CampaignTable from './CampaignTable';
import DeviceChart from './DeviceChart';
import HourlyChart from './HourlyChart';
import DayOfWeekChart from './DayOfWeekChart';
import DailyTrendChart from './DailyTrendChart';
import VideoEventsCard from './VideoEventsCard';
import PWAEventsCard from './PWAEventsCard';
import SearchKeywordsTable from './SearchKeywordsTable';
import SearchConsoleCard from './SearchConsoleCard';
import AdTriggerAlert from './AdTriggerAlert';

function getDefault7d(): DateRange {
  const today = koreaToday();
  return { startDate: addDays(today, -6), endDate: today };
}

function Skeleton() {
  return <div className="bg-gray-100 rounded-xl h-40 animate-pulse" />;
}

function NotConfigured() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md">
        <div className="text-4xl mb-4">📊</div>
        <h2 className="text-lg font-bold mb-2">GA4 연동 필요</h2>
        <p className="text-sm text-gray-500 mb-4">
          사이트 분석을 보려면 Google Analytics 4를 연동해주세요.
        </p>
        <div className="text-left bg-gray-50 rounded-lg p-4 text-xs text-gray-600 space-y-1">
          <p>1. Google Cloud Console에서 서비스 계정 생성</p>
          <p>2. GA4 속성에 서비스 계정 뷰어 권한 추가</p>
          <p>3. <code className="bg-gray-200 px-1 rounded">.env</code>에 설정:</p>
          <pre className="bg-gray-200 p-2 rounded mt-1">{`GA4_PROPERTY_ID=속성ID\nGA4_SERVICE_ACCOUNT_KEY=./ga4-key.json`}</pre>
        </div>
      </div>
    </div>
  );
}

const groups = { kr: '국내', clean: '봇 의심 제외', suspect: '봇 의심', all: '전체' } as const;

export default function AnalyticsDashboard() {
  const [range, setRange] = useState<DateRange>(getDefault7d);
  const [audience, setAudience] = useState<Audience>('kr');
  const { data, isLoading, error } = useDashboard(range.startDate, range.endDate, audience);
  const live = useLiveBanners(audience === 'kr' ? 'kr' : 'all');
  const refreshDashboard = useRefreshDashboard();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refreshDashboard();
    } finally {
      setTimeout(() => setIsRefreshing(false), 1000);
    }
  }, [refreshDashboard]);

  // GA4 not configured
  if (!isLoading && data === null) return <NotConfigured />;

  const isToday = range.startDate === range.endDate &&
    range.startDate === koreaToday();

  return (
    <div className="h-full overflow-y-auto bg-gray-50">
      <DatePresetBar
        selected={range}
        onSelect={setRange}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />

      <div className="p-4 space-y-3">
        <section className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-1">
            <h2 className="text-sm font-bold text-gray-900">방문자 비교</h2>
            <span className="text-xs text-gray-500">운영 사이트 · 사용자 수 / 활성 사용자당 평균 참여 시간</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="분석 대상">
            {(Object.keys(groups) as Audience[]).map(key => {
              const row = data?.audiences?.find(r => r.audience === key);
              const sec = row?.secondsPerActiveUser ?? 0;
              const selected = audience === key;
              return <button key={key} type="button" aria-pressed={selected} onClick={() => setAudience(key)}
                className={`rounded-lg border px-3 py-2 text-left tabular-nums transition-colors ${selected
                  ? 'border-blue-600 bg-blue-50 text-blue-800 ring-1 ring-blue-600'
                  : 'border-gray-200 text-gray-700 hover:bg-gray-50'}`}>
                <span className="block text-xs font-semibold">{groups[key]}{selected && ' ✓'}</span>
                <span className="block text-lg font-bold">{row ? row.users.toLocaleString() + '명' : '—'}</span>
                <span className="text-xs">{row ? `${Math.floor(sec / 60)}분 ${sec % 60}초` : (isLoading ? '집계 중' : '집계 불가')}</span>
              </button>;
            })}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-gray-500">봇 의심은 해외에서 영어로 설정된 PC 브라우저로 직접 들어온 방문입니다. 실제 사용자도 포함될 수 있습니다.</p>
        </section>
        <div className="text-xs font-semibold text-gray-600">실시간 · {audience === 'kr' ? '국내' : '전체'} {audience !== 'kr' && ' (실시간은 봇 의심 구분 불가)'}</div>
        <LiveBannerCard data={live.data} failed={live.isError} refreshing={live.isFetching} />
        <AdTriggerAlert />
        {isToday && (
          <div className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            ⚠️ "오늘" 데이터는 GA4 처리 지연으로 불완전할 수 있습니다 (최대 24~48시간)
          </div>
        )}

        {data?.cachedAt && (
          <div className="text-[10px] text-gray-400 text-right">
            캐시: {new Date(data.cachedAt).toLocaleTimeString('ko-KR')}
          </div>
        )}

        {error && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            데이터 로딩 실패: {(error as Error).message}
          </div>
        )}

        {isLoading ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[1,2,3,4].map(i => <Skeleton key={i} />)}
            </div>
            <div className="grid grid-cols-2 gap-3"><Skeleton /><Skeleton /></div>
            <div className="grid grid-cols-3 gap-3"><Skeleton /><Skeleton /><Skeleton /></div>
            <Skeleton />
          </>
        ) : data ? (
          <>
            {/* ⭐ v3 마케팅 전략 인사이트 — NSM + Counter + Funnel + PESO */}
            <NsmHeroCard data={data.overview} label={groups[audience]} />
            <BannerClicksCard data={data.bannerClicks} range={range} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ChannelGroupCard channels={data.channels} campaigns={data.campaigns} />
              <FunnelCard topPages={data.topPages} />
            </div>

            <CounterMetricsCard overview={data.overview} channels={data.channels} />

            {/* 기존 차트 ─ 일별 트렌드 + 상세 */}
            <DailyTrendChart audience={audience} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ChannelChart data={data.channels} />
              <TopPagesTable data={data.topPages} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <CampaignTable data={data.campaigns} />
              <DeviceChart data={data.devices} />
              <HourlyChart data={data.hourly} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-1 gap-3">
              <DayOfWeekChart data={data.dayOfWeek} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <VideoEventsCard data={data.videoEvents} />
              <SearchKeywordsTable data={data.searchKeywords} />
            </div>
            <PWAEventsCard start={range.startDate} end={range.endDate} audience={audience} />
            <div className="text-xs text-gray-500">Google 검색 통계는 방문자 필터와 별도로 전체를 표시합니다.</div>
            <SearchConsoleCard range={range} />
          </>
        ) : null}
      </div>
    </div>
  );
}
