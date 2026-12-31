import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton, AppCard, Badge, ScreenHeader } from '../../components/ui';
import { LEGAL_RIGHTS } from '../../constants/legalRights';
import { useAppData } from '../../context/AppContext';
import { colors, radius, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'LegalRights'>;

export const LegalRightsScreen: React.FC<Props> = ({ navigation }) => {
  const { completedRights, bookmarks, toggleRightComplete, toggleBookmarkItem } = useAppData();
  const [expandedId, setExpandedId] = useState<string>(LEGAL_RIGHTS[0].id);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Legal Rights Guide"
        subtitle={`${completedRights.length}/${LEGAL_RIGHTS.length} rights reviewed`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        <View style={styles.introBanner}>
          <Ionicons name="information-circle" size={20} color={colors.royal700} />
          <Text style={styles.introText}>
            Know the protections available to you before and after cyber fraud. Educational
            overview — consult a qualified lawyer for formal legal advice.
          </Text>
        </View>

        {LEGAL_RIGHTS.map((right) => {
          const expanded = expandedId === right.id;
          const isDone = completedRights.includes(right.id);
          const isSaved = bookmarks.includes(`right:${right.id}`);

          return (
            <AppCard key={right.id} style={styles.card}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setExpandedId(expanded ? '' : right.id)}
              >
                <View style={styles.topRow}>
                  <View style={[styles.iconWrap, isDone && { backgroundColor: colors.successLight }]}>
                    <Ionicons
                      name={(isDone ? 'checkmark-circle' : right.icon) as keyof typeof Ionicons.glyphMap}
                      size={22}
                      color={isDone ? colors.success : colors.royal600}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.badges}>
                      <Badge
                        label={right.category}
                        tone={right.urgencyLevel === 'critical' ? 'red' : 'blue'}
                      />
                      {isDone ? <Badge label="Reviewed" tone="green" /> : null}
                    </View>
                    <Text style={styles.title}>{right.title}</Text>
                    <Text style={styles.basis}>{right.legalBasis}</Text>
                  </View>
                  <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={colors.slate400}
                  />
                </View>
              </TouchableOpacity>

              {expanded ? (
                <View style={styles.expanded}>
                  <Text style={styles.summary}>{right.summary}</Text>

                  <Text style={styles.subHead}>YOUR RIGHTS</Text>
                  {right.yourRights.map((yr, i) => (
                    <View key={i} style={styles.itemRow}>
                      <Ionicons name="shield-checkmark" size={14} color={colors.royal600} style={{ marginTop: 3 }} />
                      <Text style={styles.itemText}>{yr}</Text>
                    </View>
                  ))}

                  <Text style={[styles.subHead, { marginTop: 10 }]}>ACTION STEPS</Text>
                  {right.actionSteps.map((step, i) => (
                    <View key={i} style={styles.itemRow}>
                      <View style={styles.stepNum}>
                        <Text style={styles.stepNumText}>{i + 1}</Text>
                      </View>
                      <Text style={styles.itemText}>{step}</Text>
                    </View>
                  ))}

                  <View style={styles.btnRow}>
                    <AppButton
                      title={isDone ? 'Reviewed' : 'Mark Reviewed (+15 XP)'}
                      size="sm"
                      variant={isDone ? 'secondary' : 'primary'}
                      onPress={() => toggleRightComplete(right.id)}
                      style={{ flex: 1 }}
                    />
                    <TouchableOpacity
                      onPress={() => toggleBookmarkItem('right', right.id)}
                      style={styles.bmSquare}
                    >
                      <Ionicons
                        name={isSaved ? 'bookmark' : 'bookmark-outline'}
                        size={19}
                        color={colors.royal600}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              ) : null}
            </AppCard>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  introBanner: {
    flexDirection: 'row',
    backgroundColor: colors.sky100,
    padding: spacing.md,
    borderRadius: radius.md,
    gap: 10,
    marginBottom: spacing.lg,
    alignItems: 'flex-start',
  },
  introText: { flex: 1, fontSize: 12.5, color: colors.navy900, lineHeight: 18 },
  card: { marginBottom: spacing.md },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badges: { flexDirection: 'row', gap: 6, marginBottom: 4 },
  title: { fontSize: 15.5, fontWeight: '700', color: colors.navy950 },
  basis: { fontSize: 11.5, color: colors.royal700, fontWeight: '600', marginTop: 2 },
  expanded: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.slate100,
  },
  summary: { fontSize: 13.5, color: colors.slate700, lineHeight: 20, marginBottom: 12 },
  subHead: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.navy900,
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  itemRow: { flexDirection: 'row', gap: 8, marginBottom: 7, alignItems: 'flex-start' },
  itemText: { flex: 1, fontSize: 13, color: colors.slate700, lineHeight: 19 },
  stepNum: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: colors.navy900,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumText: { color: colors.white, fontSize: 10.5, fontWeight: '800' },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: spacing.md, alignItems: 'center' },
  bmSquare: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1.2,
    borderColor: colors.sky200,
    backgroundColor: colors.ice50,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
