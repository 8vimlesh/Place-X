import { useParams, useNavigate } from 'react-router-dom';
import { useResume, useResumeHistory, useSetDefaultResume } from '../hooks/useResumes';
import { ArrowLeft, Clock, CheckCircle2, History, Copy } from 'lucide-react';
import { Button } from '../components/ui/Button';

export default function ResumeHistory() {
  const { resumeId } = useParams();
  const navigate = useNavigate();
  
  const { data: currentResume, isLoading } = useResume(resumeId || '');
  // Passing the resume id might not be ideal since history fetches by name. 
  // Let's assume the hook fetches history based on the current resume's name internally 
  // (In the backend API, we wrote it to fetch the item, get its name, and query by name).
  const { data: history = [] } = useResumeHistory(resumeId || '');
  const setDefaultResume = useSetDefaultResume();

  if (isLoading) return <div className="p-8">Loading history...</div>;
  if (!currentResume) return <div className="p-8 text-red-500">Resume not found</div>;

  const handleSetDefault = (id: string) => {
    setDefaultResume.mutate(id);
  };

  const handleDuplicate = (id: string) => {
    // In a full implementation, this would trigger a create call with the payload of this version
    // For now, route to builder which will load it
    navigate(`/resumes/${id}/edit`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center gap-4 border-b border-gray-200 pb-6">
        <button onClick={() => navigate('/resumes')} className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <History className="w-6 h-6 text-primary-600" />
            Version History
          </h1>
          <p className="mt-1 text-sm text-gray-500">{currentResume.name}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {history.map((version) => {
            const isCurrent = version._id === currentResume._id;
            return (
              <div key={version._id} className={`p-6 flex items-start justify-between ${isCurrent ? 'bg-primary-50' : 'hover:bg-gray-50'} transition-colors`}>
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-gray-900">Version {version.version}</span>
                    {version.is_default && (
                      <span className="flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Default Version
                      </span>
                    )}
                    {isCurrent && (
                      <span className="text-xs font-medium text-primary-700 bg-primary-100 px-2 py-0.5 rounded-full">
                        Currently Viewing
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mt-2">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {new Date(version.created_at).toLocaleString()}
                    </span>
                    <span>•</span>
                    <span>Used in {version.usage_count || 0} applications</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {!version.is_default && (
                    <Button variant="outline" size="sm" onClick={() => handleSetDefault(version._id)}>
                      Set as Default
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={() => handleDuplicate(version._id)} className="flex items-center gap-2">
                    <Copy className="w-4 h-4" /> Duplicate
                  </Button>
                  {!isCurrent && (
                    <Button variant="outline" size="sm" onClick={() => navigate(`/resumes/${version._id}`)}>
                      View Details
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
