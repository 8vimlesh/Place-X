import { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Check, Loader2 } from 'lucide-react';
import { NotificationCard } from './NotificationCard';
import { NotificationEmptyState } from './NotificationEmptyState';
import { useNotifications, useMarkAllNotificationsRead } from '../../hooks/useNotifications';

interface NotificationDropdownProps {
  onClose: () => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ onClose }) => {
  const { data, isLoading, isError } = useNotifications(1, 5); // Fetch top 5 for dropdown
  const markAllRead = useMarkAllNotificationsRead();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const handleMarkAllRead = () => {
    markAllRead.mutate();
  };

  const notifications = data?.data || [];

  return (
    <div 
      ref={dropdownRef}
      className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 transform origin-top-right transition-all"
    >
      <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
        <h3 className="font-semibold text-gray-900">Notifications</h3>
        {notifications.some(n => !n.is_read) && (
          <button 
            onClick={handleMarkAllRead}
            disabled={markAllRead.isPending}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 disabled:opacity-50"
          >
            {markAllRead.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
            Mark all read
          </button>
        )}
      </div>

      <div className="max-h-[400px] overflow-y-auto">
        {isLoading ? (
          <div className="flex justify-center p-8">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : isError ? (
          <div className="p-4 text-sm text-red-500 text-center">Failed to load notifications</div>
        ) : notifications.length > 0 ? (
          notifications.map(notification => (
            <NotificationCard 
              key={notification._id} 
              notification={notification} 
              onCloseDropdown={onClose}
            />
          ))
        ) : (
          <div className="p-4">
            <NotificationEmptyState />
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-100 text-center bg-gray-50/50">
        <Link 
          to="/notifications" 
          onClick={onClose}
          className="text-sm font-medium text-blue-600 hover:text-blue-700 block"
        >
          View All Notifications
        </Link>
      </div>
    </div>
  );
};
