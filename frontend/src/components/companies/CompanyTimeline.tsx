import { CompanyOverview } from '../../api/companies';
import { Activity } from 'lucide-react';

export default function CompanyTimeline({ activity }: { activity: CompanyOverview['activity'] }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-full">
      <div className="p-6 border-b border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900">Company Activity</h3>
      </div>
      <div className="p-6">
        {activity.length === 0 ? (
          <div className="text-center py-6">
             <Activity className="mx-auto h-8 w-8 text-gray-300 mb-3" />
             <p className="text-sm text-gray-500">No activity recorded yet.</p>
          </div>
        ) : (
          <div className="flow-root">
            <ul className="-mb-8">
              {activity.map((event, eventIdx) => (
                <li key={event.id}>
                  <div className="relative pb-8">
                    {eventIdx !== activity.length - 1 ? (
                      <span className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                    ) : null}
                    <div className="relative flex space-x-3">
                      <div>
                        <span className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center ring-8 ring-white">
                          <Activity className="h-4 w-4 text-blue-600" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                        <div>
                          <p className="text-sm text-gray-500">{event.description}</p>
                        </div>
                        <div className="whitespace-nowrap text-right text-sm text-gray-500">
                          <time dateTime={event.date}>{new Date(event.date).toLocaleDateString()}</time>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
