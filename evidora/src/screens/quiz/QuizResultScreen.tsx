import React from 'react';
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

  if (!attempt) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title="Quiz Result" onBack={() => navigation.goBack()} />
        <EmptyState
          icon="trophy-outline"
          title="Result not found"
          subtitle="Return to the quiz hub to review your attempts."
          actionLabel="Back to Quizzes"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const quiz = QUIZ_SETS.find((q) => q.id === attempt.quizId);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Assessment Results"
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
            {attempt.score} out of {attempt.totalQuestions} correct • {attempt.durationSeconds}s
          </Text>
          <View style={styles.badgeWrap}>
            <Badge
              label={attempt.passed ? 'PASSED' : 'NEEDS REVIEW'}
              tone={attempt.passed ? 'green' : 'amber'}
            />
          </View>
        </LinearGradient>

        {quiz && attempt.answers.length > 0 ? (
          <View style={{ marginBottom: spacing.lg }}>
            <Text style={styles.reviewHeading}>Question Breakdown</Text>
            {quiz.questions.map((q, idx) => {
              const ans = attempt.answers.find((a) => a.questionId === q.id);
              const ok = ans?.isCorrect ?? false;
              return (
                <AppCard
                  key={q.id}
                  style={[
                    styles.revCard,
                    { borderColor: ok ? '#A7F3D0' : '#FECACA' },
                  ]}
                >
                  <View style={styles.revTop}>
                    <Text style={styles.revNum}>Q{idx + 1}</Text>
                    <Badge label={ok ? 'Correct' : 'Missed'} tone={ok ? 'green' : 'red'} />
                  </View>
                  <Text style={styles.revQ}>{q.question}</Text>
                  <Text style={styles.revAns}>
                    Correct: {q.options[q.correctIndex]}
                  </Text>
                  <Text style={styles.revExp}>{q.explanation}</Text>
                </AppCard>
              );
            })}
          </View>
        ) : null}

        <View style={{ gap: 10 }}>
          <AppButton
            title="Retake Quiz"
            icon="refresh-outline"
            onPress={() => navigation.replace('QuizPlay', { quizId: attempt.quizId })}
            size="lg"
          />
          <AppButton
            title="Back to Quiz Hub"
            variant="secondary"
            onPress={() => navigation.popToTop()}
          />
        </View>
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
    marginBottom: spacing.xl,
  },
  heroTitle: { color: colors.white, fontSize: 22, fontWeight: '800', marginTop: spacing.md },
  heroSub: { color: colors.sky200, fontSize: 13.5, marginTop: 4 },
  badgeWrap: { marginTop: 12 },
  reviewHeading: { fontSize: 16, fontWeight: '800', color: colors.navy950, marginBottom: spacing.md },
  revCard: { marginBottom: spacing.sm },
  revTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  revNum: { fontSize: 12, fontWeight: '800', color: colors.royal700 },
  revQ: { fontSize: 13.5, fontWeight: '700', color: colors.navy950, marginBottom: 4 },
  revAns: { fontSize: 12.5, fontWeight: '700', color: colors.successText, marginBottom: 4 },
  revExp: { fontSize: 12, color: colors.slate600, lineHeight: 17 },
});
