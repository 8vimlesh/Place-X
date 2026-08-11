import { ApplicationOverview } from '../../api/applications';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

export default function ApplicationTimeline({ data }: { data: any }) {
  const { status_history, assessments = [], interviews = [] } = data;

  // Combine events
  const events = [
    ...(status_history || []).map((h: any) => ({
      _id: h._id,
      type: 'status',
      title: h.new_status,
      description: h.note,
      date: new Date(h.changed_at),
      status: 'completed'
    })),
    ...assessments.map((a: any) => ({
      _id: a._id,
      type: 'assessment',
      title: a.title,
      description: `${a.assessment_type} - ${a.status}`,
      date: new Date(a.scheduled_date || a.deadline || a.created_at),
      status: a.status === 'Completed' ? 'completed' : 'upcoming'
    })),
    ...interviews.map((i: any) => ({
      _id: i._id,
      type: 'interview',
      title: i.round_name,
      description: `${i.interview_type} - ${i.status}`,
      date: new Date(i.scheduled_at || i.created_at),
      status: i.status === 'Completed' ? 'completed' : 'upcoming'
    }))
  ].sort((a, b) => b.date.getTime() - a.date.getTime()); // Sort newest first

  if (events.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h2>
        <p className="text-sm text-gray-500">No history recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-6">Timeline</h2>
      
      <div className="flow-root">
        <ul className="-mb-8">
          {events.map((event, eventIdx) => (
            <li key={`${event.type}-${event._id}`}>
              <div className="relative pb-8">
                {eventIdx !== events.length - 1 ? (
                  <span className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                ) : null}
                <div className="relative flex space-x-3">
                  <div>
                    <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                      event.status === 'completed' ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                      {event.status === 'completed' ? (
                        <CheckCircle2 className="h-5 w-5 text-blue-600" aria-hidden="true" />
                      ) : (
                        <Clock className="h-4 w-4 text-gray-400" aria-hidden="true" />
                      )}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                    <div>
                      <p className="text-sm text-gray-900 font-medium">
                        {event.title}
                      </p>
                      {event.description && (
                        <p className="mt-1 text-sm text-gray-500">
                          {event.description}
                        </p>
                      )}
                    </div>
                    <div className="whitespace-nowrap text-right text-sm text-gray-500">
                      <time dateTime={event.date.toISOString()}>
                        {event.date.toLocaleDateString()}
                      </time>
                      <div className="text-xs mt-0.5">
                        {event.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
