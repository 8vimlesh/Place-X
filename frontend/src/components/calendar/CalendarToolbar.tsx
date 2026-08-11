import { NavigateAction, ToolbarProps } from 'react-big-calendar';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { BigCalendarEvent } from '../../utils/calendar';

export const CalendarToolbar: React.FC<ToolbarProps<BigCalendarEvent, object>> = (props) => {
  const { label, onNavigate, onView, view, views } = props;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
      <div className="flex items-center gap-2">
        <button
          onClick={() => onNavigate('PREV' as NavigateAction)}
          className="p-2 text-gray-500 hover:text-gray-900 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => onNavigate('TODAY' as NavigateAction)}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Today
        </button>
        <button
          onClick={() => onNavigate('NEXT' as NavigateAction)}
          className="p-2 text-gray-500 hover:text-gray-900 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        
        <span className="ml-4 text-lg font-bold text-gray-900 flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-gray-400" />
          {label}
        </span>
      </div>

      <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200">
        {(views as string[]).map((v) => (
          <button
            key={v}
            onClick={() => onView(v as any)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md capitalize transition-colors ${
              view === v 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
            }`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
};
