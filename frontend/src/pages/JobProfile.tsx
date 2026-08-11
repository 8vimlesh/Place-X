import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useJob, useJobIntelligence } from '../hooks/useJobs';
import { useResumes } from '../hooks/useResumes';
import { ArrowLeft, Loader2, MapPin, Briefcase, IndianRupee, ExternalLink, Calendar, CheckCircle2, XCircle, HelpCircle, Clock } from 'lucide-react';
import ApplyJobModal from '../components/jobs/ApplyJobModal';
import AIJobAnalysis from '../components/ai/AIJobAnalysis';
import AIResumeMatch from '../components/ai/AIResumeMatch';
import { formatCurrency } from '../lib/format';
import { formatDistanceToNow } from 'date-fns';

export default function JobProfile() {
  const { jobId } = useParams<{ jobId: string }>();
  const { data: job, isLoading: isJobLoading, error } = useJob(jobId || '');
  const { data: intelligence, isLoading: isIntelLoading } = useJobIntelligence(jobId || '');
  const { data: resumes } = useResumes();
  
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  if (isJobLoading || isIntelLoading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
          <p className="text-gray-500 font-medium">Loading opportunity details...</p>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center max-w-2xl mx-auto mt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Job not found</h2>
        <p className="text-gray-500 mb-8">The opportunity you're looking for doesn't exist or is no longer available.</p>
        <Link to="/jobs" className="inline-flex items-center text-blue-600 font-medium hover:text-blue-500">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Jobs
        </Link>
      </div>
    );
  }

  const isApplied = intelligence?.application_status?.applied;

  const renderEligibilityIcon = (text: string) => {
    if (text.startsWith('✓')) return <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />;
    if (text.startsWith('✕')) return <XCircle className="w-5 h-5 text-red-500 shrink-0" />;
    if (text.startsWith('?')) return <HelpCircle className="w-5 h-5 text-yellow-500 shrink-0" />;
    return <CheckCircle2 className="w-5 h-5 text-gray-400 shrink-0" />;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <Link to="/jobs" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Jobs
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Header */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
              <div className="flex gap-6">
                {job.company?.logo_url ? (
                  <img src={job.company.logo_url} alt={job.company.name} className="w-20 h-20 rounded-xl object-contain border border-gray-100 bg-white" />
                ) : (
                  <div className="w-20 h-20 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
                    <Briefcase className="w-10 h-10 text-gray-400" />
                  </div>
                )}
                
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{job.title}</h1>
                  <p className="text-lg font-medium text-blue-600 mt-2">{job.company?.name || 'Company Name'}</p>
                  
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      {job.locations.join(', ') || 'Location Unspecified'}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Briefcase className="w-4 h-4 text-gray-400" />
                      {job.job_type} · {job.work_mode}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <IndianRupee className="w-4 h-4 text-gray-400" />
                      {job.salary_max 
                        ? `${formatCurrency(job.salary_min || 0)} - ${formatCurrency(job.salary_max)}` 
                        : (job.ctc || 'Not disclosed')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Eligibility Section */}
          {intelligence && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                Eligibility Status
                <span className={`text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wider
                  ${intelligence.eligibility.status === 'Eligible' ? 'bg-green-100 text-green-700' : 
                    intelligence.eligibility.status === 'Not Eligible' ? 'bg-red-100 text-red-700' : 
                    'bg-yellow-100 text-yellow-700'}`}
                >
                  {intelligence.eligibility.status}
                </span>
              </h2>
              
              <div className="space-y-4">
                {intelligence.eligibility.details.map((detail, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    {renderEligibilityIcon(detail)}
                    <span className="text-sm text-gray-700 font-medium leading-5">
                      {detail.substring(2).trim()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Job Description */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">About the Role</h2>
            <div 
              className="prose prose-blue max-w-none text-gray-700 prose-headings:text-gray-900 prose-a:text-blue-600 text-sm md:text-base leading-relaxed"
              dangerouslySetInnerHTML={{ __html: job.description || 'No description provided.' }}
            />
          </div>

          {/* AI Analysis Section */}
          {jobId && (
            <div className="mt-8 space-y-8">
              <AIJobAnalysis jobId={jobId} />
              
              <AIResumeMatch 
                jobId={jobId} 
                resumes={resumes?.map((r: any) => ({ id: r.id || r._id, title: r.name || r.title || 'Resume' })) || []} 
              />
            </div>
          )}

        </div>

        {/* Sidebar */}
        <div className="space-y-6 lg:sticky lg:top-6">
          
          {/* Action Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Application Status</h3>
              
              {isApplied ? (
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg text-center">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm">
                    <CheckCircle2 className="w-6 h-6 text-blue-600" />
                  </div>
                  <h4 className="font-bold text-blue-900">{intelligence.application_status.status || 'Applied'}</h4>
                  <p className="text-xs text-blue-700 mt-1">
                    Applied on {intelligence.application_status.applied_at ? new Date(intelligence.application_status.applied_at).toLocaleDateString() : 'Unknown Date'}
                  </p>
                  <Link 
                    to={`/applications/${intelligence.application_status.application_id}`}
                    className="mt-4 block w-full py-2 bg-white border border-blue-200 rounded-md text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
                  >
                    View Application
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {intelligence?.deadline_status === 'Expired' ? (
                    <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-center">
                      <p className="text-sm font-medium text-red-700">The deadline for this opportunity has passed.</p>
                    </div>
                  ) : (
                    <button
                      onClick={() => setIsApplyModalOpen(true)}
                      className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-3 rounded-lg font-semibold transition-colors shadow-sm"
                    >
                      Apply Now
                    </button>
                  )}
                  {job.application_url && (
                    <a 
                      href={job.application_url}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full flex items-center justify-center gap-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 px-4 py-3 rounded-lg font-semibold transition-colors shadow-sm"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Apply on Company Site
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-gray-100 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5 text-gray-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Posted</p>
                  <p className="text-sm font-medium text-gray-900">{formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}</p>
                </div>
              </div>
              
              {job.application_deadline && (
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0
                    ${intelligence?.deadline_status === 'Closing Soon' ? 'bg-orange-50 border-orange-100' : 'bg-gray-50 border-gray-100'}`}
                  >
                    <Clock className={`w-5 h-5 ${intelligence?.deadline_status === 'Closing Soon' ? 'text-orange-500' : 'text-gray-500'}`} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Deadline</p>
                    <p className={`text-sm font-medium ${intelligence?.deadline_status === 'Closing Soon' ? 'text-orange-600 font-bold' : 'text-gray-900'}`}>
                      {new Date(job.application_deadline).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Relevance Card */}
          {intelligence && ( intelligence.relevance_reasons.length > 0 || intelligence.skill_match ) && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Why this job?</h3>
              
              {intelligence.relevance_reasons.length > 0 && (
                <div className="space-y-2 mb-6">
                  {intelligence.relevance_reasons.map((reason, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      {reason}
                    </div>
                  ))}
                </div>
              )}

              {intelligence.skill_match && (
                <div className="pt-6 border-t border-gray-100">
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Skill Coverage</h4>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden flex">
                      <div className="bg-green-500 h-full" style={{ width: `${(intelligence.skill_match.strong_coverage / (intelligence.skill_match.strong_coverage + intelligence.skill_match.partial_coverage + intelligence.skill_match.missing) || 1) * 100}%` }} />
                      <div className="bg-yellow-400 h-full" style={{ width: `${(intelligence.skill_match.partial_coverage / (intelligence.skill_match.strong_coverage + intelligence.skill_match.partial_coverage + intelligence.skill_match.missing) || 1) * 100}%` }} />
                    </div>
                    <span className="text-sm font-bold text-gray-900 shrink-0">
                      {intelligence.skill_match.strong_coverage} / {intelligence.skill_match.strong_coverage + intelligence.skill_match.partial_coverage + intelligence.skill_match.missing}
                    </span>
                  </div>
                  
                  {intelligence.skill_match.missing_skills.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-2">Missing Skills</p>
                      <div className="flex flex-wrap gap-1.5">
                        {intelligence.skill_match.missing_skills.map((skill, idx) => (
                          <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md font-medium">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          
        </div>
      </div>

      {isApplyModalOpen && (
        <ApplyJobModal 
          data={job} 
          onClose={() => setIsApplyModalOpen(false)} 
        />
      )}
    </div>
  );
}
