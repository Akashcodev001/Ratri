import React, { useEffect, useState } from 'react';
import { Video, RefreshCw } from 'lucide-react';
import { adminApi } from '../services/adminApi';
import { StatusBadge } from '../components/StatusBadge';

export const AdminRoomsPage: React.FC = () => {
  const [rooms, setRooms] = useState<any[]>([]);
  const [page] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [terminatingCode, setTerminatingCode] = useState<string | null>(null);

  const fetchRooms = async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.getRooms(page, 20);
      setRooms(data.rooms || []);
    } catch (e) {
      console.error('Failed to load rooms', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [page]);

  const handleTerminate = async (code: string) => {
    if (!window.confirm(`Are you sure you want to terminate and close room ${code}?`)) {
      return;
    }
    setTerminatingCode(code);
    try {
      await adminApi.terminateRoom(code);
      await fetchRooms();
    } catch (err: any) {
      alert(`Failed to terminate room: ${err?.message}`);
    } finally {
      setTerminatingCode(null);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Active & Historical Rooms</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitor real-time room instances, lifecycles, and execute emergency deactivations.
          </p>
        </div>
        <button
          onClick={fetchRooms}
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
                <th className="px-5 py-3">Room Code</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Personality</th>
                <th className="px-5 py-3">Created</th>
                <th className="px-5 py-3">Expires At</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#181a24]">
              {rooms.length > 0 ? (
                rooms.map((r) => {
                  const isDeactivated = r.status === 'DEACTIVATED' || r.status === 'EXPIRED';
                  return (
                    <tr key={r._id || r.roomCode} className="hover:bg-[#13151f] transition-colors">
                      <td className="px-5 py-3.5 font-mono font-bold text-white flex items-center gap-2">
                        <Video className="w-3.5 h-3.5 text-rose-500" />
                        <span>{r.roomCode}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="px-5 py-3.5 text-slate-400">{r.personality || 'Neutral'}</td>
                      <td className="px-5 py-3.5 text-slate-400 font-mono">
                        {r.createdAt ? new Date(r.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-slate-400 font-mono">
                        {r.expiresAt ? new Date(r.expiresAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {!isDeactivated && (
                          <button
                            onClick={() => handleTerminate(r.roomCode)}
                            disabled={terminatingCode === r.roomCode}
                            className="px-2.5 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {terminatingCode === r.roomCode ? 'Closing...' : 'Terminate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500 text-xs">
                    No active rooms recorded.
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
