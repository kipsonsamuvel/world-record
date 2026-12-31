import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppButton, AppCard, Badge, ListTile } from '../../components/ui';
import { FRAUD_MODULES } from '../../constants/fraudModules';
import { QUIZ_SETS } from '../../constants/quizzes';
import { useAppData } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../lib/format';
import { colors, gradients, radius, spacing } from '../../theme/theme';
import { MainTabParamList, RootStackParamList } from '../../types/models';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'ProfileTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { user, isGuest, backendMode, signOut, exitGuestToAuth } = useAuth();
  const { evidenceList, completedModules, quizAttempts, readinessScore, bookmarks } = useAppData();

  const passedQuizzes = new Set(quizAttempts.filter((a) => a.passed).map((a) => a.quizId)).size;

  const menuItems: {
    label: string;
    sub: string;
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
  }[] = [
    {
      label: 'Account & App Settings',
      sub: 'Edit profile, reminders & privacy',
      icon: 'settings-outline',
      onPress: () => navigation.navigate('Settings'),
    },
    {
      label: 'Database & Storage Status',
      sub:
        backendMode === 'supabase'
          ? 'Connected to live Supabase PostgreSQL & Storage'
          : 'Local Persistent Mode — tap for Supabase setup',
      icon: 'server-outline',
      onPress: () => navigation.navigate('BackendGuide'),
    },
    {
      label: 'Preservation Checklist',
      sub: 'Review tamper-evident collection guidelines',
      icon: 'checkbox-outline',
      onPress: () => navigation.navigate('Preservation'),
    },
    {
      label: 'Fraud Reporting Guide',
      sub: 'Helplines, portals & complaint letter drafter',
      icon: 'megaphone-outline',
      onPress: () => navigation.navigate('ReportingGuide'),
    },
    {
      label: 'Notifications & Reminders',
      sub: 'Manage alerts and schedule local reminders',
      icon: 'notifications-outline',
      onPress: () => navigation.navigate('Notifications'),
    },
  ];

  const handleSignOut = () => {
    if (isGuest) {
      Alert.alert(
        'Exit Guest Mode?',
        'You will return to the Sign In screen. Create a free account anytime to unlock your private Evidence Vault.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Exit Guest Mode', style: 'destructive', onPress: () => exitGuestToAuth('Login') },
        ]
      );
      return;
    }
    Alert.alert('Sign Out', 'Are you sure you want to sign out of EVIDORA?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxxl }}>
        <LinearGradient colors={gradients.navyHero} style={styles.hero}>
          <View style={styles.avatar}>
            <Text style={styles.initials}>{getInitials(user?.fullName || user?.email || 'EV')}</Text>
          </View>
          <Text style={styles.name}>{user?.fullName || 'EVIDORA User'}</Text>
          <Text style={styles.email}>{isGuest ? 'Limited learning access' : user?.email}</Text>
          <View style={styles.heroBadges}>
            <Badge
              label={
                isGuest
                  ? 'Guest Mode'
                  : backendMode === 'supabase'
                  ? 'Supabase Live'
                  : 'Local Vault'
              }
              tone={isGuest ? 'amber' : backendMode === 'supabase' ? 'green' : 'blue'}
              icon={isGuest ? 'school' : backendMode === 'supabase' ? 'cloud-done' : 'lock-closed'}
            />
            <Badge label={`${user?.xpPoints ?? 0} XP`} tone="amber" icon="flash" />
          </View>
        </LinearGradient>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{readinessScore}%</Text>
            <Text style={styles.statLab}>Readiness</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{isGuest ? '🔒' : evidenceList.length}</Text>
            <Text style={styles.statLab}>Evidence</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>
              {completedModules.length}/{FRAUD_MODULES.length}
            </Text>
            <Text style={styles.statLab}>Modules</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>
              {passedQuizzes}/{QUIZ_SETS.length}
            </Text>
            <Text style={styles.statLab}>Quizzes</Text>
          </View>
        </View>

        <View style={{ paddingHorizontal: spacing.lg }}>
          <AppCard style={styles.bmInfo}>
            <Ionicons name="bookmark" size={18} color={colors.royal600} />
            <Text style={styles.bmText}>
              You have <Text style={{ fontWeight: '800' }}>{bookmarks.length}</Text> saved
              education module(s) & legal right(s).
            </Text>
          </AppCard>

          <AppCard style={{ paddingVertical: 4, marginBottom: spacing.lg }}>
            {menuItems.map((item, idx) => (
              <ListTile
                key={item.label}
                icon={item.icon}
                title={item.label}
                subtitle={item.sub}
                onPress={item.onPress}
                showDivider={idx < menuItems.length - 1}
              />
            ))}
          </AppCard>

          {isGuest ? (
            <View style={{ gap: 10 }}>
              <AppButton
                title="Create Account to Unlock Vault"
                icon="person-add-outline"
                onPress={() => exitGuestToAuth('Register')}
                size="lg"
              />
              <AppButton
                title="Sign In / Exit Guest Mode"
                variant="outline"
                icon="log-out-outline"
                onPress={handleSignOut}
              />
            </View>
          ) : (
            <AppButton
              title="Sign Out"
              variant="outline"
              icon="log-out-outline"
              onPress={handleSignOut}
            />
          )}
          <Text style={styles.version}>EVIDORA v1.0.0 • Legal Awareness & Fraud Evidence</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  hero: {
    alignItems: 'center',
    paddingTop: spacing.xl,
    paddingBottom: 42,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: radius.xxl,
    borderBottomRightRadius: radius.xxl,
  },
  avatar: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 2,
    borderColor: colors.sky200,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  initials: { fontSize: 28, fontWeight: '800', color: colors.white },
  name: { fontSize: 22, fontWeight: '800', color: colors.white },
  email: { fontSize: 13, color: colors.sky200, marginTop: 2 },
  heroBadges: { flexDirection: 'row', gap: 8, marginTop: 12 },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: -24,
    borderRadius: radius.lg,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E8EFFA',
    marginBottom: spacing.lg,
    shadowColor: '#0F2342',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 17, fontWeight: '800', color: colors.navy950 },
  statLab: { fontSize: 11, color: colors.slate500, fontWeight: '600', marginTop: 2 },
  bmInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: spacing.md,
    backgroundColor: colors.ice50,
    borderColor: colors.sky200,
  },
  bmText: { fontSize: 13, color: colors.navy900, flex: 1 },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
  },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: colors.slate100 },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { fontSize: 14.5, fontWeight: '700', color: colors.navy950 },
  menuSub: { fontSize: 12, color: colors.slate500, marginTop: 1 },
  version: {
    textAlign: 'center',
    fontSize: 11.5,
    color: colors.slate400,
    marginTop: spacing.xl,
    fontWeight: '600',
  },
});
