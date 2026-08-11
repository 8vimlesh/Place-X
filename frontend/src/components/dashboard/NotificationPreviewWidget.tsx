import { Link } from 'react-router-dom';
import { Bell, ArrowRight } from 'lucide-react';
import { NotificationPreview } from '../../api/dashboard';
import { formatDistanceToNow } from 'date-fns';

interface NotificationPreviewWidgetProps {
  notifications: NotificationPreview[];
}

export default function NotificationPreviewWidget({ notifications }: NotificationPreviewWidgetProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Bell className="w-4 h-4 text-gray-400" />
          Unread Notifications
        </h3>
        {notifications.length > 0 && (
          <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">
            {notifications.length}
          </span>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-8 text-center flex flex-col items-center justify-center h-full text-gray-500">
            <Bell className="w-8 h-8 text-gray-300 mb-2" />
            <p className="text-sm">No unread notifications.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {notifications.map(notif => (
              <div key={notif.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-sm font-medium text-gray-900 pr-4">{notif.title}</h4>
                  <span className="text-[10px] text-gray-400 whitespace-nowrap">
                    {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-xs text-gray-600 line-clamp-2">{notif.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-100 bg-gray-50/50 mt-auto">
        <Link 
          to="/notifications"
          className="flex items-center justify-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 py-1.5 rounded-md transition-colors"
        >
          View All Notifications
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
