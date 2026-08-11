import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { skillsApi } from '../api/skills';

export const useGlobalSkills = (q: string) => {
  return useQuery({
    queryKey: ['globalSkills', q],
    queryFn: () => skillsApi.searchSkills(q),
    enabled: q.length > 0,
  });
};

export const useUserSkills = () => {
  return useQuery({
    queryKey: ['userSkills'],
    queryFn: () => skillsApi.listMySkills(),
  });
};

export const useAddUserSkill = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ skill_id, proficiency, years_of_experience }: { skill_id: string, proficiency: string, years_of_experience?: number }) => 
      skillsApi.addMySkill(skill_id, proficiency, years_of_experience),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSkills'] });
      queryClient.invalidateQueries({ queryKey: ['jobSkillGap'] });
    },
  });
};

export const useUpdateUserSkill = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, proficiency, years_of_experience }: { id: string, proficiency?: string, years_of_experience?: number }) => 
      skillsApi.updateMySkill(id, proficiency, years_of_experience),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSkills'] });
      queryClient.invalidateQueries({ queryKey: ['jobSkillGap'] });
    },
  });
};

export const useDeleteUserSkill = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => skillsApi.deleteMySkill(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSkills'] });
      queryClient.invalidateQueries({ queryKey: ['jobSkillGap'] });
    },
  });
};

export const useJobSkillGap = (jobId: string) => {
  return useQuery({
    queryKey: ['jobSkillGap', jobId],
    queryFn: () => skillsApi.getJobSkillGap(jobId),
    enabled: !!jobId,
  });
};
