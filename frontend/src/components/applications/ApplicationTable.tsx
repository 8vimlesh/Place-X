import { ApplicationWithRelations } from '../../api/applications';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2 } from 'lucide-react';

const statusColors: Record<string, string> = {
  'Selected': 'text-green-700 bg-green-50 ring-green-600/20',
  'Interview': 'text-orange-700 bg-orange-50 ring-orange-600/20',
  'Shortlisted': 'text-purple-700 bg-purple-50 ring-purple-600/20',
  'Assessment': 'text-yellow-700 bg-yellow-50 ring-yellow-600/20',
  'Applied': 'text-blue-700 bg-blue-50 ring-blue-600/20',
  'Rejected': 'text-red-700 bg-red-50 ring-red-600/20',
  'Withdrawn': 'text-gray-700 bg-gray-50 ring-gray-600/20',
  'On Hold': 'text-gray-700 bg-gray-50 ring-gray-600/20',
};

export default function ApplicationTable({ applications }: { applications: ApplicationWithRelations[] }) {
  return (
    <div className="overflow-hidden bg-white shadow-sm ring-1 ring-black ring-opacity-5 rounded-lg">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Company & Role</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Applied Date</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Last Updated</th>
              <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {applications.map((app) => (
              <tr key={app._id} className="hover:bg-gray-50 transition-colors">
                <td className="whitespace-nowrap py-4 pl-4 pr-3 sm:pl-6">
                  <div className="flex items-center">
                    <div className="h-10 w-10 flex-shrink-0 bg-gray-50 rounded border border-gray-100 flex items-center justify-center overflow-hidden">
                      {app.company?.logo_url ? (
                        <img className="h-10 w-10 object-cover" src={app.company.logo_url} alt="" />
                      ) : (
                        <Building2 className="h-5 w-5 text-gray-400" />
                      )}
                    </div>
                    <div className="ml-4">
                      <div className="font-medium text-gray-900">{app.company?.name || 'Unknown Company'}</div>
                      <div className="text-gray-500 text-sm">{app.job?.title || 'Unknown Role'}</div>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${statusColors[app.status] || 'text-gray-600 bg-gray-50 ring-gray-500/10'}`}>
                    {app.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  {new Date(app.applied_date).toLocaleDateString()}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  {app.updated_at ? new Date(app.updated_at).toLocaleDateString() : '-'}
                </td>
                <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                  <Link to={`/applications/${app._id}`} className="text-blue-600 hover:text-blue-900 inline-flex items-center group">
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
