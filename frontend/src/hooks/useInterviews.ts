import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { interviewsApi, Interview } from '../api/interviews';

export const useInterviews = (params?: any) => {
  return useQuery({
    queryKey: ['interviews', params],
    queryFn: () => interviewsApi.list(params),
    placeholderData: (previousData) => previousData,
  });
};

export const useInterviewStats = () => {
  return useQuery({
    queryKey: ['interviewStats'],
    queryFn: () => interviewsApi.getStats(),
  });
};

export const useInterview = (id: string) => {
  return useQuery({
    queryKey: ['interview', id],
    queryFn: () => interviewsApi.get(id),
    enabled: !!id,
  });
};

export const useCreateInterview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Interview>) => interviewsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] });
      queryClient.invalidateQueries({ queryKey: ['interviewStats'] });
      queryClient.invalidateQueries({ queryKey: ['applicationOverview'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardOverview'] });
    },
  });
};

export const useUpdateInterview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Interview> }) => 
      interviewsApi.update(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] });
      queryClient.invalidateQueries({ queryKey: ['interview', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['interviewStats'] });
      queryClient.invalidateQueries({ queryKey: ['applicationOverview'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardOverview'] });
    },
  });
};

export const useDeleteInterview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => interviewsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] });
      queryClient.invalidateQueries({ queryKey: ['interviewStats'] });
      queryClient.invalidateQueries({ queryKey: ['applicationOverview'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardOverview'] });
    },
  });
};
