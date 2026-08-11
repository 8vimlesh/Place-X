import { Link } from 'react-router-dom';
import { Target, ArrowRight, Circle, CheckCircle2 } from 'lucide-react';
import { PreparationProgress, PriorityPreparationTask } from '../../api/dashboard';
import { formatDistanceToNow } from 'date-fns';

interface PreparationWidgetProps {
  progress: PreparationProgress;
  tasks: PriorityPreparationTask[];
}

export default function PreparationWidget({ progress, tasks }: PreparationWidgetProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Target className="w-4 h-4 text-gray-400" />
          Preparation
        </h3>
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        {/* Progress Section */}
        <div className="mb-6">
          <div className="flex justify-between items-end mb-2">
            <div>
              <p className="text-sm font-medium text-gray-700">
                {progress.completed_tasks} / {progress.total_tasks} tasks completed
              </p>
            </div>
            <span className="text-xl font-bold text-gray-900">{progress.progress_percentage}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress.progress_percentage}%` }}
            ></div>
          </div>
          <div className="flex gap-4 mt-3 text-xs">
            {progress.high_priority_count > 0 && (
              <span className="font-medium text-orange-600">{progress.high_priority_count} High Priority</span>
            )}
            {progress.due_soon_count > 0 && (
              <span className="font-medium text-blue-600">{progress.due_soon_count} Due Soon</span>
            )}
            {progress.overdue_count > 0 && (
              <span className="font-medium text-red-600">{progress.overdue_count} Overdue</span>
            )}
          </div>
        </div>

        {/* Priority Tasks List */}
        <div className="flex-1">
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Priority Tasks</h4>
          {tasks.length === 0 ? (
            <p className="text-sm text-gray-500 italic">No pending priority tasks.</p>
          ) : (
            <div className="space-y-3">
              {tasks.map(task => (
                <div key={task.id} className="flex items-start gap-3 p-3 rounded-lg border border-gray-100 bg-gray-50 hover:bg-gray-100 transition-colors">
                  <button className="mt-0.5 flex-shrink-0 text-gray-400 hover:text-green-500 transition-colors">
                    <Circle className="w-5 h-5" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                        task.priority === 'Critical' ? 'bg-red-50 text-red-700 border-red-200' :
                        task.priority === 'High' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                        'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {task.priority}
                      </span>
                      {task.due_date && (
                        <span className={`text-xs ${
                          new Date(task.due_date) < new Date() ? 'text-red-600 font-medium' : 'text-gray-500'
                        }`}>
                          Due {formatDistanceToNow(new Date(task.due_date), { addSuffix: true })}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-gray-900 truncate">{task.title}</p>
                    {task.company_name && (
                      <p className="text-xs text-gray-600 truncate mt-0.5">{task.company_name}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-3 border-t border-gray-100 bg-gray-50/50 mt-auto">
        <Link 
          to="/preparation"
          className="flex items-center justify-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 py-1.5 rounded-md transition-colors"
        >
          Open Preparation
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
