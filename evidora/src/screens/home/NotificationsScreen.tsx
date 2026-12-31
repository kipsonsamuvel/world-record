import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton, AppCard, EmptyState, ScreenHeader } from '../../components/ui';
import { useAppData } from '../../context/AppContext';
import { relativeTime } from '../../lib/format';
import {
  getNotificationPermissionStatus,
  scheduleLocalReminder,
} from '../../services/notificationService';
import { colors, radius, spacing } from '../../theme/theme';
import { AppNotification, RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

const ICON_MAP: Record<AppNotification['type'], { icon: keyof typeof Ionicons.glyphMap; bg: string; color: string }> = {
  tip: { icon: 'bulb-outline', bg: colors.sky100, color: colors.royal600 },
  reminder: { icon: 'alarm-outline', bg: colors.warningLight, color: colors.warning },
  evidence: { icon: 'shield-checkmark-outline', bg: colors.successLight, color: colors.success },
  quiz: { icon: 'trophy-outline', bg: '#E0E7FF', color: '#4338CA' },
  system: { icon: 'information-circle-outline', bg: colors.slate100, color: colors.slate700 },
};

export const NotificationsScreen: React.FC<Props> = ({ navigation }) => {
  const { notifications, unreadCount, markNotifRead, markAllNotifsRead, pushNotification } =
    useAppData();
  const [scheduling, setScheduling] = useState(false);
  const [permStatus, setPermStatus] = useState<string>('checking');

  React.useEffect(() => {
    getNotificationPermissionStatus().then(setPermStatus);
  }, []);

  const handleQuickReminder = async (label: string, body: string, seconds: number) => {
    setScheduling(true);
    try {
      const scheduled = await scheduleLocalReminder({
        title: `EVIDORA Reminder: ${label}`,
        body,
        secondsFromNow: seconds,
      });
      await pushNotification(label, body, 'reminder');
      Alert.alert(
        scheduled ? 'Reminder Scheduled' : 'Added to Inbox',
        scheduled
          ? 'A local notification has been scheduled on your device and logged in your inbox.'
          : 'Your reminder was saved to your in-app inbox. Enable notification permissions in Android settings for push banners.'
      );
    } finally {
      setScheduling(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread alert(s)` : 'All caught up'}
        onBack={() => navigation.goBack()}
        right={
          unreadCount > 0 ? (
            <TouchableOpacity onPress={markAllNotifsRead} style={styles.markAllBtn}>
              <Text style={styles.markAllText}>Mark all</Text>
            </TouchableOpacity>
          ) : null
        }
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        <AppCard style={styles.reminderCard}>
          <Text style={styles.remTitle}>Schedule a Quick Reminder</Text>
          <Text style={styles.remSub}>
            Permission status:{' '}
            <Text style={{ fontWeight: '700', color: colors.navy }}>
              {permStatus.toUpperCase()}
            </Text>
            {' • '}Test local reminders for unfinished lessons, quizzes, or follow-ups.
          </Text>
          <View style={styles.remActions}>
            <AppButton
              title="10s Test Alert"
              size="sm"
              loading={scheduling}
              icon="notifications-outline"
              onPress={() =>
                handleQuickReminder(
                  'Evidence Follow-up',
                  'Review your pending fraud evidence records and verify bank dispute deadlines.',
                  10
                )
              }
              style={{ flex: 1 }}
            />
            <AppButton
              title="Daily Safety Tip"
              size="sm"
              variant="secondary"
              loading={scheduling}
              icon="bulb-outline"
              onPress={() =>
                handleQuickReminder(
                  'Safety Check',
                  'Reminder: Keep original SMS headers and uncropped screenshots before blocking suspicious numbers.',
                  60
                )
              }
              style={{ flex: 1 }}
            />
          </View>
        </AppCard>

        {notifications.length === 0 ? (
          <EmptyState
            icon="notifications-off-outline"
            title="No notifications yet"
            subtitle="Alerts about your saved evidence, quizzes, and reminders will appear here."
          />
        ) : (
          notifications.map((n) => {
            const meta = ICON_MAP[n.type];
            return (
              <AppCard
                key={n.id}
                onPress={() => markNotifRead(n.id)}
                style={[styles.card, !n.isRead && styles.unreadCard]}
              >
                <View style={styles.row}>
                  <View style={[styles.iconBox, { backgroundColor: meta.bg }]}>
                    <Ionicons name={meta.icon} size={20} color={meta.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.titleRow}>
                      <Text style={[styles.title, !n.isRead && { color: colors.royal700 }]} numberOfLines={1}>
                        {n.title}
                      </Text>
                      {!n.isRead ? <View style={styles.dot} /> : null}
                    </View>
                    <Text style={styles.body}>{n.body}</Text>
                    <Text style={styles.time}>{relativeTime(n.createdAt)}</Text>
                  </View>
                </View>
              </AppCard>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  markAllBtn: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  markAllText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  reminderCard: { marginBottom: spacing.lg },
  remTitle: { fontSize: 15, fontWeight: '700', color: colors.navy950 },
  remSub: { fontSize: 12.5, color: colors.slate500, marginTop: 3, marginBottom: spacing.md, lineHeight: 18 },
  remActions: { flexDirection: 'row', gap: 10 },
  card: { marginBottom: spacing.sm },
  unreadCard: { borderColor: colors.sky300, backgroundColor: '#F8FBFF' },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 14, fontWeight: '700', color: colors.navy950, flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.royal600 },
  body: { fontSize: 12.5, color: colors.slate600, marginTop: 3, lineHeight: 18 },
  time: { fontSize: 11, color: colors.slate400, marginTop: 6, fontWeight: '600' },
});
