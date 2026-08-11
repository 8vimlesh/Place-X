import { useSavedJobs } from '../hooks/useJobs';
import { Loader2, Heart, ArrowLeft } from 'lucide-react';
import JobCard from '../components/jobs/JobCard';
import { Link } from 'react-router-dom';

export default function SavedJobs() {
  const { data: jobs, isLoading, error } = useSavedJobs();

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      <div className="flex items-center gap-4">
        <Link to="/jobs" className="p-2 -ml-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Heart className="w-6 h-6 text-red-500 fill-current" />
            Saved Jobs
          </h2>
          <p className="text-sm text-gray-500 mt-1">Opportunities you've bookmarked for later.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
        </div>
      ) : error ? (
        <div className="bg-red-50 p-6 rounded-lg border border-red-100 text-red-600 text-center">
          Failed to load saved jobs. Please try again.
        </div>
      ) : jobs?.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-gray-200 border-dashed">
          <Heart className="mx-auto h-12 w-12 text-gray-300" />
          <h3 className="mt-4 text-base font-semibold text-gray-900">No saved jobs</h3>
          <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto">
            You haven't saved any opportunities yet. Explore jobs and click the heart icon to save them here.
          </p>
          <div className="mt-6">
            <Link
              to="/jobs"
              className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors"
            >
              Explore Jobs
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {jobs?.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
