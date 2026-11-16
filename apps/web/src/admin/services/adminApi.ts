import type {
  AdminAuthResponse,
  AnalyticsOverview,
  TrafficPoint,
  EngagementMetrics,
  SystemHealthMetrics,
  SystemErrorItem,
  AdminAuditRecord,
  AdminSystemSettings,
} from '@ratri/types';

const getBaseUrl = (): string => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  if (typeof window !== 'undefined' && window.location) {
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (isLocal) {
      return 'http://localhost:3000/v1';
    }
  }
  return '/v1';
};

const API_BASE = getBaseUrl();

export class AdminApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
    this.code = code;
  }
}

async function adminFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');

  const authToken = token || sessionStorage.getItem('ratri_admin_token');
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    sessionStorage.removeItem('ratri_admin_token');
    sessionStorage.removeItem('ratri_admin_user');
    if (typeof window !== 'undefined' && !window.location.pathname.includes('/admin/login')) {
      window.location.href = '/admin/login';
    }
    throw new AdminApiError('Session expired. Please log in again.', 401, 'UNAUTHORIZED');
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new AdminApiError(
      data?.message || 'Administrative request failed',
      res.status,
      data?.error
    );
  }

  return data as T;
}

export const adminApi = {
  // Authentication
  login: (email: string, password: string): Promise<AdminAuthResponse> =>
    adminFetch<AdminAuthResponse>('/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getProfile: (): Promise<any> =>
    adminFetch('/admin/auth/me'),

  logout: (): Promise<any> =>
    adminFetch('/admin/auth/logout', { method: 'POST' }),

  // Overview & Analytics
  getOverview: (): Promise<AnalyticsOverview> =>
    adminFetch<AnalyticsOverview>('/admin/analytics/overview'),

  getTrafficTrend: (range: '24h' | '7d' | '30d'): Promise<TrafficPoint[]> =>
    adminFetch<TrafficPoint[]>(`/admin/analytics/traffic?range=${range}`),

  getEngagement: (): Promise<EngagementMetrics> =>
    adminFetch<EngagementMetrics>('/admin/analytics/engagement'),

  // System Health & Logs
  getHealth: (): Promise<SystemHealthMetrics> =>
    adminFetch<SystemHealthMetrics>('/admin/system/health'),

  getErrors: (page = 1, limit = 50, resolved = false): Promise<{ errors: SystemErrorItem[]; total: number }> =>
    adminFetch(`/admin/logs?page=${page}&limit=${limit}&resolved=${resolved}`),

  resolveError: (fingerprint: string): Promise<{ success: boolean }> =>
    adminFetch(`/admin/logs/${fingerprint}/resolve`, { method: 'PATCH' }),

  // Rooms Management
  getRooms: (page = 1, limit = 50): Promise<{ rooms: any[]; total: number }> =>
    adminFetch(`/admin/rooms?page=${page}&limit=${limit}`),

  terminateRoom: (roomCode: string): Promise<{ success: boolean; room: any }> =>
    adminFetch(`/admin/rooms/${roomCode}/terminate`, { method: 'POST' }),

  // Security & Audit
  getAuditLogs: (page = 1, limit = 100): Promise<{ records: AdminAuditRecord[]; total: number }> =>
    adminFetch(`/admin/security/audit?page=${page}&limit=${limit}`),

  // Settings
  getSettings: (): Promise<AdminSystemSettings> =>
    adminFetch<AdminSystemSettings>('/admin/settings'),

  updateSettings: (dto: Partial<AdminSystemSettings>): Promise<AdminSystemSettings> =>
    adminFetch<AdminSystemSettings>('/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(dto),
    }),
};
