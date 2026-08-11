import { AssessmentWithRelations } from '../../api/assessments';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText, CheckCircle2, XCircle, Clock } from 'lucide-react';

const statusColors: Record<string, string> = {
  'Upcoming': 'text-blue-700 bg-blue-50 ring-blue-600/20',
  'In Progress': 'text-yellow-700 bg-yellow-50 ring-yellow-600/20',
  'Completed': 'text-green-700 bg-green-50 ring-green-600/20',
  'Missed': 'text-red-700 bg-red-50 ring-red-600/20',
  'Cancelled': 'text-gray-700 bg-gray-50 ring-gray-600/20',
};

const ResultIcon = ({ result }: { result: string }) => {
  switch (result) {
    case 'Passed': return <CheckCircle2 className="h-4 w-4 text-green-500 mr-1.5" />;
    case 'Failed': return <XCircle className="h-4 w-4 text-red-500 mr-1.5" />;
    case 'Pending': return <Clock className="h-4 w-4 text-yellow-500 mr-1.5" />;
    default: return <span className="h-4 w-4 mr-1.5 inline-block" />;
  }
};

export default function AssessmentTable({ assessments }: { assessments: AssessmentWithRelations[] }) {
  return (
    <div className="overflow-hidden bg-white shadow-sm ring-1 ring-black ring-opacity-5 rounded-lg">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Application</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Assessment</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Platform</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Deadline</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Result</th>
              <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {assessments.map((assm) => (
              <tr key={assm._id} className="hover:bg-gray-50 transition-colors">
                <td className="whitespace-nowrap py-4 pl-4 pr-3 sm:pl-6">
                  <div className="font-medium text-gray-900">{assm.company?.name || 'Unknown Company'}</div>
                  <div className="text-gray-500 text-sm">{assm.job?.title || 'Unknown Role'}</div>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900">
                  <div className="font-medium">{assm.title}</div>
                  <div className="text-gray-500">{assm.assessment_type}</div>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  {assm.platform || '-'}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  {assm.deadline ? new Date(assm.deadline).toLocaleDateString() : '-'}
                  {assm.deadline && <div className="text-xs">{new Date(assm.deadline).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</div>}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${statusColors[assm.status] || 'text-gray-600 bg-gray-50 ring-gray-500/10'}`}>
                    {assm.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm font-medium">
                  <div className="flex items-center">
                    <ResultIcon result={assm.result} />
                    <span className={
                      assm.result === 'Passed' ? 'text-green-700' :
                      assm.result === 'Failed' ? 'text-red-700' :
                      assm.result === 'Pending' ? 'text-yellow-700' : 'text-gray-500'
                    }>
                      {assm.result}
                    </span>
                  </div>
                </td>
                <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                  <Link to={`/assessments/${assm._id}`} className="text-blue-600 hover:text-blue-900 inline-flex items-center group">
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
