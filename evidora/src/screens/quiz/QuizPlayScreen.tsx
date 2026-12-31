import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton, AppCard, Badge, ScreenHeader } from '../../components/ui';
import { QUIZ_SETS } from '../../constants/quizzes';
import { useAppData } from '../../context/AppContext';
import { triggerHaptic } from '../../utils';
import { colors, radius, spacing } from '../../theme/theme';
import { QuizAnswerRecord, RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'QuizPlay'>;

export const QuizPlayScreen: React.FC<Props> = ({ route, navigation }) => {
  const { recordQuizAttempt } = useAppData();
  const quiz = QUIZ_SETS.find((q) => q.id === route.params.quizId) ?? QUIZ_SETS[0];
  const startedAtRef = useRef(Date.now());

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState<QuizAnswerRecord[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const currentQ = quiz.questions[index];
  const progress = ((index + (revealed ? 1 : 0)) / quiz.questions.length) * 100;

  const handleSelect = (optIdx: number) => {
    if (revealed) return;
    setSelected(optIdx);
  };

  const handleConfirm = () => {
    if (selected === null) return;
    const isCorrect = selected === currentQ.correctIndex;
    triggerHaptic(isCorrect ? 'success' : 'error');
    setRevealed(true);
    setAnswers((prev) => [
      ...prev,
      {
        questionId: currentQ.id,
        selectedIndex: selected,
        correctIndex: currentQ.correctIndex,
        isCorrect,
      },
    ]);
  };

  const handleNext = async () => {
    if (index < quiz.questions.length - 1) {
      setIndex((i) => i + 1);
      setSelected(null);
      setRevealed(false);
      return;
    }

    setSubmitting(true);
    try {
      const score = answers.filter((a) => a.isCorrect).length;
      const total = quiz.questions.length;
      const percentage = Math.round((score / total) * 100);
      const durationSeconds = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
      const attempt = await recordQuizAttempt({
        quizId: quiz.id,
        quizTitle: quiz.title,
        score,
        totalQuestions: total,
        percentage,
        passed: percentage >= quiz.passingScore,
        durationSeconds,
        answers,
      });
      navigation.replace('QuizResult', { attemptId: attempt.id });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title={quiz.title}
        subtitle={`Question ${index + 1} of ${quiz.questions.length}`}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress}%` }]} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        <AppCard style={styles.qCard}>
          <Badge label={currentQ.legalRef} tone="blue" />
          <Text style={styles.qText}>{currentQ.question}</Text>
        </AppCard>

        {currentQ.options.map((opt, idx) => {
          const isPicked = selected === idx;
          const isCorrect = idx === currentQ.correctIndex;
          let bg: string = colors.white;
          let border: string = colors.slate200;
          let badgeColor: string = colors.slate100;
          let badgeText: string = colors.slate700;

          if (revealed) {
            if (isCorrect) {
              bg = colors.successLight;
              border = colors.success;
              badgeColor = colors.success;
              badgeText = colors.white;
            } else if (isPicked && !isCorrect) {
              bg = colors.dangerLight;
              border = colors.danger;
              badgeColor = colors.danger;
              badgeText = colors.white;
            }
          } else if (isPicked) {
            bg = colors.ice50;
            border = colors.royal600;
            badgeColor = colors.royal600;
            badgeText = colors.white;
          }

          return (
            <TouchableOpacity
              key={idx}
              activeOpacity={0.85}
              onPress={() => handleSelect(idx)}
              style={[styles.optionCard, { backgroundColor: bg, borderColor: border }]}
            >
              <View style={[styles.optLetter, { backgroundColor: badgeColor }]}>
                <Text style={[styles.optLetterText, { color: badgeText }]}>
                  {String.fromCharCode(65 + idx)}
                </Text>
              </View>
              <Text style={styles.optText}>{opt}</Text>
              {revealed && isCorrect ? (
                <Ionicons name="checkmark-circle" size={21} color={colors.success} />
              ) : null}
              {revealed && isPicked && !isCorrect ? (
                <Ionicons name="close-circle" size={21} color={colors.danger} />
              ) : null}
            </TouchableOpacity>
          );
        })}

        {revealed ? (
          <AppCard style={styles.expCard}>
            <Text style={styles.expTitle}>
              {selected === currentQ.correctIndex ? '✓ Correct Answer!' : '✕ Review This Concept'}
            </Text>
            <Text style={styles.expBody}>{currentQ.explanation}</Text>
          </AppCard>
        ) : null}

        <View style={{ marginTop: spacing.lg }}>
          {revealed ? (
            <AppButton
              title={index < quiz.questions.length - 1 ? 'Next Question' : 'View Results'}
              onPress={handleNext}
              loading={submitting}
              icon={index < quiz.questions.length - 1 ? 'arrow-forward' : 'trophy-outline'}
              size="lg"
            />
          ) : (
            <AppButton
              title="Submit Answer"
              onPress={handleConfirm}
              disabled={selected === null}
              size="lg"
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  track: { height: 6, backgroundColor: colors.sky100 },
  fill: { height: '100%', backgroundColor: colors.royal600 },
  qCard: { marginBottom: spacing.lg },
  qText: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.navy950,
    lineHeight: 25,
    marginTop: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: radius.md,
    padding: 13,
    marginBottom: spacing.sm,
    gap: 12,
  },
  optLetter: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optLetterText: { fontSize: 13, fontWeight: '800' },
  optText: { flex: 1, fontSize: 14, fontWeight: '500', color: colors.navy950, lineHeight: 20 },
  expCard: {
    backgroundColor: colors.ice50,
    borderColor: colors.sky300,
    marginTop: spacing.sm,
  },
  expTitle: { fontSize: 13.5, fontWeight: '800', color: colors.navy900, marginBottom: 4 },
  expBody: { fontSize: 13, color: colors.slate700, lineHeight: 19 },
});
