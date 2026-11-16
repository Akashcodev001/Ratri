import React, { useEffect, useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import { SeoHead } from '../../components/seo/SeoHead';
import { getAdminSocket } from '../services/adminSocket';

export const AdminLayout: React.FC = () => {
  const { isAuthenticated, isLoading } = useAdminAuth();
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) return;

    const socket = getAdminSocket();
    if (socket) {
      if (socket.connected) setIsSocketConnected(true);
      const onConnect = () => setIsSocketConnected(true);
      const onDisconnect = () => setIsSocketConnected(false);

      socket.on('connect', onConnect);
      socket.on('disconnect', onDisconnect);

      return () => {
        socket.off('connect', onConnect);
        socket.off('disconnect', onDisconnect);
      };
    }
  }, [isAuthenticated]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#090a0d] flex items-center justify-center text-slate-400 font-mono text-xs">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
          <span>Verifying administrative authorization...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  return (
    <div className="min-h-screen bg-[#090a0d] text-slate-100 flex font-sans antialiased">
      {/* Strict SEO safeguard: Zero indexing, zero archiving */}
      <SeoHead
        title="Operations Control Center"
        description="Ratri internal administration operations"
        noindex={true}
      />
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <AdminHeader isSocketConnected={isSocketConnected} />
        <main className="flex-1 p-6 overflow-y-auto bg-[#090a0d]">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
