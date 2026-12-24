import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole } from '../types/index.js';
import { supabase } from '../lib/supabase.js';
import { api } from '../services/api.js';
import { socketClient } from '../services/socket.js';

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  passwordHash: string;
  created_at: string;
  doctor?: User['doctor'];
  extraData?: any;
}

const ACCOUNTS_STORAGE_KEY = 'sq_accounts_v1';

async function hashPasswordClient(password: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const encoded = new TextEncoder().encode(password);
      const digest = await crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch { /* fallback below */ }
  // Simple deterministic fallback hash if WebCrypto is unavailable in non-HTTPS contexts
  let h = 0;
  for (let i = 0; i < password.length; i++) {
    h = (h * 31 + password.charCodeAt(i)) >>> 0;
  }
  return `fallback-${h.toString(16)}`;
}

function readStoredAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function saveStoredAccount(account: StoredAccount): void {
  try {
    const accounts = readStoredAccounts();
    const idx = accounts.findIndex(
      (a) => a.email.toLowerCase().trim() === account.email.toLowerCase().trim()
    );
    if (idx >= 0) {
      accounts[idx] = { ...accounts[idx], ...account };
    } else {
      accounts.push(account);
    }
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch { /* ignore storage errors */ }
}

function findStoredAccount(email: string): StoredAccount | undefined {
  const normalized = email.toLowerCase().trim();
  return readStoredAccounts().find((a) => a.email.toLowerCase().trim() === normalized);
}

export function getLocallyRegisteredPatients(): User[] {
  return readStoredAccounts()
    .filter((a) => a.role === 'PATIENT')
    .map((a) => ({
      id: a.id,
      name: a.name,
      email: a.email,
      phone: a.phone,
      role: a.role,
      created_at: a.created_at,
    }));
}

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
  updateCurrentUser: (updatedUser: User) => void;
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
  ...(data.doctor ? { doctor: data.doctor } : {}),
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

  const updateCurrentUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('sq_user', JSON.stringify(updatedUser));
    if (updatedUser.email) {
      const existing = findStoredAccount(updatedUser.email);
      if (existing) {
        saveStoredAccount({
          ...existing,
          name: updatedUser.name,
          phone: updatedUser.phone,
          doctor: updatedUser.doctor,
        });
      }
    }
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
    const normalizedEmail = email.toLowerCase().trim();
    const passwordHash = await hashPasswordClient(password);

    try {
      const cachedAccount = findStoredAccount(normalizedEmail);
      let backendRejected401 = false;
      let backend401Message = '';
      try {
        const res = await api.post<{ success: boolean; token: string; user: User }>(
          '/auth/login',
          { email: normalizedEmail, password },
          { timeout: cachedAccount ? 8000 : 25000 } as any
        );
        if (res.data?.success && res.data.token) {
          const loggedUser = buildUser(res.data.user);
          if (loggedUser.role === 'ADMIN') {
            throw new Error('Administrator accounts must sign in through the Authorized Admin Portal (/admin/login).');
          }
          saveStoredAccount({
            id: loggedUser.id,
            name: loggedUser.name,
            email: loggedUser.email,
            phone: loggedUser.phone,
            role: loggedUser.role,
            passwordHash,
            created_at: loggedUser.created_at,
            doctor: loggedUser.doctor,
          });
          saveSession(res.data.token, loggedUser);
          return loggedUser;
        }
      } catch (backendErr: any) {
        const status = backendErr?.response?.status;
        if (status === 403) {
          throw new Error(backendErr.response.data?.message || 'Access denied.');
        }
        if (backendErr?.message?.includes('Authorized Admin Portal')) {
          throw backendErr;
        }
        if (status === 400) {
          throw new Error(backendErr.response.data?.message || 'Email and password are required.');
        }
        if (status === 401) {
          // Backend might have restarted (ephemeral disk wiped) — check persistent account vault below before failing
          backendRejected401 = true;
          backend401Message = backendErr.response.data?.message || 'Invalid email or password.';
        } else {
          console.warn('[Auth] Backend login unavailable:', backendErr?.message);
        }
      }

      // Check persistent local account registry (survives Render sleep/restart when Supabase is unavailable)
      if (cachedAccount) {
        if (cachedAccount.passwordHash !== passwordHash) {
          throw new Error('Invalid email or password.');
        }
        if (cachedAccount.role === 'ADMIN') {
          throw new Error('Administrator accounts must sign in through the Authorized Admin Portal (/admin/login).');
        }

        // Re-sync account with backend so API endpoints work with a valid JWT
        try {
          const resync = await api.post<{ success: boolean; token: string; user: User }>(
            '/auth/register',
            {
              name: cachedAccount.name,
              email: cachedAccount.email,
              phone: cachedAccount.phone,
              password,
              role: cachedAccount.role,
              ...(cachedAccount.extraData || {}),
            },
            { timeout: 10000 } as any
          );
          if (resync.data?.success && resync.data.token) {
            const syncedUser = buildUser(resync.data.user, cachedAccount.role);
            saveStoredAccount({
              ...cachedAccount,
              id: syncedUser.id,
              doctor: syncedUser.doctor ?? cachedAccount.doctor,
            });
            saveSession(resync.data.token, syncedUser);
            return syncedUser;
          }
        } catch { /* backend offline — continue with local verified session */ }

        const localUser = buildUser(cachedAccount, cachedAccount.role);
        saveSession(`local-jwt-${cachedAccount.id}`, localUser);
        return localUser;
      }

      if (backendRejected401) {
        throw new Error(backend401Message || 'Invalid email or password.');
      }

      // Last resort: Supabase direct (if Supabase URL is active)
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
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
        saveStoredAccount({
          id: hydrated.id,
          name: hydrated.name,
          email: hydrated.email,
          phone: hydrated.phone,
          role: hydrated.role,
          passwordHash,
          created_at: hydrated.created_at,
          doctor: hydrated.doctor,
        });
        saveSession(accessToken, hydrated);
        return hydrated;
      } catch (supaErr: any) {
        const msg = supaErr?.message || '';
        if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
          throw new Error('Authentication server is currently unreachable. Please try again in a moment.');
        }
        throw new Error(msg || 'Invalid email or password.');
      }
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
    const normalizedEmail = email.toLowerCase().trim();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const safeRole: UserRole = role === 'DOCTOR' ? 'DOCTOR' : 'PATIENT';
    const passwordHash = await hashPasswordClient(password);

    try {
      try {
        const res = await api.post<{ success: boolean; token: string; user: User }>(
          '/auth/register',
          {
            name: cleanName,
            email: normalizedEmail,
            phone: cleanPhone,
            password,
            role: safeRole,
            ...(extraData || {}),
          },
          { timeout: 35000 } as any
        );
        if (res.data?.success && res.data.token) {
          const newUser = buildUser(res.data.user, safeRole);
          saveStoredAccount({
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            phone: newUser.phone,
            role: safeRole,
            passwordHash,
            created_at: newUser.created_at,
            doctor: newUser.doctor,
            extraData,
          });
          saveSession(res.data.token, newUser);
          return newUser;
        }
      } catch (backendErr: any) {
        const status = backendErr?.response?.status;
        if (status === 409 || status === 400 || status === 403 || status === 503) {
          throw new Error(backendErr.response.data?.message || 'Registration failed.');
        }
        console.warn('[Auth] Backend register unavailable, saving locally:', backendErr?.message);
      }

      // Check duplicate in local account store if backend was unreachable
      if (findStoredAccount(normalizedEmail)) {
        throw new Error('An account with this email already exists. Please sign in.');
      }

      const localId = `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const now = new Date().toISOString();
      const doctorProfile =
        safeRole === 'DOCTOR'
          ? {
              id: localId,
              user_id: localId,
              hospital_id: 'hosp-01',
              department_id: 'dept-01',
              specialization: extraData?.specialization || 'General Physician',
              qualification: extraData?.qualification || 'MBBS',
              average_consultation_time: Number(extraData?.average_consultation_time) || 10,
              available: true,
              created_at: now,
              user_name: cleanName,
              user_email: normalizedEmail,
              user_phone: cleanPhone,
              department_name: extraData?.department_name || 'General Medicine',
              hospital_name: extraData?.hospital_name || 'City Care Hospital',
            }
          : undefined;

      const localUser: User = {
        id: localId,
        name: cleanName,
        email: normalizedEmail,
        phone: cleanPhone,
        role: safeRole,
        created_at: now,
        ...(doctorProfile ? { doctor: doctorProfile } : {}),
      };

      saveStoredAccount({
        id: localId,
        name: cleanName,
        email: normalizedEmail,
        phone: cleanPhone,
        role: safeRole,
        passwordHash,
        created_at: now,
        doctor: doctorProfile,
        extraData,
      });

      saveSession(`local-jwt-${localId}`, localUser);
      return localUser;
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
    if (t && !t.startsWith('local-jwt-')) {
      const hydrated = await hydrateFromBackend(t);
      if (hydrated) {
        updateCurrentUser(hydrated);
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
        updateCurrentUser,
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
