import React, { createContext, useContext, useState, useEffect } from 'react';
import type { AdminUserPublic, AdminAuthResponse } from '@ratri/types';
import { adminApi } from '../services/adminApi';
import { disconnectAdminSocket } from '../services/adminSocket';

interface AdminAuthContextType {
  admin: AdminUserPublic | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AdminAuthResponse>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminUserPublic | null>(() => {
    try {
      const stored = sessionStorage.getItem('ratri_admin_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState<string | null>(() => {
    return sessionStorage.getItem('ratri_admin_token') || null;
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifyExistingAuth = async () => {
      const storedToken = sessionStorage.getItem('ratri_admin_token');
      if (!storedToken) {
        setIsLoading(false);
        return;
      }
      try {
        const user = await adminApi.getProfile();
        setAdmin(user);
        sessionStorage.setItem('ratri_admin_user', JSON.stringify(user));
      } catch {
        sessionStorage.removeItem('ratri_admin_token');
        sessionStorage.removeItem('ratri_admin_user');
        setAdmin(null);
        setToken(null);
      } finally {
        setIsLoading(false);
      }
    };

    verifyExistingAuth();
  }, []);

  const login = async (email: string, password: string): Promise<AdminAuthResponse> => {
    const res = await adminApi.login(email, password);
    setToken(res.accessToken);
    setAdmin(res.admin);
    sessionStorage.setItem('ratri_admin_token', res.accessToken);
    sessionStorage.setItem('ratri_admin_user', JSON.stringify(res.admin));
    return res;
  };

  const logout = async () => {
    try {
      await adminApi.logout();
    } catch {}
    disconnectAdminSocket();
    sessionStorage.removeItem('ratri_admin_token');
    sessionStorage.removeItem('ratri_admin_user');
    setToken(null);
    setAdmin(null);
    window.location.href = '/admin/login';
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        token,
        isAuthenticated: Boolean(token && admin),
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
