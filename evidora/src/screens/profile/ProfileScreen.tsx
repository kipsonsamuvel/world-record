import React from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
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

  const accountItems: {
    label: string;
    sub: string;
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
  }[] = [
    {
      label: 'Edit Profile & Settings',
      sub: 'Photo, language, reminders & privacy',
      icon: 'settings-outline',
      onPress: () => navigation.navigate('Settings'),
    },
    {
      label: 'Achievements & Certificates',
      sub: 'View unlocked badges & export PDF certificates',
      icon: 'ribbon-outline',
      onPress: () => navigation.navigate('Achievements'),
    },
    {
      label: 'Notifications & Reminders',
      sub: 'Manage alerts and schedule local reminders',
      icon: 'notifications-outline',
      onPress: () => navigation.navigate('Notifications'),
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
  ];

  const infoItems: {
    label: string;
    sub: string;
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
  }[] = [
    {
      label: 'Help & Support',
      sub: 'Emergency numbers & portal links',
      icon: 'help-circle-outline',
      onPress: () => navigation.navigate('InfoDocument', { docKey: 'help' }),
    },
    {
      label: 'About EVIDORA',
      sub: 'Mission & platform scope',
      icon: 'information-circle-outline',
      onPress: () => navigation.navigate('InfoDocument', { docKey: 'about' }),
    },
    {
      label: 'Terms & Conditions',
      sub: 'Educational use & responsibilities',
      icon: 'document-text-outline',
      onPress: () => navigation.navigate('InfoDocument', { docKey: 'terms' }),
    },
    {
      label: 'Privacy Policy',
      sub: 'Data isolation, RLS & deletion rights',
      icon: 'shield-checkmark-outline',
      onPress: () => navigation.navigate('InfoDocument', { docKey: 'privacy' }),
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
            {user?.avatarUri ? (
              <Image source={{ uri: user.avatarUri }} style={styles.avatarImg} />
            ) : (
              <Text style={styles.initials}>
                {getInitials(user?.fullName || user?.email || 'EV')}
              </Text>
            )}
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
            <Ionicons name="bookmark" size={18} color={colors.royal} />
            <Text style={styles.bmText}>
              You have <Text style={{ fontWeight: '800' }}>{bookmarks.length}</Text> saved
              education module(s) & legal right(s).
            </Text>
          </AppCard>

          <Text style={styles.groupHeading}>ACCOUNT & TOOLS</Text>
          <AppCard style={{ paddingVertical: 4, marginBottom: spacing.lg }}>
            {accountItems.map((item, idx) => (
              <ListTile
                key={item.label}
                icon={item.icon}
                title={item.label}
                subtitle={item.sub}
                onPress={item.onPress}
                showDivider={idx < accountItems.length - 1}
              />
            ))}
          </AppCard>

          <Text style={styles.groupHeading}>HELP & LEGAL</Text>
          <AppCard style={{ paddingVertical: 4, marginBottom: spacing.lg }}>
            {infoItems.map((item, idx) => (
              <ListTile
                key={item.label}
                icon={item.icon}
                title={item.label}
                subtitle={item.sub}
                onPress={item.onPress}
                showDivider={idx < infoItems.length - 1}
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
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 2.5,
    borderColor: colors.sky200,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  avatarImg: { width: '100%', height: '100%' },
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
    borderColor: colors.borderLight,
    marginBottom: spacing.lg,
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 17, fontWeight: '800', color: colors.navy },
  statLab: { fontSize: 11, color: colors.slate500, fontWeight: '600', marginTop: 2 },
  bmInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: spacing.lg,
    backgroundColor: colors.ice50,
    borderColor: colors.sky200,
  },
  bmText: { fontSize: 13, color: colors.navy, flex: 1 },
  groupHeading: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.slate500,
    letterSpacing: 0.7,
    marginBottom: 8,
    marginLeft: 2,
  },
  version: {
    textAlign: 'center',
    fontSize: 11.5,
    color: colors.slate400,
    marginTop: spacing.xl,
    fontWeight: '600',
  },
});
