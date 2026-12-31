import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton, AppCard, AppInput, InfoCallout, ScreenHeader } from '../../components/ui';
import { useAppData } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { profileSchema } from '../../lib/validation';
import { colors, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const { user, isGuest, updateUserProfile, exitGuestToAuth } = useAuth();
  const { resetProgress } = useAppData();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [country, setCountry] = useState(user?.country ?? 'India');
  const [dailyTip, setDailyTip] = useState(user?.dailyTipEnabled ?? true);
  const [quizReminder, setQuizReminder] = useState(user?.quizReminderEnabled ?? true);
  const [evReminder, setEvReminder] = useState(user?.evidenceReminderEnabled ?? true);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (isGuest) {
      Alert.alert(
        'Account Required',
        'Please sign in or create a free account to save personal profile settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Create Account', onPress: () => exitGuestToAuth('Register') },
        ]
      );
      return;
    }
    const parsed = profileSchema.safeParse({ fullName, phone, city, country });
    if (!parsed.success) {
      Alert.alert('Validation Error', parsed.error.issues[0]?.message ?? 'Check profile fields.');
      return;
    }
    setSaving(true);
    try {
      await updateUserProfile({
        ...parsed.data,
        dailyTipEnabled: dailyTip,
        quizReminderEnabled: quizReminder,
        evidenceReminderEnabled: evReminder,
      });
      Alert.alert('Profile Saved', 'Your profile and notification preferences were updated.');
    } catch (err) {
      Alert.alert('Save Failed', err instanceof Error ? err.message : 'Unable to save.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetProgress = () => {
    Alert.alert(
      'Reset Learning Progress?',
      'This clears completed modules, checklist ticks, and quiz history. Your Evidence Vault records remain untouched.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await resetProgress();
            Alert.alert('Reset Complete', 'Your learning progress has been cleared.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Settings"
        subtitle="Profile details & reminder preferences"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        {isGuest ? (
          <View style={{ marginBottom: spacing.md }}>
            <InfoCallout
              tone="warning"
              icon="lock-closed-outline"
              title="Guest Mode Preferences"
              body="Personal profile sync requires an EVIDORA account. Create a free account to back up your profile and unlock private evidence records."
              style={{ marginBottom: spacing.sm }}
            />
            <AppButton
              title="Sign In / Create Account"
              icon="person-add-outline"
              onPress={() => exitGuestToAuth('Register')}
            />
          </View>
        ) : null}
        <AppCard style={styles.section}>
          <Text style={styles.heading}>Personal Information</Text>
          <AppInput
            label="Full Name"
            required
            icon="person-outline"
            value={fullName}
            onChangeText={setFullName}
          />
          <AppInput
            label="Phone Number"
            icon="call-outline"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          <AppInput
            label="City"
            icon="location-outline"
            value={city}
            onChangeText={setCity}
            placeholder="e.g., Bengaluru"
          />
          <AppInput
            label="Country"
            required
            icon="globe-outline"
            value={country}
            onChangeText={setCountry}
          />
        </AppCard>

        <AppCard style={styles.section}>
          <Text style={styles.heading}>Notifications & Reminders</Text>
          <ToggleRow
            title="Daily Fraud Awareness Tips"
            sub="Short practical safety alerts each day"
            value={dailyTip}
            onChange={setDailyTip}
          />
          <ToggleRow
            title="Weekly Quiz Refresher"
            sub="Gentle nudges to keep your readiness sharp"
            value={quizReminder}
            onChange={setQuizReminder}
          />
          <ToggleRow
            title="Evidence Follow-up Alerts"
            sub="Reminders for draft records and bank disputes"
            value={evReminder}
            onChange={setEvReminder}
            last
          />
        </AppCard>

        <AppButton
          title="Save Settings"
          onPress={handleSave}
          loading={saving}
          icon="checkmark-circle-outline"
          size="lg"
          style={{ marginBottom: spacing.lg }}
        />

        <AppCard style={styles.dangerCard}>
          <Text style={styles.dangerTitle}>Learning Data</Text>
          <Text style={styles.dangerSub}>
            Resetting learning progress does not delete your Evidence Vault records or attachments.
          </Text>
          <AppButton
            title="Reset Learning Progress"
            variant="danger"
            size="sm"
            onPress={handleResetProgress}
          />
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
};

const ToggleRow: React.FC<{
  title: string;
  sub: string;
  value: boolean;
  onChange: (v: boolean) => void;
  last?: boolean;
}> = ({ title, sub, value, onChange, last }) => (
  <View style={[styles.toggleRow, !last && styles.toggleBorder]}>
    <View style={{ flex: 1, paddingRight: 10 }}>
      <Text style={styles.toggleTitle}>{title}</Text>
      <Text style={styles.toggleSub}>{sub}</Text>
    </View>
    <Switch
      value={value}
      onValueChange={onChange}
      trackColor={{ false: colors.slate200, true: colors.sky300 }}
      thumbColor={value ? colors.royal600 : colors.slate400}
    />
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  section: { marginBottom: spacing.md },
  heading: { fontSize: 15.5, fontWeight: '800', color: colors.navy950, marginBottom: spacing.md },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
  },
  toggleBorder: { borderBottomWidth: 1, borderBottomColor: colors.slate100 },
  toggleTitle: { fontSize: 13.5, fontWeight: '700', color: colors.navy950 },
  toggleSub: { fontSize: 12, color: colors.slate500, marginTop: 1 },
  dangerCard: { borderColor: '#FECACA', backgroundColor: '#FFFBFB' },
  dangerTitle: { fontSize: 14.5, fontWeight: '800', color: colors.dangerText, marginBottom: 4 },
  dangerSub: { fontSize: 12.5, color: '#7F1D1D', marginBottom: 12, lineHeight: 18 },
});
