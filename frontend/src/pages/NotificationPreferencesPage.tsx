import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form'; // wait, it's react-hook-form in this project
import { useNotificationPreferences, useUpdateNotificationPreferences } from '../hooks/useNotificationPreferences';
import { Loader2, Bell, Mail, Info } from 'lucide-react';
import type { NotificationPreferencesUpdate } from '../types/notification';

// Using standard react state or react-hook-form
// The project has react-hook-form in package.json
import { useForm as useRHF } from 'react-hook-form';

export const NotificationPreferencesPage: React.FC = () => {
  const { data: preferences, isLoading, isError } = useNotificationPreferences();
  const updatePreferences = useUpdateNotificationPreferences();
  
  const { register, handleSubmit, reset, watch } = useRHF<NotificationPreferencesUpdate>();

  useEffect(() => {
    if (preferences) {
      reset({
        interview_reminders: preferences.interview_reminders,
        assessment_reminders: preferences.assessment_reminders,
        job_deadline_reminders: preferences.job_deadline_reminders,
        preparation_reminders: preferences.preparation_reminders,
        status_change_notifications: preferences.status_change_notifications,
        follow_up_reminders: preferences.follow_up_reminders,
        in_app_enabled: preferences.in_app_enabled,
        email_enabled: preferences.email_enabled,
      });
    }
  }, [preferences, reset]);

  const onSubmit = (data: NotificationPreferencesUpdate) => {
    updatePreferences.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (isError || !preferences) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4 text-center text-red-500">
        Failed to load notification preferences.
      </div>
    );
  }

  const inAppEnabled = watch('in_app_enabled');

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Notification Preferences</h1>
        <p className="mt-1 text-sm text-gray-500">
          Control how and when you want to be notified about placement activities.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Channels */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-gray-200 bg-gray-50/50">
            <h2 className="text-base font-semibold text-gray-900">Delivery Channels</h2>
            <p className="text-sm text-gray-500 mt-1">Where do you want to receive notifications?</p>
          </div>
          
          <div className="p-4 sm:p-6 space-y-6">
            <label className="flex items-start justify-between cursor-pointer">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">In-App Notifications</div>
                  <div className="text-sm text-gray-500">Receive notifications within the Place X platform.</div>
                </div>
              </div>
              <div className="ml-4 flex items-center h-5 mt-1">
                <input
                  type="checkbox"
                  {...register('in_app_enabled')}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              </div>
            </label>

            <label className="flex items-start justify-between cursor-pointer">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-gray-50 text-gray-600 rounded-lg shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">Email Notifications</div>
                  <div className="text-sm text-gray-500">Receive a daily digest and urgent alerts via email. (Coming Soon)</div>
                </div>
              </div>
              <div className="ml-4 flex items-center h-5 mt-1">
                <input
                  type="checkbox"
                  disabled
                  {...register('email_enabled')}
                  className="w-4 h-4 text-gray-400 border-gray-300 rounded opacity-50 cursor-not-allowed"
                />
              </div>
            </label>
          </div>
        </div>

        {/* Categories */}
        <div className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-opacity ${!inAppEnabled ? 'opacity-50 pointer-events-none' : ''}`}>
          <div className="p-4 sm:p-6 border-b border-gray-200 bg-gray-50/50">
            <h2 className="text-base font-semibold text-gray-900">Notification Categories</h2>
            <p className="text-sm text-gray-500 mt-1">Choose which types of events you want to be notified about.</p>
          </div>
          
          <div className="p-4 sm:p-6 space-y-4">
            {[
              { id: 'interview_reminders', label: 'Interview Reminders', desc: 'Get reminded 24 hours and 1 hour before an interview.' },
              { id: 'assessment_reminders', label: 'Assessment Reminders', desc: 'Get reminded before an online assessment deadline.' },
              { id: 'job_deadline_reminders', label: 'Job Deadlines', desc: 'Alerts before a saved job application window closes.' },
              { id: 'preparation_reminders', label: 'Preparation Tasks', desc: 'Reminders for upcoming and overdue preparation tasks.' },
              { id: 'status_change_notifications', label: 'Status Changes', desc: 'Notifications when your application moves to a new stage.' },
              { id: 'follow_up_reminders', label: 'Follow-up Reminders', desc: 'Reminders for manually scheduled follow-up dates.' },
            ].map(item => (
              <label key={item.id} className="flex items-start justify-between cursor-pointer py-2">
                <div>
                  <div className="font-medium text-gray-900">{item.label}</div>
                  <div className="text-sm text-gray-500">{item.desc}</div>
                </div>
                <div className="ml-4 flex items-center h-5 mt-1">
                  <input
                    type="checkbox"
                    {...register(item.id as keyof NotificationPreferencesUpdate)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>
              </label>
            ))}
          </div>
        </div>

        {!inAppEnabled && (
          <div className="flex gap-3 p-4 bg-amber-50 text-amber-800 rounded-lg border border-amber-200">
            <Info className="w-5 h-5 shrink-0" />
            <p className="text-sm">You have disabled all in-app notifications. You will not receive any alerts.</p>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={updatePreferences.isPending}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {updatePreferences.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
};

export default NotificationPreferencesPage;
