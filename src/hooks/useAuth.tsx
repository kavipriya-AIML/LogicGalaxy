import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useAuth as useClerkAuth } from '@clerk/react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, setAuthPersistence, supabase } from '../services/supabaseClient';
import { authApiRequest } from '../services/authApi';
import { getStudentDashboardState, type StudentDashboardState } from '../services/dataService';

const CLERK_PUBLISHABLE_KEY = (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined)?.trim() || '';
const CLERK_SYNC_URL = (import.meta.env.VITE_CLERK_SYNC_URL as string | undefined)?.replace(/\/+$/, '') || '';
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isClerkConfigured = Boolean(CLERK_PUBLISHABLE_KEY);

interface AuthContextValue {
  loading: boolean;
  user: User | null;
  session: Session | null;
  isSessionVerified: boolean;
  isSandboxMode: boolean;
  isSupabaseConfigured: boolean;
  dashboard: StudentDashboardState | null;
  dashboardError: string | null;
  refreshDashboard: () => Promise<void>;
  completeAuthenticatedSession: (params: {
    accessToken: string;
    refreshToken: string;
    rememberMe: boolean;
  }) => Promise<StudentDashboardState | null>;
  markVerifiedFromSignup: (displayName?: string) => Promise<StudentDashboardState | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function checkServerSessionVerified(): Promise<boolean> {
  try {
    const data = await authApiRequest<{ verified?: boolean }>('/session-status', {
      method: 'GET',
      requireAuth: true,
    });
    return data.verified === true;
  } catch {
    return false;
  }
}

function ClerkAuthProvider({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn, userId: clerkUserId, getToken, signOut: clerkSignOut } = useClerkAuth();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [isSessionVerified, setIsSessionVerified] = useState(false);
  const [dashboard, setDashboard] = useState<StudentDashboardState | null>(null);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const syncedClerkIdRef = useRef<string | null>(null);
  const loadVersion = useRef(0);

  const loadDashboard = useCallback(async (uid: string): Promise<StudentDashboardState | null> => {
    const version = ++loadVersion.current;
    setDashboardError(null);
    try {
      const state = await getStudentDashboardState(uid, false);
      if (version === loadVersion.current) {
        setDashboard(state);
        return state;
      }
      return null;
    } catch (err) {
      console.error('Failed to load student dashboard:', err);
      if (version === loadVersion.current) {
        setDashboardError('Your progress could not be loaded. Please try again.');
      }
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;

    if (!isLoaded) {
      setLoading(true);
      return;
    }

    if (!isSignedIn || !clerkUserId) {
      syncedClerkIdRef.current = null;
      ++loadVersion.current;
      setSession(null);
      setIsSessionVerified(false);
      setDashboard(null);
      setDashboardError(null);
      if (supabase) {
        void supabase.auth.signOut().catch(() => undefined);
      }
      setLoading(false);
      return;
    }

    if (syncedClerkIdRef.current === clerkUserId && session && isSessionVerified) {
      setLoading(false);
      return;
    }

    const syncClerkSession = async () => {
      setLoading(true);
      setDashboardError(null);
      try {
        // Restore existing valid Supabase session directly across page refreshes without redundant re-sync
        if (supabase) {
          const { data: existing } = await supabase.auth.getSession();
          const expMs = (existing.session?.expires_at ?? 0) * 1000;
          if (
            existing.session?.user &&
            existing.session.access_token &&
            expMs > Date.now() + 60_000
          ) {
            if (!active) return;
            syncedClerkIdRef.current = clerkUserId;
            setSession(existing.session);
            setIsSessionVerified(true);
            await loadDashboard(existing.session.user.id);
            if (active) setLoading(false);
            return;
          }
        }

        if (!CLERK_SYNC_URL) {
          throw new Error('Clerk sync service is not configured yet (VITE_CLERK_SYNC_URL).');
        }
        const clerkToken = await getToken();
        if (!clerkToken) {
          throw new Error('Could not retrieve your Clerk session token. Please sign in again.');
        }

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${clerkToken}`,
        };
        if (SUPABASE_ANON_KEY) {
          headers.apikey = SUPABASE_ANON_KEY;
        }

        const resp = await fetch(CLERK_SYNC_URL, {
          method: 'POST',
          headers,
        });
        const data = (await resp.json().catch(() => ({}))) as {
          accessToken?: string;
          refreshToken?: string;
          userId?: string;
          error?: string;
        };
        if (!resp.ok || !data.accessToken || !data.refreshToken) {
          throw new Error(data.error || 'Failed to sync your student account with Supabase.');
        }

        if (!supabase) {
          throw new Error('Supabase client is not configured.');
        }

        const { data: supaData, error: setErr } = await supabase.auth.setSession({
          access_token: data.accessToken,
          refresh_token: data.refreshToken,
        });
        if (setErr || !supaData.session?.user) {
          throw new Error(setErr?.message || 'Could not establish verified database session.');
        }

        if (!active) return;
        syncedClerkIdRef.current = clerkUserId;
        setSession(supaData.session);
        setIsSessionVerified(true);
        await loadDashboard(supaData.session.user.id);
      } catch (err) {
        if (!active) return;
        console.error('Clerk session sync error:', err);
        syncedClerkIdRef.current = null;
        setSession(null);
        setIsSessionVerified(false);
        setDashboard(null);
        setDashboardError(err instanceof Error ? err.message : 'Unable to sync your session.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void syncClerkSession();

    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn, clerkUserId, getToken, loadDashboard, session, isSessionVerified]);

  const refreshDashboard = useCallback(async () => {
    if (session?.user && isSessionVerified) {
      await loadDashboard(session.user.id);
    }
  }, [session, isSessionVerified, loadDashboard]);

  const completeAuthenticatedSession = useCallback(async () => {
    return dashboard;
  }, [dashboard]);

  const markVerifiedFromSignup = useCallback(async () => {
    return dashboard;
  }, [dashboard]);

  const signOut = useCallback(async () => {
    ++loadVersion.current;
    syncedClerkIdRef.current = null;
    try {
      if (session?.access_token) {
        await authApiRequest('/logout', { method: 'POST', requireAuth: true }).catch(() => undefined);
      }
    } finally {
      setSession(null);
      setIsSessionVerified(false);
      setDashboard(null);
      setDashboardError(null);
      if (supabase) {
        await supabase.auth.signOut().catch(() => undefined);
      }
      await clerkSignOut().catch(() => undefined);
    }
  }, [session, clerkSignOut]);

  return (
    <AuthContext.Provider
      value={{
        loading,
        user: session?.user ?? null,
        session,
        isSessionVerified,
        isSandboxMode: false,
        isSupabaseConfigured,
        dashboard,
        dashboardError,
        refreshDashboard,
        completeAuthenticatedSession,
        markVerifiedFromSignup,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

function SupabaseAuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [isSessionVerified, setIsSessionVerified] = useState(false);
  const [dashboard, setDashboard] = useState<StudentDashboardState | null>(null);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const loadVersion = useRef(0);

  const loadDashboard = useCallback(async (uid: string): Promise<StudentDashboardState | null> => {
    const version = ++loadVersion.current;
    setDashboardError(null);
    try {
      const state = await getStudentDashboardState(uid, false);
      if (version === loadVersion.current) {
        setDashboard(state);
        return state;
      }
      return null;
    } catch (err) {
      console.error('Failed to load student dashboard:', err);
      if (version === loadVersion.current) {
        setDashboardError('Your progress could not be loaded. Please try again.');
      }
      return null;
    }
  }, []);

  const syncVerifiedSession = useCallback(
    async (nextSession: Session | null) => {
      if (!nextSession?.user || !nextSession.access_token) {
        ++loadVersion.current;
        setSession(null);
        setIsSessionVerified(false);
        setDashboard(null);
        setDashboardError(null);
        setLoading(false);
        return;
      }

      setSession(nextSession);
      const verified = await checkServerSessionVerified();
      if (!verified) {
        ++loadVersion.current;
        setIsSessionVerified(false);
        setDashboard(null);
        setLoading(false);
        return;
      }

      setIsSessionVerified(true);
      await loadDashboard(nextSession.user.id);
      setLoading(false);
    },
    [loadDashboard]
  );

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    let handledEvent = false;

    if (isSupabaseConfigured && supabase) {
      const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
        if (!active) return;
        handledEvent = true;
        void syncVerifiedSession(nextSession);
      });
      unsubscribe = () => listener.subscription.unsubscribe();

      void supabase.auth
        .getSession()
        .then(({ data, error }) => {
          if (!active || handledEvent) return;
          if (error) console.error('Failed to restore session:', error);
          void syncVerifiedSession(data.session);
        })
        .catch((err) => {
          if (!active || handledEvent) return;
          console.error('Failed to restore session:', err);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }

    return () => {
      active = false;
      ++loadVersion.current;
      unsubscribe?.();
    };
  }, [syncVerifiedSession]);

  const completeAuthenticatedSession = useCallback(
    async (params: {
      accessToken: string;
      refreshToken: string;
      rememberMe: boolean;
    }): Promise<StudentDashboardState | null> => {
      if (!supabase) throw new Error('Supabase is not configured.');
      setAuthPersistence(params.rememberMe);
      const { data, error } = await supabase.auth.setSession({
        access_token: params.accessToken,
        refresh_token: params.refreshToken,
      });
      if (error || !data.session?.user) {
        throw new Error(error?.message ?? 'Could not establish verified session.');
      }
      setSession(data.session);
      setIsSessionVerified(true);
      return loadDashboard(data.session.user.id);
    },
    [loadDashboard]
  );

  const markVerifiedFromSignup = useCallback(
    async (displayName?: string): Promise<StudentDashboardState | null> => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { data } = await supabase.auth.getSession();
      const activeSession = data.session;
      if (!activeSession?.user || !activeSession.access_token) {
        throw new Error('Could not find confirmed signup session.');
      }
      await authApiRequest('/complete-signup-verification', {
        method: 'POST',
        requireAuth: true,
        body: { displayName, rememberMe: true },
      });
      setSession(activeSession);
      setIsSessionVerified(true);
      return loadDashboard(activeSession.user.id);
    },
    [loadDashboard]
  );

  const refreshDashboard = useCallback(async () => {
    if (session?.user && isSessionVerified) {
      await loadDashboard(session.user.id);
    }
  }, [session, isSessionVerified, loadDashboard]);

  const signOut = useCallback(async () => {
    ++loadVersion.current;
    try {
      if (session?.access_token) {
        await authApiRequest('/logout', { method: 'POST', requireAuth: true }).catch(() => undefined);
      }
    } finally {
      setSession(null);
      setIsSessionVerified(false);
      setDashboard(null);
      setDashboardError(null);
      if (supabase) {
        await supabase.auth.signOut().catch(() => undefined);
      }
    }
  }, [session]);

  return (
    <AuthContext.Provider
      value={{
        loading,
        user: session?.user ?? null,
        session,
        isSessionVerified,
        isSandboxMode: false,
        isSupabaseConfigured,
        dashboard,
        dashboardError,
        refreshDashboard,
        completeAuthenticatedSession,
        markVerifiedFromSignup,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return isClerkConfigured ? (
    <ClerkAuthProvider>{children}</ClerkAuthProvider>
  ) : (
    <SupabaseAuthProvider>{children}</SupabaseAuthProvider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
