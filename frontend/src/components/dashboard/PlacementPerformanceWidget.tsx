import { Lightbulb } from 'lucide-react';
import type { PlacementInsight } from '../../api/dashboard';

interface PlacementPerformanceWidgetProps {
  insight?: PlacementInsight;
}

export default function PlacementPerformanceWidget({ insight }: PlacementPerformanceWidgetProps) {
  if (!insight) return null;

  return (
    <div className="bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl shadow-sm overflow-hidden h-full flex flex-col text-white p-6 relative">
      <div className="absolute -right-6 -top-6 opacity-20">
        <Lightbulb className="w-32 h-32" />
      </div>
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-5 h-5 text-yellow-300" />
          <h3 className="font-semibold">{insight.title}</h3>
        </div>
        
        <p className="text-blue-50 text-sm leading-relaxed">
          {insight.message}
        </p>
      </div>
    </div>
  );
}
