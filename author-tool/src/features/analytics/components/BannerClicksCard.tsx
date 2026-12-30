import type { BannerClicks, BannerMetrics, DateRange, LiveBannerData } from '../types/analytics.types';

const locations = [
  ['inline', '본문 가로 배너', 'bg-blue-600'],
  ['left', '왼쪽 · 요약노트', 'bg-teal-500'],
  ['right', '오른쪽 · 암기노트', 'bg-amber-400'],
  ['unknown', '위치 미확인', 'bg-gray-400'],
] as const;

const pageNames = new Map([
  ['/', '메인'], ['/한능검', '한능검 홈'], ['/exam', '기출문제 목록'],
  ['/notes', '요약노트 목록'], ['/wrong-answers', '오답노트'], ['/my-record', '내 기록'],
  ['/study/session', '문제 풀이'], ['(not set)', '페이지 미확인'],
]);

function ctr({ impressions, measuredClicks }: BannerMetrics): string {
  if (!impressions) return '—';
  const percent = 100 * measuredClicks / impressions;
  return percent > 0 && percent < 0.01 ? '<0.01%' : percent.toFixed(2) + '%';
}

function StatsTable({ rows, showMeasured, title }: {
  rows: { label: string; color?: string; stats: BannerMetrics }[];
  showMeasured: boolean;
  title: string;
}) {
  return (
    <div className="max-h-64 overflow-auto">
      <table className="w-full whitespace-nowrap text-right text-xs tabular-nums">
        <thead className="sticky top-0 bg-gray-50 text-gray-600">
          <tr>
            <th className="p-2 text-left">{title}</th>
            <th className="p-2">노출</th>
            <th className="p-2">전체 클릭</th>
            {showMeasured && <th className="p-2">집계 대상 클릭</th>}
            <th className="p-2">클릭률</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map(({ label, color, stats }) => (
            <tr key={label}>
              <th scope="row" className="p-2 text-left font-medium">
                {color && <span className={'mr-2 inline-block h-2 w-2 rounded-full ' + color} />}
                {label}
              </th>
              <td className="p-2">{stats.impressions.toLocaleString()}</td>
              <td className="p-2">{stats.clicks.toLocaleString()}</td>
              {showMeasured && <td className="p-2">{stats.measuredClicks.toLocaleString()}</td>}
              <td className="p-2 font-bold text-blue-700">{ctr(stats)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LiveBannerCard({ data, failed, refreshing }: {
  data: LiveBannerData | null | undefined;
  failed: boolean;
  refreshing: boolean;
}) {
  const updated = data && new Date(data.checkedAt).toLocaleTimeString('ko-KR', {
    timeZone: 'Asia/Seoul', hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  return (
    <section aria-label="PDF 광고 배너 실시간 통계" className="rounded-xl border border-emerald-200 bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-extrabold">PDF 광고 배너</h3>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-800">
          <span className={`h-2 w-2 rounded-full ${failed ? 'bg-amber-500' : 'bg-emerald-500'}`} />
          실시간 · 최근 30분
        </span>
        <span className="ml-auto text-xs tabular-nums text-gray-500">
          {updated && `${updated} 기준 · `}{refreshing ? '갱신 중…' : '30초마다 갱신'}
        </span>
      </div>
      {failed && <p role="alert" className="mt-2 text-xs text-amber-800">
        실시간 조회에 실패했어요. {data && '마지막으로 확인한 수치예요. '}잠시 후 자동으로 다시 시도해요.
      </p>}
      {data ? (
        <>
          <div className="my-3 grid items-center gap-4 xl:grid-cols-2">
            <div>
              <dl className="grid grid-cols-3 gap-2 rounded-lg bg-emerald-50 px-3 py-4 text-emerald-950">
                {([['노출', data.impressions.toLocaleString()], ['클릭', data.clicks.toLocaleString()], ['클릭률', ctr(data)]] as const)
                  .map(([label, value]) => (
                    <div key={label} className="text-center">
                      <dt className="text-xs font-medium">{label}</dt>
                      <dd className="mt-1 text-lg font-extrabold tabular-nums md:text-2xl">{value}</dd>
                    </div>
                  ))}
              </dl>
              {data.site && <p className="mt-2 text-center text-xs text-gray-600">
                같은 시간 사이트 전체 · 활성 사용자 <b>{data.site.activeUsers.toLocaleString()}명</b> · 페이지 조회 <b>{data.site.pageViews.toLocaleString()}회</b>
              </p>}
            </div>
            <div className="min-w-0">
              <StatsTable title="배너 위치" showMeasured={false} rows={locations.flatMap(([id, label, color]) =>
                id === 'unknown' ? [] : [{ label, color, stats: data.placements[id] }])} />
            </div>
          </div>
          <p className="text-xs leading-relaxed text-gray-500">
            날짜 선택과 관계없이 최근 30분을 표시해요. 배너가 화면에 50% 이상 1초간 보이거나 클릭될 때 위치별로 한 번씩 집계해요.
          </p>
        </>
      ) : !failed && <p className="mt-3 text-xs text-gray-500">
        {data === null ? 'GA4 연동이 필요해요.' : '실시간 통계를 불러오는 중…'}
      </p>}
    </section>
  );
}

export default function BannerClicksCard({ data, range }: { data: BannerClicks | null; range: DateRange }) {
  const { startDate, endDate } = range;
  const showMeasured = !!data && data.clicks !== data.measuredClicks;
  return (
    <section aria-label="PDF 광고 배너 성과" className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-extrabold">PDF 광고 배너 · 선택 기간</h3>
        <span className="rounded bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800">스마트스토어 · 한능검 2권 세트</span>
        <span className="ml-auto text-xs tabular-nums text-gray-500">
          {startDate}{startDate !== endDate && ' ~ ' + endDate}
        </span>
      </div>
      {!data ? (
        <p role="alert" className="mt-3 text-xs text-amber-800">배너 통계를 불러오지 못했어요. 상단 새로고침을 눌러 주세요.</p>
      ) : (
        <>
          <dl className="my-4 grid grid-cols-2 gap-2 md:grid-cols-4">
            {([
              ['노출', data.impressions.toLocaleString(), '회'],
              ['전체 클릭', data.clicks.toLocaleString(), '회'],
              ['클릭률 (CTR)', ctr(data), ''],
              ['클릭한 사용자', data.users.toLocaleString(), '명'],
            ] as const).map(([label, value, unit]) => (
              <div key={label} className="rounded-lg bg-blue-50 p-3 text-blue-900">
                <dt className="text-xs font-medium">{label}</dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums">{value}<span className="ml-1 text-sm">{unit}</span></dd>
              </div>
            ))}
          </dl>
          {showMeasured && (
            <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
              전체 클릭 중 노출 측정이 적용된 배너의 클릭 {data.measuredClicks.toLocaleString()}회만 클릭률에 반영해요.
            </p>
          )}
          <div className="mb-3 grid gap-5 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              <StatsTable title="배너 위치" showMeasured={showMeasured} rows={locations
                .filter(([id]) => id !== 'unknown' || data.placements.unknown.clicks > 0)
                .map(([id, label, color]) => ({ label, color, stats: data.placements[id] }))} />
            </div>
            <div className="min-w-0">
              <h4 className="mb-2 text-xs font-bold text-gray-600">클릭이 많은 페이지 상위 5개</h4>
              {data.clicks === 0 && <p className="text-xs text-gray-500">선택한 기간에 기록된 클릭이 없어요.</p>}
              <ol className="space-y-1 text-xs">
                {data.pages.map(({ path, clicks }) => (
                  <li key={path} className="flex items-center justify-between gap-2">
                    <span className="truncate" title={path}>{pageNames.get(path) ?? path}</span>
                    <b className="shrink-0 tabular-nums">{clicks.toLocaleString()}회</b>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          {startDate !== endDate && data.daily.length > 0 && (
            <details className="border-t border-gray-100 py-2 text-xs">
              <summary className="cursor-pointer font-semibold text-blue-700">일별 노출 · 클릭 · 클릭률 보기</summary>
              <StatsTable title="날짜" showMeasured={showMeasured}
                rows={data.daily.map(stats => ({ label: stats.date, stats }))} />
            </details>
          )}
          <div className="mt-2 space-y-1 text-xs leading-relaxed text-gray-500">
            <p>클릭률 = 집계 대상 클릭 ÷ 노출 × 100. 노출 기록이 없으면 —로 표시해요.</p>
            <p>기간별 통계는 GA4 처리에 몇 시간이 걸릴 수 있어요. 최신 수치는 위 실시간 통계에서 확인하세요.</p>
          </div>
        </>
      )}
    </section>
  );
}
