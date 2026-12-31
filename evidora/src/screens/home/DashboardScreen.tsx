import React from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BrandLogo } from '../../components/BrandLogo';
import { ProgressRing } from '../../components/ProgressRing';
import { AppCard, Badge, InfoCallout, SectionHeader } from '../../components/ui';
import { DAILY_FRAUD_TIPS, FRAUD_MODULES } from '../../constants/fraudModules';
import { LEGAL_RIGHTS } from '../../constants/legalRights';
import { PRESERVATION_STEPS } from '../../constants/preservation';
import { QUIZ_SETS } from '../../constants/quizzes';
import { INTERACTIVE_ACTIVITIES } from '../../constants/activities';
import { useAppData } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useAppRefresh, useEvidenceStats } from '../../hooks';
import { formatCurrency, formatDate, getInitials } from '../../lib/format';
import { colors, gradients, radius, shadows, spacing } from '../../theme/theme';
import { MainTabParamList, RootStackParamList } from '../../types/models';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'HomeTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { user, isGuest, backendMode } = useAuth();
  const {
    evidenceList,
    completedModules,
    completedRights,
    checkedPreservationSteps,
    quizAttempts,
    unreadCount,
    readinessScore,
    loadingData,
    refreshAll,
  } = useAppData();

  const dailyTip = DAILY_FRAUD_TIPS[new Date().getDate() % DAILY_FRAUD_TIPS.length];
  const firstName = isGuest ? 'Guest' : (user?.fullName || 'Guardian').split(' ')[0];
  const stats = useEvidenceStats(evidenceList);
  const { refreshing, onRefresh } = useAppRefresh(refreshAll);
  const passedQuizzes = new Set(quizAttempts.filter((a) => a.passed).map((a) => a.quizId)).size;

  const quickAccess: {
    title: string;
    subtitle: string;
    icon: keyof typeof Ionicons.glyphMap;
    iconBg: string;
    iconColor: string;
    accent: string;
    badge?: string;
    onPress: () => void;
  }[] = [
    {
      title: 'Record Evidence',
      subtitle: isGuest ? 'Sign in to unlock' : 'Photos, docs & hash',
      icon: isGuest ? 'lock-closed-outline' : 'add-circle-outline',
      iconBg: isGuest ? colors.warningLight : colors.royal,
      iconColor: isGuest ? colors.warning : colors.white,
      accent: isGuest ? colors.warning : colors.royal,
      onPress: () => navigation.navigate(isGuest ? 'EvidenceTab' : 'RecordEvidence'),
    },
    {
      title: 'Fraud Awareness',
      subtitle: `${FRAUD_MODULES.length} scam guides`,
      icon: 'alert-circle-outline',
      iconBg: colors.sky100,
      iconColor: colors.royal700,
      accent: colors.royal700,
      onPress: () => navigation.navigate('FraudTypes'),
    },
    {
      title: 'Know Your Rights',
      subtitle: `${LEGAL_RIGHTS.length} legal protections`,
      icon: 'shield-checkmark-outline',
      iconBg: colors.infoLight,
      iconColor: colors.info,
      accent: colors.navy,
      onPress: () => navigation.navigate('LegalRights'),
    },
    {
      title: 'Learning Activities',
      subtitle: `${INTERACTIVE_ACTIVITIES.length} practice labs`,
      icon: 'game-controller-outline',
      iconBg: '#EDE9FE',
      iconColor: '#6D28D9',
      accent: '#6D28D9',
      onPress: () => navigation.navigate('Activities'),
    },
  ];

  const progressRows = [
    {
      label: 'Fraud Modules',
      done: completedModules.length,
      total: FRAUD_MODULES.length,
      color: colors.royal,
    },
    {
      label: 'Legal Rights',
      done: completedRights.length,
      total: LEGAL_RIGHTS.length,
      color: colors.navy,
    },
    {
      label: 'Checklist Steps',
      done: checkedPreservationSteps.length,
      total: PRESERVATION_STEPS.length,
      color: colors.info,
    },
    {
      label: 'Quizzes Passed',
      done: passedQuizzes,
      total: QUIZ_SETS.length,
      color: colors.success,
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing || loadingData}
            onRefresh={onRefresh}
            tintColor={colors.royal}
          />
        }
        contentContainerStyle={{ paddingBottom: spacing.xxxl }}
      >
        {/* Navy Hero Header */}
        <LinearGradient colors={gradients.navyHero} style={styles.hero}>
          <View style={styles.topBar}>
            <View style={styles.brandInline}>
              <BrandLogo size={34} light />
              <View>
                <Text style={styles.brandMini}>EVIDORA</Text>
                <Text style={styles.modeMini}>
                  {isGuest
                    ? 'Guest Learning Mode'
                    : backendMode === 'supabase'
                    ? 'Cloud Synced'
                    : 'Secure Local Vault'}
                </Text>
              </View>
            </View>
            <View style={styles.headerIcons}>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Notifications"
                onPress={() => navigation.navigate('Notifications')}
                style={styles.iconCircle}
              >
                <Ionicons name="notifications-outline" size={20} color={colors.white} />
                {unreadCount > 0 ? (
                  <View style={styles.notifDot}>
                    <Text style={styles.notifCount}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                  </View>
                ) : null}
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Open profile"
                onPress={() => navigation.navigate('ProfileTab')}
                style={styles.avatarCircle}
              >
                <Text style={styles.avatarText}>
                  {getInitials(user?.fullName || user?.email || 'EV')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.greeting}>
            {getGreeting()}, {firstName}
          </Text>
          <Text style={styles.heroTitle}>Stay Fraud-Ready & Legally Protected</Text>

          {/* Interactive Search Bar */}
          <TouchableOpacity
            accessibilityRole="search"
            accessibilityLabel="Search fraud guides, legal rights, and evidence"
            activeOpacity={0.9}
            onPress={() => navigation.navigate('Search')}
            style={styles.searchBar}
          >
            <Ionicons name="search" size={18} color={colors.royal} />
            <Text style={styles.searchPlaceholder}>
              Search fraud tips, legal rights, 1930, cases...
            </Text>
            <View style={styles.searchChip}>
              <Ionicons name="options-outline" size={14} color={colors.royal700} />
            </View>
          </TouchableOpacity>
        </LinearGradient>

        {/* Quick Stats Strip */}
        <View style={styles.statsWrap}>
          <View style={[styles.statCard, shadows.card]}>
            <View style={styles.statCol}>
              <Text style={styles.statVal}>{isGuest ? '🔒' : stats.total}</Text>
              <Text style={styles.statLabel}>Records</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statCol}>
              <Text style={[styles.statVal, { color: colors.royal }]}>
                {isGuest ? '–' : stats.preserved}
              </Text>
              <Text style={styles.statLabel}>Preserved</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statCol}>
              <Text style={[styles.statVal, { color: colors.success }]}>
                {isGuest ? '–' : stats.reported}
              </Text>
              <Text style={styles.statLabel}>Reported</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statCol}>
              <Text style={[styles.statVal, { color: colors.navy }]}>{user?.xpPoints ?? 0}</Text>
              <Text style={styles.statLabel}>XP</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          {/* Guest / Beginner Callout */}
          {isGuest ? (
            <InfoCallout
              tone="warning"
              icon="lock-closed-outline"
              title="Guest Learning Mode Active"
              body="You have full access to fraud education, legal rights, practice labs & quizzes. Sign in to unlock private evidence records."
              style={{ marginBottom: spacing.md }}
            />
          ) : null}

          {/* Quick Access Cards (2x2) */}
          <SectionHeader
            title="Quick Access"
            actionLabel="Badges"
            onAction={() => navigation.navigate('Achievements')}
          />
          <View style={styles.qaGrid}>
            {quickAccess.map((card) => (
              <TouchableOpacity
                key={card.title}
                accessibilityRole="button"
                accessibilityLabel={`${card.title}, ${card.subtitle}`}
                activeOpacity={0.86}
                onPress={card.onPress}
                style={[styles.qaCard, shadows.card]}
              >
                <View style={[styles.qaIcon, { backgroundColor: card.iconBg }]}>
                  <Ionicons name={card.icon} size={22} color={card.iconColor} />
                </View>
                <Text style={styles.qaTitle}>{card.title}</Text>
                <Text style={styles.qaSub} numberOfLines={1}>
                  {card.subtitle}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Learning Progress Card */}
          <SectionHeader
            title="Learning Progress"
            actionLabel="View Details"
            onAction={() => navigation.navigate('QuizTab')}
            style={{ marginTop: spacing.xl }}
          />
          <AppCard onPress={() => navigation.navigate('QuizTab')} style={styles.progressCard}>
            <View style={styles.progTop}>
              <ProgressRing
                size={84}
                strokeWidth={8}
                progress={readinessScore}
                color={colors.royal}
                trackColor={colors.sky100}
                textColor={colors.navy}
                sublabel="Ready"
              />
              <View style={{ flex: 1, gap: 9 }}>
                {progressRows.map((row) => {
                  const pct = Math.round((row.done / Math.max(1, row.total)) * 100);
                  return (
                    <View key={row.label}>
                      <View style={styles.pRowHead}>
                        <Text style={styles.pRowLabel}>{row.label}</Text>
                        <Text style={styles.pRowVal}>
                          {row.done}/{row.total}
                        </Text>
                      </View>
                      <View style={styles.pTrack}>
                        <View
                          style={[
                            styles.pFill,
                            { width: `${pct}%`, backgroundColor: row.color },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          </AppCard>

          {/* Fraud Awareness */}
          <SectionHeader
            title="Fraud Awareness"
            actionLabel="All Modules"
            onAction={() => navigation.navigate('LearnTab')}
            style={{ marginTop: spacing.xl }}
          />
          <LinearGradient colors={gradients.lightSky} style={styles.tipCard}>
            <View style={styles.tipIcon}>
              <Ionicons name="bulb" size={20} color={colors.royal} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.tipTag}>DAILY FRAUD AWARENESS TIP</Text>
              <Text style={styles.tipText}>{dailyTip}</Text>
            </View>
          </LinearGradient>

          {/* Emergency Golden Hour Banner */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => navigation.navigate('ReportingGuide')}
            style={styles.emergencyBanner}
          >
            <View style={styles.emergencyIcon}>
              <Ionicons name="call" size={20} color={colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.emergencyTitle}>Fraud Happened? Act in the Golden Hour</Text>
              <Text style={styles.emergencySub}>
                Dial 1930 or open our step-by-step reporting & complaint drafter.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.danger} />
          </TouchableOpacity>

          {/* Learning Activities */}
          <SectionHeader
            title="Learning Activities"
            actionLabel="Open Labs"
            onAction={() => navigation.navigate('Activities')}
            style={{ marginTop: spacing.xl }}
          />
          <AppCard
            onPress={() => navigation.navigate('Activities')}
            style={styles.activityPromo}
          >
            <View style={styles.promoIcon}>
              <Ionicons name="game-controller-outline" size={25} color={colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.promoTitle}>Spot the Red Flags & Triage Labs</Text>
              <Text style={styles.promoSub}>
                Practice inspecting scam SMS, WhatsApp threats & emergency response order.
              </Text>
            </View>
            <Ionicons name="arrow-forward-circle" size={28} color={colors.royal} />
          </AppCard>

          {/* Recent Evidence Records */}
          <SectionHeader
            title="Recent Evidence Records"
            actionLabel={
              isGuest ? 'Unlock Vault' : evidenceList.length > 0 ? 'See All' : 'Record New'
            }
            onAction={() =>
              isGuest
                ? navigation.navigate('EvidenceTab')
                : evidenceList.length > 0
                ? navigation.navigate('EvidenceTab')
                : navigation.navigate('RecordEvidence')
            }
            style={{ marginTop: spacing.xl }}
          />
          {isGuest ? (
            <AppCard onPress={() => navigation.navigate('EvidenceTab')}>
              <View style={styles.evRow}>
                <View style={[styles.emptyMiniIcon, { backgroundColor: colors.warningLight }]}>
                  <Ionicons name="lock-closed" size={22} color={colors.warning} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.evTitle}>Private Evidence Vault Locked</Text>
                  <Text style={styles.evMeta}>
                    Sign in or create an account to record and preserve fraud evidence.
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.slate400} />
              </View>
            </AppCard>
          ) : evidenceList.length === 0 ? (
            <AppCard onPress={() => navigation.navigate('RecordEvidence')}>
              <View style={styles.evRow}>
                <View style={styles.emptyMiniIcon}>
                  <Ionicons name="folder-open-outline" size={24} color={colors.royal} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.evTitle}>No evidence recorded yet</Text>
                  <Text style={styles.evMeta}>
                    Tap to capture screenshots, PDFs & SHA-256 integrity hashes.
                  </Text>
                </View>
                <Ionicons name="add-circle" size={24} color={colors.royal} />
              </View>
            </AppCard>
          ) : (
            evidenceList.slice(0, 3).map((ev) => (
              <AppCard
                key={ev.id}
                onPress={() => navigation.navigate('EvidenceDetail', { evidenceId: ev.id })}
                style={{ marginBottom: spacing.sm }}
              >
                <View style={styles.evRow}>
                  <View style={styles.evIconWrap}>
                    <Ionicons name="document-lock-outline" size={20} color={colors.royal} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.evTitle} numberOfLines={1}>
                      {ev.title}
                    </Text>
                    <Text style={styles.evMeta}>
                      {ev.caseRef} • {formatDate(ev.incidentDate)}
                      {ev.amountLost > 0 ? ` • ${formatCurrency(ev.amountLost, ev.currency)}` : ''}
                    </Text>
                  </View>
                  <Badge
                    label={ev.status}
                    tone={
                      ev.status === 'reported'
                        ? 'green'
                        : ev.status === 'preserved'
                        ? 'blue'
                        : 'amber'
                    }
                  />
                </View>
              </AppCard>
            ))
          )}

          {/* Know Your Rights */}
          <SectionHeader
            title="Know Your Rights"
            actionLabel={`All ${LEGAL_RIGHTS.length} Rights`}
            onAction={() => navigation.navigate('LegalRights')}
            style={{ marginTop: spacing.xl }}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {LEGAL_RIGHTS.slice(0, 4).map((r) => (
              <AppCard
                key={r.id}
                onPress={() => navigation.navigate('LegalRights')}
                accentColor={r.urgencyLevel === 'critical' ? colors.danger : colors.royal}
                style={styles.rightPreview}
              >
                <Badge
                  label={r.category}
                  tone={r.urgencyLevel === 'critical' ? 'red' : 'blue'}
                />
                <Text style={styles.rightPreviewTitle} numberOfLines={2}>
                  {r.title}
                </Text>
                <Text style={styles.rightPreviewSub} numberOfLines={3}>
                  {r.summary}
                </Text>
              </AppCard>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  hero: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 44,
    borderBottomLeftRadius: radius.xxl,
    borderBottomRightRadius: radius.xxl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  brandInline: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMini: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1.8,
  },
  modeMini: { color: colors.sky200, fontSize: 10.5, fontWeight: '600' },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.sky100,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '900',
  },
  notifDot: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: colors.navy,
  },
  notifCount: { color: colors.white, fontSize: 9.5, fontWeight: '800' },
  greeting: { color: colors.sky200, fontSize: 14, fontWeight: '600' },
  heroTitle: {
    color: colors.white,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 3,
    lineHeight: 28,
    marginBottom: spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
    shadowColor: '#0E2038',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 13.5,
    color: colors.slate500,
    fontWeight: '500',
  },
  searchChip: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsWrap: {
    paddingHorizontal: spacing.lg,
    marginTop: -24,
  },
  statCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  statCol: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: '800', color: colors.navy },
  statLabel: { fontSize: 11, color: colors.slate500, fontWeight: '600', marginTop: 2 },
  divider: { width: 1, height: 28, backgroundColor: colors.slate200 },
  body: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
  qaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  qaCard: {
    width: '48.3%',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  qaIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  qaTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.navy,
  },
  qaSub: {
    fontSize: 12,
    color: colors.slate500,
    marginTop: 2,
    fontWeight: '500',
  },
  progressCard: {
    paddingVertical: spacing.lg,
  },
  progTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  pRowHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  pRowLabel: { fontSize: 12, fontWeight: '700', color: colors.navy },
  pRowVal: { fontSize: 11.5, fontWeight: '700', color: colors.slate500 },
  pTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.sky100,
    overflow: 'hidden',
  },
  pFill: { height: '100%', borderRadius: 4 },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.sky200,
    gap: 12,
    marginBottom: spacing.md,
  },
  tipIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipTag: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.royal700,
    letterSpacing: 0.6,
    marginBottom: 3,
  },
  tipText: { fontSize: 13, color: colors.navy, lineHeight: 19, fontWeight: '500' },
  emergencyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 12,
  },
  emergencyIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emergencyTitle: { fontSize: 13.5, fontWeight: '800', color: colors.dangerText },
  emergencySub: { fontSize: 11.5, color: '#7F1D1D', marginTop: 2, lineHeight: 16 },
  activityPromo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  promoIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoTitle: { fontSize: 14.5, fontWeight: '700', color: colors.navy },
  promoSub: { fontSize: 12, color: colors.slate500, marginTop: 2, lineHeight: 17 },
  evRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  evIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyMiniIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  evTitle: { fontSize: 14, fontWeight: '700', color: colors.navy },
  evMeta: { fontSize: 12, color: colors.slate500, marginTop: 2 },
  rightPreview: {
    width: 230,
    marginRight: spacing.md,
  },
  rightPreviewTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.navy,
    marginTop: 10,
    marginBottom: 5,
  },
  rightPreviewSub: { fontSize: 12, color: colors.slate600, lineHeight: 17 },
});
