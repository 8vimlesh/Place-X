import { useState } from 'react';
import { Document, documentsApi } from '../../api/documents';
import { useDeleteDocument } from '../../hooks/useDocuments';
import { File, Image, FileText, Download, Trash2, Link as LinkIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

interface DocumentCardProps {
  document: Document;
}

const getIcon = (type: string, mime: string) => {
  if (mime.includes('image')) return <Image className="h-6 w-6" />;
  if (type === 'Resume') return <FileText className="h-6 w-6" />;
  return <File className="h-6 w-6" />;
};

export default function DocumentCard({ document }: DocumentCardProps) {
  const { mutate: deleteDoc } = useDeleteDocument();

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 relative group">
      <div className="flex items-start space-x-4">
        <div className="bg-gray-50 p-3 rounded-lg text-gray-500 flex-shrink-0">
          {getIcon(document.document_type, document.mime_type)}
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 truncate" title={document.name}>
            {document.name}
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            {document.document_type} • {(document.file_size / 1024 / 1024).toFixed(2)} MB
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Added {new Date(document.created_at).toLocaleDateString()}
          </p>
          
          {(document.company || document.job || document.application_id) && (
            <div className="mt-3 flex items-center space-x-2 flex-wrap gap-y-2">
              {document.company && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-800">
                  <LinkIcon className="h-3 w-3 mr-1" /> {document.company.name}
                </span>
              )}
              {document.job && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-800">
                  <BriefcaseIcon className="h-3 w-3 mr-1" /> {document.job.title}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
      
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-2 bg-white rounded-md shadow-sm border border-gray-100 p-1">
        <button 
          onClick={() => window.open(documentsApi.getDownloadUrl(document._id), '_blank')}
          className="p-1.5 text-gray-400 hover:text-blue-600 rounded" 
          title="Download"
        >
          <Download className="h-4 w-4" />
        </button>
        <button 
          onClick={() => {
            if(confirm('Delete this document forever?')) {
              deleteDoc(document._id);
            }
          }}
          className="p-1.5 text-gray-400 hover:text-red-600 rounded"
          title="Delete"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function BriefcaseIcon(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>;
}
