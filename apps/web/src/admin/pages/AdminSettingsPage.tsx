import React, { useEffect, useState } from 'react';
import { Save, Check, AlertCircle } from 'lucide-react';
import type { AdminSystemSettings } from '@ratri/types';
import { adminApi } from '../services/adminApi';

export const AdminSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<AdminSystemSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    adminApi.getSettings().then(setSettings).finally(() => setIsLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setIsSaving(true);
    setMessage(null);

    try {
      const updated = await adminApi.updateSettings({
        siteName: settings.siteName,
        maintenanceMode: settings.maintenanceMode,
        allowGuestCreation: settings.allowGuestCreation,
        sessionDurationMinutes: Number(settings.sessionDurationMinutes),
        maxRoomDurationHours: Number(settings.maxRoomDurationHours),
        rateLimitMaxRequestsPerMin: Number(settings.rateLimitMaxRequestsPerMin),
        logRetentionDays: Number(settings.logRetentionDays),
      });
      setSettings(updated);
      setMessage({ text: 'System settings saved and applied successfully.', type: 'success' });
    } catch (err: any) {
      setMessage({ text: err?.message || 'Failed to update system settings.', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !settings) {
    return <div className="text-xs text-slate-500 py-12 text-center">Loading system settings...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">System & Operational Settings</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Global runtime parameters and policy enforcement.
        </p>
      </div>

      {message && (
        <div
          className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
          }`}
        >
          {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="p-6 rounded-2xl bg-[#101117] border border-[#1e202b] space-y-6">
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-white border-b border-[#1b1c26] pb-2">Application Policy</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Site Title</label>
              <input
                type="text"
                value={settings.siteName}
                onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                className="w-full h-9 px-3 rounded-lg bg-[#161822] border border-[#262838] focus:border-rose-500 focus:outline-none text-xs text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Rate Limit (Req / Min)</label>
              <input
                type="number"
                min={10}
                max={1000}
                value={settings.rateLimitMaxRequestsPerMin}
                onChange={(e) => setSettings({ ...settings, rateLimitMaxRequestsPerMin: Number(e.target.value) })}
                className="w-full h-9 px-3 rounded-lg bg-[#161822] border border-[#262838] focus:border-rose-500 focus:outline-none text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Session Duration (Minutes)</label>
              <input
                type="number"
                min={10}
                max={1440}
                value={settings.sessionDurationMinutes}
                onChange={(e) => setSettings({ ...settings, sessionDurationMinutes: Number(e.target.value) })}
                className="w-full h-9 px-3 rounded-lg bg-[#161822] border border-[#262838] focus:border-rose-500 focus:outline-none text-xs text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Max Room Lifetime (Hours)</label>
              <input
                type="number"
                min={1}
                max={168}
                value={settings.maxRoomDurationHours}
                onChange={(e) => setSettings({ ...settings, maxRoomDurationHours: Number(e.target.value) })}
                className="w-full h-9 px-3 rounded-lg bg-[#161822] border border-[#262838] focus:border-rose-500 focus:outline-none text-xs text-white"
              />
            </div>
          </div>

          {/* Toggle Switches */}
          <div className="pt-4 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                className="rounded border-[#262838] bg-[#161822] text-rose-500 focus:ring-0"
              />
              <div>
                <span className="text-xs font-semibold text-white block">Maintenance Mode</span>
                <span className="text-[11px] text-slate-400">Temporarily disables guest room creation</span>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.allowGuestCreation}
                onChange={(e) => setSettings({ ...settings, allowGuestCreation: e.target.checked })}
                className="rounded border-[#262838] bg-[#161822] text-rose-500 focus:ring-0"
              />
              <div>
                <span className="text-xs font-semibold text-white block">Allow Anonymous Guest Rooms</span>
                <span className="text-[11px] text-slate-400">Allow users to create and join rooms without an account</span>
              </div>
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-[#1b1c26] flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
