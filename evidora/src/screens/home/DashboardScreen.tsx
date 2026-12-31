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
import { useAppData } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useAppRefresh, useEvidenceStats } from '../../hooks';
import { formatCurrency, formatDate } from '../../lib/format';
import { colors, gradients, radius, shadows, spacing } from '../../theme/theme';
import { MainTabParamList, RootStackParamList } from '../../types/models';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'HomeTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { user, isGuest, backendMode } = useAuth();
  const {
    evidenceList,
    completedModules,
    unreadCount,
    readinessScore,
    loadingData,
    refreshAll,
  } = useAppData();

  const dailyTip = DAILY_FRAUD_TIPS[new Date().getDate() % DAILY_FRAUD_TIPS.length];
  const firstName = (user?.fullName || 'Guardian').split(' ')[0];
  const stats = useEvidenceStats(evidenceList);
  const { refreshing, onRefresh } = useAppRefresh(refreshAll);
  const preservedCount = stats.preserved;
  const reportedCount = stats.reported;

  const quickActions: {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    bg: string;
    color: string;
    onPress: () => void;
  }[] = [
    {
      label: 'Record\nEvidence',
      icon: 'add-circle-outline',
      bg: colors.royal600,
      color: colors.white,
      onPress: () => navigation.navigate('RecordEvidence'),
    },
    {
      label: 'Legal\nRights',
      icon: 'shield-checkmark-outline',
      bg: colors.sky100,
      color: colors.royal700,
      onPress: () => navigation.navigate('LegalRights'),
    },
    {
      label: 'Preserve\nChecklist',
      icon: 'checkbox-outline',
      bg: '#E0F2FE',
      color: '#0369A1',
      onPress: () => navigation.navigate('Preservation'),
    },
    {
      label: 'Report\nFraud',
      icon: 'megaphone-outline',
      bg: colors.dangerLight,
      color: colors.danger,
      onPress: () => navigation.navigate('ReportingGuide'),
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
            tintColor={colors.royal600}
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
                onPress={() => navigation.navigate('Search')}
                style={styles.iconCircle}
              >
                <Ionicons name="search" size={19} color={colors.white} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate('Notifications')}
                style={styles.iconCircle}
              >
                <Ionicons name="notifications-outline" size={19} color={colors.white} />
                {unreadCount > 0 ? (
                  <View style={styles.notifDot}>
                    <Text style={styles.notifCount}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.heroBody}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.greeting}>Hello, {firstName}</Text>
              <Text style={styles.heroTitle}>Stay Fraud-Ready & Legally Protected</Text>
              <View style={styles.xpRow}>
                <View style={styles.xpBadge}>
                  <Ionicons name="flash" size={12} color="#FDE68A" />
                  <Text style={styles.xpText}>{user?.xpPoints ?? 0} XP</Text>
                </View>
                <View style={styles.xpBadge}>
                  <Ionicons name="flame" size={12} color="#FDBA74" />
                  <Text style={styles.xpText}>{user?.streakDays ?? 1}d streak</Text>
                </View>
              </View>
            </View>
            <ProgressRing
              size={88}
              strokeWidth={8}
              progress={readinessScore}
              color={colors.sky300}
              sublabel="Ready"
            />
          </View>
        </LinearGradient>

        {/* Stats Strip */}
        <View style={styles.statsWrap}>
          <View style={[styles.statCard, shadows.card]}>
            <View style={styles.statCol}>
              <Text style={styles.statVal}>{evidenceList.length}</Text>
              <Text style={styles.statLabel}>Records</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statCol}>
              <Text style={[styles.statVal, { color: colors.royal600 }]}>{preservedCount}</Text>
              <Text style={styles.statLabel}>Preserved</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statCol}>
              <Text style={[styles.statVal, { color: colors.success }]}>{reportedCount}</Text>
              <Text style={styles.statLabel}>Reported</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statCol}>
              <Text style={[styles.statVal, { color: colors.navy800 }]}>
                {completedModules.length}/{FRAUD_MODULES.length}
              </Text>
              <Text style={styles.statLabel}>Modules</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          {/* Beginner-friendly / Guest starting tip */}
          {isGuest ? (
            <InfoCallout
              tone="warning"
              icon="lock-closed-outline"
              title="Guest Learning Mode Active"
              body="Enjoy all fraud awareness guides, legal rights, practice labs & quizzes. Sign in to unlock private evidence recording & PDF exports."
              style={{ marginBottom: spacing.md }}
            />
          ) : readinessScore < 40 ? (
            <InfoCallout
              tone="info"
              title="New to EVIDORA? Start in 2 Minutes"
              body="Tap Legal Rights to learn your protections, then use Record Evidence whenever you spot a suspicious message, call, or transaction."
              style={{ marginBottom: spacing.md }}
            />
          ) : null}

          {/* Quick Actions */}
          <SectionHeader title="Quick Actions" />
          <View style={styles.quickGrid}>
            {quickActions.map((qa) => (
              <TouchableOpacity
                key={qa.label}
                style={styles.quickItem}
                activeOpacity={0.82}
                onPress={qa.onPress}
              >
                <View style={[styles.quickIcon, { backgroundColor: qa.bg }, shadows.soft]}>
                  <Ionicons name={qa.icon} size={24} color={qa.color} />
                </View>
                <Text style={styles.quickLabel}>{qa.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Daily Fraud Tip */}
          <LinearGradient colors={gradients.lightSky} style={styles.tipCard}>
            <View style={styles.tipIcon}>
              <Ionicons name="bulb" size={20} color={colors.royal600} />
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

          {/* Interactive Practice Promo */}
          <SectionHeader
            title="Interactive Practice"
            actionLabel="View all"
            onAction={() => navigation.navigate('Activities')}
            style={{ marginTop: spacing.xl }}
          />
          <AppCard
            onPress={() => navigation.navigate('Activities')}
            style={styles.activityPromo}
          >
            <View style={styles.promoIcon}>
              <Ionicons name="game-controller-outline" size={26} color={colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.promoTitle}>Spot the Red Flags & Triage Labs</Text>
              <Text style={styles.promoSub}>
                Practice inspecting realistic scam SMS, WhatsApp threats & emergency steps.
              </Text>
            </View>
            <Ionicons name="arrow-forward-circle" size={28} color={colors.royal600} />
          </AppCard>

          {/* Recent Evidence */}
          <SectionHeader
            title="Recent Evidence"
            actionLabel={
              isGuest ? 'Unlock Vault' : evidenceList.length > 0 ? 'Manage Vault' : 'Add First'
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
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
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
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={styles.emptyMiniIcon}>
                  <Ionicons name="folder-open-outline" size={24} color={colors.royal600} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.evTitle}>Your Evidence Vault is empty</Text>
                  <Text style={styles.evMeta}>
                    Record incidents with photos, PDFs & SHA-256 integrity hashes.
                  </Text>
                </View>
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
                    <Ionicons name="document-lock-outline" size={20} color={colors.royal600} />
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

          {/* Featured Legal Rights */}
          <SectionHeader
            title="Know Your Legal Rights"
            actionLabel="All 6"
            onAction={() => navigation.navigate('LegalRights')}
            style={{ marginTop: spacing.xl }}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {LEGAL_RIGHTS.slice(0, 3).map((r) => (
              <AppCard
                key={r.id}
                onPress={() => navigation.navigate('LegalRights')}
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
    paddingBottom: 42,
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
  headerIcons: { flexDirection: 'row', gap: 10 },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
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
    borderColor: colors.navy900,
  },
  notifCount: { color: colors.white, fontSize: 9.5, fontWeight: '800' },
  heroBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: { color: colors.sky200, fontSize: 13.5, fontWeight: '600' },
  heroTitle: {
    color: colors.white,
    fontSize: 21,
    fontWeight: '800',
    marginTop: 4,
    lineHeight: 27,
  },
  xpRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  xpText: { color: colors.white, fontSize: 11.5, fontWeight: '700' },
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
    borderColor: '#E8EFFA',
  },
  statCol: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: '800', color: colors.navy950 },
  statLabel: { fontSize: 11, color: colors.slate500, fontWeight: '600', marginTop: 2 },
  divider: { width: 1, height: 28, backgroundColor: colors.slate200 },
  body: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
  quickGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  quickItem: { alignItems: 'center', width: '23%' },
  quickIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
  },
  quickLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.navy900,
    textAlign: 'center',
    lineHeight: 15,
  },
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
  tipText: { fontSize: 13, color: colors.navy900, lineHeight: 19, fontWeight: '500' },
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
    backgroundColor: colors.navy900,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoTitle: { fontSize: 14.5, fontWeight: '700', color: colors.navy950 },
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
  evTitle: { fontSize: 14, fontWeight: '700', color: colors.navy950 },
  evMeta: { fontSize: 12, color: colors.slate500, marginTop: 2 },
  rightPreview: {
    width: 224,
    marginRight: spacing.md,
  },
  rightPreviewTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.navy950,
    marginTop: 10,
    marginBottom: 5,
  },
  rightPreviewSub: { fontSize: 12, color: colors.slate600, lineHeight: 17 },
});
