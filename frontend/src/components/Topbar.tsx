import { Search, UserCircle, LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { NotificationBell } from './notifications/NotificationBell';

export default function Topbar() {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-16 w-full items-center justify-between border-b border-gray-200 bg-white px-6 shadow-sm">
      <div className="flex flex-1 items-center">
        {/* Page Title can go here, but omitted for simplicity */}
      </div>
      
      <div className="flex items-center space-x-6">
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-64 rounded-md border-0 py-1.5 pl-10 pr-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
            placeholder="Search..."
          />
        </div>
        
        <NotificationBell />

        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-sm font-medium text-gray-900">{user?.name || 'User'}</span>
            <span className="text-xs text-gray-500">{user?.email || ''}</span>
          </div>
          <UserCircle className="h-8 w-8 text-gray-400" />
          <button 
            onClick={logout} 
            className="ml-2 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
            title="Log out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
