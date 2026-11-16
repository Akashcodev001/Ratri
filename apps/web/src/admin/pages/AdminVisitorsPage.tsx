import React, { useEffect, useState } from 'react';
import { Users, Shield, Calendar, Compass } from 'lucide-react';
import type { AnalyticsOverview } from '@ratri/types';
import { adminApi } from '../services/adminApi';
import { StatCard } from '../components/StatCard';

export const AdminVisitorsPage: React.FC = () => {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);

  useEffect(() => {
    adminApi.getOverview().then(setOverview);
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">Visitor Sessions & Reach</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Privacy-preserving daily unique visitor counts computed via one-way HMAC salts.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Visitors (24 Hours)"
          value={overview?.visitorsToday || 0}
          subtitle="Unique privacy-hashed sessions today"
          icon={Users}
          highlight={true}
        />
        <StatCard
          title="Visitors (7 Days)"
          value={overview?.visitorsThisWeek || 0}
          subtitle="Cumulative weekly reach"
          icon={Calendar}
        />
        <StatCard
          title="Visitors (30 Days)"
          value={overview?.visitorsThisMonth || 0}
          subtitle="Monthly active audience"
          icon={Compass}
        />
      </div>

      <div className="p-5 rounded-2xl bg-[#101117] border border-[#1e202b] space-y-4">
        <div className="flex items-center gap-3 border-b border-[#1b1c26] pb-3">
          <Shield className="w-4 h-4 text-emerald-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Privacy-Preserving Telemetry Architecture</h3>
            <p className="text-xs text-slate-400">
              No raw IP addresses or personally identifiable information are ever stored.
            </p>
          </div>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Ratri calculates unique visitor numbers by hashing client IP addresses with a daily rotating salt and 
          browser signature using SHA-256. At midnight UTC, the daily salt rotates, rendering historical linkage 
          cryptographically impossible while allowing accurate 24-hour deduplication.
        </p>
      </div>
    </div>
  );
};
