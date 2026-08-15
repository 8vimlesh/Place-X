import { useState, useEffect } from 'react';
import { useApplications, useApplicationStats } from '../hooks/useApplications';
import { Search, Loader2, Filter, LayoutGrid, List as ListIcon, FileText } from 'lucide-react';
import ApplicationTable from '../components/applications/ApplicationTable';
import ApplicationKanban from '../components/applications/ApplicationKanban';
import AddApplicationModal from '../components/applications/AddApplicationModal';

export default function Applications() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>(() => {
    return (localStorage.getItem('placeX_appViewMode') as 'table' | 'kanban') || 'table';
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  // Filters
  const [status, setStatus] = useState('All');
  const [jobType, setJobType] = useState('All');
  const [source, setSource] = useState('All');
  const [sort, setSort] = useState('Recently Updated');
  const [page, setPage] = useState(1);
  const limit = viewMode === 'kanban' ? 100 : 20; // Kanban needs more data at once

  useEffect(() => {
    localStorage.setItem('placeX_appViewMode', viewMode);
    setPage(1); // Reset page on view change
  }, [viewMode]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data, isLoading, error } = useApplications({ 
    search: debouncedSearch,
    status,
    job_type: jobType,
    source,
    sort,
    page,
    limit
  });

  const { data: stats } = useApplicationStats();

  return (
    <div className="space-y-6 h-[calc(100vh-2rem)] flex flex-col">
      {isAddModalOpen && <AddApplicationModal onClose={() => setIsAddModalOpen(false)} />}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Applications</h2>
          <p className="text-sm text-gray-500 mt-1">Track every opportunity from application to final outcome.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-gray-100 p-1 rounded-lg flex items-center shadow-inner">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md flex items-center justify-center transition-colors ${viewMode === 'table' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              title="Table View"
            >
              <ListIcon className="h-5 w-5" />
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-md flex items-center justify-center transition-colors ${viewMode === 'kanban' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              title="Kanban Board"
            >
              <LayoutGrid className="h-5 w-5" />
            </button>
          </div>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 shrink-0"
          >
            Add Application
          </button>
        </div>
      </div>

      {/* Stats row */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 shrink-0">
          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm text-center">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Total</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stats.Total}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm text-center">
            <p className="text-xs text-blue-600 font-medium uppercase tracking-wider">Active</p>
            <p className="text-2xl font-bold text-blue-700 mt-1">{stats.Active}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm text-center">
            <p className="text-xs text-purple-600 font-medium uppercase tracking-wider">Shortlisted</p>
            <p className="text-2xl font-bold text-purple-700 mt-1">{stats.Shortlisted}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm text-center">
            <p className="text-xs text-orange-600 font-medium uppercase tracking-wider">Interviews</p>
            <p className="text-2xl font-bold text-orange-700 mt-1">{stats.Interviews}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm text-center">
            <p className="text-xs text-green-600 font-medium uppercase tracking-wider">Selected</p>
            <p className="text-2xl font-bold text-green-700 mt-1">{stats.Selected}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm text-center">
            <p className="text-xs text-red-600 font-medium uppercase tracking-wider">Rejected</p>
            <p className="text-2xl font-bold text-red-700 mt-1">{stats.Rejected}</p>
          </div>
        </div>
      )}

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 space-y-4 shrink-0">
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full rounded-md border-0 py-2.5 pl-10 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
            placeholder="Search applications by company or role..."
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
            <option value="Interested">Interested</option>
            <option value="Applied">Applied</option>
            <option value="Assessment">Assessment</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Interview">Interview</option>
            <option value="Selected">Selected</option>
            <option value="Rejected">Rejected</option>
            <option value="Withdrawn">Withdrawn</option>
            <option value="On Hold">On Hold</option>
          </select>
          <select value={jobType} onChange={(e) => { setJobType(e.target.value); setPage(1); }} className="block rounded-md border-0 py-1.5 pl-3 pr-8 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white">
            <option value="All">All Job Types</option>
            <option value="Full Time">Full Time</option>
            <option value="Internship">Internship</option>
            <option value="Internship + PPO">Internship + PPO</option>
            <option value="Contract">Contract</option>
          </select>
          <select value={source} onChange={(e) => { setSource(e.target.value); setPage(1); }} className="block rounded-md border-0 py-1.5 pl-3 pr-8 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white">
            <option value="All">All Sources</option>
            <option value="Company Website">Company Website</option>
            <option value="Campus Placement">Campus Placement</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="Referral">Referral</option>
            <option value="Other">Other</option>
          </select>

          <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="block rounded-md border-0 py-1.5 pl-3 pr-8 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white ml-auto">
            <option value="Recently Updated">Recently Updated</option>
            <option value="Recently Applied">Recently Applied</option>
            <option value="Oldest Applied">Oldest Applied</option>
            <option value="Deadline Soon">Deadline Soon</option>
            <option value="Company A-Z">Company A-Z</option>
            <option value="Job A-Z">Job A-Z</option>
          </select>
        </div>
      </div>

      {/* Content Area - Takes remaining height */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
          </div>
        ) : error ? (
          <div className="bg-red-50 p-6 rounded-lg border border-red-100 text-red-600 text-center">
            Failed to load applications. Please try again.
          </div>
        ) : data?.data.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-lg border border-gray-200 border-dashed h-full flex flex-col justify-center">
            <FileText className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-2 text-sm font-semibold text-gray-900">
              {searchTerm || status !== 'All' || jobType !== 'All' || source !== 'All' 
                ? 'No applications match your filters.' 
                : 'No applications yet.'}
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Start tracking your placement journey.
            </p>
            {(searchTerm || status !== 'All' || jobType !== 'All' || source !== 'All') && (
              <div className="mt-6">
                <button
                  onClick={() => {
                    setSearchTerm(''); setStatus('All'); setJobType('All'); setSource('All'); setPage(1);
                  }}
                  className="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        ) : viewMode === 'table' ? (
          <div className="h-full flex flex-col">
            <div className="flex-1 min-h-0 overflow-y-auto">
              <ApplicationTable applications={data!.data} />
            </div>
            
            {/* Pagination for Table View */}
            {data?.pagination && data.pagination.pages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6 rounded-lg shadow-sm mt-4 shrink-0">
                <div className="flex flex-1 justify-between sm:hidden">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(data.pagination.pages, p + 1))}
                    disabled={page === data.pagination.pages}
                    className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      Showing <span className="font-medium">{(page - 1) * limit + 1}</span> to <span className="font-medium">{Math.min(page * limit, data.pagination.total)}</span> of <span className="font-medium">{data.pagination.total}</span> results
                    </p>
                  </div>
                  <div>
                    <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                      {Array.from({ length: data.pagination.pages }).map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setPage(i + 1)}
                          className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${
                            page === i + 1 
                              ? 'z-10 bg-blue-600 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
                              : 'text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0'
                          } ${i === 0 ? 'rounded-l-md' : ''} ${i === data.pagination.pages - 1 ? 'rounded-r-md' : ''}`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </nav>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <ApplicationKanban applications={data!.data} />
        )}
      </div>
    </div>
  );
}
