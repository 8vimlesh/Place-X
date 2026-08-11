import { PlacementCalendar } from '../components/calendar/PlacementCalendar';

export const CalendarPage: React.FC = () => {
  return (
    <div className="flex flex-col h-[calc(100vh-theme(spacing.16)-theme(spacing.8))] max-h-[1200px] gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-gray-900">Placement Calendar</h1>
        <p className="text-sm text-gray-500">
          Your interviews, assessments, deadlines, and preparation schedule in one place.
        </p>
      </div>
      
      <PlacementCalendar />
    </div>
  );
};
