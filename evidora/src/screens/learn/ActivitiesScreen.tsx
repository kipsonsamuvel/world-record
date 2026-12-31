import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton, AppCard, Badge, Chip, ScreenHeader } from '../../components/ui';
import { INTERACTIVE_ACTIVITIES } from '../../constants/activities';
import { useAppData } from '../../context/AppContext';
import { colors, spacing } from '../../theme/theme';
import { DifficultyLevel, RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Activities'>;
type LevelFilter = 'all' | DifficultyLevel;

const LEVELS: LevelFilter[] = ['all', 'beginner', 'intermediate', 'advanced'];

export const ActivitiesScreen: React.FC<Props> = ({ navigation }) => {
  const { activityAttempts } = useAppData();
  const [level, setLevel] = useState<LevelFilter>('all');

  const visible = useMemo(
    () =>
      level === 'all'
        ? INTERACTIVE_ACTIVITIES
        : INTERACTIVE_ACTIVITIES.filter((a) => a.difficulty === level),
    [level]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Interactive Learning Activities"
        subtitle="Fraud spotting, evidence & emergency labs"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: spacing.md }}
        >
          {LEVELS.map((l) => (
            <Chip
              key={l}
              label={l === 'all' ? 'All Levels' : l.charAt(0).toUpperCase() + l.slice(1)}
              active={level === l}
              onPress={() => setLevel(l)}
            />
          ))}
        </ScrollView>

        {visible.map((act) => {
          const attempts = activityAttempts.filter((a) => a.activityId === act.id);
          const best = attempts.reduce(
            (max, a) => Math.max(max, Math.round((a.score / Math.max(1, a.maxScore)) * 100)),
            0
          );
          const estMinutes = act.type === 'red_flag' ? 4 : 3;

          return (
            <AppCard
              key={act.id}
              accentColor={act.type === 'red_flag' ? colors.danger : colors.royal}
              style={{ marginBottom: spacing.md }}
            >
              <View style={styles.row}>
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: act.type === 'red_flag' ? colors.dangerLight : colors.sky100 },
                  ]}
                >
                  <Ionicons
                    name={act.type === 'red_flag' ? 'flag-outline' : 'git-network-outline'}
                    size={24}
                    color={act.type === 'red_flag' ? colors.danger : colors.royal700}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.badgeRow}>
                    <Badge
                      label={act.type === 'red_flag' ? 'Red-Flag Lab' : 'Triage Lab'}
                      tone={act.type === 'red_flag' ? 'red' : 'blue'}
                    />
                    <Badge
                      label={act.difficulty}
                      tone={
                        act.difficulty === 'beginner'
                          ? 'green'
                          : act.difficulty === 'intermediate'
                          ? 'amber'
                          : 'red'
                      }
                    />
                    <Badge label={`+${act.xpReward} XP`} tone="amber" />
                  </View>
                  <Text style={styles.title}>{act.title}</Text>
                  <Text style={styles.desc}>{act.scenarioPrompt}</Text>
                  <View style={styles.metaRow}>
                    <Text style={styles.meta}>
                      <Ionicons name="time-outline" size={12} /> ~{estMinutes} min
                    </Text>
                    <Text style={styles.meta}>• {act.channel}</Text>
                  </View>
                  {attempts.length > 0 ? (
                    <Text style={styles.best}>
                      Completed • Best: {best}% ({attempts.length} attempt(s))
                    </Text>
                  ) : null}
                </View>
              </View>
              <AppButton
                title={attempts.length > 0 ? 'Practice Again' : 'Start Activity'}
                size="sm"
                rightIcon="arrow-forward"
                onPress={() => navigation.navigate('ActivityPlayer', { activityId: act.id })}
                style={{ marginTop: spacing.md }}
              />
            </AppCard>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeRow: { flexDirection: 'row', gap: 5, flexWrap: 'wrap', marginBottom: 5 },
  title: { fontSize: 15.5, fontWeight: '700', color: colors.navy },
  desc: { fontSize: 12.5, color: colors.slate600, marginTop: 3, lineHeight: 18 },
  metaRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  meta: { fontSize: 11.5, color: colors.slate500, fontWeight: '600' },
  best: { fontSize: 11.5, color: colors.successText, fontWeight: '700', marginTop: 4 },
});
