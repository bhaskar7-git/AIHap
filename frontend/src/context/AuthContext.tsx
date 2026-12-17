import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole } from '../types/index.js';
import { supabase } from '../lib/supabase.js';
import { api } from '../services/api.js';
import { socketClient } from '../services/socket.js';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  adminLogin: (email: string, password: string, adminKey: string) => Promise<User>;
  register: (name: string, email: string, phone: string, password: string, role?: string, extraData?: any) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Build a User from raw data (backend response or Supabase metadata) */
const buildUser = (data: any, role?: UserRole): User => ({
  id: data.id,
  name: data.name || data.user_metadata?.name || data.email?.split('@')[0] || 'User',
  email: data.email || '',
  phone: data.phone || data.user_metadata?.phone || '',
  role: (data.role as UserRole) || (data.user_metadata?.role as UserRole) || role || 'PATIENT',
  created_at: data.created_at || new Date().toISOString(),
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const saveSession = (authToken: string, authUser: User) => {
    setToken(authToken);
    setUser(authUser);
    localStorage.setItem('sq_token', authToken);
    localStorage.setItem('sq_user', JSON.stringify(authUser));
    socketClient.joinUserRoom(authUser.id);
  };

  // ── Restore session on page load ──────────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      const savedToken = localStorage.getItem('sq_token');
      const savedUser = localStorage.getItem('sq_user');
      if (savedToken && savedUser) {
        try {
          const parsed = JSON.parse(savedUser) as User;
          setToken(savedToken);
          setUser(parsed);
          socketClient.joinUserRoom(parsed.id);
          setLoading(false);
          return;
        } catch {
          localStorage.removeItem('sq_token');
          localStorage.removeItem('sq_user');
        }
      }

      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setToken(session.access_token);
          const hydrated = await hydrateFromBackend(session.access_token);
          if (hydrated) {
            setUser(hydrated);
            socketClient.joinUserRoom(hydrated.id);
          }
        }
      } catch { /* Supabase unavailable */ }
      setLoading(false);
    };
    init();

    let unsub: (() => void) | undefined;
    try {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session && !localStorage.getItem('sq_token')) {
          setToken(session.access_token);
          const hydrated = await hydrateFromBackend(session.access_token);
          if (hydrated) {
            setUser(hydrated);
            socketClient.joinUserRoom(hydrated.id);
          }
        }
        setLoading(false);
      });
      unsub = () => subscription.unsubscribe();
    } catch { /* Supabase offline */ }
    return () => unsub?.();
  }, []);

  /** Try to get the full user profile from the backend /auth/me */
  const hydrateFromBackend = async (accessToken: string): Promise<User | null> => {
    try {
      const res = await api.get<{ success: boolean; user: User }>('/auth/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
        timeout: 15000,
      } as any);
      if (res.data?.success) return res.data.user;
    } catch (err: any) {
      console.warn('[Auth] /auth/me failed:', err?.message);
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser(accessToken);
        if (authUser) return buildUser(authUser);
      } catch { /* offline */ }
    }
    return null;
  };

  // ── PATIENT / DOCTOR LOGIN ────────────────────────────────────────────────
  const login = async (email: string, password: string): Promise<User> => {
    setLoading(true);
    try {
      try {
        const res = await api.post<{ success: boolean; token: string; user: User }>(
          '/auth/login',
          { email: email.trim(), password },
          { timeout: 35000 } as any
        );
        if (res.data?.success && res.data.token) {
          const loggedUser = buildUser(res.data.user);
          if (loggedUser.role === 'ADMIN') {
            throw new Error('Administrator accounts must sign in through the Authorized Admin Portal (/admin/login).');
          }
          saveSession(res.data.token, loggedUser);
          return loggedUser;
        }
      } catch (backendErr: any) {
        const status = backendErr?.response?.status;
        if (status === 400 || status === 401 || status === 403) {
          throw new Error(backendErr.response.data?.message || 'Invalid email or password.');
        }
        if (backendErr?.message?.includes('Authorized Admin Portal')) {
          throw backendErr;
        }
        console.warn('[Auth] Backend login unavailable, trying Supabase:', backendErr?.message);
      }

      // Fallback: Supabase direct (only when backend network/5xx unreachable)
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw new Error(error.message);
      if (!data.session) throw new Error('Login failed. No session returned.');

      const accessToken = data.session.access_token;
      const hydrated = (await hydrateFromBackend(accessToken)) || buildUser(data.user);
      if (hydrated.role === 'ADMIN') {
        await supabase.auth.signOut();
        throw new Error('Administrator accounts must sign in through the Authorized Admin Portal (/admin/login).');
      }
      saveSession(accessToken, hydrated);
      return hydrated;
    } finally {
      setLoading(false);
    }
  };

  // ── AUTHORIZED ADMIN LOGIN (SEPARATE PORTAL) ──────────────────────────────
  const adminLogin = async (email: string, password: string, adminKey: string): Promise<User> => {
    setLoading(true);
    try {
      const res = await api.post<{ success: boolean; token: string; user: User }>(
        '/auth/admin-login',
        { email: email.trim(), password, adminKey: adminKey.trim() },
        { timeout: 35000 } as any
      );
      if (res.data?.success && res.data.token) {
        const adminUser = buildUser(res.data.user, 'ADMIN');
        if (adminUser.role !== 'ADMIN') {
          throw new Error('Access denied. Restricted to authorized Hospital Administrators only.');
        }
        saveSession(res.data.token, adminUser);
        return adminUser;
      }
      throw new Error('Administrator authentication failed.');
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Administrator authentication failed.';
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // ── REGISTER (PATIENT & DOCTOR ONLY) ──────────────────────────────────────
  const register = async (
    name: string,
    email: string,
    phone: string,
    password: string,
    role?: string,
    extraData?: any
  ): Promise<User> => {
    if (role === 'ADMIN') {
      throw new Error('Administrator accounts cannot be self-registered.');
    }

    setLoading(true);
    try {
      const safeRole: UserRole = role === 'DOCTOR' ? 'DOCTOR' : 'PATIENT';
      try {
        const res = await api.post<{ success: boolean; token: string; user: User }>(
          '/auth/register',
          {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password,
            role: safeRole,
            ...(extraData || {}),
          },
          { timeout: 35000 } as any
        );
        if (res.data?.success && res.data.token) {
          const newUser = buildUser(res.data.user, safeRole);
          saveSession(res.data.token, newUser);
          return newUser;
        }
      } catch (backendErr: any) {
        const status = backendErr?.response?.status;
        if (status === 409 || status === 400 || status === 403 || status === 503) {
          throw new Error(backendErr.response.data?.message || 'Registration failed.');
        }
        console.warn('[Auth] Backend register unavailable, trying Supabase:', backendErr?.message);
      }

      // Fallback: Supabase direct
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { name: name.trim(), phone: phone.trim(), role: safeRole } },
      });
      if (error) throw new Error(error.message);
      if (!data.session) {
        throw new Error('Account created! Please check your email to confirm your account before signing in.');
      }

      const accessToken = data.session.access_token;
      const hydrated =
        (await hydrateFromBackend(accessToken)) ||
        buildUser(
          data.user || {
            id: data.session.user.id,
            email: email.trim(),
            user_metadata: { name: name.trim(), phone: phone.trim(), role: safeRole },
          },
          safeRole
        );
      saveSession(accessToken, hydrated);
      return hydrated;
    } finally {
      setLoading(false);
    }
  };

  // ── LOGOUT ────────────────────────────────────────────────────────────────
  const logout = async () => {
    localStorage.removeItem('sq_token');
    localStorage.removeItem('sq_user');
    try { await supabase.auth.signOut(); } catch { /* offline */ }
    setUser(null);
    setToken(null);
  };

  // ── REFRESH ───────────────────────────────────────────────────────────────
  const refreshUser = async () => {
    const t = localStorage.getItem('sq_token') || token;
    if (t) {
      const hydrated = await hydrateFromBackend(t);
      if (hydrated) {
        setUser(hydrated);
        localStorage.setItem('sq_user', JSON.stringify(hydrated));
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user && !!token,
        login,
        adminLogin,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
