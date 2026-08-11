import { ApplicationOverview } from '../../api/applications';
import { ExternalLink, Link as LinkIcon, Building2, Briefcase, CalendarClock, Plus, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useUpdateApplicationFollowUp } from '../../hooks/useApplications';
import { useState } from 'react';

export default function ApplicationSummary({ data }: { data: ApplicationOverview }) {
  const { application, company, job, interviews, assessments } = data;
  const updateFollowUp = useUpdateApplicationFollowUp();
  const [isEditingFollowUp, setIsEditingFollowUp] = useState(false);
  const [followUpDate, setFollowUpDate] = useState('');

  const handleSaveFollowUp = () => {
    if (!followUpDate) return;
    updateFollowUp.mutate({ id: application._id as string, follow_up_at: new Date(followUpDate).toISOString() }, {
      onSuccess: () => setIsEditingFollowUp(false)
    });
  };

  const handleRemoveFollowUp = () => {
    updateFollowUp.mutate({ id: application._id as string, follow_up_at: null }, {
      onSuccess: () => setIsEditingFollowUp(false)
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
      <h2 className="text-lg font-semibold text-gray-900">Application Summary</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-4">
        <div>
          <dt className="text-sm font-medium text-gray-500">Applied Date</dt>
          <dd className="mt-1 text-sm text-gray-900">{new Date(application.applied_date).toLocaleDateString()}</dd>
        </div>
        
        <div>
          <dt className="text-sm font-medium text-gray-500">Source</dt>
          <dd className="mt-1 text-sm text-gray-900">{application.source}</dd>
        </div>

        <div className="sm:col-span-2 pt-4 border-t border-gray-100">
          <dt className="text-sm font-medium text-gray-500 mb-2">Resume Used</dt>
          <dd>
            {application.resume_url ? (
              <a href={application.resume_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-blue-700 bg-blue-50 hover:bg-blue-100">
                <LinkIcon className="h-4 w-4 mr-2" /> View Resume
              </a>
            ) : (
              <span className="text-sm text-gray-500 italic">No resume linked</span>
            )}
          </dd>
        </div>
      </div>

      <div className="pt-6 border-t border-gray-100 space-y-4">
        <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
          <CalendarClock className="w-4 h-4 text-blue-500" />
          Follow-up & Upcoming
        </h3>

        {/* Follow up */}
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Follow-up Reminder</span>
            {!isEditingFollowUp && !application.follow_up_at && (
              <button 
                onClick={() => setIsEditingFollowUp(true)}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Schedule
              </button>
            )}
          </div>
          
          {isEditingFollowUp ? (
            <div className="flex items-center gap-2 mt-2">
              <input 
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 py-1"
              />
              <button onClick={handleSaveFollowUp} className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700">Save</button>
              <button onClick={() => setIsEditingFollowUp(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
            </div>
          ) : application.follow_up_at ? (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-900">
                {new Date(application.follow_up_at).toLocaleDateString()}
              </span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsEditingFollowUp(true)}
                  className="text-xs text-gray-500 hover:text-gray-700 font-medium"
                >
                  Edit
                </button>
                <button 
                  onClick={handleRemoveFollowUp}
                  className="text-xs text-red-500 hover:text-red-700 font-medium"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-gray-500">No follow-up scheduled.</p>
          )}
        </div>

        {/* Upcoming Interivews/Assessments */}
        {(interviews && interviews.length > 0) || (assessments && assessments.length > 0) ? (
          <div className="space-y-3 mt-4">
            {interviews?.map(interview => {
              if (new Date(interview.scheduled_at) < new Date()) return null;
              return (
                <div key={interview._id} className="text-sm flex flex-col p-3 bg-blue-50 border border-blue-100 rounded-lg">
                  <span className="font-medium text-blue-900">Interview: {interview.type}</span>
                  <span className="text-blue-700">{new Date(interview.scheduled_at).toLocaleString()}</span>
                </div>
              );
            })}
            {assessments?.map(assessment => {
              if (assessment.status === 'Completed' || new Date(assessment.deadline) < new Date()) return null;
              return (
                <div key={assessment._id} className="text-sm flex flex-col p-3 bg-purple-50 border border-purple-100 rounded-lg">
                  <span className="font-medium text-purple-900">Assessment: {assessment.title}</span>
                  <span className="text-purple-700">Due: {new Date(assessment.deadline).toLocaleString()}</span>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>

      <div className="pt-6 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link to={`/companies/${company._id}`} className="group p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all flex items-center justify-between bg-gray-50">
          <div className="flex items-center gap-3">
            <Building2 className="h-5 w-5 text-gray-400 group-hover:text-blue-500" />
            <span className="font-medium text-gray-700 group-hover:text-gray-900">Company Profile</span>
          </div>
          <ExternalLink className="h-4 w-4 text-gray-400" />
        </Link>
        <Link to={`/jobs/${job._id}`} className="group p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all flex items-center justify-between bg-gray-50">
          <div className="flex items-center gap-3">
            <Briefcase className="h-5 w-5 text-gray-400 group-hover:text-blue-500" />
            <span className="font-medium text-gray-700 group-hover:text-gray-900">Job Details</span>
          </div>
          <ExternalLink className="h-4 w-4 text-gray-400" />
        </Link>
      </div>
    </div>
  );
}
