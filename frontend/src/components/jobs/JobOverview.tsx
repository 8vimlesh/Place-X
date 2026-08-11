import { Job } from '../../api/jobs';
import DOMPurify from 'dompurify';

export default function JobOverview({ data }: { data: Job }) {
  if (!data.description) {
    return null;
  }

  // We should sanitize HTML if the description is stored as HTML.
  // For now, if it's plain text, we display it nicely. If it has HTML tags, we sanitize it.
  const hasHTML = /<\/?[a-z][\s\S]*>/i.test(data.description);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">About the Role</h2>
      
      {hasHTML ? (
        <div 
          className="prose prose-sm max-w-none text-gray-600"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(data.description) }}
        />
      ) : (
        <div className="prose prose-sm max-w-none text-gray-600 whitespace-pre-wrap">
          {data.description}
        </div>
      )}
    </div>
  );
}
