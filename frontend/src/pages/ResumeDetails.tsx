import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useResume, useResumeHistory } from '../hooks/useResumes';
import { useJobs } from '../hooks/useJobs';
import { useAnalyzeATS, useGetResumeSuggestions } from '../hooks/useAI';
import { Button } from '../components/ui/Button';
import { ArrowLeft, Target, FileText, Activity, AlertCircle, FileEdit, CheckCircle2 } from 'lucide-react';

export default function ResumeDetails() {
  const { resumeId } = useParams();
  const navigate = useNavigate();
  const { data: resume, isLoading: isLoadingResume } = useResume(resumeId || '');
  const { data: history } = useResumeHistory(resumeId || '');
  const { data: jobs } = useJobs({});
  
  const analyzeATS = useAnalyzeATS();
  const getSuggestions = useGetResumeSuggestions();

  const [selectedJobId, setSelectedJobId] = useState<string>('');
  
  if (isLoadingResume) return <div className="p-8">Loading...</div>;
  if (!resume) return <div className="p-8 text-red-500">Resume not found</div>;

  const handleAnalyze = () => {
    if (!selectedJobId) return;
    analyzeATS.mutate({ jobId: selectedJobId, resumeId: resume._id });
  };

  const handleGetSuggestions = () => {
    if (!selectedJobId) return;
    getSuggestions.mutate({ jobId: selectedJobId, resumeId: resume._id });
  };

  const atsScore = analyzeATS.data?.scores;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/resumes')} className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            {resume.name}
            <span className="text-sm font-medium bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">v{resume.version}</span>
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-1 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-primary-600" />
              Target Job
            </h2>
            <select
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 mb-4"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
            >
              <option value="">Select a saved job to analyze against...</option>
              {jobs?.data?.map(job => (
                <option key={job.id} value={job.id}>{job.title} at {job.company?.name || 'Unknown Company'}</option>
              ))}
            </select>
            
            <Button 
              onClick={handleAnalyze} 
              disabled={!selectedJobId || analyzeATS.isPending}
              className="w-full"
            >
              {analyzeATS.isPending ? 'Analyzing...' : 'Run ATS Analysis'}
            </Button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-gray-400" />
              Details
            </h2>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Created</span>
                <span className="font-medium text-gray-900">{new Date(resume.created_at).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Usage</span>
                <span className="font-medium text-gray-900">{resume.usage_count || 0} apps</span>
              </div>
            </div>
            <div className="mt-6">
              <Button variant="outline" onClick={() => navigate(`/resumes/${resume._id}/edit`)} className="w-full">
                Edit Resume
              </Button>
            </div>
          </div>
        </div>

        <div className="col-span-2 space-y-6">
          {analyzeATS.data ? (
            <>
              {/* ATS Score Overview */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <Activity className="w-6 h-6 text-green-500" />
                      ATS Compatibility Score
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">Calculated deterministically against the selected job.</p>
                  </div>
                  <div className="text-5xl font-black text-gray-900">
                    {atsScore?.overall || 0}<span className="text-2xl text-gray-400">/100</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {[
                    { label: 'Keywords (30)', value: atsScore?.keywords || 0, max: 30 },
                    { label: 'Skills (25)', value: atsScore?.skills || 0, max: 25 },
                    { label: 'Experience (20)', value: atsScore?.experience || 0, max: 20 },
                    { label: 'Structure (15)', value: atsScore?.structure || 0, max: 15 },
                    { label: 'Readability (10)', value: atsScore?.readability || 0, max: 10 },
                  ].map(metric => (
                    <div key={metric.label} className="bg-gray-50 p-4 rounded-lg border border-gray-100 text-center">
                      <div className="text-2xl font-bold text-gray-900">{metric.value}</div>
                      <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mt-1">{metric.label}</div>
                      <div className="w-full bg-gray-200 h-1.5 rounded-full mt-2">
                        <div className="bg-primary-600 h-1.5 rounded-full" style={{ width: `${(metric.value / metric.max) * 100}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Keyword Analysis */}
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500" /> Matched Keywords
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {analyzeATS.data.matched_keywords.map((kw, i) => (
                      <span key={i} className="px-2.5 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-full border border-green-200">
                        {kw}
                      </span>
                    ))}
                    {analyzeATS.data.matched_keywords.length === 0 && <span className="text-sm text-gray-500">None found.</span>}
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-500" /> Missing Keywords
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {analyzeATS.data.missing_keywords.map((kw, i) => (
                      <span key={i} className="px-2.5 py-1 bg-red-50 text-red-700 text-xs font-medium rounded-full border border-red-200">
                        {kw}
                      </span>
                    ))}
                    {analyzeATS.data.missing_keywords.length === 0 && <span className="text-sm text-gray-500">All keywords matched!</span>}
                  </div>
                  <p className="text-xs text-gray-400 mt-4 italic">Note: Only add missing keywords if you actually have the experience.</p>
                </div>
              </div>

              {/* Actionable Recommendations */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">AI Recommendations</h3>
                  <Button variant="outline" size="sm" onClick={handleGetSuggestions} disabled={getSuggestions.isPending} className="flex items-center gap-2">
                    <FileEdit className="w-4 h-4" /> 
                    {getSuggestions.isPending ? 'Generating...' : 'Get Deep Rewording Suggestions'}
                  </Button>
                </div>
                <ul className="space-y-3">
                  {analyzeATS.data.recommendations.map((rec, i) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">
                      <AlertCircle className="w-4 h-4 text-primary-500 shrink-0 mt-0.5" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Detailed Rewriting Suggestions */}
              {getSuggestions.data && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200 bg-primary-50 flex items-center gap-3">
                    <FileEdit className="w-5 h-5 text-primary-600" />
                    <h3 className="font-semibold text-gray-900">Specific Rewording Suggestions</h3>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {getSuggestions.data.suggestions.map((sug, i) => (
                      <div key={i} className="p-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-gray-500 bg-gray-100 px-2 py-1 rounded">
                            {sug.section}
                          </span>
                          <span className="text-sm text-gray-500">Reason: {sug.reason}</span>
                        </div>
                        {sug.original_text && (
                          <div className="text-sm bg-red-50 text-red-900 p-3 rounded-md line-through border border-red-100">
                            {sug.original_text}
                          </div>
                        )}
                        <div className="text-sm bg-green-50 text-green-900 p-3 rounded-md border border-green-100 font-medium">
                          {sug.suggested_text}
                        </div>
                        <div className="flex justify-end pt-2">
                          {/* Note: In a full builder, clicking Accept would patch the state and save it */}
                          <Button variant="outline" size="sm" onClick={() => navigate(`/resumes/${resume._id}/edit`)}>
                            Edit in Builder
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
              <Target className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <h2 className="text-lg font-medium text-gray-900">Ready to Analyze</h2>
              <p className="text-gray-500 mt-2 max-w-sm mx-auto">Select a target job from the left and run the ATS analysis to see your score, missing keywords, and get actionable suggestions.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
