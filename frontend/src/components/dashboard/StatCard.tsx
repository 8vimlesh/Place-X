import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  subtext?: string;
  iconColor?: string;
}

export default function StatCard({ label, value, icon: Icon, subtext, iconColor = 'text-gray-400' }: StatCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-500">{label}</h3>
        <Icon className={`h-5 w-5 ${iconColor}`} />
      </div>
      <div className="mt-4 flex flex-col">
        <span className="text-3xl font-bold text-gray-900">{value}</span>
        {subtext && <span className="text-xs text-gray-500 mt-1">{subtext}</span>}
      </div>
    </div>
  );
}
