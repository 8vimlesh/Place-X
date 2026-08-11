import { ApplicationOverview as AppOverviewType } from '../../api/applications';
import DOMPurify from 'dompurify';

export default function ApplicationOverview({ data }: { data: AppOverviewType }) {
  const { job } = data;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
      <h2 className="text-lg font-semibold text-gray-900">Job Description</h2>
      {job.description ? (
        <div 
          className="prose prose-sm max-w-none text-gray-600"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(job.description) }}
        />
      ) : (
        <p className="text-gray-500 italic text-sm">No description provided for this job.</p>
      )}
      
      {data.application.notes && (
        <div className="pt-6 border-t border-gray-100">
          <h3 className="text-md font-medium text-gray-900 mb-2">My Notes</h3>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{data.application.notes}</p>
        </div>
      )}
    </div>
  );
}
