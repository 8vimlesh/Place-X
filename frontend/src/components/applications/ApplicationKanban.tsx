import { useState } from 'react';
import { ApplicationWithRelations } from '../../api/applications';
import { useUpdateApplicationStatus } from '../../hooks/useApplications';
import { Building2, Clock, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

const COLUMNS = [
  'Applied',
  'Assessment',
  'Shortlisted',
  'Interview',
  'Selected',
  'Rejected'
];

export default function ApplicationKanban({ applications }: { applications: ApplicationWithRelations[] }) {
  const updateStatus = useUpdateApplicationStatus();
  const [draggedAppId, setDraggedAppId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  
  // Also include terminal states that might not be default columns, 
  // but if an app is in them, we should probably render a column for it or map it.
  // For simplicity, we just filter apps into the defined columns.
  const activeColumns = [...new Set([...COLUMNS, ...applications.map(a => a.status)])]
    .filter(status => status !== 'Interested' && status !== 'Withdrawn' && status !== 'On Hold');
    
  // Sort columns appropriately
  const columnOrder = ['Applied', 'Assessment', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];
  activeColumns.sort((a, b) => {
    let idxA = columnOrder.indexOf(a);
    let idxB = columnOrder.indexOf(b);
    if (idxA === -1) idxA = 99;
    if (idxB === -1) idxB = 99;
    return idxA - idxB;
  });

  const getAppsByStatus = (status: string) => {
    return applications.filter(app => app.status === status);
  };

  const handleDragStart = (e: React.DragEvent, appId: string) => {
    setDraggedAppId(appId);
    e.dataTransfer.setData('applicationId', appId);
    // Setting some opacity to make it look dragged
    setTimeout(() => {
      (e.target as HTMLElement).style.opacity = '0.5';
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    (e.target as HTMLElement).style.opacity = '1';
    setDraggedAppId(null);
    setDragOverColumn(null);
  };

  const handleDragOver = (e: React.DragEvent, columnStatus: string) => {
    e.preventDefault();
    if (dragOverColumn !== columnStatus) {
      setDragOverColumn(columnStatus);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault();
    setDragOverColumn(null);
    const appId = e.dataTransfer.getData('applicationId');
    
    if (appId) {
      const app = applications.find(a => a._id === appId);
      if (app && app.status !== targetStatus) {
        // Optimistically we could update state here, but react-query invalidation is fast enough for now
        updateStatus.mutate({ 
          id: appId, 
          status: targetStatus, 
          note: `Moved to ${targetStatus} via Kanban board` 
        });
      }
    }
  };

  return (
    <div className="flex h-full overflow-x-auto pb-4 gap-4 snap-x">
      {activeColumns.map(column => {
        const columnApps = getAppsByStatus(column);
        const isOver = dragOverColumn === column;
        
        return (
          <div 
            key={column} 
            className={`flex-shrink-0 w-80 flex flex-col snap-start rounded-lg bg-gray-50 border transition-colors ${isOver ? 'border-blue-400 bg-blue-50/50' : 'border-gray-200'}`}
            onDragOver={(e) => handleDragOver(e, column)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, column)}
          >
            <div className="p-3 border-b border-gray-200 flex justify-between items-center bg-gray-100/50 rounded-t-lg">
              <h3 className="font-semibold text-gray-700 text-sm uppercase tracking-wider">{column}</h3>
              <span className="bg-white text-gray-600 text-xs py-0.5 px-2 rounded-full border border-gray-200 font-medium">
                {columnApps.length}
              </span>
            </div>
            
            <div className="p-3 flex-1 overflow-y-auto space-y-3 min-h-[200px]">
              {columnApps.map(app => (
                <div
                  key={app._id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, app._id as string)}
                  onDragEnd={handleDragEnd}
                  className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 cursor-grab active:cursor-grabbing hover:border-blue-300 hover:shadow-md transition-all"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 flex-shrink-0 bg-gray-50 rounded border border-gray-100 flex items-center justify-center overflow-hidden">
                        {app.company?.logo_url ? (
                          <img className="h-8 w-8 object-cover" src={app.company.logo_url} alt="" />
                        ) : (
                          <Building2 className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm line-clamp-1">{app.company?.name}</h4>
                        <p className="text-xs text-blue-600 font-medium line-clamp-1">{app.job?.title}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-1" title="Applied Date">
                      <Calendar className="h-3 w-3" />
                      {new Date(app.applied_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </div>
                    <Link to={`/applications/${app._id}`} className="text-blue-600 hover:underline font-medium">
                      View
                    </Link>
                  </div>
                </div>
              ))}
              
              {columnApps.length === 0 && (
                <div className="h-full border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center p-6 opacity-50">
                  <p className="text-sm text-gray-400 text-center">Drop application here</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
