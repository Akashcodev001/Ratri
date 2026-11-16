import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ElementType;
  trend?: string;
  trendType?: 'positive' | 'negative' | 'neutral';
  highlight?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendType = 'neutral',
  highlight = false,
}) => {
  return (
    <div
      className={`p-4 rounded-xl border transition-all ${
        highlight
          ? 'bg-[#14151e] border-rose-500/30 shadow-lg shadow-rose-950/20'
          : 'bg-[#111218] border-[#1f212c] hover:border-[#2a2d3c]'
      }`}
    >
      <div className="flex items-center justify-between text-slate-400 mb-2">
        <span className="text-xs font-medium uppercase tracking-wider">{title}</span>
        {Icon && <Icon className={`w-4 h-4 ${highlight ? 'text-rose-400' : 'text-slate-500'}`} />}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-white">{value}</span>
        {trend && (
          <span
            className={`text-[11px] font-mono px-1.5 py-0.2 rounded font-medium ${
              trendType === 'positive'
                ? 'bg-emerald-500/10 text-emerald-400'
                : trendType === 'negative'
                ? 'bg-rose-500/10 text-rose-400'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {trend}
          </span>
        )}
      </div>
      {subtitle && <p className="text-[11px] text-slate-500 mt-1">{subtitle}</p>}
    </div>
  );
};
