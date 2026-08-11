import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { companyNotesApi } from '../api/company_notes';

export const useCompanyNote = (companyId: string) => {
  return useQuery({
    queryKey: ['company_notes', companyId],
    queryFn: () => companyNotesApi.get(companyId),
    enabled: !!companyId,
  });
};

export const useUpdateCompanyNote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId, content }: { companyId: string; content: string }) => 
      companyNotesApi.update(companyId, content),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['company_notes', variables.companyId] });
    },
  });
};
