import { Link } from 'react-router-dom';
import { MapPin, Briefcase, IndianRupee, Heart, Clock } from 'lucide-react';
import type { Job } from '../../api/jobs';
import { useSaveJob, useUnsaveJob } from '../../hooks/useJobs';
import { formatDistanceToNow } from 'date-fns';
import { formatCurrency } from '../../lib/format';

interface JobCardProps {
  job: Job;
}

export default function JobCard({ job }: JobCardProps) {
  const saveMutation = useSaveJob();
  const unsaveMutation = useUnsaveJob();

  const isSaved = job.user_relationship?.bookmarked || false;
  const isApplied = !!job.user_relationship?.application_id;

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isSaved) {
      unsaveMutation.mutate(job.id);
    } else {
      saveMutation.mutate(job.id);
    }
  };

  const isClosingSoon = job.application_deadline && 
    (new Date(job.application_deadline).getTime() - new Date().getTime() < 72 * 60 * 60 * 1000) &&
    (new Date(job.application_deadline).getTime() > new Date().getTime());

  const isExpired = job.application_deadline && new Date(job.application_deadline) < new Date();

  return (
    <Link to={`/jobs/${job.id}`} className="block bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow relative overflow-hidden group">
      {/* Top Banner for Status */}
      {isApplied && (
        <div className="absolute top-0 right-0 bg-blue-100 text-blue-700 text-[10px] font-bold px-3 py-1 rounded-bl-lg z-10">
          Applied
        </div>
      )}
      
      <div className="p-6">
        <div className="flex justify-between items-start gap-4">
          <div className="flex gap-4">
            {job.company?.logo_url ? (
              <img src={job.company.logo_url} alt={job.company.name} className="w-12 h-12 rounded-lg object-contain border border-gray-100 bg-white" />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-gray-400" />
              </div>
            )}
            
            <div>
              <h3 className="text-lg font-bold text-gray-900 leading-tight group-hover:text-blue-600 transition-colors">
                {job.title}
              </h3>
              <p className="text-sm font-medium text-gray-600 mt-1">
                {job.company?.name || 'Company Name'}
              </p>
            </div>
          </div>
          
          <button 
            onClick={handleSaveToggle}
            className={`p-2 rounded-full transition-colors ${
              isSaved 
                ? 'text-red-500 bg-red-50 hover:bg-red-100' 
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
            }`}
            aria-label={isSaved ? "Remove saved job" : "Save job"}
          >
            <Heart className="w-5 h-5" fill={isSaved ? "currentColor" : "none"} />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-y-2 gap-x-4 text-sm text-gray-600">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-gray-400" />
            <span className="truncate">{job.locations[0] || 'Unspecified'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Briefcase className="w-4 h-4 text-gray-400" />
            <span>{job.job_type} · {job.work_mode}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <IndianRupee className="w-4 h-4 text-gray-400" />
            <span>
              {job.salary_max 
                ? `${formatCurrency(job.salary_min || 0)} - ${formatCurrency(job.salary_max)}` 
                : (job.ctc || 'Not disclosed')}
            </span>
          </div>
        </div>

        {/* Skills Snippet */}
        {job.skills && job.skills.length > 0 && (
          <div className="mt-4 flex items-center gap-2 flex-wrap">
            <span className="text-xs text-gray-500 font-medium mr-1">Skills:</span>
            {job.skills.slice(0, 4).map((skill, i) => (
              <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded-md">
                {skill.name}
              </span>
            ))}
            {job.skills.length > 4 && (
              <span className="text-xs text-gray-500">+{job.skills.length - 4} more</span>
            )}
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
          <div className="text-xs text-gray-500">
            Posted {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
          </div>
          
          <div className="flex items-center gap-2">
            {isExpired ? (
              <span className="flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-md">
                <Clock className="w-3.5 h-3.5" /> Expired
              </span>
            ) : isClosingSoon ? (
              <span className="flex items-center gap-1 text-xs font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded-md">
                <Clock className="w-3.5 h-3.5" /> Closing Soon
              </span>
            ) : job.application_deadline ? (
              <span className="text-xs text-gray-500">
                Deadline: {new Date(job.application_deadline).toLocaleDateString()}
              </span>
            ) : null}
            
            <span className="ml-2 text-sm font-semibold text-blue-600">View Job &rarr;</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
