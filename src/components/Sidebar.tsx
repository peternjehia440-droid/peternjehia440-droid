import React from 'react';
import { ViewType, User } from '../types';
import { 
  LayoutDashboard, 
  BookOpen, 
  FileText, 
  Library, 
  MessageSquare,
  GraduationCap,
  Users,
  LogOut,
  ShieldCheck,
  UserCheck,
  TrendingUp,
  Award,
  School,
  ClipboardList,
  Key,
  Presentation
} from 'lucide-react';
import { timeAgo } from '../utils/download';

interface SidebarProps {
  currentView: ViewType;
  onSelectView: (view: ViewType) => void;
  savedCount: number;
  lastActivityTs: number | null;
  currentUser: User;
  onLogout: () => void;
  onOpenChangePassword?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  savedCount,
  lastActivityTs,
  currentUser,
  onLogout,
  onOpenChangePassword,
}) => {
  // Navigation structure based on Role
  const navItems = currentUser.role === 'admin'
    ? [
        { id: 'teachers' as ViewType, label: 'Teacher Admin', icon: Users },
        { id: 'teacher-progress' as ViewType, label: 'Teacher Progress', icon: TrendingUp },
        { id: 'student-attendance' as ViewType, label: 'Students & Attendance', icon: UserCheck },
        { id: 'reports' as ViewType, label: 'Teacher Reports', icon: ClipboardList },
        { id: 'assistant' as ViewType, label: 'AI Assistant', icon: MessageSquare },
        { id: 'slides' as ViewType, label: 'Google Slides Deck', icon: Presentation },
      ]
    : [
        { id: 'dashboard' as ViewType, label: 'Dashboard', icon: LayoutDashboard },
        { id: 'planner' as ViewType, label: 'Lesson planner', icon: BookOpen },
        { id: 'resources' as ViewType, label: 'Resource generator', icon: FileText },
        { id: 'library' as ViewType, label: 'Library', icon: Library, tally: savedCount },
        { id: 'student-scores' as ViewType, label: 'Student Score & Progress', icon: Award },
        { id: 'school-students' as ViewType, label: 'Admissions & Enrollment', icon: School },
        { id: 'reports' as ViewType, label: 'Submit Teacher Report', icon: ClipboardList },
        { id: 'assistant' as ViewType, label: 'AI Assistant', icon: MessageSquare },
        { id: 'slides' as ViewType, label: 'Google Slides Deck', icon: Presentation },
      ];

  return (
    <aside 
      id="main-sidebar" 
      className="w-full md:w-[230px] shrink-0 bg-white border-b md:border-b-0 md:border-r border-sky-200/80 p-4 flex flex-col gap-5 shadow-sm"
    >
      <div id="brand-header" className="brand flex items-center justify-between gap-2.5 font-heading font-bold text-base md:text-[17px] text-sky-950">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-sky-100 border border-sky-300 flex items-center justify-center text-sky-700 shadow-sm shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="block font-mono-custom text-[9px] sm:text-[10px] tracking-widest uppercase text-sky-600 font-semibold leading-none mb-1 truncate">
              Kenya · CBC secondary
            </span>
            <span className="leading-tight tracking-tight text-sky-950 font-heading text-sm sm:text-base truncate block">Teaching workspace</span>
          </div>
        </div>

        {/* Mobile Header Quick Logout & Password Buttons */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          {onOpenChangePassword && (
            <button
              onClick={onOpenChangePassword}
              className="p-1.5 text-sky-700 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 cursor-pointer"
              title="Change Password"
            >
              <Key className="w-4 h-4 text-sky-600" />
            </button>
          )}
          <button
            onClick={onLogout}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono-custom text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg font-bold cursor-pointer transition-colors shadow-2xs"
            title="Sign Out"
          >
            <LogOut className="w-3.5 h-3.5 text-rose-600" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <nav id="sidebar-nav" className="navlist flex flex-row md:flex-col gap-1.5 overflow-x-auto pb-1 md:pb-0">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => onSelectView(item.id)}
              className={`navitem flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13.5px] font-sans-custom transition-all whitespace-nowrap text-left cursor-pointer ${
                isActive
                  ? 'bg-sky-600 text-white font-semibold shadow-md shadow-sky-600/20'
                  : 'text-sky-900/80 hover:bg-sky-50 hover:text-sky-950 font-medium'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-sky-600'}`} />
              <span>{item.label}</span>
              {typeof item.tally === 'number' && (
                <span className={`ml-auto font-mono-custom text-xs px-2.5 py-0.5 rounded-full ${
                  isActive ? 'bg-white/20 text-white font-bold' : 'bg-sky-100 text-sky-800 font-bold'
                }`}>
                  {item.tally}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div id="sidebar-user-section" className="flex md:mt-auto flex-col gap-3 border-t border-sky-200/80 pt-3 md:pt-4">
        {/* User Card */}
        <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-sky-50/70 border border-sky-100">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 border ${
            currentUser.role === 'admin'
              ? 'bg-purple-100 text-purple-800 border-purple-300'
              : 'bg-sky-100 text-sky-800 border-sky-300'
          }`}>
            {currentUser.name.substring(0, 2).toUpperCase()}
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-xs font-bold text-sky-950 truncate">{currentUser.name}</span>
            <span className="text-[10px] font-mono-custom text-sky-700 capitalize flex items-center gap-1">
              {currentUser.role === 'admin' ? (
                <ShieldCheck className="w-3 h-3 text-purple-600 inline" />
              ) : (
                <UserCheck className="w-3 h-3 text-sky-600 inline" />
              )}
              {currentUser.role}
            </span>
          </div>
        </div>

        {/* User Account Action Buttons */}
        <div className="grid grid-cols-2 gap-1.5">
          {onOpenChangePassword && (
            <button
              id="btn-sidebar-change-password"
              onClick={onOpenChangePassword}
              className="flex items-center justify-center gap-1.5 py-2 px-2 text-[11px] font-mono-custom text-sky-800 hover:text-sky-950 bg-white hover:bg-sky-50 border border-sky-200 rounded-xl transition-colors cursor-pointer font-semibold shadow-xs"
              title="Change your login password"
            >
              <Key className="w-3.5 h-3.5 text-sky-600" />
              <span>Password</span>
            </button>
          )}

          <button
            id="btn-sidebar-logout"
            onClick={onLogout}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 text-[11px] font-mono-custom text-sky-800 hover:text-rose-700 bg-white hover:bg-rose-50 border border-sky-200 hover:border-rose-200 rounded-xl transition-colors cursor-pointer font-semibold shadow-xs ${
              !onOpenChangePassword ? 'col-span-2' : ''
            }`}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        <div id="sidebar-ledger" className="ledger font-mono-custom text-[10px] text-sky-800/70 leading-relaxed pt-1">
          <div className="flex justify-between items-center mb-0.5">
            <span>Docs saved:</span>
            <b className="text-sky-950 font-semibold">{savedCount}</b>
          </div>
          <div className="flex justify-between items-center">
            <span>Last activity:</span>
            <b className="text-sky-700 font-normal">{lastActivityTs ? timeAgo(lastActivityTs) : '—'}</b>
          </div>
        </div>
      </div>
    </aside>
  );
};
