import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as authService from '../services/authService';
import { supabase } from '../lib/supabase';
import { AuthStackParamList, BackendMode, UserProfile } from '../types/models';

interface AuthContextValue {
  user: UserProfile | null;
  isGuest: boolean;
  loading: boolean;
  backendMode: BackendMode;
  authInitialRoute: keyof AuthStackParamList;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (params: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<authService.SignUpResult>;
  signInDemo: () => Promise<void>;
  enterGuestMode: () => Promise<void>;
  exitGuestToAuth: (route?: keyof AuthStackParamList) => Promise<void>;
  resetPassword: (email: string) => Promise<string>;
  updateUserProfile: (
    updates: Partial<
      Pick<
        UserProfile,
        | 'fullName'
        | 'phone'
        | 'city'
        | 'country'
        | 'avatarUri'
        | 'language'
        | 'xpPoints'
        | 'streakDays'
        | 'dailyTipEnabled'
        | 'quizReminderEnabled'
        | 'evidenceReminderEnabled'
      >
    >
  ) => Promise<void>;
  deleteAccount: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authInitialRoute, setAuthInitialRoute] =
    useState<keyof AuthStackParamList>('Onboarding');
  const backendMode = authService.getBackendMode();
  const isGuest = Boolean(user?.isGuest);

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
          // Do not wipe an active Guest Learning Mode session when Supabase emits no session
          if (active) {
            setUser((prev) => (prev?.isGuest ? prev : null));
          }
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
      const result = await authService.signUp(params);
      if (result.profile) {
        setUser(result.profile);
      }
      return result;
    },
    []
  );

  const signInDemo = useCallback(async () => {
    const profile = await authService.signInDemoLocal();
    setUser(profile);
  }, []);

  const enterGuestMode = useCallback(async () => {
    const guest = await authService.enterGuestMode();
    setUser(guest);
  }, []);

  const exitGuestToAuth = useCallback(async (route: keyof AuthStackParamList = 'Login') => {
    setAuthInitialRoute(route);
    await authService.signOut();
    setUser(null);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    return authService.requestPasswordReset(email);
  }, []);

  const updateUserProfile = useCallback(
    async (updates: Parameters<AuthContextValue['updateUserProfile']>[0]) => {
      if (!user) return;
      const updated = await authService.updateProfile(user.id, updates);
      setUser(updated);
    },
    [user]
  );

  const signOut = useCallback(async () => {
    setAuthInitialRoute('Login');
    await authService.signOut();
    setUser(null);
  }, []);

  const deleteAccount = useCallback(async () => {
    if (!user) return;
    setAuthInitialRoute('Login');
    await authService.deleteAccountData(user.id);
    setUser(null);
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isGuest,
        loading,
        backendMode,
        authInitialRoute,
        signIn,
        signUp,
        signInDemo,
        enterGuestMode,
        exitGuestToAuth,
        resetPassword,
        updateUserProfile,
        deleteAccount,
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
