import { useState, useEffect } from 'react';
import { Job } from '../../api/jobs';
import { useCreateApplication } from '../../hooks/useApplications';
import { useResumes } from '../../hooks/useResumes';
import ResumeSelector from '../documents/ResumeSelector';
import { Loader2, X } from 'lucide-react';

interface ApplyJobModalProps {
  data: Job;
  onClose: () => void;
}

export default function ApplyJobModal({ data, onClose }: ApplyJobModalProps) {
  const { company } = data;
  const job = data;
  const createApplication = useCreateApplication();
  const { data: resumes } = useResumes();
  const [error, setError] = useState('');
  const [selectedResumeId, setSelectedResumeId] = useState('');

  // Default select the user's default resume if available
  useEffect(() => {
    if (resumes && !selectedResumeId) {
      const defaultResume = resumes.find((r: any) => r.is_default);
      if (defaultResume) setSelectedResumeId(defaultResume._id);
    }
  }, [resumes, selectedResumeId]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      await createApplication.mutateAsync({
        job_id: job.id || (job as any)._id,
        company_id: company._id as string,
        resume_id: selectedResumeId,
        source: formData.get('source') as string,
        notes: formData.get('notes') as string,
        applied_date: new Date().toISOString(),
        status: 'Applied'
      });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit application.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-lg w-full">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Apply for Job</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-gray-50 p-4 rounded-md mb-6">
            <p className="text-sm text-gray-500 mb-1">You're applying for:</p>
            <p className="font-semibold text-gray-900">{job.title}</p>
            <p className="font-medium text-blue-600 text-sm">{company.name}</p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Resume / Portfolio Link</label>
            <input required type="text" placeholder="https://..." name="resume_url" className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2.5 sm:text-sm" />
            <p className="text-xs text-gray-500 mt-1">Place X doesn't store files yet. Please provide a link to your resume.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
            <select name="source" className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2.5 sm:text-sm bg-white">
              <option value="Company Website">Company Website</option>
              <option value="Campus Placement">Campus Placement</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Referral">Referral</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
            <textarea name="notes" rows={3} className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2.5 sm:text-sm" placeholder="Any application specific notes..."></textarea>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={createApplication.isPending} className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50">
              {createApplication.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Submit Application
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
