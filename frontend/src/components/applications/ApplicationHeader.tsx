import { ApplicationOverview } from '../../api/applications';
import { Building2, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const statusColors: Record<string, string> = {
  'Selected': 'text-green-700 bg-green-50 ring-green-600/20',
  'Interview': 'text-orange-700 bg-orange-50 ring-orange-600/20',
  'Shortlisted': 'text-purple-700 bg-purple-50 ring-purple-600/20',
  'Assessment': 'text-yellow-700 bg-yellow-50 ring-yellow-600/20',
  'Applied': 'text-blue-700 bg-blue-50 ring-blue-600/20',
  'Rejected': 'text-red-700 bg-red-50 ring-red-600/20',
  'Withdrawn': 'text-gray-700 bg-gray-50 ring-gray-600/20',
  'On Hold': 'text-gray-700 bg-gray-50 ring-gray-600/20',
  'Interested': 'text-gray-700 bg-gray-50 ring-gray-600/20',
};

export default function ApplicationHeader({ 
  data, 
  onChangeStatus 
}: { 
  data: ApplicationOverview, 
  onChangeStatus: () => void 
}) {
  const { application, company, job } = data;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex flex-col sm:flex-row justify-between items-start gap-6">
      <div className="flex items-start gap-5">
        <div className="h-16 w-16 flex-shrink-0 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden border border-gray-100 mt-1">
          {company.logo_url ? (
            <img src={company.logo_url} alt={company.name} className="h-full w-full object-cover" />
          ) : (
            <Building2 className="h-8 w-8 text-gray-400" />
          )}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{company.name}</h1>
          <p className="text-lg font-medium text-gray-600">{job.title}</p>
          
          <div className="mt-3 flex items-center gap-3">
            <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-sm font-medium ring-1 ring-inset ${statusColors[application.status] || 'text-gray-700 bg-gray-50 ring-gray-600/20'}`}>
              {application.status}
            </span>
          </div>
        </div>
      </div>
      
      <div className="flex flex-col gap-2 w-full sm:w-auto">
        <button 
          onClick={onChangeStatus}
          className="inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 w-full"
        >
          Change Status
        </button>
        <div className="flex gap-2">
          <button disabled className="inline-flex justify-center items-center flex-1 px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 opacity-50 cursor-not-allowed">
            <Pencil className="h-4 w-4 mr-2" /> Edit
          </button>
          <button disabled className="inline-flex justify-center items-center flex-1 px-4 py-2 border border-red-300 shadow-sm text-sm font-medium rounded-md text-red-700 bg-red-50 hover:bg-red-100 opacity-50 cursor-not-allowed">
            <Trash2 className="h-4 w-4 mr-2" /> Delete
          </button>
        </div>
      </div>
    </div>
  );
}
