import { InterviewWithRelations } from '../../api/interviews';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, XCircle, Clock, Video } from 'lucide-react';

const statusColors: Record<string, string> = {
  'Scheduled': 'text-blue-700 bg-blue-50 ring-blue-600/20',
  'Completed': 'text-green-700 bg-green-50 ring-green-600/20',
  'Cancelled': 'text-gray-700 bg-gray-50 ring-gray-600/20',
  'Rescheduled': 'text-orange-700 bg-orange-50 ring-orange-600/20',
};

const ResultIcon = ({ result }: { result: string }) => {
  switch (result) {
    case 'Passed': return <CheckCircle2 className="h-4 w-4 text-green-500 mr-1.5" />;
    case 'Failed': return <XCircle className="h-4 w-4 text-red-500 mr-1.5" />;
    case 'Pending': return <Clock className="h-4 w-4 text-yellow-500 mr-1.5" />;
    default: return <span className="h-4 w-4 mr-1.5 inline-block" />;
  }
};

export default function InterviewTable({ interviews }: { interviews: InterviewWithRelations[] }) {
  return (
    <div className="overflow-hidden bg-white shadow-sm ring-1 ring-black ring-opacity-5 rounded-lg">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Application</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Round</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Date & Time</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Location</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Result</th>
              <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {interviews.map((interview) => (
              <tr key={interview._id} className="hover:bg-gray-50 transition-colors">
                <td className="whitespace-nowrap py-4 pl-4 pr-3 sm:pl-6">
                  <div className="font-medium text-gray-900">{interview.company?.name || 'Unknown Company'}</div>
                  <div className="text-gray-500 text-sm">{interview.job?.title || 'Unknown Role'}</div>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900">
                  <div className="font-medium">{interview.round_name}</div>
                  <div className="text-gray-500">{interview.interview_type}</div>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  {interview.scheduled_at ? (
                    <>
                      <div>{new Date(interview.scheduled_at).toLocaleDateString()}</div>
                      <div className="text-xs text-gray-400 font-medium">{new Date(interview.scheduled_at).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</div>
                    </>
                  ) : '-'}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  {interview.location === 'Online' ? (
                    <div className="flex items-center text-blue-600">
                      <Video className="h-4 w-4 mr-1.5" /> Online
                    </div>
                  ) : (
                    interview.location || '-'
                  )}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${statusColors[interview.status] || 'text-gray-600 bg-gray-50 ring-gray-500/10'}`}>
                    {interview.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm font-medium">
                  <div className="flex items-center">
                    <ResultIcon result={interview.result} />
                    <span className={
                      interview.result === 'Passed' ? 'text-green-700' :
                      interview.result === 'Failed' ? 'text-red-700' :
                      interview.result === 'Pending' ? 'text-yellow-700' : 'text-gray-500'
                    }>
                      {interview.result}
                    </span>
                  </div>
                </td>
                <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                  <Link to={`/interviews/${interview._id}`} className="text-blue-600 hover:text-blue-900 inline-flex items-center group">
                    View <ArrowRight className="ml-1 h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
