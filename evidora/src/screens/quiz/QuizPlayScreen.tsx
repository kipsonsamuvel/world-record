import React, { useEffect, useRef, useState } from 'react';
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
  const [selectedMap, setSelectedMap] = useState<Record<string, number>>({});
  const [timerOn, setTimerOn] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [instantFeedback, setInstantFeedback] = useState(true);
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!timerOn) return;
    const id = setInterval(() => {
      setElapsed(Math.max(0, Math.floor((Date.now() - startedAtRef.current) / 1000)));
    }, 1000);
    return () => clearInterval(id);
  }, [timerOn]);

  const currentQ = quiz.questions[index];
  const selected = selectedMap[currentQ.id] ?? null;
  const revealed = instantFeedback && Boolean(revealedMap[currentQ.id]);
  const answeredCount = Object.keys(selectedMap).length;
  const progress = (answeredCount / quiz.questions.length) * 100;

  const formatTimer = (secs: number) =>
    `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

  const handleSelect = (optIdx: number) => {
    if (revealed) return;
    setSelectedMap((prev) => ({ ...prev, [currentQ.id]: optIdx }));
    if (instantFeedback) {
      const ok = optIdx === currentQ.correctIndex;
      triggerHaptic(ok ? 'success' : 'error');
      setRevealedMap((prev) => ({ ...prev, [currentQ.id]: true }));
    }
  };

  const handleRestart = () => {
    startedAtRef.current = Date.now();
    setIndex(0);
    setSelectedMap({});
    setRevealedMap({});
    setElapsed(0);
  };

  const handleSubmitQuiz = async () => {
    setSubmitting(true);
    try {
      const answers: QuizAnswerRecord[] = quiz.questions.map((q) => {
        const picked = selectedMap[q.id] ?? -1;
        return {
          questionId: q.id,
          selectedIndex: picked,
          correctIndex: q.correctIndex,
          isCorrect: picked === q.correctIndex,
        };
      });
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
        subtitle={`Question ${index + 1} of ${quiz.questions.length} • ${answeredCount} answered`}
        onBack={() => navigation.goBack()}
        right={
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Restart quiz"
            onPress={handleRestart}
            style={styles.headerIcon}
          >
            <Ionicons name="refresh" size={19} color={colors.white} />
          </TouchableOpacity>
        }
      />

      {/* Timer & Feedback Mode Bar */}
      <View style={styles.toolbar}>
        <TouchableOpacity
          onPress={() => setTimerOn((v) => !v)}
          style={styles.toolChip}
        >
          <Ionicons
            name={timerOn ? 'timer-outline' : 'timer'}
            size={14}
            color={timerOn ? colors.royal700 : colors.slate500}
          />
          <Text style={[styles.toolText, timerOn && { color: colors.royal700 }]}>
            {timerOn ? formatTimer(elapsed) : 'Timer Off'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setInstantFeedback((v) => !v)}
          style={styles.toolChip}
        >
          <Ionicons
            name={instantFeedback ? 'flash-outline' : 'document-text-outline'}
            size={14}
            color={colors.navy}
          />
          <Text style={styles.toolText}>
            {instantFeedback ? 'Instant Feedback' : 'End-of-Quiz Feedback'}
          </Text>
        </TouchableOpacity>
      </View>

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
            border = colors.royal;
            badgeColor = colors.royal;
            badgeText = colors.white;
          }

          return (
            <TouchableOpacity
              key={idx}
              accessibilityRole="radio"
              accessibilityState={{ selected: isPicked }}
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

        {/* Previous / Next / Submit Controls */}
        <View style={styles.navRow}>
          <AppButton
            title="Previous"
            variant="secondary"
            icon="arrow-back"
            disabled={index === 0}
            onPress={() => setIndex((i) => Math.max(0, i - 1))}
            style={{ flex: 0.9 }}
          />
          {index < quiz.questions.length - 1 ? (
            <AppButton
              title="Next"
              rightIcon="arrow-forward"
              onPress={() => setIndex((i) => i + 1)}
              style={{ flex: 1.1 }}
            />
          ) : (
            <AppButton
              title="Submit Quiz"
              icon="trophy-outline"
              loading={submitting}
              disabled={answeredCount === 0}
              onPress={handleSubmitQuiz}
              style={{ flex: 1.1 }}
            />
          )}
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md }}>
          <AppButton
            title="Restart"
            variant="ghost"
            size="sm"
            icon="refresh-outline"
            onPress={handleRestart}
          />
          {answeredCount === quiz.questions.length && index < quiz.questions.length - 1 ? (
            <AppButton
              title="Submit Now"
              variant="outline"
              size="sm"
              loading={submitting}
              onPress={handleSubmitQuiz}
            />
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  headerIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.slate100,
  },
  toolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.ice50,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  toolText: { fontSize: 11.5, fontWeight: '700', color: colors.navy },
  track: { height: 5, backgroundColor: colors.sky100 },
  fill: { height: '100%', backgroundColor: colors.royal },
  qCard: { marginBottom: spacing.lg },
  qText: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.navy,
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
  optText: { flex: 1, fontSize: 14, fontWeight: '500', color: colors.navy, lineHeight: 20 },
  expCard: {
    backgroundColor: colors.ice50,
    borderColor: colors.sky300,
    marginTop: spacing.sm,
  },
  expTitle: { fontSize: 13.5, fontWeight: '800', color: colors.navy, marginBottom: 4 },
  expBody: { fontSize: 13, color: colors.slate700, lineHeight: 19 },
  navRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: spacing.lg,
  },
});
