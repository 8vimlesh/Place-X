import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import type { RecommendedOpportunityItem } from '../../api/dashboard';

interface RecommendedOpportunitiesProps {
  opportunities: RecommendedOpportunityItem[];
}

export default function RecommendedOpportunities({ opportunities }: RecommendedOpportunitiesProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-500" />
          Recommended
        </h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {opportunities.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <p className="text-sm">No new recommendations today.</p>
          </div>
        ) : (
          opportunities.map(opp => (
            <div key={opp.id} className="bg-gradient-to-r from-purple-50 to-white rounded-lg p-3 border border-purple-100">
              <div className="flex justify-between items-start mb-1">
                <h4 className="text-sm font-semibold text-gray-900 line-clamp-1 pr-4">{opp.role}</h4>
              </div>
              <p className="text-xs text-gray-700 mb-2">{opp.company_name}</p>
              <div className="flex justify-between items-center mt-2">
                <span className="text-[10px] font-medium text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                  {opp.match_reason}
                </span>
                <Link to={`/jobs/${opp.id}`} className="text-xs font-medium text-purple-600 hover:text-purple-700">
                  View Job &rarr;
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-3 border-t border-gray-100 bg-gray-50/50 mt-auto">
        <Link 
          to="/jobs"
          className="flex items-center justify-center gap-1 text-sm font-medium text-purple-600 hover:text-purple-700 hover:bg-purple-50 py-1.5 rounded-md transition-colors"
        >
          Explore All Jobs
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
