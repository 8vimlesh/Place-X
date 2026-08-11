import { CalendarEventType } from '../../types/calendar';

interface CalendarFiltersProps {
  selectedTypes: CalendarEventType[];
  onChange: (types: CalendarEventType[]) => void;
}

export const CalendarFilters: React.FC<CalendarFiltersProps> = ({ selectedTypes, onChange }) => {
  const toggleType = (type: CalendarEventType) => {
    if (selectedTypes.includes(type)) {
      onChange(selectedTypes.filter(t => t !== type));
    } else {
      onChange([...selectedTypes, type]);
    }
  };

  const types: { value: CalendarEventType, label: string }[] = [
    { value: 'INTERVIEW', label: 'Interviews' },
    { value: 'ASSESSMENT', label: 'Assessments' },
    { value: 'JOB_DEADLINE', label: 'Job Deadlines' },
    { value: 'PREPARATION_TASK', label: 'Preparation' },
    { value: 'FOLLOW_UP', label: 'Follow-ups' },
  ];

  return (
    <div className="flex flex-wrap gap-2 mb-6 p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
      <span className="text-sm font-medium text-gray-500 py-1.5 px-2">Filters:</span>
      
      <button
        onClick={() => onChange([])} // Empty means ALL for our API by default, or we can handle it in the parent
        className={`px-3 py-1.5 text-sm font-medium rounded-full border transition-colors ${
          selectedTypes.length === 0 
            ? 'bg-gray-800 text-white border-gray-800' 
            : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
        }`}
      >
        All Events
      </button>

      {types.map(t => {
        const isSelected = selectedTypes.includes(t.value);
        return (
          <button
            key={t.value}
            onClick={() => toggleType(t.value)}
            className={`px-3 py-1.5 text-sm font-medium rounded-full border transition-colors ${
              isSelected
                ? 'bg-blue-50 text-blue-700 border-blue-200'
                : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
};
