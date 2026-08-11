import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { client as api } from '../api/client';
import { Loader2, Save, X } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface JobPreferencesData {
  preferred_roles: string[];
  preferred_locations: string[];
  job_types: string[];
  work_modes: string[];
  minimum_salary?: number;
  skills: string[];
}

export default function JobPreferences() {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<JobPreferencesData>({
    preferred_roles: [],
    preferred_locations: [],
    job_types: [],
    work_modes: [],
    minimum_salary: undefined,
    skills: []
  });

  const { isLoading, error } = useQuery({
    queryKey: ['user-me'],
    queryFn: async () => {
      const res = await api.get('/api/v1/auth/me'); // Just grab me to get preferences
      if (res.data.preferences) {
        setFormData(res.data.preferences);
      }
      return res.data;
    }
  });

  const mutation = useMutation({
    mutationFn: async (data: JobPreferencesData) => {
      const res = await api.patch('/api/v1/users/me/job-preferences', data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Job preferences updated');
      queryClient.invalidateQueries({ queryKey: ['user-me'] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] }); // Invalidate jobs to update relevance
    },
    onError: () => {
      toast.error('Failed to update preferences');
    }
  });

  const handleArrayInput = (field: keyof JobPreferencesData, value: string) => {
    if (!value.trim()) return;
    const current = formData[field] as string[];
    if (!current.includes(value.trim())) {
      setFormData({ ...formData, [field]: [...current, value.trim()] });
    }
  };

  const removeArrayItem = (field: keyof JobPreferencesData, index: number) => {
    const current = [...(formData[field] as string[])];
    current.splice(index, 1);
    setFormData({ ...formData, [field]: current });
  };

  const toggleArrayItem = (field: keyof JobPreferencesData, value: string) => {
    const current = [...(formData[field] as string[])];
    const index = current.indexOf(value);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(value);
    }
    setFormData({ ...formData, [field]: current });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  if (isLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Job Preferences</h2>
        <p className="text-sm text-gray-500 mt-1">Personalize your job discovery by telling us what you're looking for.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 space-y-8">
          
          {/* Roles */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Preferred Roles</label>
            <p className="text-xs text-gray-500 mb-3">e.g., Data Analyst, Software Engineer</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {formData.preferred_roles.map((role, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium border border-blue-100">
                  {role}
                  <button type="button" onClick={() => removeArrayItem('preferred_roles', idx)} className="text-blue-400 hover:text-blue-600">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <input 
              type="text"
              placeholder="Type a role and press Enter..."
              className="block w-full rounded-md border-0 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleArrayInput('preferred_roles', e.currentTarget.value);
                  e.currentTarget.value = '';
                }
              }}
            />
          </div>

          {/* Locations */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Preferred Locations</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {formData.preferred_locations.map((loc, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium border border-indigo-100">
                  {loc}
                  <button type="button" onClick={() => removeArrayItem('preferred_locations', idx)} className="text-indigo-400 hover:text-indigo-600">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <input 
              type="text"
              placeholder="Type a location and press Enter..."
              className="block w-full rounded-md border-0 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleArrayInput('preferred_locations', e.currentTarget.value);
                  e.currentTarget.value = '';
                }
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Job Types */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-3">Job Types</label>
              <div className="space-y-2">
                {['Full Time', 'Internship', 'Internship + PPO', 'Contract'].map(type => (
                  <label key={type} className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={formData.job_types.includes(type)}
                      onChange={() => toggleArrayItem('job_types', type)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-600"
                    />
                    <span className="text-sm text-gray-700">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Work Modes */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-3">Work Modes</label>
              <div className="space-y-2">
                {['On-site', 'Hybrid', 'Remote'].map(mode => (
                  <label key={mode} className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={formData.work_modes.includes(mode)}
                      onChange={() => toggleArrayItem('work_modes', mode)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-600"
                    />
                    <span className="text-sm text-gray-700">{mode}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Salary */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Minimum Expected Salary (LPA)</label>
            <input 
              type="number"
              min="0"
              step="0.5"
              value={formData.minimum_salary ? formData.minimum_salary / 100000 : ''}
              onChange={(e) => setFormData({ ...formData, minimum_salary: e.target.value ? parseFloat(e.target.value) * 100000 : undefined })}
              placeholder="e.g. 5"
              className="block w-full max-w-xs rounded-md border-0 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6"
            />
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="flex items-center justify-center gap-2 rounded-md bg-blue-600 px-6 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50 transition-colors"
          >
            {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
}
