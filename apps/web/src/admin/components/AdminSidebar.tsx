import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  Users,
  Video,
  FileCode2,
  ShieldCheck,
  Settings,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';

interface SidebarItem {
  name: string;
  path: string;
  icon: React.ElementType;
  minRole?: string;
}

const NAV_ITEMS: SidebarItem[] = [
  { name: 'Overview', path: '/admin/overview', icon: LayoutDashboard },
  { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  { name: 'Visitors', path: '/admin/visitors', icon: Users },
  { name: 'Live Rooms', path: '/admin/rooms', icon: Video },
  { name: 'Error Logs', path: '/admin/logs', icon: FileCode2 },
  { name: 'Security & Audit', path: '/admin/security', icon: ShieldCheck },
  { name: 'Settings', path: '/admin/settings', icon: Settings },
];

export const AdminSidebar: React.FC = () => {
  const { admin } = useAdminAuth();

  return (
    <aside className="w-64 bg-[#0d0e12] border-r border-[#1e2028] flex flex-col shrink-0 select-none text-slate-300">
      {/* Brand Header */}
      <div className="h-16 px-6 flex items-center gap-3 border-b border-[#1e2028]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-rose-500 to-rose-600 flex items-center justify-center text-white font-black text-sm shadow-md shadow-rose-500/20">
          R
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white text-sm tracking-tight">Ratri Ops</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/10 text-rose-400 font-mono font-medium border border-rose-500/20">
              v2.0
            </span>
          </div>
          <span className="text-[10px] text-slate-500 font-medium">Control Center</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Operations
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#161820]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Admin User Footer */}
      <div className="p-3 border-t border-[#1e2028] bg-[#0a0b0e]">
        <div className="px-3 py-2 rounded-lg bg-[#14151c] border border-[#222530] flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-slate-800 text-rose-400 border border-slate-700 flex items-center justify-center font-bold text-xs">
            {admin?.name?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-slate-200 truncate">{admin?.name || 'Administrator'}</div>
            <div className="text-[10px] font-mono text-rose-400 truncate">{admin?.role || 'SUPER_ADMIN'}</div>
          </div>
        </div>
      </div>
    </aside>
  );
};
