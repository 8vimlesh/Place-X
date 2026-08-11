import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { AnalyticsOverview } from '../../api/analytics';

const STATUS_COLORS: Record<string, string> = {
  'Applied': '#3b82f6',     // blue-500
  'Assessment': '#8b5cf6',  // violet-500
  'Shortlisted': '#a855f7', // purple-500
  'Interview': '#6366f1',   // indigo-500
  'Selected': '#22c55e',    // green-500
  'Rejected': '#ef4444',    // red-500
  'Withdrawn': '#6b7280',   // gray-500
  'On Hold': '#eab308'      // yellow-500
};

export default function ApplicationStatusChart({ data }: { data: AnalyticsOverview['status_distribution'] }) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 h-80 flex items-center justify-center">
        <p className="text-gray-500 text-sm">No status data available.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Status Distribution</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || '#cbd5e1'} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: any) => [`${value} applications`, 'Count']}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Legend verticalAlign="bottom" height={36} iconType="circle" />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
