import { useDashboardOverview } from '../hooks/useDashboard';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import AttentionRequired from '../components/dashboard/AttentionRequired';
import PlacementSnapshot from '../components/dashboard/PlacementSnapshot';
import ActiveApplicationsList from '../components/dashboard/ActiveApplicationsList';
import UpcomingEventsList from '../components/dashboard/UpcomingEventsList';
import PreparationWidget from '../components/dashboard/PreparationWidget';
import SkillReadinessWidget from '../components/dashboard/SkillReadinessWidget';
import RecentActivityWidget from '../components/dashboard/RecentActivityWidget';
import NotificationPreviewWidget from '../components/dashboard/NotificationPreviewWidget';
import SavedJobsWidget from '../components/dashboard/SavedJobsWidget';
import RecommendedOpportunities from '../components/dashboard/RecommendedOpportunities';
import DeadlineWatchWidget from '../components/dashboard/DeadlineWatchWidget';
import PlacementPerformanceWidget from '../components/dashboard/PlacementPerformanceWidget';
import DashboardEmptyState from '../components/dashboard/DashboardEmptyState';
import TodaysSchedule from '../components/dashboard/TodaysSchedule';
import { Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { data, isLoading, error, refetch } = useDashboardOverview();

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
          <p className="text-gray-500 font-medium">Loading command center...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="bg-white rounded-lg shadow-sm border border-red-200 p-8 text-center max-w-md">
          <h3 className="text-xl font-bold text-gray-900 mb-2">Unable to load command center</h3>
          <p className="text-gray-500 mb-6">There was a problem connecting to the server. Please try again.</p>
          <button
            onClick={() => refetch()}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  // Show empty state if the user has 0 applications and no upcoming/active stuff
  if (data.snapshot.applications === 0 && data.upcoming.length === 0 && data.preparation.total_tasks === 0) {
    return <DashboardEmptyState />;
  }

  return (
    <div className="space-y-6 pb-8 max-w-[1600px] mx-auto">
      <DashboardHeader name={data.greeting.name} />

      {/* Main Command Center Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        
        {/* Column 1: Priority Actions & Schedule */}
        <div className="space-y-6 xl:col-span-1">
          {data.attention_required.length > 0 && (
            <div className="md:col-span-2 xl:col-span-1">
              <AttentionRequired items={data.attention_required} />
            </div>
          )}
          <div className="h-[400px]">
            <TodaysSchedule />
          </div>
          <div className="h-[300px]">
            <UpcomingEventsList events={data.upcoming} />
          </div>
          <div className="h-[300px]">
            <DeadlineWatchWidget deadlines={data.deadlines} />
          </div>
        </div>

        {/* Column 2 & 3: Main Placement Tracking */}
        <div className="space-y-6 md:col-span-2 xl:col-span-2">
          <div className="h-[250px]">
            <PlacementSnapshot snapshot={data.snapshot} pipeline={data.pipeline} />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[400px]">
            <ActiveApplicationsList applications={data.active_applications} />
            <PreparationWidget progress={data.preparation} tasks={data.priority_preparation_tasks} />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[300px]">
            <SkillReadinessWidget skills={data.skills} />
            <RecentActivityWidget activity={data.recent_activity} />
          </div>
        </div>

        {/* Column 4: Jobs & Insights */}
        <div className="space-y-6 md:col-span-2 xl:col-span-1">
          {data.insight && (
            <div>
              <PlacementPerformanceWidget insight={data.insight} />
            </div>
          )}
          <div className="h-[300px]">
            <RecommendedOpportunities opportunities={data.opportunities} />
          </div>
          <div className="h-[300px]">
            <SavedJobsWidget jobs={data.saved_jobs} />
          </div>
          <div className="h-[300px]">
            <NotificationPreviewWidget notifications={data.notifications} />
          </div>
        </div>
        
      </div>
    </div>
  );
}
