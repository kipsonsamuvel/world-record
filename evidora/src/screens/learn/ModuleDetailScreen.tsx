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
        title={mod.title}
        subtitle={`${mod.category} • ${mod.readMinutes} min read`}
        onBack={() => navigation.goBack()}
        right={
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={isSaved ? 'Remove bookmark' : 'Save module'}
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

      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.badges}>
          <Badge label={mod.category} tone="blue" />
          <Badge
            label={mod.difficulty}
            tone={mod.difficulty === 'beginner' ? 'green' : mod.difficulty === 'intermediate' ? 'amber' : 'red'}
          />
          {isDone ? <Badge label="Completed" tone="green" icon="checkmark-circle" /> : null}
        </View>

        <Text style={styles.title}>{mod.title}</Text>
        <Text style={styles.subtitle}>{mod.subtitle}</Text>

        {/* 1. MEANING */}
        <AppCard accentColor={colors.royal} style={styles.section}>
          <View style={styles.secHead}>
            <View style={[styles.secIcon, { backgroundColor: colors.sky100 }]}>
              <Ionicons name="book-outline" size={18} color={colors.royal} />
            </View>
            <Text style={styles.secTitle}>1. Meaning</Text>
          </View>
          <Text style={styles.bodyText}>{mod.summary}</Text>
        </AppCard>

        {/* 2. COMMON METHODS */}
        <AppCard style={styles.section}>
          <View style={styles.secHead}>
            <View style={[styles.secIcon, { backgroundColor: colors.ice50 }]}>
              <Ionicons name="layers-outline" size={18} color={colors.navy} />
            </View>
            <Text style={styles.secTitle}>2. Common Methods</Text>
          </View>
          {mod.commonMethods.map((method, i) => (
            <View key={i} style={styles.numRow}>
              <View style={styles.numBadge}>
                <Text style={styles.numText}>{i + 1}</Text>
              </View>
              <Text style={styles.bulletText}>{method}</Text>
            </View>
          ))}
        </AppCard>

        {/* 3. WARNING SIGNS */}
        <AppCard style={[styles.section, styles.warningCard]}>
          <View style={styles.secHead}>
            <View style={[styles.secIcon, { backgroundColor: colors.dangerLight }]}>
              <Ionicons name="warning-outline" size={18} color={colors.danger} />
            </View>
            <Text style={[styles.secTitle, { color: colors.dangerText }]}>3. Warning Signs</Text>
          </View>
          {mod.redFlags.map((rf, i) => (
            <View key={i} style={styles.bulletRow}>
              <Ionicons
                name="alert-circle"
                size={16}
                color={colors.danger}
                style={{ marginTop: 2 }}
              />
              <Text style={[styles.bulletText, { color: '#7F1D1D' }]}>{rf}</Text>
            </View>
          ))}
        </AppCard>

        {/* 4. PRACTICAL EXAMPLES */}
        <AppCard style={styles.section}>
          <View style={styles.secHead}>
            <View style={[styles.secIcon, { backgroundColor: colors.sky100 }]}>
              <Ionicons name="briefcase-outline" size={18} color={colors.navy} />
            </View>
            <Text style={styles.secTitle}>4. Practical Examples</Text>
          </View>

          <View style={styles.exampleBox}>
            <Text style={styles.exampleTitle}>{mod.realExample.title}</Text>
            <Text style={styles.caseLabel}>SCENARIO</Text>
            <Text style={styles.caseBody}>{mod.realExample.scenario}</Text>
            <Text style={[styles.caseLabel, { color: colors.dangerText }]}>WHAT HAPPENED</Text>
            <Text style={styles.caseBody}>{mod.realExample.outcome}</Text>
            <View style={styles.lessonBox}>
              <Text style={styles.lessonTitle}>Key Lesson</Text>
              <Text style={styles.lessonBody}>{mod.realExample.lesson}</Text>
            </View>
          </View>

          {(mod.moreExamples ?? []).map((ex, idx) => (
            <View key={idx} style={[styles.exampleBox, { marginTop: 10 }]}>
              <Text style={styles.exampleTitle}>{ex.title}</Text>
              <Text style={styles.caseBody}>{ex.scenario}</Text>
              <View style={styles.lessonBox}>
                <Text style={styles.lessonTitle}>Takeaway</Text>
                <Text style={styles.lessonBody}>{ex.lesson}</Text>
              </View>
            </View>
          ))}
        </AppCard>

        {/* 5. PREVENTION TIPS */}
        <AppCard style={[styles.section, styles.preventionCard]}>
          <View style={styles.secHead}>
            <View style={[styles.secIcon, { backgroundColor: colors.successLight }]}>
              <Ionicons name="shield-checkmark-outline" size={18} color={colors.success} />
            </View>
            <Text style={[styles.secTitle, { color: colors.successText }]}>5. Prevention Tips</Text>
          </View>
          {mod.preventionTips.map((tip, i) => (
            <View key={i} style={styles.bulletRow}>
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={colors.success}
                style={{ marginTop: 2 }}
              />
              <Text style={[styles.bulletText, { color: colors.slate800 }]}>{tip}</Text>
            </View>
          ))}
        </AppCard>

        {/* 6. RECOMMENDED ACTIONS */}
        <AppCard accentColor={colors.navy} style={styles.section}>
          <View style={styles.secHead}>
            <View style={[styles.secIcon, { backgroundColor: colors.sky100 }]}>
              <Ionicons name="flash-outline" size={18} color={colors.royal} />
            </View>
            <Text style={styles.secTitle}>6. Recommended Actions</Text>
          </View>
          {mod.recommendedActions.map((act, i) => (
            <View key={i} style={styles.numRow}>
              <View style={[styles.numBadge, { backgroundColor: colors.royal }]}>
                <Text style={styles.numText}>{i + 1}</Text>
              </View>
              <Text style={styles.bulletText}>{act}</Text>
            </View>
          ))}
        </AppCard>

        {/* Evidence Tip Banner */}
        <View style={styles.tipBox}>
          <Ionicons name="document-lock" size={21} color={colors.sky300} />
          <View style={{ flex: 1 }}>
            <Text style={styles.tipTitle}>Evidence to Preserve</Text>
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
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <AppButton
              title="Record Evidence"
              variant="outline"
              icon="add-circle-outline"
              onPress={() => navigation.navigate('RecordEvidence')}
              style={{ flex: 1 }}
            />
            <AppButton
              title="Report Guide"
              variant="navy"
              icon="megaphone-outline"
              onPress={() => navigation.navigate('ReportingGuide')}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  bmBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badges: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginBottom: spacing.sm },
  title: { fontSize: 24, fontWeight: '800', color: colors.navy, marginBottom: 4 },
  subtitle: { fontSize: 13.5, color: colors.slate500, marginBottom: spacing.lg, fontWeight: '500' },
  section: { marginBottom: spacing.md },
  warningCard: { borderColor: '#FECACA', backgroundColor: '#FFFBFB' },
  preventionCard: { borderColor: '#A7F3D0', backgroundColor: '#F7FEFB' },
  secHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  secIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secTitle: { fontSize: 15.5, fontWeight: '800', color: colors.navy, flex: 1 },
  bodyText: { fontSize: 14, color: colors.slate700, lineHeight: 22 },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, marginBottom: 8 },
  bulletText: { flex: 1, fontSize: 13.5, color: colors.slate700, lineHeight: 20 },
  numRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 9 },
  numBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  numText: { color: colors.white, fontSize: 11, fontWeight: '800' },
  exampleBox: {
    backgroundColor: colors.ice50,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.sky200,
  },
  exampleTitle: { fontSize: 14.5, fontWeight: '800', color: colors.navy, marginBottom: 6 },
  caseLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.royal700,
    letterSpacing: 0.6,
    marginTop: 4,
    marginBottom: 2,
  },
  caseBody: { fontSize: 13, color: colors.slate700, lineHeight: 19, marginBottom: 4 },
  lessonBox: {
    backgroundColor: colors.white,
    borderRadius: radius.sm,
    padding: 10,
    marginTop: 6,
    borderLeftWidth: 3,
    borderLeftColor: colors.royal,
  },
  lessonTitle: { fontSize: 11, fontWeight: '800', color: colors.royal700, marginBottom: 2 },
  lessonBody: { fontSize: 12.5, color: colors.navy, lineHeight: 18, fontWeight: '600' },
  tipBox: {
    flexDirection: 'row',
    backgroundColor: colors.navy,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: 12,
    alignItems: 'flex-start',
  },
  tipTitle: {
    color: colors.sky200,
    fontSize: 11.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  tipBody: { color: colors.white, fontSize: 13.5, lineHeight: 20, marginTop: 4 },
});
