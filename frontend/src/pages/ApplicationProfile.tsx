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
import { usePreparationTasks } from '../hooks/usePreparation';
import ChangeStatusDialog from '../components/applications/ChangeStatusDialog';

export default function ApplicationProfile() {
  const { applicationId } = useParams<{ applicationId: string }>();
  const { data, isLoading, error } = useApplicationOverview(applicationId || '');
  const [activeTab, setActiveTab] = useState<'overview' | 'preparation' | 'notes'>('overview');
  
  const { data: prepTasks } = usePreparationTasks({ application_id: applicationId });
  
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

      {isStatusDialogOpen && (
        <ChangeStatusDialog 
          applicationId={data.application._id as string} 
          currentStatus={data.application.status} 
          onClose={() => setIsStatusDialogOpen(false)} 
        />
      )}
      
    </div>
  );
}
