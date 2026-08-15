import React, { useState } from 'react';
import { X, Loader2, Sparkles, Building, Briefcase, MapPin, Search } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { companiesApi, applicationsApi, aiApi } from '../../api';
import { getJobs, createJob } from '../../api/jobs';

interface AddApplicationModalProps {
  onClose: () => void;
}

export default function AddApplicationModal({ onClose }: AddApplicationModalProps) {
  const [activeTab, setActiveTab] = useState<'manual' | 'jd'>('manual');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const queryClient = useQueryClient();

  // Form State
  const [formData, setFormData] = useState({
    company_name: '',
    job_title: '',
    location: '',
    job_type: 'Full Time',
    applied_date: new Date().toISOString().split('T')[0],
    status: 'Applied',
    source: 'Company Website',
    url: '',
    notes: '',
    salary: '',
  });

  const [jdText, setJdText] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAnalyzeJd = async () => {
    if (!jdText.trim()) return;
    setIsAnalyzing(true);
    setError('');
    try {
      const result = await aiApi.parseJd(jdText);
      setFormData(prev => ({
        ...prev,
        company_name: result.company || prev.company_name,
        job_title: result.role || prev.job_title,
        location: result.location || prev.location,
        job_type: result.job_type || prev.job_type,
        url: result.application_url || prev.url,
        salary: result.salary || prev.salary,
        notes: `Required Skills: ${(result.skills || []).join(', ')}\n\nQualifications: ${(result.qualifications || []).join(', ')}`
      }));
      setActiveTab('manual');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to analyze Job Description.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.company_name || !formData.job_title) {
      setError('Company Name and Job Title are required.');
      return;
    }
    
    setIsSubmitting(true);
    setError('');

    try {
      // 1. Create or Get Company
      // For simplicity, we directly create it (backend might handle dupes or we just create it)
      // Since the backend doesn't have a "get by name" endpoint easily exposed, we'll try to list and find
      const companiesRes = await companiesApi.list({ search: formData.company_name, limit: 1 });
      let companyId = '';
      if (companiesRes.data && companiesRes.data.length > 0 && companiesRes.data[0].name.toLowerCase() === formData.company_name.toLowerCase()) {
        companyId = companiesRes.data[0]._id;
      } else {
        const newCompany = await companiesApi.create({
          name: formData.company_name,
          company_type: 'Other',
          locations: formData.location ? [formData.location] : [],
        });
        companyId = (newCompany as any)._id || (newCompany as any).id;
      }

      // 2. Create or Get Job
      const jobsRes = await getJobs({ company_id: companyId, q: formData.job_title, limit: 1 });
      let jobId = '';
      if (jobsRes.data && jobsRes.data.length > 0 && jobsRes.data[0].title.toLowerCase() === formData.job_title.toLowerCase()) {
        jobId = jobsRes.data[0].id;
      } else {
        const newJob = await createJob({
          company_id: companyId,
          title: formData.job_title,
          job_type: formData.job_type,
          work_mode: formData.location.toLowerCase().includes('remote') ? 'Remote' : 'On-site',
          locations: formData.location ? [formData.location] : [],
          application_url: formData.url,
          description: formData.notes,
        });
        jobId = newJob.id;
      }

      // 3. Create Application
      await applicationsApi.create({
        job_id: jobId,
        status: formData.status,
        source: formData.source,
        applied_date: new Date(formData.applied_date).toISOString(),
        notes: formData.notes,
      });

      // 4. Invalidate and Close
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      queryClient.invalidateQueries({ queryKey: ['applicationStats'] });
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      onClose();

    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create application.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between shrink-0">
          <h2 className="text-xl font-semibold text-gray-900">Add Application</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-gray-200">
          <nav className="-mb-px flex" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('manual')}
              className={`w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm ${
                activeTab === 'manual'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Manual Entry
            </button>
            <button
              onClick={() => setActiveTab('jd')}
              className={`w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm flex items-center justify-center ${
                activeTab === 'jd'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Sparkles className="h-4 w-4 mr-2" />
              From Job Description
            </button>
          </nav>
        </div>

        <div className="p-6 overflow-y-auto">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}

          {activeTab === 'jd' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Paste Job Description *
                </label>
                <textarea
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  rows={12}
                  className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-3 border"
                  placeholder="Paste the full job description here... We'll extract the key details using AI."
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleAnalyzeJd}
                  disabled={isAnalyzing || !jdText.trim()}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isAnalyzing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
                  Analyze JD
                </button>
              </div>
            </div>
          ) : (
            <form id="app-form" onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Company Name *</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Building className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="company_name"
                      required
                      value={formData.company_name}
                      onChange={handleInputChange}
                      className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
                      placeholder="e.g. Google"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Job Title / Role *</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Briefcase className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="job_title"
                      required
                      value={formData.job_title}
                      onChange={handleInputChange}
                      className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
                      placeholder="e.g. Frontend Engineer"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Location</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
                      placeholder="e.g. Bangalore or Remote"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Job Type</label>
                  <select
                    name="job_type"
                    value={formData.job_type}
                    onChange={handleInputChange}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
                  >
                    <option>Full Time</option>
                    <option>Part Time</option>
                    <option>Contract</option>
                    <option>Internship</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Application Date *</label>
                  <input
                    type="date"
                    name="applied_date"
                    required
                    value={formData.applied_date}
                    onChange={handleInputChange}
                    className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
                  >
                    <option>Applied</option>
                    <option>Shortlisted</option>
                    <option>Interview</option>
                    <option>Selected</option>
                    <option>Rejected</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Application Source</label>
                  <select
                    name="source"
                    value={formData.source}
                    onChange={handleInputChange}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
                  >
                    <option>Company Website</option>
                    <option>LinkedIn</option>
                    <option>Referral</option>
                    <option>Campus</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Salary / CTC</label>
                  <input
                    type="text"
                    name="salary"
                    value={formData.salary}
                    onChange={handleInputChange}
                    className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                    placeholder="e.g. 15 LPA"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Job / Application URL</label>
                <input
                  type="url"
                  name="url"
                  value={formData.url}
                  onChange={handleInputChange}
                  className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Notes (Skills, Qualifications)</label>
                <textarea
                  name="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={handleInputChange}
                  className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                />
              </div>
            </form>
          )}
        </div>

        <div className="p-6 border-t border-gray-100 flex justify-end shrink-0 bg-gray-50 rounded-b-lg gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting || isAnalyzing}
            className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
          >
            Cancel
          </button>
          {activeTab === 'manual' && (
            <button
              type="submit"
              form="app-form"
              disabled={isSubmitting}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Application
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
