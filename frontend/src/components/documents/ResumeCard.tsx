import { useState } from 'react';
import { useResumes, useDeleteResume, useSetDefaultResume } from '../../hooks/useResumes';
import type { Resume } from '../../api/resumes';
import { FileText, MoreVertical, Trash2, Check, ExternalLink, Activity } from 'lucide-react';
import ResumeUsageModal from './ResumeUsageModal';
import { documentsApi } from '../../api/documents';

interface ResumeCardProps {
  resume: Resume;
}

export default function ResumeCard({ resume }: ResumeCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [showUsage, setShowUsage] = useState(false);
  const { mutate: deleteResume } = useDeleteResume();
  const { mutate: setDefault } = useSetDefaultResume();

  const handleDownload = () => {
    window.open(documentsApi.getDownloadUrl(resume._id), '_blank');
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 relative group">
        <div className="flex justify-between items-start">
          <div className="flex items-start space-x-3">
            <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 line-clamp-1" title={resume.name}>
                {resume.name}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Version {resume.version} • {new Date(resume.updated_at).toLocaleDateString()}
              </p>
              {resume.is_default && (
                <span className="inline-flex items-center mt-2 px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                  <Check className="h-3 w-3 mr-1" /> Default
                </span>
              )}
            </div>
          </div>
          
          <div className="relative">
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-100 py-1">
                <button 
                  onClick={() => { handleDownload(); setShowMenu(false); }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                >
                  <ExternalLink className="h-4 w-4 mr-2" /> Download
                </button>
                {!resume.is_default && (
                  <button 
                    onClick={() => { setDefault(resume._id); setShowMenu(false); }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                  >
                    <Check className="h-4 w-4 mr-2" /> Set as Default
                  </button>
                )}
                <button 
                  onClick={() => { setShowUsage(true); setShowMenu(false); }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                >
                  <Activity className="h-4 w-4 mr-2" /> View Usage
                </button>
                <button 
                  onClick={() => { 
                    if(confirm('Are you sure you want to delete this resume?')) {
                      deleteResume(resume._id);
                    }
                    setShowMenu(false); 
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center"
                >
                  <Trash2 className="h-4 w-4 mr-2" /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {showUsage && (
        <ResumeUsageModal resume={resume} onClose={() => setShowUsage(false)} />
      )}
    </>
  );
}
