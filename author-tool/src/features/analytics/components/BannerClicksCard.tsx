import type { BannerClicks, DateRange } from '../types/analytics.types';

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

export default function BannerClicksCard({ data, range }: { data: BannerClicks | null; range: DateRange }) {
  const { startDate, endDate } = range;
  return (
    <section aria-label="PDF 광고 배너 클릭" className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-extrabold">PDF 광고 배너 클릭</h3>
        <span className="rounded bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800">스마트스토어 · 한능검 2권 세트</span>
        <span className="ml-auto text-xs tabular-nums text-gray-500">
          {startDate}{startDate !== endDate && ' ~ ' + endDate}
        </span>
      </div>
      {!data ? (
        <p role="alert" className="mt-3 text-xs text-amber-800">배너 통계를 불러오지 못했어요. 상단 새로고침을 눌러 주세요.</p>
      ) : (
        <>
          <div className="my-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <dl className="grid grid-cols-2 gap-2 self-start">
              {([['전체 클릭', data.clicks, '회'], ['클릭한 사용자', data.users, '명']] as const).map(([label, count, unit]) => (
                <div key={label} className="rounded-lg bg-blue-50 p-3 text-blue-900">
                  <dt className="text-xs font-medium">{label}</dt>
                  <dd className="mt-1 text-2xl font-extrabold tabular-nums">{count.toLocaleString()}<span className="ml-1 text-sm">{unit}</span></dd>
                </div>
              ))}
            </dl>
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-gray-600">배너 위치별 클릭</h4>
              {locations.map(([id, label, color]) => {
                const clicks = data.placements[id];
                if (id === 'unknown' && !clicks) return null;
                return (
                  <div key={id} className="flex items-center gap-2 text-xs">
                    <span className="w-24 shrink-0">{label}</span>
                    <div aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                      <div className={'h-full rounded-full ' + color} style={{ width: (data.clicks ? 100 * clicks / data.clicks : 0) + '%' }} />
                    </div>
                    <b className="tabular-nums">{clicks.toLocaleString()}회</b>
                  </div>
                );
              })}
            </div>
            <div className="min-w-0 md:col-span-2 xl:col-span-1">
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
              <summary className="cursor-pointer font-semibold text-blue-700">일별 클릭 보기 · 클릭이 있었던 {data.daily.length}일</summary>
              <div className="mt-2 grid max-h-40 gap-2 overflow-auto sm:grid-cols-2 lg:grid-cols-4">
                {data.daily.map(({ date, clicks }) => (
                  <div key={date} className="flex justify-between gap-2 rounded bg-gray-50 px-2 py-1 tabular-nums">
                    <span>{date}</span><b>{clicks.toLocaleString()}회</b>
                  </div>
                ))}
              </div>
            </details>
          )}
          <p className="text-xs text-gray-500">GA4가 기록한 상품 링크 클릭입니다. 구매 건수와 다르며 최근 데이터는 반영이 늦을 수 있어요.</p>
        </>
      )}
    </section>
  );
}
