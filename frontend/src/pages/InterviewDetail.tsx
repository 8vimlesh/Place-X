import { useParams, Link } from 'react-router-dom';
import { useInterview } from '../hooks/useInterviews';
import { ArrowLeft, Loader2, Calendar, Clock, ExternalLink, FileText, CheckCircle2, XCircle, Users, MapPin } from 'lucide-react';
import AIInterviewPrep from '../components/ai/AIInterviewPrep';

export default function InterviewDetail() {
  const { interviewId } = useParams<{ interviewId: string }>();
  const { data, isLoading, error } = useInterview(interviewId || '');

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center max-w-2xl mx-auto mt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Interview not found</h2>
        <p className="text-gray-500 mb-8">The interview you're looking for doesn't exist or you don't have access.</p>
        <Link to="/interviews" className="inline-flex items-center text-blue-600 font-medium hover:text-blue-500">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Interviews
        </Link>
      </div>
    );
  }

  const { application, company, job } = data;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <Link to="/interviews" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Interviews
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex flex-col sm:flex-row justify-between items-start gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-1 rounded-md">{data.interview_type}</span>
            <span className={`text-xs font-medium px-2 py-1 rounded-md border ${
              data.status === 'Completed' ? 'bg-green-50 text-green-700 border-green-200' :
              data.status === 'Scheduled' ? 'bg-blue-50 text-blue-700 border-blue-200' :
              'bg-gray-50 text-gray-700 border-gray-200'
            }`}>
              {data.status}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{data.round_name} {data.round_number && `(Round ${data.round_number})`}</h1>
          <div className="mt-1 flex items-center text-gray-600">
            <span className="font-medium mr-2">{company?.name}</span>
            <span className="text-gray-300 mx-2">•</span>
            <span>{job?.title}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {data.meeting_url && (
            <a href={data.meeting_url} target="_blank" rel="noopener noreferrer" className="inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 w-full sm:w-auto">
              Join Interview <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          )}
          <Link to={`/applications/${data.application_id}`} className="inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 w-full sm:w-auto">
            View Application
          </Link>
          <Link to="/calendar" className="inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-blue-600 bg-blue-50 hover:bg-blue-100 w-full sm:w-auto">
            <Calendar className="mr-2 h-4 w-4" /> View in Calendar
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-100 pb-3">Schedule</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <dt className="text-sm font-medium text-gray-500 mb-1 flex items-center"><Calendar className="h-4 w-4 mr-2" /> Date</dt>
                <dd className="text-sm text-gray-900 font-medium">{data.scheduled_at ? new Date(data.scheduled_at).toLocaleDateString() : 'Not scheduled'}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 mb-1 flex items-center"><Clock className="h-4 w-4 mr-2" /> Time</dt>
                <dd className="text-sm text-gray-900 font-medium">
                  {data.scheduled_at ? new Date(data.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                  {data.timezone && <span className="text-gray-500 font-normal ml-1">({data.timezone})</span>}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 mb-1">Duration</dt>
                <dd className="text-sm text-gray-900">{data.duration_minutes ? `${data.duration_minutes} minutes` : 'Not specified'}</dd>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-100 pb-3">Interview Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <dt className="text-sm font-medium text-gray-500 mb-1 flex items-center"><Users className="h-4 w-4 mr-2" /> Interviewer</dt>
                <dd className="text-sm text-gray-900">{data.interviewer_name || 'Not specified'}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 mb-1 flex items-center"><MapPin className="h-4 w-4 mr-2" /> Location</dt>
                <dd className="text-sm text-gray-900">{data.location || 'Not specified'}</dd>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-100 pb-3 flex items-center justify-between">
              Result
              {data.status !== 'Completed' && (
                <button disabled className="text-sm text-blue-600 hover:text-blue-700 font-medium opacity-50 cursor-not-allowed">Mark as Completed</button>
              )}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <dt className="text-sm font-medium text-gray-500 mb-1">Status</dt>
                <dd className="text-sm flex items-center">
                  {data.result === 'Passed' && <CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />}
                  {data.result === 'Failed' && <XCircle className="h-4 w-4 text-red-500 mr-2" />}
                  <span className={`font-medium ${
                    data.result === 'Passed' ? 'text-green-700' :
                    data.result === 'Failed' ? 'text-red-700' :
                    'text-gray-900'
                  }`}>{data.result}</span>
                </dd>
              </div>
            </div>
          </div>
          
          {interviewId && <AIInterviewPrep interviewId={interviewId} />}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center border-b border-gray-100 pb-3"><FileText className="h-5 w-5 mr-2 text-gray-400" /> Private Notes</h2>
            <div className="text-sm text-gray-700 whitespace-pre-wrap">
              {data.notes ? data.notes : <span className="text-gray-400 italic">No notes added yet.</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
