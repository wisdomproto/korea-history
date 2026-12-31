import type { Audience } from '../types/analytics.types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchDashboard,
  fetchLiveBanners,
  fetchDailyTrend,
  fetchPresets,
  fetchSearchConsole,
  fetchGscSetup,
  refreshCache,
  type DailyScope,
} from '../api/analytics.api';

export function useLiveBanners(audience: Audience) {
  return useQuery({
    queryKey: ['analytics', 'banners', 'live', audience],
    queryFn: () => fetchLiveBanners(audience),
    staleTime: 15_000,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
    retry: 1,
  });
}

export function useDashboard(startDate: string, endDate: string, audience: Audience) {
  return useQuery({
    queryKey: ['analytics', 'dashboard', startDate, endDate, audience],
    queryFn: () => fetchDashboard(startDate, endDate, audience),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    enabled: !!(startDate && endDate),
  });
}

export function useDailyTrend(
  startDate: string,
  endDate: string,
  scope: DailyScope, audience: Audience
) {
  return useQuery({
    queryKey: ['analytics', 'daily', startDate, endDate, scope, audience],
    queryFn: () => fetchDailyTrend(startDate, endDate, scope, audience),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    enabled: !!(startDate && endDate),
  });
}

export function usePresets() {
  return useQuery({
    queryKey: ['analytics', 'presets'],
    queryFn: fetchPresets,
    staleTime: 60 * 60 * 1000,
  });
}

export function useSearchConsole(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['analytics', 'search-console', startDate, endDate],
    queryFn: () => fetchSearchConsole(startDate, endDate),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    enabled: !!(startDate && endDate),
  });
}

export function useGscSetup() {
  return useQuery({
    queryKey: ['analytics', 'gsc-setup'],
    queryFn: fetchGscSetup,
    staleTime: 60 * 60 * 1000,
  });
}

export function useRefreshDashboard() {
  const queryClient = useQueryClient();
  return async () => {
    await refreshCache();
    queryClient.invalidateQueries({ queryKey: ['analytics'] });
  };
}
