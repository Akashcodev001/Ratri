import React, { useEffect, useState } from 'react';
import type { TrafficPoint, EngagementMetrics } from '@ratri/types';
import { adminApi } from '../services/adminApi';
import { StatCard } from '../components/StatCard';
import { MousePointerClick, TrendingUp, Layers } from 'lucide-react';

export const AdminAnalyticsPage: React.FC = () => {
  const [range, setRange] = useState<'24h' | '7d' | '30d'>('24h');
  const [traffic, setTraffic] = useState<TrafficPoint[]>([]);
  const [engagement, setEngagement] = useState<EngagementMetrics | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [tData, eData] = await Promise.all([
          adminApi.getTrafficTrend(range),
          adminApi.getEngagement(),
        ]);
        setTraffic(tData);
        setEngagement(eData);
      } catch (e) {
        console.error('Failed to load analytics', e);
      }
    };
    load();
  }, [range]);

  const maxVisitors = Math.max(1, ...traffic.map((p) => p.visitors));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Bar with Range Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Traffic & Interaction Telemetry</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Aggregated client interaction patterns and visit frequency.
          </p>
        </div>
        <div className="flex items-center rounded-lg bg-[#14151e] border border-[#212330] p-1 gap-1">
          {(['24h', '7d', '30d'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all cursor-pointer ${
                range === r
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Clicks"
          value={engagement?.totalClicks || 0}
          subtitle="User interactions logged"
          icon={MousePointerClick}
        />
        <StatCard
          title="Conversion Rate"
          value={`${engagement?.conversionRatePercent || 0}%`}
          subtitle="Visitors initiating room creation"
          icon={TrendingUp}
          trendType="positive"
        />
        <StatCard
          title="Active Feature Types"
          value={Object.keys(engagement?.interactionsByFeature || {}).length || 5}
          subtitle="Experiences with active traffic"
          icon={Layers}
        />
      </div>

      {/* Traffic Trend Chart (Lightweight SVG Bar/Column Visualizer) */}
      <div className="p-5 rounded-2xl bg-[#101117] border border-[#1e202b] space-y-4">
        <div className="flex items-center justify-between border-b border-[#1b1c26] pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">Unique Visitors Timeline</h3>
            <p className="text-xs text-slate-400">Traffic distribution across selected window</p>
          </div>
          <span className="text-xs font-mono text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
            Window: {range.toUpperCase()}
          </span>
        </div>

        {/* SVG/Bar visualizer */}
        <div className="h-64 flex items-end gap-2 pt-6 pb-2 px-2 overflow-x-auto">
          {traffic.map((point, idx) => {
            const heightPercent = Math.max(8, Math.round((point.visitors / maxVisitors) * 100));
            return (
              <div key={idx} className="flex-1 min-w-[28px] flex flex-col items-center gap-2 group relative">
                {/* Tooltip on hover */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-10 bg-[#1d1f2b] text-[10px] font-mono text-white px-2 py-1 rounded shadow-lg border border-[#2b2e40] pointer-events-none whitespace-nowrap z-20">
                  {point.date}: {point.visitors} visitors ({point.pageViews} views)
                </div>

                <div
                  className="w-full rounded-t bg-gradient-to-t from-rose-600 to-rose-400 hover:brightness-125 transition-all"
                  style={{ height: `${heightPercent}%` }}
                />
                <span className="text-[10px] font-mono text-slate-500 truncate w-full text-center">
                  {point.date}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
