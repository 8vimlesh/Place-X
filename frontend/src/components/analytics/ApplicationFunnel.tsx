import { AnalyticsOverview } from '../../api/analytics';

export default function ApplicationFunnel({ data }: { data: AnalyticsOverview['funnel'] }) {
  const max = Math.max(data.applications, 1);
  
  const getWidth = (val: number) => {
    return `${Math.max((val / max) * 100, 5)}%`;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Application Funnel</h3>
      
      <div className="space-y-4">
        <div className="flex flex-col items-center">
          <div className="w-full max-w-md bg-blue-100 rounded-lg py-2 px-4 flex justify-between items-center" style={{ width: getWidth(data.applications) }}>
            <span className="text-sm font-medium text-blue-800">Applications</span>
            <span className="font-bold text-blue-900">{data.applications}</span>
          </div>
          
          <div className="h-4 border-l-2 border-gray-200 my-1"></div>
          
          <div className="w-full max-w-md bg-purple-100 rounded-lg py-2 px-4 flex justify-between items-center transition-all" style={{ width: getWidth(data.shortlisted) }}>
            <span className="text-sm font-medium text-purple-800">Shortlisted</span>
            <span className="font-bold text-purple-900">{data.shortlisted}</span>
          </div>
          
          <div className="h-4 border-l-2 border-gray-200 my-1"></div>
          
          <div className="w-full max-w-md bg-indigo-100 rounded-lg py-2 px-4 flex justify-between items-center transition-all" style={{ width: getWidth(data.interviews) }}>
            <span className="text-sm font-medium text-indigo-800">Interviews</span>
            <span className="font-bold text-indigo-900">{data.interviews}</span>
          </div>
          
          <div className="h-4 border-l-2 border-gray-200 my-1"></div>
          
          <div className="w-full max-w-md bg-green-100 rounded-lg py-2 px-4 flex justify-between items-center transition-all" style={{ width: getWidth(data.selected) }}>
            <span className="text-sm font-medium text-green-800">Selected</span>
            <span className="font-bold text-green-900">{data.selected}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
