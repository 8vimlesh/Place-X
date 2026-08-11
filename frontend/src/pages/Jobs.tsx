import { useState } from 'react';
import { useJobs } from '../hooks/useJobs';
import { Loader2, Filter as FilterIcon, Briefcase } from 'lucide-react';
import JobCard from '../components/jobs/JobCard';
import JobSearchBar from '../components/jobs/JobSearchBar';
import JobFilters from '../components/jobs/JobFilters';
import { JobFilters as FiltersType } from '../api/jobs';

export default function Jobs() {
  const [filters, setFilters] = useState<FiltersType>({
    page: 1,
    limit: 12,
    sort: 'Relevance',
    deadline: 'Active'
  });
  
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const handleFilterChange = (newFilters: Partial<FiltersType>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleClearFilters = () => {
    setFilters({
      page: 1,
      limit: 12,
      sort: 'Relevance',
      deadline: 'Active'
    });
  };

  const { data, isLoading, error } = useJobs(filters);
  
  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold text-gray-900">Find Your Next Opportunity</h2>
        <p className="text-sm text-gray-500">Discover jobs and internships that match your placement goals.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Mobile Filters Toggle */}
        <div className="lg:hidden w-full flex items-center gap-4">
          <JobSearchBar 
            initialValue={filters.q || ''} 
            onSearch={(q) => handleFilterChange({ q, page: 1 })} 
          />
          <button
            onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
            className="flex items-center gap-2 px-4 py-3 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 shadow-sm"
          >
            <FilterIcon className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Sidebar Filters (Desktop) */}
        <div className={`lg:w-64 flex-shrink-0 ${isMobileFiltersOpen ? 'block w-full' : 'hidden lg:block'}`}>
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm sticky top-6">
            <JobFilters 
              filters={filters} 
              onFilterChange={handleFilterChange} 
              onClear={handleClearFilters}
            />
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 w-full min-w-0 space-y-6">
          <div className="hidden lg:flex items-center justify-between gap-4">
            <JobSearchBar 
              initialValue={filters.q || ''} 
              onSearch={(q) => handleFilterChange({ q, page: 1 })} 
            />
            
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-sm text-gray-500 font-medium">Sort by:</span>
              <select 
                value={filters.sort || 'Relevance'} 
                onChange={(e) => handleFilterChange({ sort: e.target.value, page: 1 })} 
                className="block rounded-md border-0 py-2 pl-3 pr-8 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white shadow-sm"
              >
                <option value="Relevance">Relevance</option>
                <option value="Newest">Newest First</option>
                <option value="Deadline Soon">Deadline Soon</option>
                <option value="Job Title A-Z">Job Title A-Z</option>
                <option value="Company A-Z">Company A-Z</option>
                <option value="Salary High-Low">Salary High-Low</option>
              </select>
            </div>
          </div>

          {/* Results */}
          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
            </div>
          ) : error ? (
            <div className="bg-red-50 p-6 rounded-lg border border-red-100 text-red-600 text-center">
              Failed to load jobs. Please try again.
            </div>
          ) : data?.data.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-gray-200 border-dashed">
              <Briefcase className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-4 text-base font-semibold text-gray-900">No jobs found</h3>
              <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto">
                We couldn't find any opportunities matching your current search and filters.
              </p>
              <div className="mt-6">
                <button
                  onClick={handleClearFilters}
                  className="inline-flex items-center rounded-md bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 transition-colors"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data?.data.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
              
              {/* Pagination */}
              {data?.pagination && data.pagination.pages > 1 && (
                <div className="flex items-center justify-between bg-white px-4 py-3 sm:px-6 rounded-lg shadow-sm border border-gray-200">
                  <div className="flex flex-1 justify-between sm:hidden">
                    <button
                      onClick={() => handleFilterChange({ page: Math.max(1, (filters.page || 1) - 1) })}
                      disabled={filters.page === 1}
                      className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => handleFilterChange({ page: Math.min(data.pagination.pages, (filters.page || 1) + 1) })}
                      disabled={filters.page === data.pagination.pages}
                      className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                  <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Showing <span className="font-medium">{((filters.page || 1) - 1) * (filters.limit || 12) + 1}</span> to <span className="font-medium">{Math.min((filters.page || 1) * (filters.limit || 12), data.pagination.total)}</span> of <span className="font-medium">{data.pagination.total}</span> results
                      </p>
                    </div>
                    <div>
                      <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                        {Array.from({ length: data.pagination.pages }).map((_, i) => (
                          <button
                            key={i}
                            onClick={() => handleFilterChange({ page: i + 1 })}
                            className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${
                              (filters.page || 1) === i + 1 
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
          )}
        </div>
      </div>
    </div>
  );
}
