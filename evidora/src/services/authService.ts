import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { sha256Text } from '../lib/crypto';
import { generateId } from '../lib/format';
import { BackendMode, UserProfile } from '../types/models';

const LOCAL_USERS_KEY = '@evidora_local_users_v1';
const LOCAL_SESSION_KEY = '@evidora_local_session_v1';
export const GUEST_USER_ID = 'usr-guest-evidora';

interface LocalUserRecord {
  profile: UserProfile;
  passwordHash: string;
}

export interface SignUpResult {
  profile: UserProfile | null;
  needsEmailConfirmation: boolean;
  message?: string;
}

export const getBackendMode = (): BackendMode =>
  isSupabaseConfigured && supabase ? 'supabase' : 'local';

/**
 * Converts raw Supabase / network auth errors into clear, user-friendly guidance.
 */
export function formatAuthError(rawMessage: string): string {
  const msg = rawMessage.toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please check your details and try again.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Your email address is not confirmed yet. Please open the confirmation link sent to your inbox.';
  }
  if (msg.includes('user already registered') || msg.includes('already exists')) {
    return 'An account with this email already exists. Try signing in or resetting your password.';
  }
  if (msg.includes('password should be at least')) {
    return 'Password is too weak. Use at least 8 characters with an uppercase letter and a number.';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests') || msg.includes('security purposes')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (msg.includes('network') || msg.includes('failed to fetch') || msg.includes('fetch failed')) {
    return 'Unable to reach the authentication server. Check your internet connection and try again.';
  }
  if (msg.includes('invalid email') || msg.includes('unable to validate email')) {
    return 'Please enter a valid email address.';
  }
  return rawMessage || 'Authentication failed. Please try again.';
}

export function buildGuestProfile(): UserProfile {
  return {
    id: GUEST_USER_ID,
    email: 'guest@evidora.app',
    fullName: 'Guest Learner',
    phone: '',
    city: '',
    country: 'India',
    xpPoints: 0,
    streakDays: 1,
    dailyTipEnabled: true,
    quizReminderEnabled: true,
    evidenceReminderEnabled: false,
    isGuest: true,
    createdAt: new Date().toISOString(),
  };
}

async function loadLocalUsers(): Promise<LocalUserRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_USERS_KEY);
    return raw ? (JSON.parse(raw) as LocalUserRecord[]) : [];
  } catch {
    return [];
  }
}

async function saveLocalUsers(users: LocalUserRecord[]): Promise<void> {
  await AsyncStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

async function setLocalSessionUserId(userId: string | null): Promise<void> {
  if (Platform.OS === 'web') {
    if (userId) await AsyncStorage.setItem(LOCAL_SESSION_KEY, userId);
    else await AsyncStorage.removeItem(LOCAL_SESSION_KEY);
    return;
  }
  try {
    if (userId) await SecureStore.setItemAsync(LOCAL_SESSION_KEY, userId);
    else await SecureStore.deleteItemAsync(LOCAL_SESSION_KEY);
  } catch {
    if (userId) await AsyncStorage.setItem(LOCAL_SESSION_KEY, userId);
    else await AsyncStorage.removeItem(LOCAL_SESSION_KEY);
  }
}

async function getLocalSessionUserId(): Promise<string | null> {
  if (Platform.OS === 'web') return AsyncStorage.getItem(LOCAL_SESSION_KEY);
  try {
    const id = await SecureStore.getItemAsync(LOCAL_SESSION_KEY);
    return id ?? AsyncStorage.getItem(LOCAL_SESSION_KEY);
  } catch {
    return AsyncStorage.getItem(LOCAL_SESSION_KEY);
  }
}

function mapSupabaseProfile(row: Record<string, unknown>, fallbackEmail = ''): UserProfile {
  return {
    id: String(row.id ?? ''),
    email: String(row.email ?? fallbackEmail),
    fullName: String(row.full_name ?? ''),
    phone: String(row.phone ?? ''),
    city: String(row.city ?? ''),
    country: String(row.country ?? 'India'),
    xpPoints: Number(row.xp_points ?? 0),
    streakDays: Number(row.streak_days ?? 1),
    dailyTipEnabled: Boolean(row.daily_tip_enabled ?? true),
    quizReminderEnabled: Boolean(row.quiz_reminder_enabled ?? true),
    evidenceReminderEnabled: Boolean(row.evidence_reminder_enabled ?? true),
    isGuest: false,
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function restoreSession(): Promise<UserProfile | null> {
  if (supabase) {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (!error && data.session?.user) {
        const user = data.session.user;
        const { data: profileRow } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (profileRow) return mapSupabaseProfile(profileRow, user.email ?? '');
        return {
          id: user.id,
          email: user.email ?? '',
          fullName: String(user.user_metadata?.full_name ?? user.email?.split('@')[0] ?? 'User'),
          phone: String(user.user_metadata?.phone ?? ''),
          city: '',
          country: 'India',
          xpPoints: 0,
          streakDays: 1,
          dailyTipEnabled: true,
          quizReminderEnabled: true,
          evidenceReminderEnabled: true,
          isGuest: false,
          createdAt: user.created_at,
        };
      }
    } catch {
      // Fall through to check guest mode flag if Supabase session restore fails offline
    }

    const storedLocalId = await getLocalSessionUserId();
    if (storedLocalId === GUEST_USER_ID) {
      return buildGuestProfile();
    }
    return null;
  }

  const userId = await getLocalSessionUserId();
  if (!userId) return null;
  if (userId === GUEST_USER_ID) return buildGuestProfile();
  const users = await loadLocalUsers();
  return users.find((u) => u.profile.id === userId)?.profile ?? null;
}

export async function enterGuestMode(): Promise<UserProfile> {
  const guest = buildGuestProfile();
  await setLocalSessionUserId(GUEST_USER_ID);
  return guest;
}

export async function signUp(params: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}): Promise<SignUpResult> {
  const email = params.email.trim().toLowerCase();

  if (supabase) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: params.password,
      options: {
        data: { full_name: params.fullName.trim(), phone: params.phone.trim() },
      },
    });
    if (error) throw new Error(formatAuthError(error.message));
    if (!data.user) {
      throw new Error('Account creation failed. Please try again.');
    }

    // Clear any leftover guest session token
    await setLocalSessionUserId(null);

    // Supabase returns session=null when email confirmation is enabled
    if (!data.session) {
      return {
        profile: null,
        needsEmailConfirmation: true,
        message:
          'Account created! Please check your email inbox and click the verification link before signing in.',
      };
    }

    const profile: UserProfile = {
      id: data.user.id,
      email,
      fullName: params.fullName.trim(),
      phone: params.phone.trim(),
      city: '',
      country: 'India',
      xpPoints: 0,
      streakDays: 1,
      dailyTipEnabled: true,
      quizReminderEnabled: true,
      evidenceReminderEnabled: true,
      isGuest: false,
      createdAt: new Date().toISOString(),
    };

    await supabase.from('profiles').upsert({
      id: profile.id,
      email: profile.email,
      full_name: profile.fullName,
      phone: profile.phone,
    });

    return { profile, needsEmailConfirmation: false };
  }

  const users = await loadLocalUsers();
  if (users.some((u) => u.profile.email === email)) {
    throw new Error('An account with this email already exists. Try signing in instead.');
  }

  const passwordHash = await sha256Text(`evidora-salt::${email}::${params.password}`);
  const profile: UserProfile = {
    id: generateId('usr'),
    email,
    fullName: params.fullName.trim(),
    phone: params.phone.trim(),
    city: '',
    country: 'India',
    xpPoints: 25,
    streakDays: 1,
    dailyTipEnabled: true,
    quizReminderEnabled: true,
    evidenceReminderEnabled: true,
    isGuest: false,
    createdAt: new Date().toISOString(),
  };

  users.push({ profile, passwordHash });
  await saveLocalUsers(users);
  await setLocalSessionUserId(profile.id);
  return { profile, needsEmailConfirmation: false };
}

export async function signIn(emailInput: string, password: string): Promise<UserProfile> {
  const email = emailInput.trim().toLowerCase();

  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(formatAuthError(error.message));
    if (!data.user) throw new Error('Unable to sign in. Please check your credentials.');
    await setLocalSessionUserId(null);
    const restored = await restoreSession();
    if (!restored) throw new Error('Could not load user profile. Please try again.');
    return restored;
  }

  const users = await loadLocalUsers();
  const match = users.find((u) => u.profile.email === email);
  if (!match) {
    throw new Error('No account found for this email address. Please create an account first.');
  }
  const passwordHash = await sha256Text(`evidora-salt::${email}::${password}`);
  if (match.passwordHash !== passwordHash) {
    throw new Error('Incorrect password. Please double-check and try again.');
  }

  await setLocalSessionUserId(match.profile.id);
  return { ...match.profile, isGuest: false };
}

export async function signInDemoLocal(): Promise<UserProfile> {
  const demoEmail = 'citizen.demo@evidora.app';
  const users = await loadLocalUsers();
  const existing = users.find((u) => u.profile.email === demoEmail);
  if (existing) {
    await setLocalSessionUserId(existing.profile.id);
    return { ...existing.profile, isGuest: false };
  }
  const profile: UserProfile = {
    id: 'usr-demo-evidora',
    email: demoEmail,
    fullName: 'Aarav Sharma',
    phone: '+91 98765 43210',
    city: 'Bengaluru',
    country: 'India',
    xpPoints: 180,
    streakDays: 3,
    dailyTipEnabled: true,
    quizReminderEnabled: true,
    evidenceReminderEnabled: true,
    isGuest: false,
    createdAt: new Date().toISOString(),
  };
  const passwordHash = await sha256Text(`evidora-salt::${demoEmail}::Demo1234`);
  users.push({ profile, passwordHash });
  await saveLocalUsers(users);
  await setLocalSessionUserId(profile.id);
  return profile;
}

export async function requestPasswordReset(emailInput: string): Promise<string> {
  const email = emailInput.trim().toLowerCase();
  if (supabase) {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw new Error(formatAuthError(error.message));
    return `If an account exists for ${email}, password reset instructions have been sent to your inbox.`;
  }
  const users = await loadLocalUsers();
  const exists = users.some((u) => u.profile.email === email);
  if (!exists) {
    throw new Error('No local account matches that email address. Please verify the spelling or register.');
  }
  return 'In Local Mode, password reset emails require a live Supabase connection. Add your Supabase keys in .env (see Settings → Database & Storage) to send real recovery emails.';
}

export async function updateProfile(
  userId: string,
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
): Promise<UserProfile> {
  if (userId === GUEST_USER_ID) {
    return { ...buildGuestProfile(), ...updates };
  }

  if (supabase) {
    const payload: Record<string, unknown> = {};
    if (updates.fullName !== undefined) payload.full_name = updates.fullName;
    if (updates.phone !== undefined) payload.phone = updates.phone;
    if (updates.city !== undefined) payload.city = updates.city;
    if (updates.country !== undefined) payload.country = updates.country;
    if (updates.xpPoints !== undefined) payload.xp_points = updates.xpPoints;
    if (updates.streakDays !== undefined) payload.streak_days = updates.streakDays;
    if (updates.dailyTipEnabled !== undefined) payload.daily_tip_enabled = updates.dailyTipEnabled;
    if (updates.quizReminderEnabled !== undefined)
      payload.quiz_reminder_enabled = updates.quizReminderEnabled;
    if (updates.evidenceReminderEnabled !== undefined)
      payload.evidence_reminder_enabled = updates.evidenceReminderEnabled;

    const { data, error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', userId)
      .select('*')
      .single();
    if (error) throw new Error(formatAuthError(error.message));
    return mapSupabaseProfile(data);
  }

  const users = await loadLocalUsers();
  const idx = users.findIndex((u) => u.profile.id === userId);
  if (idx === -1) throw new Error('User profile not found.');
  users[idx].profile = { ...users[idx].profile, ...updates, isGuest: false };
  await saveLocalUsers(users);
  return users[idx].profile;
}

export async function signOut(): Promise<void> {
  const storedId = await getLocalSessionUserId();
  if (supabase && storedId !== GUEST_USER_ID) {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ensure local session still clears even if offline
    }
  }
  await setLocalSessionUserId(null);
}

export async function deleteAccountData(userId: string): Promise<void> {
  if (userId === GUEST_USER_ID) {
    await setLocalSessionUserId(null);
    return;
  }
  if (supabase) {
    await supabase.from('evidence_records').delete().eq('user_id', userId);
    await supabase.from('learning_progress').delete().eq('user_id', userId);
    await supabase.from('bookmarks').delete().eq('user_id', userId);
    await supabase.from('preservation_progress').delete().eq('user_id', userId);
    await supabase.from('quiz_attempts').delete().eq('user_id', userId);
    await supabase.from('activity_attempts').delete().eq('user_id', userId);
    await supabase.from('notifications').delete().eq('user_id', userId);
    await supabase.from('profiles').delete().eq('id', userId);
    await supabase.auth.signOut().catch(() => {});
  } else {
    const users = await loadLocalUsers();
    await saveLocalUsers(users.filter((u) => u.profile.id !== userId));
    await AsyncStorage.multiRemove([
      `@evidora_evidence_v1_${userId}`,
      `@evidora_learning_v1_${userId}`,
      `@evidora_notifs_v1_${userId}`,
    ]);
  }
  await setLocalSessionUserId(null);
}
