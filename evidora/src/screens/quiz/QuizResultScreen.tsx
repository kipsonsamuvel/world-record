import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ProgressRing } from '../../components/ProgressRing';
import { AppButton, AppCard, Badge, EmptyState, ScreenHeader } from '../../components/ui';
import { QUIZ_SETS } from '../../constants/quizzes';
import { useAppData } from '../../context/AppContext';
import { colors, gradients, radius, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'QuizResult'>;

export const QuizResultScreen: React.FC<Props> = ({ route, navigation }) => {
  const { quizAttempts } = useAppData();
  const attempt = quizAttempts.find((a) => a.id === route.params.attemptId);
  const [showReview, setShowReview] = useState(true);

  if (!attempt) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title="Quiz Result" onBack={() => navigation.goBack()} />
        <EmptyState
          icon="trophy-outline"
          title="Result not found"
          subtitle="Return to the Progress Hub to view your quiz attempts."
          actionLabel="Back to Learning"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const quiz = QUIZ_SETS.find((q) => q.id === attempt.quizId);
  const incorrect = Math.max(0, attempt.totalQuestions - attempt.score);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Quiz Results"
        subtitle={attempt.quizTitle}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        <LinearGradient
          colors={attempt.passed ? gradients.navyHero : gradients.deepNavy}
          style={styles.hero}
        >
          <ProgressRing
            size={112}
            strokeWidth={10}
            progress={attempt.percentage}
            color={attempt.passed ? '#34D399' : '#FBBF24'}
            sublabel={attempt.passed ? 'Passed' : 'Review'}
          />
          <Text style={styles.heroTitle}>
            {attempt.passed ? 'Great Legal Readiness!' : 'Keep Practicing!'}
          </Text>
          <Text style={styles.heroSub}>
            Completed in {attempt.durationSeconds}s • Attempt saved to profile
          </Text>
          <View style={{ marginTop: 12 }}>
            <Badge
              label={attempt.passed ? 'PASSED' : 'NEEDS REVIEW'}
              tone={attempt.passed ? 'green' : 'amber'}
            />
          </View>
        </LinearGradient>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <AppCard style={styles.statCard}>
            <Text style={styles.statVal}>{attempt.totalQuestions}</Text>
            <Text style={styles.statLab}>Total</Text>
          </AppCard>
          <AppCard style={styles.statCard}>
            <Text style={[styles.statVal, { color: colors.success }]}>{attempt.score}</Text>
            <Text style={styles.statLab}>Correct</Text>
          </AppCard>
          <AppCard style={styles.statCard}>
            <Text style={[styles.statVal, { color: colors.danger }]}>{incorrect}</Text>
            <Text style={styles.statLab}>Incorrect</Text>
          </AppCard>
          <AppCard style={styles.statCard}>
            <Text style={[styles.statVal, { color: colors.royal }]}>
              {Math.round(attempt.percentage)}%
            </Text>
            <Text style={styles.statLab}>Score</Text>
          </AppCard>
        </View>

        <View style={{ gap: 10, marginBottom: spacing.lg }}>
          <AppButton
            title={showReview ? 'Hide Answer Review' : 'Review Answers'}
            variant="secondary"
            icon={showReview ? 'eye-off-outline' : 'eye-outline'}
            onPress={() => setShowReview((v) => !v)}
          />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <AppButton
              title="Retry Quiz"
              icon="refresh-outline"
              onPress={() => navigation.replace('QuizPlay', { quizId: attempt.quizId })}
              style={{ flex: 1 }}
            />
            <AppButton
              title="Back to Learning"
              variant="outline"
              onPress={() => navigation.popToTop()}
              style={{ flex: 1 }}
            />
          </View>
        </View>

        {showReview && quiz && attempt.answers.length > 0 ? (
          <View>
            <Text style={styles.reviewHeading}>Answer Explanations</Text>
            {quiz.questions.map((q, idx) => {
              const ans = attempt.answers.find((a) => a.questionId === q.id);
              const ok = ans?.isCorrect ?? false;
              const pickedLabel =
                ans && ans.selectedIndex >= 0 ? q.options[ans.selectedIndex] : 'Not answered';

              return (
                <AppCard
                  key={q.id}
                  style={[styles.revCard, { borderColor: ok ? '#A7F3D0' : '#FECACA' }]}
                >
                  <View style={styles.revTop}>
                    <Text style={styles.revNum}>Question {idx + 1}</Text>
                    <Badge label={ok ? 'Correct' : 'Incorrect'} tone={ok ? 'green' : 'red'} />
                  </View>
                  <Text style={styles.revQ}>{q.question}</Text>
                  {!ok ? (
                    <Text style={styles.revWrong}>Your answer: {pickedLabel}</Text>
                  ) : null}
                  <Text style={styles.revAns}>Correct: {q.options[q.correctIndex]}</Text>
                  <Text style={styles.revExp}>{q.explanation}</Text>
                </AppCard>
              );
            })}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  hero: {
    borderRadius: radius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  heroTitle: { color: colors.white, fontSize: 22, fontWeight: '800', marginTop: spacing.md },
  heroSub: { color: colors.sky200, fontSize: 12.5, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: spacing.lg },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 12, paddingHorizontal: 4 },
  statVal: { fontSize: 19, fontWeight: '800', color: colors.navy },
  statLab: { fontSize: 11, color: colors.slate500, fontWeight: '700', marginTop: 2 },
  reviewHeading: { fontSize: 16, fontWeight: '800', color: colors.navy, marginBottom: spacing.md },
  revCard: { marginBottom: spacing.sm },
  revTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  revNum: { fontSize: 12, fontWeight: '800', color: colors.royal700 },
  revQ: { fontSize: 13.5, fontWeight: '700', color: colors.navy, marginBottom: 5 },
  revWrong: { fontSize: 12, fontWeight: '600', color: colors.dangerText, marginBottom: 2 },
  revAns: { fontSize: 12.5, fontWeight: '700', color: colors.successText, marginBottom: 4 },
  revExp: { fontSize: 12, color: colors.slate600, lineHeight: 17 },
});
