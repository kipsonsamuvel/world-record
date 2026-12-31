import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppCard, Badge, ScreenHeader } from '../../components/ui';
import { INTERACTIVE_ACTIVITIES } from '../../constants/activities';
import { useAppData } from '../../context/AppContext';
import { colors, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Activities'>;

export const ActivitiesScreen: React.FC<Props> = ({ navigation }) => {
  const { activityAttempts } = useAppData();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Interactive Practice Labs"
        subtitle="Hands-on fraud spotting & emergency triage"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        {INTERACTIVE_ACTIVITIES.map((act) => {
          const attempts = activityAttempts.filter((a) => a.activityId === act.id);
          const best = attempts.reduce((max, a) => Math.max(max, Math.round((a.score / Math.max(1, a.maxScore)) * 100)), 0);

          return (
            <AppCard
              key={act.id}
              onPress={() => navigation.navigate('ActivityPlayer', { activityId: act.id })}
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
                  <View style={{ flexDirection: 'row', gap: 6, marginBottom: 5 }}>
                    <Badge
                      label={act.type === 'red_flag' ? 'Red-Flag Lab' : 'Triage Lab'}
                      tone={act.type === 'red_flag' ? 'red' : 'blue'}
                    />
                    <Badge label={`+${act.xpReward} XP`} tone="amber" />
                  </View>
                  <Text style={styles.title}>{act.title}</Text>
                  <Text style={styles.sub}>{act.channel} • {act.difficulty}</Text>
                  {attempts.length > 0 ? (
                    <Text style={styles.best}>Best score: {best}% ({attempts.length} attempt(s))</Text>
                  ) : null}
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.slate400} />
              </View>
            </AppCard>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 15, fontWeight: '700', color: colors.navy950 },
  sub: { fontSize: 12, color: colors.slate500, marginTop: 2 },
  best: { fontSize: 11.5, color: colors.successText, fontWeight: '700', marginTop: 4 },
});
