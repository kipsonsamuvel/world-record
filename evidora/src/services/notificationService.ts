import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { supabase } from '../lib/supabase';
import { generateId } from '../lib/format';
import { AppNotification } from '../types/models';

const CHANNEL_ID = 'evidora-reminders';
const notifKey = (userId: string) => `@evidora_notifs_v1_${userId}`;

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
} catch {
  // Ignore on unsupported runtimes
}

export async function getNotificationPermissionStatus(): Promise<
  'granted' | 'denied' | 'undetermined' | 'unsupported'
> {
  if (Platform.OS === 'web') return 'unsupported';
  try {
    const res = await Notifications.getPermissionsAsync();
    return res.status;
  } catch {
    return 'unsupported';
  }
}

export async function configureNotificationChannel(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'EVIDORA Legal Reminders',
        importance: Notifications.AndroidImportance.DEFAULT,
        vibrationPattern: [0, 200, 150, 200],
        lightColor: '#1D4ED8',
      });
    }
    const existing = await Notifications.getPermissionsAsync();
    if (existing.status === 'granted') return true;
    const requested = await Notifications.requestPermissionsAsync();
    return requested.status === 'granted';
  } catch {
    return false;
  }
}

export async function scheduleLocalReminder(params: {
  title: string;
  body: string;
  secondsFromNow: number;
}): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const granted = await configureNotificationChannel();
    if (!granted) return false;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: params.title,
        body: params.body,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: Math.max(2, Math.floor(params.secondsFromNow)),
        repeats: false,
        channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
      },
    });
    return true;
  } catch {
    return false;
  }
}

function defaultWelcomeNotifications(): AppNotification[] {
  const now = Date.now();
  return [
    {
      id: generateId('ntf'),
      title: 'Welcome to EVIDORA',
      body: 'Start by exploring Legal Rights or recording your first preserved evidence note with SHA-256 integrity hashing.',
      type: 'system',
      isRead: false,
      createdAt: new Date(now - 10 * 60000).toISOString(),
    },
    {
      id: generateId('ntf'),
      title: 'Daily Fraud Awareness Tip',
      body: 'Never enter your UPI PIN or scan a QR code to receive money — a PIN always authorizes outgoing debit.',
      type: 'tip',
      isRead: false,
      createdAt: new Date(now - 3600000).toISOString(),
    },
    {
      id: generateId('ntf'),
      title: 'Quiz Reminder',
      body: 'Take the "Digital Evidence Fundamentals" quiz to boost your Legal Readiness Score.',
      type: 'quiz',
      isRead: true,
      createdAt: new Date(now - 86400000).toISOString(),
    },
  ];
}

export async function listNotifications(userId: string): Promise<AppNotification[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map((n) => ({
      id: String(n.id),
      title: String(n.title),
      body: String(n.body),
      type: String(n.type) as AppNotification['type'],
      isRead: Boolean(n.is_read),
      createdAt: String(n.created_at),
    }));
  }

  const raw = await AsyncStorage.getItem(notifKey(userId));
  if (raw) return JSON.parse(raw) as AppNotification[];
  const seeded = defaultWelcomeNotifications();
  await AsyncStorage.setItem(notifKey(userId), JSON.stringify(seeded));
  return seeded;
}

export async function addNotification(
  userId: string,
  title: string,
  body: string,
  type: AppNotification['type']
): Promise<AppNotification> {
  const now = new Date().toISOString();
  if (supabase) {
    const { data, error } = await supabase
      .from('notifications')
      .insert({ user_id: userId, title, body, type, is_read: false })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return {
      id: String(data.id),
      title: String(data.title),
      body: String(data.body),
      type,
      isRead: false,
      createdAt: String(data.created_at),
    };
  }

  const item: AppNotification = { id: generateId('ntf'), title, body, type, isRead: false, createdAt: now };
  const existing = await listNotifications(userId);
  await AsyncStorage.setItem(notifKey(userId), JSON.stringify([item, ...existing].slice(0, 50)));
  return item;
}

export async function markNotificationRead(userId: string, notifId: string): Promise<void> {
  if (supabase) {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notifId)
      .eq('user_id', userId);
    return;
  }
  const existing = await listNotifications(userId);
  const next = existing.map((n) => (n.id === notifId ? { ...n, isRead: true } : n));
  await AsyncStorage.setItem(notifKey(userId), JSON.stringify(next));
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  if (supabase) {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);
    return;
  }
  const existing = await listNotifications(userId);
  const next = existing.map((n) => ({ ...n, isRead: true }));
  await AsyncStorage.setItem(notifKey(userId), JSON.stringify(next));
}
