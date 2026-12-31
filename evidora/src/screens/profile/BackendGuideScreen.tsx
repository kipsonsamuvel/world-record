import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppCard, Badge, ScreenHeader } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { SUPABASE_CONFIG_INFO } from '../../lib/supabase';
import { colors, radius, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'BackendGuide'>;

export const BackendGuideScreen: React.FC<Props> = ({ navigation }) => {
  const { backendMode } = useAuth();
  const isLive = backendMode === 'supabase';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Database & Storage"
        subtitle="Supabase PostgreSQL & RLS configuration"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        <AppCard style={styles.statusCard}>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusIcon,
                { backgroundColor: isLive ? colors.successLight : colors.sky100 },
              ]}
            >
              <Ionicons
                name={isLive ? 'cloud-done' : 'phone-portrait-outline'}
                size={24}
                color={isLive ? colors.success : colors.royal700}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Badge
                label={isLive ? 'Live Cloud Connected' : 'Local Persistent Mode'}
                tone={isLive ? 'green' : 'blue'}
              />
              <Text style={styles.statusTitle}>
                {isLive ? 'Supabase PostgreSQL + Storage Active' : 'Offline-First Vault Active'}
              </Text>
              <Text style={styles.statusSub}>
                {isLive
                  ? 'All auth sessions, evidence records, files, and learning data sync securely under Row Level Security.'
                  : 'Every feature works immediately on-device via AsyncStorage, SecureStore & Expo FileSystem.'}
              </Text>
            </View>
          </View>
        </AppCard>

        <AppCard style={{ marginBottom: spacing.md }}>
          <Text style={styles.heading}>Environment Checks</Text>
          <CheckRow label="EXPO_PUBLIC_SUPABASE_URL" ok={SUPABASE_CONFIG_INFO.urlConfigured} />
          <CheckRow label="EXPO_PUBLIC_SUPABASE_ANON_KEY" ok={SUPABASE_CONFIG_INFO.keyConfigured} />
          <CheckRow label={`Private Storage Bucket: ${SUPABASE_CONFIG_INFO.bucketName}`} ok={isLive} />
        </AppCard>

        <AppCard style={{ marginBottom: spacing.md }}>
          <Text style={styles.heading}>How to Connect Live Supabase</Text>
          <Text style={styles.step}>
            1. Create a Supabase project at supabase.com and copy your Project URL & Anon Key.
          </Text>
          <Text style={styles.step}>
            2. Open the SQL Editor and run{' '}
            <Text style={styles.code}>supabase/migrations/001_initial_schema.sql</Text> to create
            all tables, RLS policies, triggers, and the private{' '}
            <Text style={styles.code}>evidence-files</Text> bucket.
          </Text>
          <Text style={styles.step}>
            3. Run <Text style={styles.code}>supabase/seed.sql</Text> to load reference fraud
            modules and legal rights.
          </Text>
          <Text style={styles.step}>
            4. Copy <Text style={styles.code}>.env.example</Text> to{' '}
            <Text style={styles.code}>.env</Text>, paste your two credentials, and restart Expo with{' '}
            <Text style={styles.code}>npx expo start --clear</Text>.
          </Text>
        </AppCard>

        <AppCard>
          <Text style={styles.heading}>Security Architecture</Text>
          <Text style={styles.secBullet}>• Row Level Security (RLS) restricts every user table strictly to auth.uid() = user_id.</Text>
          <Text style={styles.secBullet}>• Private Storage bucket enforces per-user folder isolation and 20 MB MIME-checked uploads.</Text>
          <Text style={styles.secBullet}>• Auth tokens are stored via expo-secure-store on Android.</Text>
          <Text style={styles.secBullet}>• Evidence records and attachments generate SHA-256 tamper-detection fingerprints on capture.</Text>
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
};

const CheckRow: React.FC<{ label: string; ok: boolean }> = ({ label, ok }) => (
  <View style={styles.checkRow}>
    <Ionicons
      name={ok ? 'checkmark-circle' : 'ellipse-outline'}
      size={18}
      color={ok ? colors.success : colors.slate400}
    />
    <Text style={styles.checkLabel}>{label}</Text>
    <Text style={[styles.checkVal, { color: ok ? colors.successText : colors.slate500 }]}>
      {ok ? 'Configured' : 'Pending'}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  statusCard: { marginBottom: spacing.md },
  statusRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  statusIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusTitle: { fontSize: 15.5, fontWeight: '800', color: colors.navy950, marginTop: 6 },
  statusSub: { fontSize: 12.5, color: colors.slate600, marginTop: 3, lineHeight: 18 },
  heading: { fontSize: 15, fontWeight: '800', color: colors.navy950, marginBottom: spacing.sm },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.slate100,
  },
  checkLabel: { flex: 1, fontSize: 12.5, color: colors.navy900, fontWeight: '600' },
  checkVal: { fontSize: 11.5, fontWeight: '700' },
  step: { fontSize: 13, color: colors.slate700, lineHeight: 20, marginBottom: 8 },
  code: {
    fontFamily: 'monospace',
    fontSize: 11.5,
    backgroundColor: colors.sky100,
    color: colors.royal700,
  },
  secBullet: { fontSize: 12.5, color: colors.slate700, lineHeight: 19, marginBottom: 5 },
});
