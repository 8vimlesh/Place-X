import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getJobs, 
  getJob, 
  getJobIntelligence, 
  saveJob, 
  unsaveJob, 
  getSavedJobs,
  JobFilters 
} from '../api/jobs';

export const useJobs = (filters: JobFilters) => {
  return useQuery({
    queryKey: ['jobs', filters],
    queryFn: () => getJobs(filters),
    placeholderData: (previousData) => previousData, // keep previous data while fetching new (pagination)
  });
};

export const useJob = (id: string) => {
  return useQuery({
    queryKey: ['jobs', id],
    queryFn: () => getJob(id),
    enabled: !!id,
  });
};

export const useJobIntelligence = (id: string) => {
  return useQuery({
    queryKey: ['jobs', id, 'intelligence'],
    queryFn: () => getJobIntelligence(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};

export const useSavedJobs = () => {
  return useQuery({
    queryKey: ['saved-jobs'],
    queryFn: getSavedJobs,
  });
};

export const useSaveJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => saveJob(id),
    onSuccess: (_, id) => {
      // Invalidate both lists and specific job
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['saved-jobs'] });
      // Optimistic UI updates could be added here
    },
  });
};

export const useUnsaveJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => unsaveJob(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['saved-jobs'] });
    },
  });
};
