import { Bell } from 'lucide-react';

interface NotificationEmptyStateProps {
  message?: string;
  submessage?: string;
}

export const NotificationEmptyState: React.FC<NotificationEmptyStateProps> = ({
  message = "You're all caught up.",
  submessage = "Important placement reminders will appear here.",
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <Bell className="w-6 h-6 text-gray-400" />
      </div>
      <h3 className="text-sm font-medium text-gray-900 mb-1">{message}</h3>
      <p className="text-sm text-gray-500 max-w-xs">{submessage}</p>
    </div>
  );
};
