import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ProgressRing } from '../../components/ProgressRing';
import { AppCard, Badge, ScreenHeader, SectionHeader } from '../../components/ui';
import { FRAUD_MODULES } from '../../constants/fraudModules';
import { LEGAL_RIGHTS } from '../../constants/legalRights';
import { PRESERVATION_STEPS } from '../../constants/preservation';
import { INTERACTIVE_ACTIVITIES } from '../../constants/activities';
import { QUIZ_SETS } from '../../constants/quizzes';
import { useAppData } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../lib/format';
import { colors, gradients, radius, spacing } from '../../theme/theme';
import { MainTabParamList, RootStackParamList } from '../../types/models';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'QuizTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const QuizHubScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { user } = useAuth();
  const {
    completedModules,
    completedRights,
    checkedPreservationSteps,
    quizAttempts,
    activityAttempts,
    readinessScore,
  } = useAppData();

  const uniquePassed = new Set(quizAttempts.filter((a) => a.passed).map((a) => a.quizId)).size;
  const uniqueActivities = new Set(activityAttempts.map((a) => a.activityId)).size;
  const avgPct =
    quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((s, a) => s + a.percentage, 0) / quizAttempts.length)
      : 0;

  const milestones = [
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
      label: 'Preservation Checklist',
      done: checkedPreservationSteps.length,
      total: PRESERVATION_STEPS.length,
      color: '#0284C7',
    },
    {
      label: 'Interactive Labs',
      done: uniqueActivities,
      total: INTERACTIVE_ACTIVITIES.length,
      color: colors.success,
    },
    {
      label: 'Quizzes Passed',
      done: uniquePassed,
      total: QUIZ_SETS.length,
      color: '#4F46E5',
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Learning Progress"
        subtitle={`${user?.xpPoints ?? 0} XP earned • ${user?.streakDays ?? 1}d streak`}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        {/* Overall Readiness Card */}
        <LinearGradient colors={gradients.navyHero} style={styles.summaryCard}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={styles.sumTag}>LEGAL READINESS SCORE</Text>
            <Text style={styles.sumTitle}>
              {uniquePassed} / {QUIZ_SETS.length} Quizzes Passed
            </Text>
            <Text style={styles.sumMeta}>
              Avg quiz score: {avgPct}% • {quizAttempts.length} attempt(s)
            </Text>
          </View>
          <ProgressRing
            size={84}
            strokeWidth={8}
            progress={readinessScore}
            color={colors.sky300}
            sublabel="Ready"
          />
        </LinearGradient>

        {/* Achievements & Certificates Banner */}
        <AppCard
          onPress={() => navigation.navigate('Achievements')}
          accentColor="#D97706"
          style={{ marginBottom: spacing.xl, backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }}
        >
          <View style={styles.qRow}>
            <View style={[styles.qIcon, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="ribbon" size={24} color="#D97706" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.qTitle, { color: colors.navy }]}>
                Achievements & Certificates
              </Text>
              <Text style={styles.qDesc}>
                Unlock badges & download educational completion certificates (PDF).
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#B45309" />
          </View>
        </AppCard>

        {/* Progress Breakdown Bars */}
        <SectionHeader title="Progress Breakdown" />
        <AppCard style={{ marginBottom: spacing.xl }}>
          {milestones.map((m, idx) => {
            const pct = Math.round((m.done / Math.max(1, m.total)) * 100);
            return (
              <View key={m.label} style={[styles.barItem, idx < milestones.length - 1 && { marginBottom: 14 }]}>
                <View style={styles.barHead}>
                  <Text style={styles.barLabel}>{m.label}</Text>
                  <Text style={styles.barVal}>
                    {m.done}/{m.total} ({pct}%)
                  </Text>
                </View>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: m.color }]} />
                </View>
              </View>
            );
          })}
        </AppCard>

        <SectionHeader title="Knowledge Quizzes" />
        {QUIZ_SETS.map((q) => {
          const attempts = quizAttempts.filter((a) => a.quizId === q.id);
          const best = attempts.reduce((m, a) => Math.max(m, a.percentage), 0);
          const passed = attempts.some((a) => a.passed);

          return (
            <AppCard
              key={q.id}
              onPress={() => navigation.navigate('QuizPlay', { quizId: q.id })}
              style={{ marginBottom: spacing.md }}
            >
              <View style={styles.qRow}>
                <View style={[styles.qIcon, passed && { backgroundColor: colors.successLight }]}>
                  <Ionicons
                    name={passed ? 'trophy' : 'help-circle-outline'}
                    size={24}
                    color={passed ? colors.success : colors.royal}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.badges}>
                    <Badge label={q.category} tone="blue" />
                    <Badge
                      label={q.difficulty}
                      tone={
                        q.difficulty === 'beginner'
                          ? 'green'
                          : q.difficulty === 'intermediate'
                          ? 'amber'
                          : 'red'
                      }
                    />
                    {passed ? <Badge label="Passed" tone="green" /> : null}
                  </View>
                  <Text style={styles.qTitle}>{q.title}</Text>
                  <Text style={styles.qDesc}>{q.description}</Text>
                  <View style={styles.qFoot}>
                    <Text style={styles.qMeta}>
                      {q.questions.length} MCQs • Pass {q.passingScore}%
                    </Text>
                    <Text style={[styles.qMeta, { color: colors.royal, fontWeight: '700' }]}>
                      {attempts.length > 0 ? `Best: ${Math.round(best)}%` : 'Start →'}
                    </Text>
                  </View>
                </View>
              </View>
            </AppCard>
          );
        })}

        {quizAttempts.length > 0 ? (
          <>
            <SectionHeader title="Recent Attempts" style={{ marginTop: spacing.lg }} />
            {quizAttempts.slice(0, 6).map((a) => (
              <AppCard
                key={a.id}
                onPress={() => navigation.navigate('QuizResult', { attemptId: a.id })}
                style={{ marginBottom: spacing.sm }}
              >
                <View style={styles.histRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.histTitle} numberOfLines={1}>
                      {a.quizTitle}
                    </Text>
                    <Text style={styles.histMeta}>
                      {formatDate(a.completedAt)} • {a.score}/{a.totalQuestions} correct
                    </Text>
                  </View>
                  <Badge
                    label={`${Math.round(a.percentage)}%`}
                    tone={a.passed ? 'green' : 'amber'}
                  />
                </View>
              </AppCard>
            ))}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  summaryCard: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  sumTag: { color: colors.sky200, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.8 },
  sumTitle: { color: colors.white, fontSize: 20, fontWeight: '800', marginTop: 4 },
  sumMeta: { color: '#CBD5E1', fontSize: 12.5, marginTop: 4 },
  barItem: {},
  barHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  barLabel: { fontSize: 13.5, fontWeight: '700', color: colors.navy },
  barVal: { fontSize: 12, fontWeight: '700', color: colors.slate500 },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.sky100,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  qRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  qIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badges: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginBottom: 5 },
  qTitle: { fontSize: 15.5, fontWeight: '700', color: colors.navy },
  qDesc: { fontSize: 12.5, color: colors.slate500, marginTop: 2, lineHeight: 18 },
  qFoot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.slate100,
  },
  qMeta: { fontSize: 12, color: colors.slate500, fontWeight: '600' },
  histRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  histTitle: { fontSize: 14, fontWeight: '700', color: colors.navy },
  histMeta: { fontSize: 12, color: colors.slate500, marginTop: 2 },
});
