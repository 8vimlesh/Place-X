import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentsApi, DocumentListParams } from '../api/documents';

export const useDocuments = (params?: DocumentListParams) => {
  return useQuery({
    queryKey: ['documents', params],
    queryFn: () => documentsApi.list(params),
  });
};

export const useDocumentStats = () => {
  return useQuery({
    queryKey: ['documents', 'stats'],
    queryFn: documentsApi.getStats,
  });
};

export const useUploadDocument = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ 
      file, name, document_type, application_id, company_id, job_id 
    }: { 
      file: File; name: string; document_type: string; application_id?: string; company_id?: string; job_id?: string;
    }) => 
      documentsApi.upload(file, name, document_type, application_id, company_id, job_id),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      if (variables.application_id) {
        queryClient.invalidateQueries({ queryKey: ['applications', variables.application_id] });
      }
    },
  });
};

export const useDeleteDocument = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => documentsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
};
