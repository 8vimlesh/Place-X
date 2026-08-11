import { Job } from '../../api/jobs';
import { Clock, AlertCircle } from 'lucide-react';

export default function JobDeadline({ data }: { data: Job }) {
  

  if (!data.application_deadline) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex items-start gap-4">
        <div className="bg-gray-100 p-3 rounded-full">
          <Clock className="h-6 w-6 text-gray-500" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Open Application</h3>
          <p className="text-sm text-gray-500 mt-1">No specific deadline has been set for this opportunity.</p>
        </div>
      </div>
    );
  }

  const deadline = new Date(data.application_deadline);
  const now = new Date();
  const diffTime = deadline.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const isClosed = diffDays < 0;
  const isClosingSoon = diffDays >= 0 && diffDays <= 3;

  return (
    <div className={`rounded-lg shadow-sm border p-6 flex items-start gap-4 ${isClosed ? 'bg-red-50 border-red-200' : isClosingSoon ? 'bg-orange-50 border-orange-200' : 'bg-white border-gray-200'}`}>
      <div className={`p-3 rounded-full ${isClosed ? 'bg-red-100' : isClosingSoon ? 'bg-orange-100' : 'bg-blue-50'}`}>
        {isClosed ? (
          <AlertCircle className="h-6 w-6 text-red-600" />
        ) : isClosingSoon ? (
          <Clock className="h-6 w-6 text-orange-600" />
        ) : (
          <Clock className="h-6 w-6 text-blue-600" />
        )}
      </div>
      <div>
        <h3 className={`text-lg font-semibold ${isClosed ? 'text-red-900' : isClosingSoon ? 'text-orange-900' : 'text-gray-900'}`}>
          {isClosed ? 'Application Closed' : isClosingSoon ? 'Closing Soon' : 'Application Deadline'}
        </h3>
        <p className={`text-sm mt-1 ${isClosed ? 'text-red-700' : isClosingSoon ? 'text-orange-700' : 'text-gray-500'}`}>
          {deadline.toLocaleDateString()} 
          {!isClosed && <span className="font-medium ml-2">({diffDays} {diffDays === 1 ? 'day' : 'days'} remaining)</span>}
        </p>
      </div>
    </div>
  );
}
