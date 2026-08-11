import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { aiAPI } from '../api/ai';

export const useAnalyzeJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) => aiAPI.analyzeJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-history'] });
    },
  });
};

export const useMatchResume = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, resumeId }: { jobId: string; resumeId: string }) => 
      aiAPI.matchResume(jobId, resumeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-history'] });
    },
  });
};

export const useImproveResumeBullet = () => {
  return useMutation({
    mutationFn: ({ jobId, originalBullet }: { jobId: string; originalBullet: string }) => 
      aiAPI.improveResumeBullet(jobId, originalBullet),
  });
};

export const useGeneratePreparationPlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, timeAvailable }: { jobId: string; timeAvailable: string }) => 
      aiAPI.generatePreparationPlan(jobId, timeAvailable),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-history'] });
    },
  });
};

export const useGenerateInterviewPrep = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (interviewId: string) => aiAPI.generateInterviewPrep(interviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-history'] });
    },
  });
};

export const useCareerInsights = () => {
  return useQuery({
    queryKey: ['career-insights'],
    queryFn: aiAPI.getCareerInsights,
    staleTime: 1000 * 60 * 60, // 1 hour, relatively static
  });
};

export const useAIHistory = () => {
  return useQuery({
    queryKey: ['ai-history'],
    queryFn: aiAPI.getAIHistory,
  });
};

export const useAnalyzeATS = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, resumeId }: { jobId: string; resumeId: string }) => 
      aiAPI.analyzeATS(jobId, resumeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-history'] });
    },
  });
};

export const useGetResumeSuggestions = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, resumeId }: { jobId: string; resumeId: string }) => 
      aiAPI.getResumeSuggestions(jobId, resumeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-history'] });
    },
  });
};

export const useGetResumeSummary = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, resumeId }: { jobId: string; resumeId: string }) => 
      aiAPI.getResumeSummary(jobId, resumeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-history'] });
    },
  });
};
