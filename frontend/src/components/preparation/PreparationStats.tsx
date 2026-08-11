import { useState } from 'react';
import { usePreparationOverview } from '../../hooks/usePreparation';
import { CheckCircle2, Clock, ListTodo, AlertCircle, TrendingUp } from 'lucide-react';

export default function PreparationStats() {
  const { data, isLoading } = usePreparationOverview();

  if (isLoading || !data) {
    return <div className="h-32 bg-gray-50 rounded-lg animate-pulse" />;
  }

  const { stats } = data;
  const progress = stats.total_tasks > 0 ? Math.round((stats.completed / stats.total_tasks) * 100) : 0;

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center">
          <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
          Overall Progress
        </h2>
        <span className="text-2xl font-bold text-gray-900">{progress}%</span>
      </div>
      
      <div className="w-full bg-gray-100 rounded-full h-2.5 mb-8 overflow-hidden">
        <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-500 ease-in-out" style={{ width: `${progress}%` }}></div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
          <div className="flex items-center text-sm font-medium text-gray-500 mb-1">
            <ListTodo className="h-4 w-4 mr-1.5" /> Total
          </div>
          <div className="text-xl font-bold text-gray-900">{stats.total_tasks}</div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg border border-green-100">
          <div className="flex items-center text-sm font-medium text-green-700 mb-1">
            <CheckCircle2 className="h-4 w-4 mr-1.5" /> Completed
          </div>
          <div className="text-xl font-bold text-green-800">{stats.completed}</div>
        </div>
        
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
          <div className="flex items-center text-sm font-medium text-blue-700 mb-1">
            <Clock className="h-4 w-4 mr-1.5" /> In Progress
          </div>
          <div className="text-xl font-bold text-blue-800">{stats.in_progress}</div>
        </div>
        
        <div className="bg-red-50 p-4 rounded-lg border border-red-100">
          <div className="flex items-center text-sm font-medium text-red-700 mb-1">
            <AlertCircle className="h-4 w-4 mr-1.5" /> Overdue
          </div>
          <div className="text-xl font-bold text-red-800">{stats.overdue}</div>
        </div>
      </div>
    </div>
  );
}
