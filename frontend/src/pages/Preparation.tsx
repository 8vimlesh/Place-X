import { useState } from 'react';
import { usePreparationTasks } from '../hooks/usePreparation';
import PreparationStats from '../components/preparation/PreparationStats';
import PreparationTaskList from '../components/preparation/PreparationTaskList';
import SkillList from '../components/preparation/SkillList';
import { Target, Search, Filter, Loader2, BookOpen, User } from 'lucide-react';

export default function Preparation() {
  const [activeTab, setActiveTab] = useState<'tasks' | 'skills'>('tasks');
  const [searchTerm, setSearchTerm] = useState('');
  
  const { data: tasksData, isLoading: isLoadingTasks } = usePreparationTasks({
    search: searchTerm,
    limit: 50
  });

  return (
    <div className="space-y-6 h-[calc(100vh-2rem)] flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Preparation Center</h2>
          <p className="text-sm text-gray-500 mt-1">Prepare smarter for the opportunities you're targeting.</p>
        </div>
        <div className="flex items-center gap-3">
          {activeTab === 'tasks' ? (
            <button disabled className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 opacity-50 cursor-not-allowed">
              Add Task
            </button>
          ) : (
            <button disabled className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 opacity-50 cursor-not-allowed">
              Add Skill
            </button>
          )}
        </div>
      </div>

      {activeTab === 'tasks' && <div className="shrink-0"><PreparationStats /></div>}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 shrink-0">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('tasks')}
              className={`${
                activeTab === 'tasks'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
              } whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium flex items-center`}
            >
              <Target className="h-4 w-4 mr-2" />
              Tasks
            </button>
            <button
              onClick={() => setActiveTab('skills')}
              className={`${
                activeTab === 'skills'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
              } whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium flex items-center`}
            >
              <User className="h-4 w-4 mr-2" />
              My Skills
            </button>
          </nav>
        </div>
        
        {activeTab === 'tasks' && (
          <div className="p-4 border-b border-gray-100 bg-gray-50/50">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="relative w-full sm:max-w-md">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full rounded-md border-0 py-2 pl-10 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
                  placeholder="Search tasks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Filter className="h-4 w-4 text-gray-500" />
                <select className="block w-full sm:w-auto rounded-md border-0 py-2 pl-3 pr-8 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white">
                  <option>All Categories</option>
                </select>
                <select className="block w-full sm:w-auto rounded-md border-0 py-2 pl-3 pr-8 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white">
                  <option>All Statuses</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pb-6">
        {activeTab === 'tasks' ? (
          isLoadingTasks ? (
            <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>
          ) : (
            <PreparationTaskList tasks={tasksData?.data || []} />
          )
        ) : (
          <div className="max-w-4xl mx-auto">
            <SkillList />
          </div>
        )}
      </div>
    </div>
  );
}
