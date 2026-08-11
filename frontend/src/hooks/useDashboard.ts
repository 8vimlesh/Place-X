import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api';

export const useDashboardOverview = () => {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardApi.getOverview(),
    staleTime: 60000, // 1 minute
  });
};
