import { Company } from '../../types';
import { Building2, MapPin, Briefcase, Star, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface CompanyCardProps {
  company: Company & { user_status?: string; job_count?: number };
}

const statusColors: Record<string, string> = {
  'Selected': 'text-green-700 bg-green-50 ring-green-600/20',
  'Interview': 'text-orange-700 bg-orange-50 ring-orange-600/20',
  'Shortlisted': 'text-purple-700 bg-purple-50 ring-purple-600/20',
  'Assessment': 'text-yellow-700 bg-yellow-50 ring-yellow-600/20',
  'Applied': 'text-blue-700 bg-blue-50 ring-blue-600/20',
  'Interested': 'text-gray-700 bg-gray-50 ring-gray-600/20',
  'On Hold': 'text-gray-700 bg-gray-50 ring-gray-600/20',
  'Rejected': 'text-red-700 bg-red-50 ring-red-600/20',
  'Withdrawn': 'text-gray-700 bg-gray-50 ring-gray-600/20',
  'Not Applied': 'text-gray-500 bg-gray-50 ring-gray-500/20',
};

export default function CompanyCard({ company }: CompanyCardProps) {
  const status = company.user_status || 'Not Applied';
  const colorClass = statusColors[status] || statusColors['Not Applied'];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex flex-col justify-between hover:shadow-md transition-shadow h-full">
      <div>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 flex-shrink-0 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden border border-gray-100">
              {company.logo_url ? (
                <img src={company.logo_url} alt={company.name} className="h-full w-full object-cover" />
              ) : (
                <Building2 className="h-6 w-6 text-gray-400" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{company.name}</h3>
              <p className="text-sm text-gray-500 line-clamp-1">
                {company.industry} {company.company_type && `· ${company.company_type}`}
              </p>
            </div>
          </div>
        </div>
        
        <div className="mt-6 space-y-3">
          {company.locations && company.locations.length > 0 && (
            <div className="flex items-center text-sm text-gray-600">
              <MapPin className="h-4 w-4 mr-2 text-gray-400" />
              <span className="line-clamp-1">{company.locations.join(', ')}</span>
            </div>
          )}
          <div className="flex items-center text-sm text-gray-600">
            <Briefcase className="h-4 w-4 mr-2 text-gray-400" />
            <span>{company.job_count || 0} {company.job_count === 1 ? 'Job' : 'Jobs'}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Star className="h-4 w-4 mr-2 text-gray-400" />
            <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${colorClass}`}>
              {status}
            </span>
          </div>
        </div>
      </div>
      
      <div className="mt-6 pt-4 border-t border-gray-100">
        <Link 
          to={`/companies/${company._id}`}
          className="text-sm font-medium text-blue-600 hover:text-blue-500 flex items-center justify-between w-full"
        >
          View Company
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
