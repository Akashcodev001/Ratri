import React, { useEffect, useState } from 'react';
import {
  Users,
  Radio,
  Video,
  Activity,
  Database,
  Cpu,
  AlertTriangle,
  Compass,
  RefreshCw,
} from 'lucide-react';
import type { AnalyticsOverview, SystemHealthMetrics } from '@ratri/types';
import { adminApi } from '../services/adminApi';
import { getAdminSocket } from '../services/adminSocket';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';

export const AdminOverviewPage: React.FC = () => {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [health, setHealth] = useState<SystemHealthMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [ovData, healthData] = await Promise.all([
        adminApi.getOverview(),
        adminApi.getHealth(),
      ]);
      setOverview(ovData);
      setHealth(healthData);
    } catch (e) {
      console.error('Failed to load overview data', e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Subscribe to live websocket updates from AdminGateway
    const socket = getAdminSocket();
    if (socket) {
      const onMetricsUpdate = (data: AnalyticsOverview) => {
        setOverview(data);
      };
      const onHealthUpdate = (data: SystemHealthMetrics) => {
        setHealth(data);
      };

      socket.on('admin:metrics:update', onMetricsUpdate);
      socket.on('admin:system:health', onHealthUpdate);

      return () => {
        socket.off('admin:metrics:update', onMetricsUpdate);
        socket.off('admin:system:health', onHealthUpdate);
      };
    }
  }, []);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    fetchData();
  };

  if (isLoading && !overview) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-[#161822] rounded w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-[#14151e] rounded-xl border border-[#1f212c]" />
          ))}
        </div>
      </div>
    );
  }

  const liveUsers = overview?.activeUsers || 0;
  const liveSockets = overview?.connectedSockets || 0;
  const liveRooms = overview?.activeRooms || 0;
  const visitorsToday = overview?.visitorsToday || 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">System Status & Live Metrics</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time telemetry streaming from Ratri application cluster.
          </p>
        </div>
        <button
          onClick={handleManualRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#151722] hover:bg-[#1c1e2c] border border-[#232636] text-xs font-medium text-slate-300 transition-colors cursor-pointer w-fit"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-rose-400' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Users"
          value={liveUsers}
          subtitle="Deduplicated members online"
          icon={Users}
          highlight={liveUsers > 0}
          trend={liveUsers > 0 ? 'Live' : 'Idle'}
          trendType={liveUsers > 0 ? 'positive' : 'neutral'}
        />
        <StatCard
          title="Connected Sockets"
          value={liveSockets}
          subtitle="Active WebSocket sessions"
          icon={Radio}
        />
        <StatCard
          title="Active Rooms"
          value={liveRooms}
          subtitle={`${overview?.roomStats?.createdTotal || 0} rooms total created`}
          icon={Video}
        />
        <StatCard
          title="Visitors Today"
          value={visitorsToday}
          subtitle={`${overview?.visitorsThisWeek || 0} this week • ${overview?.visitorsThisMonth || 0} this month`}
          icon={Compass}
        />
      </div>

      {/* Two Column Grid: Infrastructure Health & Popular Experiences */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Popular Experiences (2 cols) */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-[#101117] border border-[#1e202b] space-y-4">
          <div className="flex items-center justify-between border-b border-[#1b1c26] pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Most Popular Experiences</h3>
              <p className="text-xs text-slate-400">Share of total room interactions</p>
            </div>
            <span className="text-[11px] font-mono text-slate-500">Last 7 Days</span>
          </div>

          <div className="space-y-3.5 pt-1">
            {overview?.popularExperiences && overview.popularExperiences.length > 0 ? (
              overview.popularExperiences.map((exp) => (
                <div key={exp.feature} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">{exp.title}</span>
                    <span className="text-slate-400 font-mono">
                      {exp.count} uses ({exp.sharePercent}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#181a24] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 to-pink-500 transition-all duration-500"
                      style={{ width: `${Math.max(5, exp.sharePercent)}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-xs text-slate-500 py-6 text-center">
                Telemetry collecting... room interactions will appear here.
              </div>
            )}
          </div>
        </div>

        {/* Backend Infrastructure Card (1 col) */}
        <div className="p-5 rounded-2xl bg-[#101117] border border-[#1e202b] space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#1b1c26] pb-3">
              <h3 className="text-sm font-bold text-white">System Health</h3>
              <StatusBadge status={health?.status || 'healthy'} />
            </div>

            <div className="divide-y divide-[#181a24] text-xs pt-2">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-2">
                  <Database className="w-3.5 h-3.5 text-slate-500" />
                  <span>MongoDB Atlas</span>
                </span>
                <span className="font-mono text-slate-200">
                  {health?.dbLatencyMs !== undefined && health.dbLatencyMs >= 0
                    ? `${health.dbLatencyMs}ms`
                    : 'Connected'}
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-slate-500" />
                  <span>Heap Memory</span>
                </span>
                <span className="font-mono text-slate-200">
                  {health?.memoryUsageMb || 0} MB / {health?.memoryHeapTotalMb || 0} MB
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-slate-500" />
                  <span>Uptime</span>
                </span>
                <span className="font-mono text-slate-200">
                  {Math.floor((health?.uptimeSeconds || 0) / 3600)}h {Math.floor(((health?.uptimeSeconds || 0) % 3600) / 60)}m
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-slate-500" />
                  <span>Error Rate</span>
                </span>
                <span
                  className={`font-mono font-medium ${
                    (health?.errorRateLastHour || 0) > 10 ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  {health?.errorRateLastHour || 0}%
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#141620] border border-[#1f2230] text-[11px] text-slate-400">
            Node.js runtime active on Render with automatic horizontal health probes.
          </div>
        </div>
      </div>
    </div>
  );
};
