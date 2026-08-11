import { useState, useEffect } from 'react';
import { useAssessments, useAssessmentStats } from '../hooks/useAssessments';
import { Search, Loader2, Filter, FileText } from 'lucide-react';
import AssessmentTable from '../components/assessments/AssessmentTable';

export default function Assessments() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  const [status, setStatus] = useState('All');
  const [result, setResult] = useState('All');
  const [assessmentType, setAssessmentType] = useState('All');
  const [page, setPage] = useState(1);
  const limit = 20;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data, isLoading, error } = useAssessments({ 
    search: debouncedSearch,
    status,
    result,
    assessment_type: assessmentType,
    page,
    limit
  });

  const { data: stats } = useAssessmentStats();

  return (
    <div className="space-y-6 h-[calc(100vh-2rem)] flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Assessments</h2>
          <p className="text-sm text-gray-500 mt-1">Track coding tests, aptitude tests, assignments, and other assessments.</p>
        </div>
        <button disabled className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 opacity-50 cursor-not-allowed">
          Add Assessment
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 shrink-0">
          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm text-center">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Total</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stats.Total}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm text-center">
            <p className="text-xs text-blue-600 font-medium uppercase tracking-wider">Upcoming</p>
            <p className="text-2xl font-bold text-blue-700 mt-1">{stats.Upcoming}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm text-center">
            <p className="text-xs text-green-600 font-medium uppercase tracking-wider">Completed</p>
            <p className="text-2xl font-bold text-green-700 mt-1">{stats.Completed}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm text-center">
            <p className="text-xs text-green-600 font-medium uppercase tracking-wider">Passed</p>
            <p className="text-2xl font-bold text-green-700 mt-1">{stats.Passed}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm text-center">
            <p className="text-xs text-red-600 font-medium uppercase tracking-wider">Failed</p>
            <p className="text-2xl font-bold text-red-700 mt-1">{stats.Failed}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm text-center">
            <p className="text-xs text-orange-600 font-medium uppercase tracking-wider">Missed</p>
            <p className="text-2xl font-bold text-orange-700 mt-1">{stats.Missed}</p>
          </div>
        </div>
      )}

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 space-y-4 shrink-0">
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full rounded-md border-0 py-2.5 pl-10 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
            placeholder="Search assessments..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2 mr-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filters:</span>
          </div>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="block rounded-md border-0 py-1.5 pl-3 pr-8 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white">
            <option value="All">All Statuses</option>
            <option value="Upcoming">Upcoming</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Missed">Missed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <select value={result} onChange={(e) => { setResult(e.target.value); setPage(1); }} className="block rounded-md border-0 py-1.5 pl-3 pr-8 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white">
            <option value="All">All Results</option>
            <option value="Pending">Pending</option>
            <option value="Passed">Passed</option>
            <option value="Failed">Failed</option>
            <option value="Not Evaluated">Not Evaluated</option>
          </select>
          <select value={assessmentType} onChange={(e) => { setAssessmentType(e.target.value); setPage(1); }} className="block rounded-md border-0 py-1.5 pl-3 pr-8 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white">
            <option value="All">All Types</option>
            <option value="Aptitude">Aptitude</option>
            <option value="Coding">Coding</option>
            <option value="Technical">Technical</option>
            <option value="Assignment">Assignment</option>
            <option value="Case Study">Case Study</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
          </div>
        ) : error ? (
          <div className="bg-red-50 p-6 rounded-lg border border-red-100 text-red-600 text-center">
            Failed to load assessments.
          </div>
        ) : data?.data.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-lg border border-gray-200 border-dashed h-full flex flex-col justify-center">
            <FileText className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-2 text-sm font-semibold text-gray-900">No assessments found.</h3>
            <p className="mt-1 text-sm text-gray-500">Track coding tests, aptitude tests, and other assessments here.</p>
          </div>
        ) : (
          <div className="h-full flex flex-col">
            <div className="flex-1 min-h-0 overflow-y-auto">
              <AssessmentTable assessments={data!.data} />
            </div>
            {data?.pagination && data.pagination.pages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6 rounded-lg shadow-sm mt-4 shrink-0">
                <div className="flex flex-1 justify-between sm:hidden">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Previous</button>
                  <button onClick={() => setPage(p => Math.min(data.pagination.pages, p + 1))} disabled={page === data.pagination.pages} className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Next</button>
                </div>
                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                  <div><p className="text-sm text-gray-700">Showing <span className="font-medium">{(page - 1) * limit + 1}</span> to <span className="font-medium">{Math.min(page * limit, data.pagination.total)}</span> of <span className="font-medium">{data.pagination.total}</span> results</p></div>
                  <div>
                    <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm">
                      {Array.from({ length: data.pagination.pages }).map((_, i) => (
                        <button key={i} onClick={() => setPage(i + 1)} className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${page === i + 1 ? 'z-10 bg-blue-600 text-white' : 'text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50'} ${i === 0 ? 'rounded-l-md' : ''} ${i === data.pagination.pages - 1 ? 'rounded-r-md' : ''}`}>{i + 1}</button>
                      ))}
                    </nav>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
