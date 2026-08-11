import { JobFilters as Filters } from '../../api/jobs';

interface JobFiltersProps {
  filters: Filters;
  onFilterChange: (newFilters: Partial<Filters>) => void;
  onClear: () => void;
}

export default function JobFilters({ filters, onFilterChange, onClear }: JobFiltersProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">Filters</h3>
        <button 
          onClick={onClear}
          className="text-xs font-medium text-blue-600 hover:text-blue-500"
        >
          Clear All
        </button>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-2">Job Type</label>
        <select
          value={filters.job_type || ''}
          onChange={(e) => onFilterChange({ job_type: e.target.value || undefined, page: 1 })}
          className="mt-1 block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6"
        >
          <option value="">All Types</option>
          <option value="Full Time">Full Time</option>
          <option value="Internship">Internship</option>
          <option value="Internship + PPO">Internship + PPO</option>
          <option value="Contract">Contract</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-2">Work Mode</label>
        <select
          value={filters.work_mode || ''}
          onChange={(e) => onFilterChange({ work_mode: e.target.value || undefined, page: 1 })}
          className="mt-1 block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6"
        >
          <option value="">All Modes</option>
          <option value="On-site">On-site</option>
          <option value="Hybrid">Hybrid</option>
          <option value="Remote">Remote</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-2">Deadline</label>
        <select
          value={filters.deadline || ''}
          onChange={(e) => onFilterChange({ deadline: e.target.value || undefined, page: 1 })}
          className="mt-1 block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6"
        >
          <option value="">Any Time</option>
          <option value="Active">Active Jobs</option>
          <option value="Closing Soon">Closing Soon (72h)</option>
          <option value="Closed">Expired</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-2">Minimum Salary (LPA)</label>
        <input
          type="number"
          min="0"
          value={filters.salary_min ? filters.salary_min / 100000 : ''}
          onChange={(e) => {
            const val = e.target.value ? parseInt(e.target.value) * 100000 : undefined;
            onFilterChange({ salary_min: val, page: 1 });
          }}
          className="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
          placeholder="e.g. 5"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-2">Location</label>
        <input
          type="text"
          value={filters.location || ''}
          onChange={(e) => onFilterChange({ location: e.target.value || undefined, page: 1 })}
          className="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
          placeholder="City, State, or Country"
        />
      </div>
    </div>
  );
}
