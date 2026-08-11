import { DashboardSnapshot, PipelineMiniView } from '../../api/dashboard';
import { Link } from 'react-router-dom';

interface PlacementSnapshotProps {
  snapshot: DashboardSnapshot;
  pipeline: PipelineMiniView;
}

export default function PlacementSnapshot({ snapshot, pipeline }: PlacementSnapshotProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Placement Snapshot</h3>
      </div>
      
      <div className="p-5 flex-1 flex flex-col justify-between">
        {/* KPI Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-blue-50/50 rounded-lg p-4 border border-blue-100">
            <p className="text-sm font-medium text-blue-600 mb-1">Applications</p>
            <p className="text-3xl font-bold text-gray-900">{snapshot.applications}</p>
          </div>
          <div className="bg-orange-50/50 rounded-lg p-4 border border-orange-100">
            <p className="text-sm font-medium text-orange-600 mb-1">Shortlisted</p>
            <p className="text-3xl font-bold text-gray-900">{snapshot.shortlisted}</p>
            <p className="text-xs font-medium text-orange-500 mt-1">{snapshot.shortlist_rate}% rate</p>
          </div>
          <div className="bg-purple-50/50 rounded-lg p-4 border border-purple-100">
            <p className="text-sm font-medium text-purple-600 mb-1">Interviews</p>
            <p className="text-3xl font-bold text-gray-900">{snapshot.interviews}</p>
            <p className="text-xs font-medium text-purple-500 mt-1">{snapshot.interview_rate}% rate</p>
          </div>
          <div className="bg-green-50/50 rounded-lg p-4 border border-green-100">
            <p className="text-sm font-medium text-green-600 mb-1">Selected</p>
            <p className="text-3xl font-bold text-gray-900">{snapshot.selected}</p>
            <p className="text-xs font-medium text-green-500 mt-1">{snapshot.selection_rate}% rate</p>
          </div>
        </div>

        {/* Pipeline Mini View */}
        <div>
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Pipeline</h4>
          <div className="flex bg-gray-100 rounded-full h-3 mb-2 overflow-hidden">
            <div className="bg-gray-300 h-full" style={{ width: `${(pipeline.Interested / snapshot.applications) * 100}%` }}></div>
            <div className="bg-blue-400 h-full" style={{ width: `${(pipeline.Applied / snapshot.applications) * 100}%` }}></div>
            <div className="bg-orange-400 h-full" style={{ width: `${(pipeline.Assessment / snapshot.applications) * 100}%` }}></div>
            <div className="bg-orange-500 h-full" style={{ width: `${(pipeline.Shortlisted / snapshot.applications) * 100}%` }}></div>
            <div className="bg-purple-500 h-full" style={{ width: `${(pipeline.Interview / snapshot.applications) * 100}%` }}></div>
            <div className="bg-green-500 h-full" style={{ width: `${(pipeline.Selected / snapshot.applications) * 100}%` }}></div>
          </div>
          
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
            <Link to="/applications?status=Interested" className="flex items-center text-gray-600 hover:text-gray-900">
              <span className="w-2 h-2 rounded-full bg-gray-300 mr-1.5"></span> {pipeline.Interested} Interested
            </Link>
            <Link to="/applications?status=Applied" className="flex items-center text-gray-600 hover:text-gray-900">
              <span className="w-2 h-2 rounded-full bg-blue-400 mr-1.5"></span> {pipeline.Applied} Applied
            </Link>
            <Link to="/applications?status=Assessment" className="flex items-center text-gray-600 hover:text-gray-900">
              <span className="w-2 h-2 rounded-full bg-orange-400 mr-1.5"></span> {pipeline.Assessment} Assessment
            </Link>
            <Link to="/applications?status=Shortlisted" className="flex items-center text-gray-600 hover:text-gray-900">
              <span className="w-2 h-2 rounded-full bg-orange-500 mr-1.5"></span> {pipeline.Shortlisted} Shortlisted
            </Link>
            <Link to="/applications?status=Interview" className="flex items-center text-gray-600 hover:text-gray-900">
              <span className="w-2 h-2 rounded-full bg-purple-500 mr-1.5"></span> {pipeline.Interview} Interview
            </Link>
            <Link to="/applications?status=Selected" className="flex items-center text-gray-600 hover:text-gray-900">
              <span className="w-2 h-2 rounded-full bg-green-500 mr-1.5"></span> {pipeline.Selected} Selected
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
