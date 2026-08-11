import { useState } from 'react';
import { useResumes } from '../hooks/useResumes';
import { useDocuments, useDocumentStats } from '../hooks/useDocuments';
import { Plus, FileText, Search, Filter } from 'lucide-react';
import ResumeCard from '../components/documents/ResumeCard';
import DocumentCard from '../components/documents/DocumentCard';
import ResumeUploadModal from '../components/documents/ResumeUploadModal';
import DocumentUploadModal from '../components/documents/DocumentUploadModal';

export default function Documents() {
  const [showResumeUpload, setShowResumeUpload] = useState(false);
  const [showDocUpload, setShowDocUpload] = useState(false);
  
  const [filterType, setFilterType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: resumes, isLoading: loadingResumes } = useResumes();
  const { data: docData, isLoading: loadingDocs } = useDocuments({
    type: filterType === 'All' ? undefined : filterType,
    search: searchQuery || undefined
  });
  const { data: stats } = useDocumentStats();

  const activeResumes = resumes?.filter(r => !r.is_archived) || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
        <p className="mt-1 text-sm text-gray-500">
          Keep your placement documents organized and ready when you need them.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <p className="text-sm font-medium text-gray-500">Total Documents</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{stats?.total || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <p className="text-sm font-medium text-gray-500">Resumes</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{stats?.resumes || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <p className="text-sm font-medium text-gray-500">Job Descriptions</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{stats?.job_descriptions || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <p className="text-sm font-medium text-gray-500">Certificates</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{stats?.certificates || 0}</p>
        </div>
      </div>

      {/* Resumes Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">My Resumes</h2>
          <button
            onClick={() => setShowResumeUpload(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" /> Upload Resume
          </button>
        </div>

        {loadingResumes ? (
          <div className="animate-pulse h-32 bg-gray-100 rounded-lg"></div>
        ) : activeResumes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeResumes.map((resume) => (
              <ResumeCard key={resume._id} resume={resume} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-dashed border-gray-300">
            <FileText className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No resumes</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by uploading your first resume.</p>
          </div>
        )}
      </div>

      {/* Document Library Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Document Library</h2>
          <button
            onClick={() => setShowDocUpload(true)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
          >
            <Plus className="h-4 w-4 mr-2 text-gray-500" /> Add Document
          </button>
        </div>

        {/* Toolbar */}
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 sm:text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="sm:w-64">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Filter className="h-4 w-4 text-gray-400" />
              </div>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="block w-full pl-10 sm:text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="All">All Types</option>
                <option value="Certificate">Certificates</option>
                <option value="Cover Letter">Cover Letters</option>
                <option value="Job Description">Job Descriptions</option>
                <option value="Offer Letter">Offer Letters</option>
                <option value="Interview Document">Interview Docs</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {loadingDocs ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="animate-pulse h-32 bg-gray-100 rounded-lg"></div>
            <div className="animate-pulse h-32 bg-gray-100 rounded-lg"></div>
          </div>
        ) : docData?.data && docData.data.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {docData.data.map(doc => (
              <DocumentCard key={doc._id} document={doc} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-dashed border-gray-300">
            <FileText className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No documents found</h3>
            <p className="mt-1 text-sm text-gray-500">Upload certificates, cover letters, and other placement materials.</p>
          </div>
        )}
      </div>

      {showResumeUpload && <ResumeUploadModal onClose={() => setShowResumeUpload(false)} />}
      {showDocUpload && <DocumentUploadModal onClose={() => setShowDocUpload(false)} />}
    </div>
  );
}
