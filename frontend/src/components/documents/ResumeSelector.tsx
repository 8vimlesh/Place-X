import { useState } from 'react';
import { useResumes } from '../../hooks/useResumes';
import { FileText, Plus, Check } from 'lucide-react';
import ResumeUploadModal from './ResumeUploadModal';

interface Props {
  selectedResumeId: string;
  onSelect: (id: string) => void;
}

export default function ResumeSelector({ selectedResumeId, onSelect }: Props) {
  const { data: resumes, isLoading } = useResumes();
  const [showUpload, setShowUpload] = useState(false);

  // If there's no selected resume but there is a default, we should probably select it initially
  // but that's handled by the parent component or effect. Here we just render.

  if (isLoading) {
    return <div className="animate-pulse h-20 bg-gray-100 rounded-md"></div>;
  }

  const activeResumes = resumes?.filter((r: any) => !r.is_archived) || [];

  return (
    <div className="space-y-4">
      {activeResumes.length === 0 ? (
        <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-lg">
          <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
          <p className="text-sm text-gray-500 mb-4">No resumes uploaded yet.</p>
          <button
            type="button"
            onClick={() => setShowUpload(true)}
            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-1" /> Upload Resume
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {activeResumes.map((resume: any) => (
            <label
              key={resume._id}
              className={`relative flex cursor-pointer rounded-lg border bg-white p-4 shadow-sm focus:outline-none ${
                selectedResumeId === resume._id
                  ? 'border-blue-500 ring-1 ring-blue-500'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <input
                type="radio"
                name="resume"
                value={resume._id}
                className="sr-only"
                checked={selectedResumeId === resume._id}
                onChange={() => onSelect(resume._id)}
              />
              <span className="flex flex-1">
                <span className="flex flex-col">
                  <span className="block text-sm font-medium text-gray-900">
                    {resume.name}
                  </span>
                  <span className="mt-1 flex items-center text-sm text-gray-500">
                    v{resume.version} • {new Date(resume.updated_at).toLocaleDateString()}
                    {resume.is_default && (
                      <span className="ml-2 inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                        Default
                      </span>
                    )}
                  </span>
                </span>
              </span>
              <Check
                className={`h-5 w-5 ${
                  selectedResumeId === resume._id ? 'text-blue-600' : 'invisible'
                }`}
                aria-hidden="true"
              />
            </label>
          ))}
          
          <button
            type="button"
            onClick={() => setShowUpload(true)}
            className="w-full mt-2 inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <Plus className="h-4 w-4 mr-2 text-gray-400" /> Upload New Resume
          </button>
        </div>
      )}
      
      {showUpload && <ResumeUploadModal onClose={() => setShowUpload(false)} />}
    </div>
  );
}
