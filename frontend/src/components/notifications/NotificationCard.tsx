import { useNavigate } from 'react-router-dom';
import { Briefcase, Calendar, CheckSquare, Clock, Video, Info, AlertTriangle } from 'lucide-react';
import { Notification, NotificationType, NotificationPriority } from '../../types/notification';
import { useMarkNotificationRead } from '../../hooks/useNotifications';

interface NotificationCardProps {
  notification: Notification;
  onCloseDropdown?: () => void;
}

export const NotificationCard: React.FC<NotificationCardProps> = ({ notification, onCloseDropdown }) => {
  const navigate = useNavigate();
  const markRead = useMarkNotificationRead();

  const handleClick = () => {
    if (!notification.is_read) {
      markRead.mutate(notification._id);
    }

    if (onCloseDropdown) {
      onCloseDropdown();
    }

    if (notification.entity_type && notification.entity_id) {
      switch (notification.entity_type) {
        case 'interview':
          navigate(`/interviews/${notification.entity_id}`);
          break;
        case 'assessment':
          navigate(`/assessments/${notification.entity_id}`);
          break;
        case 'application':
          navigate(`/applications/${notification.entity_id}`);
          break;
        case 'job':
          navigate(`/jobs/${notification.entity_id}`);
          break;
        case 'preparation_task':
          navigate(`/preparation/tasks/${notification.entity_id}`);
          break;
        default:
          break;
      }
    }
  };

  const getIcon = () => {
    switch (notification.type) {
      case 'INTERVIEW_UPCOMING':
      case 'INTERVIEW_TODAY':
        return <Video className="w-5 h-5 text-blue-500" />;
      case 'ASSESSMENT_UPCOMING':
      case 'ASSESSMENT_DUE':
        return <CheckSquare className="w-5 h-5 text-purple-500" />;
      case 'JOB_DEADLINE':
        return <Briefcase className="w-5 h-5 text-orange-500" />;
      case 'PREPARATION_OVERDUE':
      case 'PREPARATION_DUE':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'FOLLOW_UP_DUE':
      case 'APPLICATION_STATUS_CHANGED':
        return <Clock className="w-5 h-5 text-teal-500" />;
      default:
        return <Info className="w-5 h-5 text-gray-500" />;
    }
  };

  const timeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div 
      onClick={handleClick}
      className={`relative p-4 flex gap-3 items-start cursor-pointer transition-colors border-b border-gray-100 last:border-b-0 hover:bg-gray-50 ${!notification.is_read ? 'bg-blue-50/30' : ''}`}
    >
      {!notification.is_read && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
      )}
      
      <div className="flex-shrink-0 mt-1">
        {getIcon()}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start gap-2 mb-1">
          <h4 className={`text-sm ${!notification.is_read ? 'font-semibold text-gray-900' : 'font-medium text-gray-700'}`}>
            {notification.title}
          </h4>
          <span className="text-xs text-gray-500 whitespace-nowrap">
            {timeAgo(notification.created_at)}
          </span>
        </div>
        
        <p className={`text-sm ${!notification.is_read ? 'text-gray-700' : 'text-gray-500'} whitespace-pre-line`}>
          {notification.message}
        </p>
      </div>
    </div>
  );
};
