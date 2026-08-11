import { useQuery } from '@tanstack/react-query';
import { analyticsApi, AnalyticsParams } from '../api/analytics';

export const useAnalyticsOverview = (params?: AnalyticsParams) => {
  return useQuery({
    queryKey: ['analytics', 'overview', params],
    queryFn: () => analyticsApi.getOverview(params),
  });
};
