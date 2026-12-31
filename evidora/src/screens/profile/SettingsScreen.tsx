import React, { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton, AppCard, AppInput, Chip, InfoCallout, ScreenHeader } from '../../components/ui';
import { SUPPORTED_LANGUAGES } from '../../constants/appInfo';
import { useAppData } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../lib/format';
import { profileSchema } from '../../lib/validation';
import { colors, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const { user, isGuest, updateUserProfile, exitGuestToAuth, deleteAccount } = useAuth();
  const { resetProgress } = useAppData();

  const [avatarUri, setAvatarUri] = useState(user?.avatarUri ?? '');
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [country, setCountry] = useState(user?.country ?? 'India');
  const [language, setLanguage] = useState<'en' | 'ta' | 'hi'>(user?.language ?? 'en');
  const [dailyTip, setDailyTip] = useState(user?.dailyTipEnabled ?? true);
  const [quizReminder, setQuizReminder] = useState(user?.quizReminderEnabled ?? true);
  const [evReminder, setEvReminder] = useState(user?.evidenceReminderEnabled ?? true);
  const [saving, setSaving] = useState(false);

  const handlePickPhoto = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission Needed', 'Allow gallery access to choose a profile photo.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
      if (!res.canceled && res.assets[0]) {
        setAvatarUri(res.assets[0].uri);
      }
    } catch {
      Alert.alert('Photo Error', 'Unable to open gallery right now.');
    }
  };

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
        avatarUri: avatarUri || undefined,
        language,
        dailyTipEnabled: dailyTip,
        quizReminderEnabled: quizReminder,
        evidenceReminderEnabled: evReminder,
      });
      Alert.alert('Profile Saved', 'Your profile, language, and notification settings were updated.');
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

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account Permanently?',
      'This permanently deletes your EVIDORA profile, learning history, and private evidence records. Export any needed PDF dossiers first.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: async () => {
            await deleteAccount();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Settings & Privacy"
        subtitle="Profile, language, notifications & account"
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
          <Text style={styles.heading}>Profile Photo & Info</Text>
          <View style={styles.photoRow}>
            <View style={styles.avatar}>
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatarImg} />
              ) : (
                <Text style={styles.initials}>{getInitials(fullName || user?.email || 'EV')}</Text>
              )}
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <AppButton
                title="Change Photo"
                size="sm"
                variant="secondary"
                icon="camera-outline"
                onPress={handlePickPhoto}
              />
              {avatarUri ? (
                <TouchableOpacity onPress={() => setAvatarUri('')}>
                  <Text style={styles.removePhoto}>Remove photo</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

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
          <Text style={styles.heading}>Language Preference</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {SUPPORTED_LANGUAGES.map((lang) => (
              <Chip
                key={lang.code}
                label={lang.native}
                active={language === lang.code}
                onPress={() => setLanguage(lang.code)}
              />
            ))}
          </View>
          <Text style={styles.langNote}>
            English is fully localized. Tamil and Hindi packs are saved as preference previews.
          </Text>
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
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Ionicons name="warning-outline" size={18} color={colors.danger} />
            <Text style={styles.dangerTitle}>Privacy & Account Controls</Text>
          </View>
          <Text style={styles.dangerSub}>
            Reset learning progress without affecting evidence, or permanently delete your account data.
          </Text>
          <View style={{ gap: 10 }}>
            <AppButton
              title="Reset Learning Progress"
              variant="outline"
              size="sm"
              onPress={handleResetProgress}
            />
            {!isGuest ? (
              <AppButton
                title="Delete Account"
                variant="danger"
                size="sm"
                icon="trash-outline"
                onPress={handleDeleteAccount}
              />
            ) : null}
          </View>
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
      thumbColor={value ? colors.royal : colors.slate400}
    />
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  section: { marginBottom: spacing.md },
  heading: { fontSize: 15.5, fontWeight: '800', color: colors.navy, marginBottom: spacing.md },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: spacing.md },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: '100%', height: '100%' },
  initials: { fontSize: 22, fontWeight: '800', color: colors.white },
  removePhoto: { fontSize: 12, color: colors.danger, fontWeight: '700', marginLeft: 4 },
  langNote: { fontSize: 11.5, color: colors.slate500, marginTop: 10, lineHeight: 16 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
  },
  toggleBorder: { borderBottomWidth: 1, borderBottomColor: colors.slate100 },
  toggleTitle: { fontSize: 13.5, fontWeight: '700', color: colors.navy },
  toggleSub: { fontSize: 12, color: colors.slate500, marginTop: 1 },
  dangerCard: { borderColor: '#FECACA', backgroundColor: '#FFFBFB' },
  dangerTitle: { fontSize: 14.5, fontWeight: '800', color: colors.dangerText },
  dangerSub: { fontSize: 12.5, color: '#7F1D1D', marginBottom: 12, lineHeight: 18 },
});
