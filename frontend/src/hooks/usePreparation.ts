import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { preparationApi, PreparationTask } from '../api/preparation';

export const usePreparationOverview = () => {
  return useQuery({
    queryKey: ['preparationOverview'],
    queryFn: () => preparationApi.getOverview(),
  });
};

export const usePreparationTasks = (params?: any) => {
  return useQuery({
    queryKey: ['preparationTasks', params],
    queryFn: () => preparationApi.list(params),
    placeholderData: (previousData) => previousData,
  });
};

export const usePreparationTask = (id: string) => {
  return useQuery({
    queryKey: ['preparationTask', id],
    queryFn: () => preparationApi.get(id),
    enabled: !!id,
  });
};

export const useCreatePreparationTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<PreparationTask>) => preparationApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['preparationTasks'] });
      queryClient.invalidateQueries({ queryKey: ['preparationOverview'] });
      queryClient.invalidateQueries({ queryKey: ['applicationOverview'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardOverview'] });
    },
  });
};

export const useUpdatePreparationTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<PreparationTask> }) => 
      preparationApi.update(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['preparationTasks'] });
      queryClient.invalidateQueries({ queryKey: ['preparationTask', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['preparationOverview'] });
      queryClient.invalidateQueries({ queryKey: ['applicationOverview'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardOverview'] });
    },
  });
};

export const useDeletePreparationTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => preparationApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['preparationTasks'] });
      queryClient.invalidateQueries({ queryKey: ['preparationOverview'] });
      queryClient.invalidateQueries({ queryKey: ['applicationOverview'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardOverview'] });
    },
  });
};
