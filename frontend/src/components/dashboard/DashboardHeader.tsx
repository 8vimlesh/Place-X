import { format } from 'date-fns';
import { Plus, FileText, Calendar as CalendarIcon, Target } from 'lucide-react';
import { Link } from 'react-router-dom';

interface DashboardHeaderProps {
  name: string;
}

export default function DashboardHeader({ name }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 leading-tight">Good morning, {name}</h1>
        <p className="text-gray-600 mt-1">Here's your placement overview for today.</p>
        <p className="text-sm font-medium text-gray-500 mt-1">
          {format(new Date(), 'EEEE, MMMM d')}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => { /* Implement open application modal later */ }}
          className="inline-flex items-center justify-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none"
        >
          <Plus className="-ml-1 mr-2 h-4 w-4" />
          Add Application
        </button>
        <button
          className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
        >
          <Target className="-ml-1 mr-2 h-4 w-4 text-gray-400" />
          Add Preparation Task
        </button>
        <button
          className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none hidden sm:inline-flex"
        >
          <CalendarIcon className="-ml-1 mr-2 h-4 w-4 text-gray-400" />
          Schedule Interview
        </button>
        <button
          className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none hidden sm:inline-flex"
        >
          <FileText className="-ml-1 mr-2 h-4 w-4 text-gray-400" />
          Upload Resume
        </button>
      </div>
    </div>
  );
}
