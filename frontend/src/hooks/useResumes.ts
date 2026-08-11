import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { resumesApi } from '../api/resumes';

export const useResumes = () => {
  return useQuery({
    queryKey: ['resumes'],
    queryFn: resumesApi.list,
  });
};

export const useResumeUsage = (resumeId: string) => {
  return useQuery({
    queryKey: ['resumes', resumeId, 'usage'],
    queryFn: () => resumesApi.getUsage(resumeId),
    enabled: !!resumeId,
  });
};

export const useUploadResume = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ file, name }: { file: File; name: string }) => 
      resumesApi.upload(file, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      queryClient.invalidateQueries({ queryKey: ['documents', 'stats'] });
    },
  });
};

export const useDeleteResume = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => resumesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      queryClient.invalidateQueries({ queryKey: ['documents', 'stats'] });
    },
  });
};

export const useSetDefaultResume = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => resumesApi.setDefault(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
    },
  });
};

export const useResume = (resumeId: string) => {
  return useQuery({
    queryKey: ['resumes', resumeId],
    queryFn: () => resumesApi.get(resumeId),
    enabled: !!resumeId,
  });
};

export const useResumeHistory = (resumeId: string) => {
  return useQuery({
    queryKey: ['resumes', resumeId, 'history'],
    queryFn: () => resumesApi.getHistory(resumeId),
    enabled: !!resumeId,
  });
};

export const useCreateStructuredResume = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (resume: Parameters<typeof resumesApi.createStructured>[0]) => 
      resumesApi.createStructured(resume),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
    }
  });
};

export const useUpdateStructuredResume = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, resume }: { id: string, resume: Parameters<typeof resumesApi.updateStructured>[1] }) => 
      resumesApi.updateStructured(id, resume),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      // Invalidate the specific old ID might be necessary, though updating creates a new version.
    }
  });
};
