import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppCard, Badge, Chip, InfoCallout, ScreenHeader } from '../../components/ui';
import { PRESERVATION_STEPS } from '../../constants/preservation';
import { useAppData } from '../../context/AppContext';
import { colors, radius, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Preservation'>;

export const PreservationScreen: React.FC<Props> = ({ navigation }) => {
  const { checkedPreservationSteps, togglePreservationCheck } = useAppData();
  const [filter, setFilter] = React.useState<'all' | 'pending' | 'done'>('all');

  const groups = useMemo(() => {
    const map = new Map<string, typeof PRESERVATION_STEPS>();
    for (const s of PRESERVATION_STEPS) {
      const checked = checkedPreservationSteps.includes(s.id);
      if (filter === 'pending' && checked) continue;
      if (filter === 'done' && !checked) continue;
      const list = map.get(s.group) ?? [];
      list.push(s);
      map.set(s.group, list);
    }
    return Array.from(map.entries());
  }, [checkedPreservationSteps, filter]);

  const pct = Math.round((checkedPreservationSteps.length / PRESERVATION_STEPS.length) * 100);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Preservation Guidelines"
        subtitle={`${checkedPreservationSteps.length}/${PRESERVATION_STEPS.length} checklist items verified`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        <InfoCallout
          tone="info"
          icon="shield-checkmark-outline"
          title="Chain-of-Custody Awareness"
          body="Keep original uncropped screenshots, WhatsApp exports, emails, bank PDFs, and call logs intact. Log dates, times, and backups without editing source files."
          style={{ marginBottom: spacing.md }}
        />

        <AppCard style={styles.progressCard}>
          <View style={styles.progTop}>
            <Text style={styles.progTitle}>Evidence Readiness Checklist</Text>
            <Text style={styles.progPct}>{pct}%</Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${pct}%` }]} />
          </View>
          <Text style={styles.progSub}>
            Tap each guideline below as you verify your practice. Completed steps stay synced to your profile (+5 XP each).
          </Text>
        </AppCard>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: spacing.md }}
        >
          <Chip label={`All (${PRESERVATION_STEPS.length})`} active={filter === 'all'} onPress={() => setFilter('all')} />
          <Chip
            label={`Remaining (${PRESERVATION_STEPS.length - checkedPreservationSteps.length})`}
            active={filter === 'pending'}
            onPress={() => setFilter('pending')}
          />
          <Chip
            label={`Completed (${checkedPreservationSteps.length})`}
            active={filter === 'done'}
            onPress={() => setFilter('done')}
          />
        </ScrollView>

        {groups.map(([groupName, steps]) => (
          <View key={groupName} style={{ marginBottom: spacing.lg }}>
            <Text style={styles.groupTitle}>{groupName}</Text>
            {steps.map((step) => {
              const checked = checkedPreservationSteps.includes(step.id);
              return (
                <AppCard
                  key={step.id}
                  onPress={() => togglePreservationCheck(step.id)}
                  style={[styles.stepCard, checked && styles.stepChecked]}
                >
                  <View style={styles.stepTop}>
                    <TouchableOpacity
                      onPress={() => togglePreservationCheck(step.id)}
                      style={[styles.checkbox, checked && styles.checkboxOn]}
                    >
                      {checked ? <Ionicons name="checkmark" size={16} color={colors.white} /> : null}
                    </TouchableOpacity>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', gap: 6, marginBottom: 4 }}>
                        <Badge
                          label={step.priority}
                          tone={
                            step.priority === 'critical'
                              ? 'red'
                              : step.priority === 'high'
                              ? 'amber'
                              : 'blue'
                          }
                        />
                      </View>
                      <Text style={[styles.stepTitle, checked && { color: colors.royal700 }]}>
                        {step.title}
                      </Text>
                      <Text style={styles.stepDesc}>{step.description}</Text>

                      <View style={styles.doDont}>
                        <View style={styles.doBox}>
                          <Text style={styles.doLabel}>✓ DO</Text>
                          <Text style={styles.doText}>{step.doTip}</Text>
                        </View>
                        <View style={styles.dontBox}>
                          <Text style={styles.dontLabel}>✕ DON'T</Text>
                          <Text style={styles.dontText}>{step.dontTip}</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </AppCard>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  progressCard: { marginBottom: spacing.lg },
  progTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progTitle: { fontSize: 15, fontWeight: '800', color: colors.navy950 },
  progPct: { fontSize: 18, fontWeight: '800', color: colors.royal600 },
  track: {
    height: 10,
    backgroundColor: colors.sky100,
    borderRadius: 5,
    overflow: 'hidden',
    marginVertical: 10,
  },
  fill: { height: '100%', backgroundColor: colors.royal600, borderRadius: 5 },
  progSub: { fontSize: 12, color: colors.slate500, lineHeight: 17 },
  groupTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.navy900,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  stepCard: { marginBottom: spacing.sm },
  stepChecked: { borderColor: colors.sky300, backgroundColor: '#F8FBFF' },
  stepTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.slate300,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxOn: { backgroundColor: colors.royal600, borderColor: colors.royal600 },
  stepTitle: { fontSize: 14.5, fontWeight: '700', color: colors.navy950 },
  stepDesc: { fontSize: 12.5, color: colors.slate600, lineHeight: 18, marginTop: 3 },
  doDont: { flexDirection: 'row', gap: 8, marginTop: 10 },
  doBox: {
    flex: 1,
    backgroundColor: colors.successLight,
    borderRadius: radius.sm,
    padding: 8,
  },
  dontBox: {
    flex: 1,
    backgroundColor: colors.dangerLight,
    borderRadius: radius.sm,
    padding: 8,
  },
  doLabel: { fontSize: 10, fontWeight: '800', color: colors.successText, marginBottom: 2 },
  dontLabel: { fontSize: 10, fontWeight: '800', color: colors.dangerText, marginBottom: 2 },
  doText: { fontSize: 11.5, color: colors.successText, lineHeight: 16 },
  dontText: { fontSize: 11.5, color: colors.dangerText, lineHeight: 16 },
});
