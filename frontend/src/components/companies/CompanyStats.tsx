import { CompanyOverview } from '../../api/companies';

export default function CompanyStats({ stats }: { stats: CompanyOverview['stats'] }) {
  const items = [
    { label: 'Jobs', value: stats.jobs, color: 'text-gray-900' },
    { label: 'My Applications', value: stats.applications, color: 'text-blue-600' },
    { label: 'Shortlisted', value: stats.shortlisted, color: 'text-purple-600' },
    { label: 'Interviews', value: stats.interviews, color: 'text-orange-600' },
    { label: 'Selected', value: stats.selected, color: 'text-green-600' },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="grid grid-cols-2 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-gray-200">
        {items.map((item) => (
          <div key={item.label} className="p-4 text-center hover:bg-gray-50 transition-colors">
            <dt className="text-sm font-medium text-gray-500 truncate">{item.label}</dt>
            <dd className={`mt-1 text-2xl font-semibold ${item.color}`}>{item.value}</dd>
          </div>
        ))}
      </div>
    </div>
  );
}
