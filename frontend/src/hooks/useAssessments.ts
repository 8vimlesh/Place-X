import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { assessmentsApi, Assessment } from '../api/assessments';

export const useAssessments = (params?: any) => {
  return useQuery({
    queryKey: ['assessments', params],
    queryFn: () => assessmentsApi.list(params),
    placeholderData: (previousData) => previousData,
  });
};

export const useAssessmentStats = () => {
  return useQuery({
    queryKey: ['assessmentStats'],
    queryFn: () => assessmentsApi.getStats(),
  });
};

export const useAssessment = (id: string) => {
  return useQuery({
    queryKey: ['assessment', id],
    queryFn: () => assessmentsApi.get(id),
    enabled: !!id,
  });
};

export const useCreateAssessment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Assessment>) => assessmentsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      queryClient.invalidateQueries({ queryKey: ['assessmentStats'] });
      queryClient.invalidateQueries({ queryKey: ['applicationOverview'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardOverview'] });
    },
  });
};

export const useUpdateAssessment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Assessment> }) => 
      assessmentsApi.update(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      queryClient.invalidateQueries({ queryKey: ['assessment', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['assessmentStats'] });
      queryClient.invalidateQueries({ queryKey: ['applicationOverview'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardOverview'] });
    },
  });
};

export const useDeleteAssessment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => assessmentsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      queryClient.invalidateQueries({ queryKey: ['assessmentStats'] });
      queryClient.invalidateQueries({ queryKey: ['applicationOverview'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardOverview'] });
    },
  });
};
