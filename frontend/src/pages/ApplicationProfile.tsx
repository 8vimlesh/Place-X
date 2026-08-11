import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApplicationOverview } from '../hooks/useApplications';
import { ArrowLeft, Loader2, Target, FileText } from 'lucide-react';
import ApplicationHeader from '../components/applications/ApplicationHeader';
import ApplicationSummary from '../components/applications/ApplicationSummary';
import ApplicationSchedule from '../components/applications/ApplicationSchedule';
import ApplicationTimeline from '../components/applications/ApplicationTimeline';
import ApplicationOverview from '../components/applications/ApplicationOverview';
import PreparationTaskList from '../components/preparation/PreparationTaskList';
import DocumentCard from '../components/documents/DocumentCard';
import DocumentUploadModal from '../components/documents/DocumentUploadModal';
import { usePreparationTasks } from '../hooks/usePreparation';
import { useDocuments } from '../hooks/useDocuments';
import { useResumes } from '../hooks/useResumes';
import ChangeStatusDialog from '../components/applications/ChangeStatusDialog';

export default function ApplicationProfile() {
  const { applicationId } = useParams<{ applicationId: string }>();
  const { data, isLoading, error } = useApplicationOverview(applicationId || '');
  const [activeTab, setActiveTab] = useState<'overview' | 'preparation' | 'documents' | 'notes'>('overview');
  const [showDocUpload, setShowDocUpload] = useState(false);
  
  const { data: prepTasks } = usePreparationTasks({ application_id: applicationId });
  const { data: docs } = useDocuments({ application_id: applicationId });
  const { data: resumes } = useResumes();
  
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center max-w-2xl mx-auto mt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Application not found</h2>
        <p className="text-gray-500 mb-8">The application you're looking for doesn't exist or you don't have access.</p>
        <Link to="/applications" className="inline-flex items-center text-blue-600 font-medium hover:text-blue-500">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Applications
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Top Navigation */}
      <div className="flex items-center justify-between border-b border-gray-200">
        <div className="flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`${activeTab === 'overview' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'} whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('preparation')}
            className={`${activeTab === 'preparation' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'} whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium flex items-center`}
          >
            <Target className="h-4 w-4 mr-1.5" />
            Preparation
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            className={`${activeTab === 'documents' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'} whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium flex items-center`}
          >
            <FileText className="h-4 w-4 mr-1.5" />
            Documents
          </button>
        </div>
      </div>

      <ApplicationHeader data={data} onChangeStatus={() => setIsStatusDialogOpen(true)} />

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Main Left Content */}
          <div className="lg:col-span-2 space-y-6">
            <ApplicationOverview data={data} />
            <ApplicationTimeline data={data} />
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            <ApplicationSummary data={data} />
            <ApplicationSchedule applicationId={data.application._id as string} />
          </div>
        </div>
      )}

      {activeTab === 'preparation' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Application Preparation</h2>
            <Link to="/preparation" className="text-sm font-medium text-blue-600 hover:text-blue-500">
              Manage all tasks &rarr;
            </Link>
          </div>
          <PreparationTaskList tasks={prepTasks?.data || []} />
        </div>
      )}

      {activeTab === 'documents' && (
        <div className="space-y-6">
          {data.application.resume_id && resumes && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Resume Used</h2>
              {(() => {
                const usedResume = resumes.find(r => r._id === data.application.resume_id);
                return usedResume ? (
                  <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <div className="flex items-center">
                      <FileText className="h-6 w-6 text-blue-500 mr-3" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{usedResume.name}</p>
                        <p className="text-xs text-gray-500">Version {usedResume.version}</p>
                      </div>
                    </div>
                    <a
                      href={`/api/v1/documents/${usedResume._id}/download`} // Placeholder, should use real API
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-blue-600 hover:text-blue-500"
                    >
                      View Resume
                    </a>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Resume not found or was deleted.</p>
                );
              })()}
            </div>
          )}

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Application Documents</h2>
              <button 
                onClick={() => setShowDocUpload(true)}
                className="text-sm font-medium text-blue-600 hover:text-blue-500"
              >
                + Upload Document
              </button>
            </div>
            
            {docs?.data && docs.data.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {docs.data.map(doc => (
                  <DocumentCard key={doc._id} document={doc} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-lg">
                <FileText className="mx-auto h-8 w-8 text-gray-300 mb-2" />
                <p className="text-sm text-gray-500">No documents attached to this application yet.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {isStatusDialogOpen && (
        <ChangeStatusDialog 
          applicationId={data.application._id as string} 
          currentStatus={data.application.status} 
          onClose={() => setIsStatusDialogOpen(false)} 
        />
      )}
      
      {showDocUpload && (
        <DocumentUploadModal 
          onClose={() => setShowDocUpload(false)}
          applicationId={data.application._id}
          companyId={data.company._id}
          jobId={data.job._id}
        />
      )}
    </div>
  );
}
