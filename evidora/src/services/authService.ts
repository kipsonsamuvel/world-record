import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { sha256Text } from '../lib/crypto';
import { generateId } from '../lib/format';
import { BackendMode, UserProfile } from '../types/models';

const LOCAL_USERS_KEY = '@evidora_local_users_v1';
const LOCAL_SESSION_KEY = '@evidora_local_session_v1';

interface LocalUserRecord {
  profile: UserProfile;
  passwordHash: string;
}

export const getBackendMode = (): BackendMode =>
  isSupabaseConfigured && supabase ? 'supabase' : 'local';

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
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function restoreSession(): Promise<UserProfile | null> {
  if (supabase) {
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session?.user) return null;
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
      phone: '',
      city: '',
      country: 'India',
      xpPoints: 0,
      streakDays: 1,
      dailyTipEnabled: true,
      quizReminderEnabled: true,
      evidenceReminderEnabled: true,
      createdAt: user.created_at,
    };
  }

  const userId = await getLocalSessionUserId();
  if (!userId) return null;
  const users = await loadLocalUsers();
  return users.find((u) => u.profile.id === userId)?.profile ?? null;
}

export async function signUp(params: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}): Promise<UserProfile> {
  const email = params.email.trim().toLowerCase();

  if (supabase) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: params.password,
      options: {
        data: { full_name: params.fullName.trim(), phone: params.phone.trim() },
      },
    });
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Account creation failed. Please try again.');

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
      createdAt: new Date().toISOString(),
    };

    await supabase.from('profiles').upsert({
      id: profile.id,
      email: profile.email,
      full_name: profile.fullName,
      phone: profile.phone,
    });
    return profile;
  }

  const users = await loadLocalUsers();
  if (users.some((u) => u.profile.email === email)) {
    throw new Error('An account with this email already exists.');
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
    createdAt: new Date().toISOString(),
  };

  users.push({ profile, passwordHash });
  await saveLocalUsers(users);
  await setLocalSessionUserId(profile.id);
  return profile;
}

export async function signIn(emailInput: string, password: string): Promise<UserProfile> {
  const email = emailInput.trim().toLowerCase();

  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Unable to sign in. Check your credentials.');
    const restored = await restoreSession();
    if (!restored) throw new Error('Could not load user profile.');
    return restored;
  }

  const users = await loadLocalUsers();
  const match = users.find((u) => u.profile.email === email);
  if (!match) {
    throw new Error('No account found for this email. Please register first.');
  }
  const passwordHash = await sha256Text(`evidora-salt::${email}::${password}`);
  if (match.passwordHash !== passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }

  await setLocalSessionUserId(match.profile.id);
  return match.profile;
}

export async function signInDemoLocal(): Promise<UserProfile> {
  const demoEmail = 'citizen.demo@evidora.app';
  const users = await loadLocalUsers();
  const existing = users.find((u) => u.profile.email === demoEmail);
  if (existing) {
    await setLocalSessionUserId(existing.profile.id);
    return existing.profile;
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
    if (error) throw new Error(error.message);
    return 'Password reset instructions have been sent to your email address.';
  }
  const users = await loadLocalUsers();
  const exists = users.some((u) => u.profile.email === email);
  if (!exists) {
    throw new Error('No local account matches that email address.');
  }
  return 'In Local Mode, password resets via email require a live Supabase project. You can create a new local account or connect Supabase in Settings.';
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
      | 'xpPoints'
      | 'streakDays'
      | 'dailyTipEnabled'
      | 'quizReminderEnabled'
      | 'evidenceReminderEnabled'
    >
  >
): Promise<UserProfile> {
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
    if (error) throw new Error(error.message);
    return mapSupabaseProfile(data);
  }

  const users = await loadLocalUsers();
  const idx = users.findIndex((u) => u.profile.id === userId);
  if (idx === -1) throw new Error('User profile not found.');
  users[idx].profile = { ...users[idx].profile, ...updates };
  await saveLocalUsers(users);
  return users[idx].profile;
}

export async function signOut(): Promise<void> {
  if (supabase) {
    await supabase.auth.signOut();
    return;
  }
  await setLocalSessionUserId(null);
}
