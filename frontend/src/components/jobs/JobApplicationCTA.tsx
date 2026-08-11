import { Job } from '../../api/jobs';
import { ArrowRight, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

const statusColors: Record<string, string> = {
  'Selected': 'text-green-700 bg-green-50 border-green-200',
  'Interview': 'text-orange-700 bg-orange-50 border-orange-200',
  'Shortlisted': 'text-purple-700 bg-purple-50 border-purple-200',
  'Assessment': 'text-yellow-700 bg-yellow-50 border-yellow-200',
  'Applied': 'text-blue-700 bg-blue-50 border-blue-200',
};

export default function JobApplicationCTA({ data, onApplyClick }: { data: Job, onApplyClick: () => void }) {
  const { user_relationship } = data;
  const isClosed = data.application_deadline && new Date(data.application_deadline) < new Date();
  
  if (user_relationship?.application_id) {
    const status = user_relationship.application_status || 'Applied';
    const colorClass = statusColors[status] || statusColors['Applied'];

    return (
      <div className={`p-6 rounded-lg border ${colorClass} text-center`}>
        <div className="flex justify-center mb-2">
          <FileText className="h-6 w-6" />
        </div>
        <h3 className="font-semibold mb-1 text-lg">Application Status</h3>
        <p className="font-bold text-xl mb-4">{status}</p>
        <Link 
          to={`/applications`}
          className="inline-flex items-center justify-center w-full px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-900 hover:bg-gray-800"
        >
          View Application
        </Link>
      </div>
    );
  }

  if (isClosed) {
    return (
      <div className="p-6 rounded-lg border border-red-200 bg-red-50 text-center">
        <h3 className="font-semibold text-red-900 mb-2 text-lg">Applications Closed</h3>
        <p className="text-red-700 text-sm mb-4">
          The deadline for this opportunity has passed.
        </p>
        <button disabled className="w-full px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-400 cursor-not-allowed">
          Apply Now
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-lg border border-blue-200 bg-blue-50 text-center">
      <h3 className="font-semibold text-blue-900 mb-2 text-lg">Interested in this role?</h3>
      <p className="text-blue-700 text-sm mb-4">
        Apply now to be considered for this opportunity.
      </p>
      <button 
        onClick={onApplyClick}
        className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
      >
        Apply Now <ArrowRight className="ml-2 h-4 w-4" />
      </button>
    </div>
  );
}
