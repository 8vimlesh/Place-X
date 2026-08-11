import { useResumeUsage } from '../../hooks/useResumes';
import type { Resume } from '../../api/resumes';
import { X, Loader2, Building, Briefcase, Calendar } from 'lucide-react';

export default function ResumeUsageModal({ resume, onClose }: { resume: Resume, onClose: () => void }) {
  const { data: usage, isLoading } = useResumeUsage(resume._id);

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            Usage: {resume.name} v{resume.version}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="p-6 max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : usage && usage.length > 0 ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-500 mb-4">
                This resume has been used in {usage.length} applications.
              </p>
              <div className="space-y-3">
                {usage.map((app: any, idx: number) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 flex items-center">
                          <Building className="h-4 w-4 mr-2 text-gray-400" />
                          {app.company_name}
                        </h4>
                        <p className="text-sm text-gray-500 flex items-center mt-1">
                          <Briefcase className="h-4 w-4 mr-2 text-gray-400" />
                          {app.job_title}
                        </p>
                      </div>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                        {app.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 flex items-center mt-3">
                      <Calendar className="h-3 w-3 mr-1" />
                      Applied on {new Date(app.applied_date).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-sm text-gray-500">This resume has not been used in any applications yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
