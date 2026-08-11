import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationsApi } from '../api';
import type { Application } from '../types';

export const useApplications = (params?: { 
  search?: string;
  status?: string;
  company_id?: string;
  job_type?: string;
  source?: string;
  date_from?: string;
  date_to?: string;
  sort?: string;
  page?: number; 
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['applications', params],
    queryFn: () => applicationsApi.list(params),
    placeholderData: (previousData) => previousData,
  });
};

export const useApplicationStats = () => {
  return useQuery({
    queryKey: ['applicationStats'],
    queryFn: () => applicationsApi.getStats(),
  });
};

export const useApplicationOverview = (id: string) => {
  return useQuery({
    queryKey: ['applicationOverview', id],
    queryFn: () => applicationsApi.getOverview(id),
    enabled: !!id,
  });
};

export const useCreateApplication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Application>) => applicationsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      queryClient.invalidateQueries({ queryKey: ['applicationStats'] });
      queryClient.invalidateQueries({ queryKey: ['jobOverview'] });
      queryClient.invalidateQueries({ queryKey: ['companyOverview'] });
    },
  });
};

export const useUpdateApplicationStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: string; note?: string }) => 
      applicationsApi.updateStatus(id, status, note),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      queryClient.invalidateQueries({ queryKey: ['applicationOverview', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['applicationStats'] });
      queryClient.invalidateQueries({ queryKey: ['jobOverview'] });
      queryClient.invalidateQueries({ queryKey: ['companyOverview'] });
    },
  });
};

export const useUpdateApplicationFollowUp = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, follow_up_at }: { id: string; follow_up_at: string | null }) => 
      applicationsApi.updateFollowUp(id, follow_up_at),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      queryClient.invalidateQueries({ queryKey: ['applicationOverview', variables.id] });
    },
  });
};

export const useDeleteApplication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => applicationsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      queryClient.invalidateQueries({ queryKey: ['applicationStats'] });
    },
  });
};
