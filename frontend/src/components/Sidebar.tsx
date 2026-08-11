import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, Building2, Briefcase, Users, CheckSquare, BookOpen, Target, Folder, PieChart, Settings, Calendar as CalendarIcon, Sparkles } from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'AI Intelligence', href: '/ai', icon: Sparkles },
  { name: 'Calendar', href: '/calendar', icon: CalendarIcon },
  { name: 'Applications', href: '/applications', icon: FileText },
  { name: 'Companies', href: '/companies', icon: Building2 },
  { name: 'Jobs', href: '/jobs', icon: Briefcase },
  { name: 'Interviews', href: '/interviews', icon: Users },
  { name: 'Assessments', href: '/assessments', icon: CheckSquare },
  { name: 'Preparation', href: '/preparation', icon: Target },
  { name: 'Resumes', href: '/resumes', icon: Folder },
  { name: 'Analytics', href: '/analytics', icon: PieChart },
];

export default function Sidebar() {
  const location = useLocation();
  return (
    <div className="flex h-full w-64 flex-col border-r border-gray-200 bg-white">
      <div className="flex h-16 shrink-0 items-center px-6 border-b border-gray-100">
        <span className="text-2xl font-bold tracking-tight text-gray-900">
          Place <span className="text-primary-600">X</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
        <nav className="flex-1 space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href || (item.href !== '/' && location.pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`group flex items-center rounded-md px-3 py-2 text-sm font-medium ${
                  isActive
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <item.icon
                  className={`mr-3 h-5 w-5 shrink-0 ${
                    isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-500'
                  }`}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </div>
      <div className="border-t border-gray-200 p-4">
        <Link
          to="/settings"
          className="group flex items-center rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900"
        >
          <Settings className="mr-3 h-5 w-5 shrink-0 text-gray-400 group-hover:text-gray-500" aria-hidden="true" />
          Settings
        </Link>
      </div>
    </div>
  );
}
