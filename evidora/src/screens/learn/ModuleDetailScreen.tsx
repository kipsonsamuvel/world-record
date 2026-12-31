import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton, AppCard, Badge, ScreenHeader } from '../../components/ui';
import { FRAUD_MODULES } from '../../constants/fraudModules';
import { useAppData } from '../../context/AppContext';
import { colors, radius, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'ModuleDetail'>;

export const ModuleDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const mod = FRAUD_MODULES.find((m) => m.id === route.params.moduleId) ?? FRAUD_MODULES[0];
  const { completedModules, bookmarks, toggleModuleComplete, toggleBookmarkItem } = useAppData();

  const isDone = completedModules.includes(mod.id);
  const isSaved = bookmarks.includes(`module:${mod.id}`);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title={mod.category}
        subtitle={`${mod.readMinutes} min read • ${mod.difficulty}`}
        onBack={() => navigation.goBack()}
        right={
          <TouchableOpacity
            onPress={() => toggleBookmarkItem('module', mod.id)}
            style={styles.bmBtn}
          >
            <Ionicons
              name={isSaved ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={colors.white}
            />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.sm }}>
          <Badge label={mod.category} tone="blue" />
          <Badge label={mod.difficulty} tone="navy" />
          {isDone ? <Badge label="Completed" tone="green" icon="checkmark-circle" /> : null}
        </View>
        <Text style={styles.title}>{mod.title}</Text>
        <Text style={styles.summary}>{mod.summary}</Text>

        {/* Key Points */}
        <AppCard style={styles.section}>
          <View style={styles.secHead}>
            <Ionicons name="bulb-outline" size={19} color={colors.royal600} />
            <Text style={styles.secTitle}>Key Takeaways</Text>
          </View>
          {mod.keyPoints.map((kp, i) => (
            <View key={i} style={styles.bulletRow}>
              <View style={styles.bulletDot} />
              <Text style={styles.bulletText}>{kp}</Text>
            </View>
          ))}
        </AppCard>

        {/* Red Flags */}
        <AppCard style={[styles.section, { borderColor: '#FECACA', backgroundColor: '#FFFBFB' }]}>
          <View style={styles.secHead}>
            <Ionicons name="warning-outline" size={19} color={colors.danger} />
            <Text style={[styles.secTitle, { color: colors.dangerText }]}>Warning Red Flags</Text>
          </View>
          {mod.redFlags.map((rf, i) => (
            <View key={i} style={styles.bulletRow}>
              <Ionicons name="alert-circle" size={15} color={colors.danger} style={{ marginTop: 2 }} />
              <Text style={styles.bulletText}>{rf}</Text>
            </View>
          ))}
        </AppCard>

        {/* Real-World Example */}
        <AppCard style={styles.section}>
          <View style={styles.secHead}>
            <Ionicons name="briefcase-outline" size={19} color={colors.navy900} />
            <Text style={styles.secTitle}>Real-World Case: {mod.realExample.title}</Text>
          </View>
          <Text style={styles.caseLabel}>SCENARIO</Text>
          <Text style={styles.caseBody}>{mod.realExample.scenario}</Text>
          <Text style={[styles.caseLabel, { color: colors.dangerText }]}>OUTCOME</Text>
          <Text style={styles.caseBody}>{mod.realExample.outcome}</Text>
          <View style={styles.lessonBox}>
            <Text style={styles.lessonTitle}>Practical Lesson</Text>
            <Text style={styles.lessonBody}>{mod.realExample.lesson}</Text>
          </View>
        </AppCard>

        {/* Evidence Preservation Tip */}
        <View style={styles.tipBox}>
          <Ionicons name="shield-checkmark" size={20} color={colors.white} />
          <View style={{ flex: 1 }}>
            <Text style={styles.tipTitle}>What Evidence to Preserve</Text>
            <Text style={styles.tipBody}>{mod.legalTip}</Text>
          </View>
        </View>

        <View style={{ gap: 10, marginTop: spacing.lg }}>
          <AppButton
            title={isDone ? 'Completed — Tap to Unmark' : 'Mark Module Complete (+20 XP)'}
            variant={isDone ? 'secondary' : 'primary'}
            icon={isDone ? 'checkmark-circle' : 'checkmark-done-outline'}
            onPress={() => toggleModuleComplete(mod.id)}
            size="lg"
          />
          <AppButton
            title="Record Related Evidence"
            variant="outline"
            icon="add-circle-outline"
            onPress={() => navigation.navigate('RecordEvidence')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  bmBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 22, fontWeight: '800', color: colors.navy950, marginBottom: 8 },
  summary: { fontSize: 14, color: colors.slate700, lineHeight: 22, marginBottom: spacing.lg },
  section: { marginBottom: spacing.md },
  secHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  secTitle: { fontSize: 15, fontWeight: '800', color: colors.navy950, flex: 1 },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, marginBottom: 8 },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.royal600,
    marginTop: 7,
  },
  bulletText: { flex: 1, fontSize: 13.5, color: colors.slate700, lineHeight: 20 },
  caseLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: colors.royal700,
    letterSpacing: 0.6,
    marginTop: 6,
    marginBottom: 2,
  },
  caseBody: { fontSize: 13.5, color: colors.slate700, lineHeight: 20, marginBottom: 6 },
  lessonBox: {
    backgroundColor: colors.ice50,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: 6,
    borderLeftWidth: 3,
    borderLeftColor: colors.royal600,
  },
  lessonTitle: { fontSize: 12, fontWeight: '800', color: colors.royal700, marginBottom: 2 },
  lessonBody: { fontSize: 13, color: colors.navy900, lineHeight: 19, fontWeight: '500' },
  tipBox: {
    flexDirection: 'row',
    backgroundColor: colors.navy900,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: 12,
    alignItems: 'flex-start',
  },
  tipTitle: { color: colors.sky200, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  tipBody: { color: colors.white, fontSize: 13.5, lineHeight: 20, marginTop: 4 },
});
