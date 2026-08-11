import { CompanyOverview } from '../../api/companies';
import { Building2, Globe, MapPin } from 'lucide-react';

export default function CompanyHeader({ company }: { company: CompanyOverview['company'] }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <div className="h-24 w-24 flex-shrink-0 bg-gray-50 rounded-xl flex items-center justify-center overflow-hidden border border-gray-100">
          {company.logo_url ? (
            <img src={company.logo_url} alt={company.name} className="h-full w-full object-cover" />
          ) : (
            <Building2 className="h-12 w-12 text-gray-400" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{company.name}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600">
                {company.industry && (
                  <span className="flex items-center">
                    <Building2 className="mr-1.5 h-4 w-4 text-gray-400" />
                    {company.industry}
                  </span>
                )}
                {company.company_type && (
                  <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                    {company.company_type}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              {company.website && (
                <a href={company.website} target="_blank" rel="noopener noreferrer" className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors" title="Official Website">
                  <Globe className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>
          
          {company.description && (
            <p className="mt-4 text-sm text-gray-600 max-w-3xl leading-relaxed">
              {company.description}
            </p>
          )}

          {(company.locations?.length || 0) > 0 && (
             <div className="mt-4 flex items-center text-sm text-gray-500">
               <MapPin className="mr-1.5 h-4 w-4 text-gray-400" />
               {company.locations?.join(', ')}
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
