import React, { useEffect, useState } from 'react';
import type { SystemErrorItem } from '@ratri/types';
import { adminApi } from '../services/adminApi';
import { CheckCircle, Terminal, RefreshCw } from 'lucide-react';

export const AdminLogsPage: React.FC = () => {
  const [errors, setErrors] = useState<SystemErrorItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedError, setSelectedError] = useState<SystemErrorItem | null>(null);
  const [showResolved, setShowResolved] = useState(false);

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.getErrors(1, 50, showResolved);
      setErrors(data.errors || []);
    } catch (e) {
      console.error('Failed to load error logs', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [showResolved]);

  const handleResolve = async (fingerprint: string) => {
    try {
      await adminApi.resolveError(fingerprint);
      setErrors((prev) => prev.map((e) => (e.fingerprint === fingerprint ? { ...e, resolved: true } : e)));
      if (selectedError?.fingerprint === fingerprint) {
        setSelectedError((prev) => (prev ? { ...prev, resolved: true } : null));
      }
    } catch (err: any) {
      alert(`Failed to resolve error: ${err?.message}`);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Structured Error Log & Observability</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Deduplicated exceptions grouped by fingerprint with sanitized stack traces.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showResolved}
              onChange={(e) => setShowResolved(e.target.checked)}
              className="rounded border-[#2c3040] bg-[#161822] text-rose-500 focus:ring-0"
            />
            <span>Show Resolved</span>
          </label>
          <button
            onClick={fetchLogs}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#151722] hover:bg-[#1c1e2c] border border-[#232636] text-xs font-medium text-slate-300 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-rose-400' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Error List */}
        <div className="lg:col-span-2 rounded-2xl bg-[#101117] border border-[#1e202b] overflow-hidden">
          <div className="divide-y divide-[#181a24]">
            {errors.length > 0 ? (
              errors.map((err) => (
                <div
                  key={err.id}
                  onClick={() => setSelectedError(err)}
                  className={`p-4 transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                    selectedError?.id === err.id ? 'bg-rose-500/10 border-l-2 border-rose-500' : 'hover:bg-[#13151f]'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold uppercase ${
                          err.level === 'critical'
                            ? 'bg-rose-500/20 text-rose-400'
                            : err.level === 'warn'
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-red-500/10 text-red-400'
                        }`}
                      >
                        {err.level}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">{err.service}</span>
                      {err.statusCode && (
                        <span className="text-[10px] font-mono text-slate-400">HTTP {err.statusCode}</span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-white truncate max-w-lg">{err.message}</p>
                    <div className="text-[11px] font-mono text-slate-500 flex items-center gap-3">
                      <span>Occurrences: {err.occurrences}</span>
                      <span>Last seen: {new Date(err.lastSeenAt).toLocaleTimeString()}</span>
                    </div>
                  </div>

                  <div>
                    {err.resolved ? (
                      <span className="text-[10px] text-emerald-400 font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                        Resolved
                      </span>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleResolve(err.fingerprint);
                        }}
                        className="text-[10px] text-slate-400 hover:text-white px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 transition-colors"
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-slate-500">
                <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-60" />
                No active error logs found. System running cleanly.
              </div>
            )}
          </div>
        </div>

        {/* Right: Error Details Drawer */}
        <div className="p-5 rounded-2xl bg-[#101117] border border-[#1e202b] space-y-4">
          <div className="border-b border-[#1b1c26] pb-3 flex items-center gap-2 text-slate-300">
            <Terminal className="w-4 h-4 text-rose-400" />
            <h3 className="text-sm font-bold text-white">Stack Trace & Fingerprint</h3>
          </div>

          {selectedError ? (
            <div className="space-y-4 text-xs font-mono">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Fingerprint</span>
                <span className="text-rose-400 select-all">{selectedError.fingerprint}</span>
              </div>

              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Endpoint / Method</span>
                <span className="text-slate-200">
                  {selectedError.method || 'GET'} {selectedError.path || '—'}
                </span>
              </div>

              <div>
                <span className="text-slate-500 block text-[10px] uppercase mb-1">Stack Trace</span>
                <div className="p-3 rounded-lg bg-[#0a0b0e] border border-[#1a1c26] overflow-x-auto text-[11px] text-slate-300 max-h-72 leading-relaxed">
                  {selectedError.stackTrace || selectedError.message}
                </div>
              </div>

              {!selectedError.resolved && (
                <button
                  onClick={() => handleResolve(selectedError.fingerprint)}
                  className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors cursor-pointer"
                >
                  Mark Fingerprint Resolved
                </button>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-500 text-center py-12">
              Select an error from the list to view its trace and metadata.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
