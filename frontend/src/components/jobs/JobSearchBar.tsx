import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';

interface JobSearchBarProps {
  initialValue?: string;
  onSearch: (value: string) => void;
}

export default function JobSearchBar({ initialValue = '', onSearch }: JobSearchBarProps) {
  const [value, setValue] = useState(initialValue);

  // Debounce the search input
  useEffect(() => {
    const handler = setTimeout(() => {
      onSearch(value);
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [value, onSearch]);

  return (
    <div className="relative flex-1 max-w-2xl">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
        <Search className="h-5 w-5 text-gray-400" />
      </div>
      <input
        type="text"
        className="block w-full rounded-full border-0 py-3 pl-11 pr-4 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 shadow-sm transition-shadow hover:shadow-md focus:shadow-md"
        placeholder="Search jobs, roles, companies, or skills..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
    </div>
  );
}
