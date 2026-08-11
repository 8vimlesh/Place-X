import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/client';
import { NotificationPreferences, NotificationPreferencesUpdate } from '../types/notification';

export const useNotificationPreferences = () => {
  return useQuery({
    queryKey: ['notification-preferences'],
    queryFn: async () => {
      const { data } = await api.get<NotificationPreferences>('/notifications/preferences');
      return data;
    },
  });
};

export const useUpdateNotificationPreferences = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: NotificationPreferencesUpdate) => {
      const { data } = await api.patch<NotificationPreferences>('/notifications/preferences', updates);
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['notification-preferences'], data);
    },
  });
};
