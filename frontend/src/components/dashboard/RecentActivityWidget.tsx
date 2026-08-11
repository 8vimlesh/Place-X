import type { RecentActivityItem } from '../../api/dashboard';
import { formatDistanceToNow } from 'date-fns';
import { Activity, Circle } from 'lucide-react';

interface RecentActivityWidgetProps {
  activity: RecentActivityItem[];
}

export default function RecentActivityWidget({ activity }: RecentActivityWidgetProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Activity className="w-4 h-4 text-gray-400" />
          Recent Activity
        </h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-5">
        {activity.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">No recent activity.</p>
        ) : (
          <div className="relative border-l border-gray-200 ml-2 space-y-6">
            {activity.map((item, idx) => (
              <div key={`${item.id}-${idx}`} className="relative pl-6">
                <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-white" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{item.title}</p>
                  {item.description && (
                    <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">
                    {formatDistanceToNow(new Date(item.date), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
