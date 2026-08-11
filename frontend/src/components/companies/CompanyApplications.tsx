import { CompanyOverview } from '../../api/companies';
import { FileText, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const statusColors: Record<string, string> = {
  'Applied': 'bg-blue-100 text-blue-800',
  'Assessment': 'bg-yellow-100 text-yellow-800',
  'Shortlisted': 'bg-purple-100 text-purple-800',
  'Interview': 'bg-orange-100 text-orange-800',
  'Selected': 'bg-green-100 text-green-800',
  'Rejected': 'bg-red-100 text-red-800',
  'Withdrawn': 'bg-gray-100 text-gray-800',
  'On Hold': 'bg-gray-100 text-gray-800',
};

export default function CompanyApplications({ applications }: { applications: CompanyOverview['applications'] }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-100 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">My Applications</h3>
        <Link to="/applications" className="text-sm font-medium text-blue-600 hover:text-blue-500">View All Applications</Link>
      </div>

      {applications.length === 0 ? (
        <div className="p-8 text-center">
          <FileText className="mx-auto h-8 w-8 text-gray-300 mb-3" />
          <p className="text-sm text-gray-500">You haven't applied to any jobs at this company yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applied Date</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {applications.map((app) => (
                <tr key={app._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {app.job?.title || 'Unknown Role'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(app.applied_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[app.status] || 'bg-gray-100 text-gray-800'}`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Link to={`/applications`} className="text-blue-600 hover:text-blue-900 flex items-center justify-end">
                      View <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
