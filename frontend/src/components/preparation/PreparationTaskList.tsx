import type { PreparationTaskWithRelations } from '../../api/preparation';
import { useUpdatePreparationTask } from '../../hooks/usePreparation';
import { Calendar, Clock, AlertCircle, Building2, Briefcase, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const priorityColors: Record<string, string> = {
  'Low': 'bg-gray-100 text-gray-700 border-gray-200',
  'Medium': 'bg-blue-50 text-blue-700 border-blue-200',
  'High': 'bg-orange-50 text-orange-700 border-orange-200',
  'Critical': 'bg-red-50 text-red-700 border-red-200',
};

const statusColors: Record<string, string> = {
  'Todo': 'bg-gray-50 text-gray-600 border-gray-200',
  'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
  'Completed': 'bg-green-50 text-green-700 border-green-200',
  'Cancelled': 'bg-gray-100 text-gray-500 border-gray-200',
};

export default function PreparationTaskList({ tasks }: { tasks: PreparationTaskWithRelations[] }) {
  const updateTask = useUpdatePreparationTask();

  const handleToggleStatus = (task: PreparationTaskWithRelations) => {
    const newStatus = task.status === 'Completed' ? 'In Progress' : 'Completed';
    updateTask.mutate({ id: task._id!, data: { status: newStatus } });
  };

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200 border-dashed">
        <CheckCircle2 className="mx-auto h-12 w-12 text-gray-300" />
        <h3 className="mt-2 text-sm font-semibold text-gray-900">No tasks found</h3>
        <p className="mt-1 text-sm text-gray-500">You're all caught up with your preparation.</p>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {tasks.map((task) => {
        const isOverdue = task.deadline && new Date(task.deadline) < new Date() && task.status !== 'Completed';
        
        return (
          <li key={task._id} className={`bg-white p-4 rounded-lg border shadow-sm transition-shadow hover:shadow-md ${task.status === 'Completed' ? 'border-gray-200 opacity-75' : isOverdue ? 'border-red-200' : 'border-gray-200'}`}>
            <div className="flex items-start gap-4">
              <button 
                onClick={() => handleToggleStatus(task)}
                className={`mt-1 flex-shrink-0 w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                  task.status === 'Completed' 
                    ? 'bg-green-500 border-green-500 text-white' 
                    : 'border-gray-300 hover:border-blue-500'
                }`}
              >
                {task.status === 'Completed' && <CheckCircle2 className="w-4 h-4" />}
              </button>
              
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${priorityColors[task.priority] || priorityColors['Medium']}`}>
                    {task.priority} Priority
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColors[task.status] || statusColors['Todo']}`}>
                    {task.status}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                    {task.category}
                  </span>
                </div>
                
                <h4 className={`text-base font-semibold ${task.status === 'Completed' ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                  {task.title}
                </h4>
                
                {(task.company || task.job || task.application_id) && (
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
                    {task.company && (
                      <span className="flex items-center"><Building2 className="w-3.5 h-3.5 mr-1" /> {task.company.name}</span>
                    )}
                    {task.job && (
                      <span className="flex items-center"><Briefcase className="w-3.5 h-3.5 mr-1" /> {task.job.title}</span>
                    )}
                    {task.application_id && (
                      <Link to={`/applications/${task.application_id}`} className="text-blue-600 hover:underline">
                        View Application
                      </Link>
                    )}
                  </div>
                )}
                
                {task.description && (
                  <p className="mt-2 text-sm text-gray-600 line-clamp-2">{task.description}</p>
                )}
              </div>
              
              <div className="flex flex-col items-end gap-2 text-sm ml-4 flex-shrink-0">
                {task.deadline ? (
                  <div className={`flex items-center ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                    {isOverdue ? <AlertCircle className="w-4 h-4 mr-1" /> : <Calendar className="w-4 h-4 mr-1" />}
                    {new Date(task.deadline).toLocaleDateString()}
                  </div>
                ) : (
                  <div className="text-gray-400">No deadline</div>
                )}
                
                {task.deadline && (
                  <Link to="/calendar" className="mt-1 flex items-center text-blue-600 hover:text-blue-700 font-medium">
                    <Calendar className="w-3 h-3 mr-1" /> View in Calendar
                  </Link>
                )}
                <button disabled className="mt-1 text-blue-600 hover:text-blue-700 font-medium opacity-50 cursor-not-allowed">
                  Edit
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
