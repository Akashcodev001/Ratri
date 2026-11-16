import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { AdminAuditRecord } from '@ratri/types';
import { adminApi } from '../services/adminApi';

export const AdminSecurityPage: React.FC = () => {
  const [logs, setLogs] = useState<AdminAuditRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAudit = async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.getAuditLogs(1, 100);
      setLogs(data.records || []);
    } catch (e) {
      console.error('Failed to load audit logs', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAudit();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Security & Immutable Audit Trail</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Log of all administrative actions, authentication attempts, and privilege escalations.
          </p>
        </div>
        <button
          onClick={fetchAudit}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#151722] hover:bg-[#1c1e2c] border border-[#232636] text-xs font-medium text-slate-300 transition-colors cursor-pointer w-fit"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-rose-400' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="rounded-2xl bg-[#101117] border border-[#1e202b] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#151722] text-slate-400 uppercase text-[10px] tracking-wider border-b border-[#202230]">
              <tr>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3">Administrator</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Result</th>
                <th className="px-5 py-3">Target</th>
                <th className="px-5 py-3">Client Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#181a24]">
              {logs.length > 0 ? (
                logs.map((record) => (
                  <tr key={record.id} className="hover:bg-[#13151f] transition-colors">
                    <td className="px-5 py-3.5 font-mono text-slate-400">
                      {new Date(record.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-white">{record.actorEmail}</td>
                    <td className="px-5 py-3.5 font-mono text-rose-400 text-[11px]">{record.action}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                          record.result === 'SUCCESS'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {record.result}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-400 font-mono">
                      {record.targetType ? `${record.targetType}:${record.targetId || ''}` : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 font-mono text-[11px]">{record.ipHash || '—'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500 text-xs">
                    No audit records logged yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
