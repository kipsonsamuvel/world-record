import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppButton, AppCard, Badge } from './ui';
import { useAuth } from '../context/AuthContext';
import { colors, radius, spacing } from '../theme/theme';

const LOCKED_FEATURES = [
  { icon: 'lock-closed-outline' as const, text: 'Record & manage private fraud incident logs' },
  { icon: 'camera-outline' as const, text: 'Capture photos, screenshots & PDF documents' },
  { icon: 'finger-print-outline' as const, text: 'Generate SHA-256 tamper-evident hashes' },
  { icon: 'document-text-outline' as const, text: 'Export structured PDF Evidence Dossiers' },
];

interface GuestRestrictedViewProps {
  title?: string;
  subtitle?: string;
}

export const GuestRestrictedView: React.FC<GuestRestrictedViewProps> = ({
  title = 'Private Evidence Vault Locked',
  subtitle = 'Guest Learning Mode gives you full access to fraud education, legal rights, practice labs, and quizzes — but private evidence records require a personal account.',
}) => {
  const { exitGuestToAuth } = useAuth();

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <AppCard elevated style={styles.card}>
        <View style={styles.iconOuter}>
          <View style={styles.iconInner}>
            <Ionicons name="shield-outline" size={40} color={colors.white} />
            <View style={styles.lockPip}>
              <Ionicons name="lock-closed" size={14} color={colors.navy} />
            </View>
          </View>
        </View>

        <Badge label="Guest Learning Mode" tone="amber" icon="school-outline" style={styles.badge} />
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        <View style={styles.list}>
          <Text style={styles.listHeading}>SIGN IN TO UNLOCK</Text>
          {LOCKED_FEATURES.map((item) => (
            <View key={item.text} style={styles.listRow}>
              <View style={styles.listIcon}>
                <Ionicons name={item.icon} size={17} color={colors.royal} />
              </View>
              <Text style={styles.listText}>{item.text}</Text>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <AppButton
            title="Create Free Account"
            icon="person-add-outline"
            size="lg"
            onPress={() => exitGuestToAuth('Register')}
          />
          <AppButton
            title="Sign In"
            variant="outline"
            icon="log-in-outline"
            size="lg"
            onPress={() => exitGuestToAuth('Login')}
          />
        </View>
      </AppCard>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: spacing.lg,
    justifyContent: 'center',
    paddingBottom: spacing.xxxl,
  },
  card: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
  },
  iconOuter: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  iconInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockPip: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.sky200,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    alignSelf: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.navy,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13.5,
    color: colors.slate600,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.xl,
  },
  list: {
    width: '100%',
    backgroundColor: colors.ice50,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.sky200,
    padding: spacing.md,
    marginBottom: spacing.xl,
    gap: 10,
  },
  listHeading: {
    fontSize: 10.5,
    fontWeight: '800',
    color: colors.royal700,
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  listIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listText: {
    flex: 1,
    fontSize: 13,
    color: colors.navy,
    fontWeight: '600',
  },
  actions: {
    width: '100%',
    gap: 10,
  },
});
