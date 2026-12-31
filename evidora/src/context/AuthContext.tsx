import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as authService from '../services/authService';
import { supabase } from '../lib/supabase';
import { BackendMode, UserProfile } from '../types/models';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  backendMode: BackendMode;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (params: { fullName: string; email: string; phone: string; password: string }) => Promise<void>;
  signInDemo: () => Promise<void>;
  resetPassword: (email: string) => Promise<string>;
  updateUserProfile: (
    updates: Partial<
      Pick<
        UserProfile,
        | 'fullName'
        | 'phone'
        | 'city'
        | 'country'
        | 'xpPoints'
        | 'streakDays'
        | 'dailyTipEnabled'
        | 'quizReminderEnabled'
        | 'evidenceReminderEnabled'
      >
    >
  ) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const backendMode = authService.getBackendMode();

  const refreshUser = useCallback(async () => {
    try {
      const restored = await authService.restoreSession();
      setUser(restored);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const restored = await authService.restoreSession();
        if (active) setUser(restored);
      } finally {
        if (active) setLoading(false);
      }
    })();

    if (supabase) {
      const { data } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!session) {
          if (active) setUser(null);
        } else {
          const restored = await authService.restoreSession();
          if (active) setUser(restored);
        }
      });
      return () => {
        active = false;
        data.subscription.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const profile = await authService.signIn(email, password);
    setUser(profile);
  }, []);

  const signUp = useCallback(
    async (params: { fullName: string; email: string; phone: string; password: string }) => {
      const profile = await authService.signUp(params);
      setUser(profile);
    },
    []
  );

  const signInDemo = useCallback(async () => {
    const profile = await authService.signInDemoLocal();
    setUser(profile);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    return authService.requestPasswordReset(email);
  }, []);

  const updateUserProfile = useCallback(
    async (
      updates: Parameters<AuthContextValue['updateUserProfile']>[0]
    ) => {
      if (!user) return;
      const updated = await authService.updateProfile(user.id, updates);
      setUser(updated);
    },
    [user]
  );

  const signOut = useCallback(async () => {
    await authService.signOut();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        backendMode,
        signIn,
        signUp,
        signInDemo,
        resetPassword,
        updateUserProfile,
        signOut,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
