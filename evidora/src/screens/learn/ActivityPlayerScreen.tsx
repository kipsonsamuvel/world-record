import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton, AppCard, Badge, ScreenHeader } from '../../components/ui';
import { INTERACTIVE_ACTIVITIES } from '../../constants/activities';
import { useAppData } from '../../context/AppContext';
import { colors, radius, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'ActivityPlayer'>;

export const ActivityPlayerScreen: React.FC<Props> = ({ route, navigation }) => {
  const { recordActivityAttempt } = useAppData();
  const activity =
    INTERACTIVE_ACTIVITIES.find((a) => a.id === route.params.activityId) ??
    INTERACTIVE_ACTIVITIES[0];

  // Red Flag state
  const [selectedClues, setSelectedClues] = useState<string[]>([]);
  // Triage state (shuffled deterministically once)
  const shuffledSteps = useMemo(() => {
    const steps = activity.triageSteps ? [...activity.triageSteps] : [];
    return steps.sort((a, b) => a.label.localeCompare(b.label));
  }, [activity]);
  const [pickedOrder, setPickedOrder] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const toggleClue = (id: string) => {
    if (submitted) return;
    setSelectedClues((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleTriage = (id: string) => {
    if (submitted) return;
    setPickedOrder((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const computedScore = useMemo(() => {
    if (activity.type === 'red_flag') {
      const clues = activity.clues ?? [];
      let correct = 0;
      for (const c of clues) {
        const picked = selectedClues.includes(c.id);
        if ((c.isRedFlag && picked) || (!c.isRedFlag && !picked)) correct += 1;
      }
      return { score: correct, max: clues.length };
    }
    const steps = activity.triageSteps ?? [];
    let correct = 0;
    pickedOrder.forEach((id, idx) => {
      const target = steps.find((s) => s.id === id);
      if (target && target.correctOrder === idx + 1) correct += 1;
    });
    return { score: correct, max: steps.length };
  }, [activity, selectedClues, pickedOrder]);

  const handleSubmit = async () => {
    setSubmitted(true);
    const pct = computedScore.score / Math.max(1, computedScore.max);
    await recordActivityAttempt(
      activity.id,
      activity.type,
      computedScore.score,
      computedScore.max,
      Math.round(activity.xpReward * Math.max(0.25, pct))
    );
  };

  const handleReset = () => {
    setSelectedClues([]);
    setPickedOrder([]);
    setSubmitted(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title={activity.type === 'red_flag' ? 'Red-Flag Inspector' : 'Emergency Triage'}
        subtitle={`${activity.channel} • ~${activity.type === 'red_flag' ? 4 : 3} min • ${activity.difficulty}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        <Text style={styles.title}>{activity.title}</Text>
        <Text style={styles.prompt}>{activity.scenarioPrompt}</Text>

        {activity.type === 'red_flag' ? (
          <AppCard style={styles.messageFrame}>
            <View style={styles.msgHeader}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={18} color={colors.white} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.sender}>{activity.messageSender}</Text>
                <Text style={styles.msgTime}>{activity.messageTime}</Text>
              </View>
              <Badge label={activity.channel} tone="navy" />
            </View>

            {(activity.clues ?? []).map((clue) => {
              const selected = selectedClues.includes(clue.id);
              let bg: string = '#F8FAFC';
              let border: string = colors.slate200;
              if (submitted) {
                if (clue.isRedFlag && selected) {
                  bg = colors.successLight;
                  border = colors.success;
                } else if (clue.isRedFlag && !selected) {
                  bg = colors.warningLight;
                  border = colors.warning;
                } else if (!clue.isRedFlag && selected) {
                  bg = colors.dangerLight;
                  border = colors.danger;
                }
              } else if (selected) {
                bg = colors.sky100;
                border = colors.royal600;
              }

              return (
                <TouchableOpacity
                  key={clue.id}
                  activeOpacity={0.85}
                  onPress={() => toggleClue(clue.id)}
                  style={[styles.clueChip, { backgroundColor: bg, borderColor: border }]}
                >
                  <View style={styles.clueTop}>
                    <Text style={styles.clueLabel}>{clue.label.toUpperCase()}</Text>
                    {submitted ? (
                      <Badge
                        label={clue.isRedFlag ? 'RED FLAG' : 'NORMAL'}
                        tone={clue.isRedFlag ? 'red' : 'slate'}
                      />
                    ) : selected ? (
                      <Ionicons name="flag" size={15} color={colors.royal600} />
                    ) : null}
                  </View>
                  <Text style={styles.clueText}>{clue.snippet}</Text>
                  {submitted ? (
                    <Text style={styles.clueExp}>{clue.explanation}</Text>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </AppCard>
        ) : (
          <View>
            {shuffledSteps.map((step) => {
              const pickedIdx = pickedOrder.indexOf(step.id);
              const isPicked = pickedIdx !== -1;
              const isCorrectPos = submitted && isPicked && step.correctOrder === pickedIdx + 1;

              return (
                <TouchableOpacity
                  key={step.id}
                  activeOpacity={0.86}
                  onPress={() => toggleTriage(step.id)}
                >
                  <AppCard
                    style={[
                      styles.triageCard,
                      isPicked && !submitted && { borderColor: colors.royal600, backgroundColor: colors.ice50 },
                      submitted &&
                        (isCorrectPos
                          ? { borderColor: colors.success, backgroundColor: colors.successLight }
                          : { borderColor: colors.danger, backgroundColor: colors.dangerLight }),
                    ]}
                  >
                    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                      <View
                        style={[
                          styles.orderCircle,
                          isPicked && { backgroundColor: submitted ? (isCorrectPos ? colors.success : colors.danger) : colors.royal600 },
                        ]}
                      >
                        <Text style={[styles.orderNum, isPicked && { color: colors.white }]}>
                          {isPicked ? pickedIdx + 1 : '–'}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.triageLabel}>{step.label}</Text>
                        {submitted ? (
                          <Text style={styles.triageExp}>
                            Correct order #{step.correctOrder}: {step.reason}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  </AppCard>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {submitted ? (
          <AppCard style={styles.resultBanner}>
            <Text style={styles.resultTitle}>
              Score: {computedScore.score} / {computedScore.max} (
              {Math.round((computedScore.score / Math.max(1, computedScore.max)) * 100)}%)
            </Text>
            <Text style={styles.resultSub}>
              Review the explanations highlighted above to sharpen your fraud detection instinct.
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: spacing.md }}>
              <AppButton title="Try Again" variant="secondary" onPress={handleReset} style={{ flex: 1 }} />
              <AppButton title="All Labs" onPress={() => navigation.goBack()} style={{ flex: 1 }} />
            </View>
          </AppCard>
        ) : (
          <AppButton
            title={
              activity.type === 'red_flag'
                ? `Check My Findings (${selectedClues.length} selected)`
                : `Check Order (${pickedOrder.length}/${shuffledSteps.length} ranked)`
            }
            size="lg"
            disabled={
              activity.type === 'red_flag'
                ? selectedClues.length === 0
                : pickedOrder.length < shuffledSteps.length
            }
            onPress={handleSubmit}
            style={{ marginTop: spacing.md }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  title: { fontSize: 20, fontWeight: '800', color: colors.navy950, marginBottom: 6 },
  prompt: { fontSize: 13.5, color: colors.slate600, lineHeight: 20, marginBottom: spacing.lg },
  messageFrame: { marginBottom: spacing.md },
  msgHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.slate100,
    marginBottom: 12,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.navy900,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sender: { fontSize: 13.5, fontWeight: '700', color: colors.navy950 },
  msgTime: { fontSize: 11, color: colors.slate400 },
  clueChip: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 9,
  },
  clueTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  clueLabel: { fontSize: 10, fontWeight: '800', color: colors.slate500, letterSpacing: 0.6 },
  clueText: { fontSize: 13.5, color: colors.navy950, fontWeight: '500', lineHeight: 20 },
  clueExp: { fontSize: 12, color: colors.slate700, marginTop: 6, fontStyle: 'italic', lineHeight: 17 },
  triageCard: { marginBottom: spacing.sm },
  orderCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.slate100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderNum: { fontSize: 13, fontWeight: '800', color: colors.slate600 },
  triageLabel: { fontSize: 13.5, fontWeight: '600', color: colors.navy950, lineHeight: 20 },
  triageExp: { fontSize: 12, color: colors.slate800, marginTop: 5, lineHeight: 17 },
  resultBanner: { marginTop: spacing.md, borderColor: colors.sky300, backgroundColor: colors.ice50 },
  resultTitle: { fontSize: 19, fontWeight: '800', color: colors.navy950 },
  resultSub: { fontSize: 13, color: colors.slate600, marginTop: 4, lineHeight: 19 },
});
