import React from 'react';
import { LogOut, ExternalLink } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useLocation, Link } from 'react-router-dom';

export const AdminHeader: React.FC<{ isSocketConnected?: boolean }> = ({ isSocketConnected = true }) => {
  const { logout } = useAdminAuth();
  const location = useLocation();

  const getPageTitle = (pathname: string) => {
    if (pathname.includes('/overview')) return 'System Overview';
    if (pathname.includes('/analytics')) return 'Traffic & Telemetry';
    if (pathname.includes('/visitors')) return 'Unique Visitors';
    if (pathname.includes('/rooms')) return 'Active Rooms Inspector';
    if (pathname.includes('/logs')) return 'Application Error Logs';
    if (pathname.includes('/security')) return 'Security & Audit Trail';
    if (pathname.includes('/settings')) return 'System Settings';
    return 'Dashboard';
  };

  return (
    <header className="h-16 px-6 bg-[#0f1015] border-b border-[#1e2028] flex items-center justify-between text-slate-200 select-none">
      {/* Left: Breadcrumbs & Current Route */}
      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-500 font-medium">Ops</span>
        <span className="text-slate-600 text-xs">/</span>
        <h1 className="text-sm font-semibold text-white tracking-tight">
          {getPageTitle(location.pathname)}
        </h1>
      </div>

      {/* Right: Live Status, Public Link, Logout */}
      <div className="flex items-center gap-4">
        {/* Real-time Heartbeat indicator */}
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#161822] border border-[#232634] text-[11px] font-mono text-slate-300">
          <span className="relative flex h-2 w-2">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isSocketConnected ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                isSocketConnected ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
          </span>
          <span>{isSocketConnected ? 'Live Feed' : 'Connecting...'}</span>
        </div>

        {/* View Main Site */}
        <Link
          to="/"
          target="_blank"
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors px-2 py-1 rounded hover:bg-white/5"
        >
          <span>Ratri App</span>
          <ExternalLink className="w-3 h-3 text-slate-500" />
        </Link>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/20 rounded-lg transition-colors cursor-pointer"
          title="Sign out of Admin Session"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Exit</span>
        </button>
      </div>
    </header>
  );
};
