import { useState } from 'react';
import { useUploadDocument } from '../../hooks/useDocuments';
import { X, Upload, Loader2, File } from 'lucide-react';

const DOCUMENT_TYPES = [
  'Certificate',
  'Cover Letter',
  'Job Description',
  'Offer Letter',
  'Interview Document',
  'Assessment Document',
  'Portfolio',
  'Other'
];

interface Props {
  onClose: () => void;
  applicationId?: string;
  companyId?: string;
  jobId?: string;
}

export default function DocumentUploadModal({ onClose, applicationId, companyId, jobId }: Props) {
  const [file, setFile] = useState<globalThis.File | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('Other');
  
  const { mutate: uploadDoc, isPending } = useUploadDocument();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      if (!name) setName(selectedFile.name.split('.')[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !name) return;
    
    uploadDoc(
      { file, name, document_type: type, application_id: applicationId, company_id: companyId, job_id: jobId },
      {
        onSuccess: () => onClose(),
        onError: (err: any) => alert(err.response?.data?.detail || 'Upload failed')
      }
    );
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Upload Document</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Document Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            >
              {DOCUMENT_TYPES.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700">Document Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              required
            />
          </div>
          
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md relative">
            <div className="space-y-1 text-center">
              {file ? (
                <div className="flex flex-col items-center">
                  <File className="mx-auto h-12 w-12 text-blue-500" />
                  <p className="mt-2 text-sm text-gray-900 font-medium">{file.name}</p>
                  <button type="button" onClick={() => setFile(null)} className="mt-2 text-xs text-red-500 hover:text-red-700">
                    Remove
                  </button>
                </div>
              ) : (
                <>
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="flex text-sm text-gray-600 justify-center mt-2">
                    <label htmlFor="doc-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500">
                      <span>Upload a file</span>
                      <input id="doc-upload" type="file" className="sr-only" onChange={handleFileChange} />
                    </label>
                  </div>
                </>
              )}
            </div>
          </div>
          
          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending || !file || !name}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none disabled:opacity-50"
            >
              {isPending ? <Loader2 className="animate-spin h-4 w-4" /> : 'Upload'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
