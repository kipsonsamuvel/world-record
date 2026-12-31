import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton, AppCard, Badge, InfoCallout, ScreenHeader } from '../../components/ui';
import {
  ACHIEVEMENT_BADGES,
  AchievementBadge,
  CERTIFICATE_DISCLAIMER,
} from '../../constants/achievements';
import { useAppData } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { downloadCertificatePdf } from '../../services/certificateService';
import { colors, radius, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Achievements'>;

export const AchievementsScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const {
    completedModules,
    completedRights,
    checkedPreservationSteps,
    activityAttempts,
    quizAttempts,
    readinessScore,
  } = useAppData();
  const [exportingId, setExportingId] = useState<string | null>(null);

  const uniqueActivities = new Set(activityAttempts.map((a) => a.activityId)).size;
  const uniquePassedQuizzes = new Set(
    quizAttempts.filter((a) => a.passed).map((a) => a.quizId)
  ).size;

  const progressOf = (b: AchievementBadge): { current: number; unlocked: boolean } => {
    let current = 0;
    switch (b.requirementType) {
      case 'modules':
        current = completedModules.length;
        break;
      case 'rights':
        current = completedRights.length;
        break;
      case 'preservation':
        current = checkedPreservationSteps.length;
        break;
      case 'activities':
        current = uniqueActivities;
        break;
      case 'quizzes':
        current = uniquePassedQuizzes;
        break;
      case 'readiness':
        current = readinessScore;
        break;
    }
    return { current, unlocked: current >= b.threshold };
  };

  const unlockedCount = useMemo(
    () => ACHIEVEMENT_BADGES.filter((b) => progressOf(b).unlocked).length,
    [completedModules, completedRights, checkedPreservationSteps, uniqueActivities, uniquePassedQuizzes, readinessScore]
  );

  const handleDownload = async (badge: AchievementBadge) => {
    if (!user) return;
    setExportingId(badge.id);
    try {
      await downloadCertificatePdf(badge, user);
    } catch (err) {
      Alert.alert(
        'Certificate Export Failed',
        err instanceof Error ? err.message : 'Unable to export certificate PDF.'
      );
    } finally {
      setExportingId(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Achievements & Certificates"
        subtitle={`${unlockedCount} of ${ACHIEVEMENT_BADGES.length} badges unlocked`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        <InfoCallout
          tone="info"
          icon="ribbon-outline"
          title="Educational Certificates Only"
          body={CERTIFICATE_DISCLAIMER}
          style={{ marginBottom: spacing.lg }}
        />

        {ACHIEVEMENT_BADGES.map((badge) => {
          const { current, unlocked } = progressOf(badge);
          const pct = Math.min(100, Math.round((current / Math.max(1, badge.threshold)) * 100));

          return (
            <AppCard
              key={badge.id}
              accentColor={unlocked ? badge.color : colors.slate300}
              style={[styles.card, !unlocked && styles.lockedCard]}
            >
              <View style={styles.topRow}>
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: unlocked ? badge.bg : colors.slate100 },
                  ]}
                >
                  <Ionicons
                    name={(unlocked ? badge.icon : 'lock-closed-outline') as keyof typeof Ionicons.glyphMap}
                    size={26}
                    color={unlocked ? badge.color : colors.slate400}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.badges}>
                    <Badge
                      label={unlocked ? 'Unlocked' : 'In Progress'}
                      tone={unlocked ? 'green' : 'slate'}
                    />
                    <Badge
                      label={`${Math.min(current, badge.threshold)}/${badge.threshold}${badge.requirementType === 'readiness' ? '%' : ''}`}
                      tone="blue"
                    />
                  </View>
                  <Text style={styles.title}>{badge.title}</Text>
                  <Text style={styles.desc}>{badge.description}</Text>
                </View>
              </View>

              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    {
                      width: `${pct}%`,
                      backgroundColor: unlocked ? colors.success : colors.royal,
                    },
                  ]}
                />
              </View>

              {unlocked ? (
                <AppButton
                  title="Download Educational Certificate (PDF)"
                  icon="download-outline"
                  size="sm"
                  loading={exportingId === badge.id}
                  onPress={() => handleDownload(badge)}
                />
              ) : (
                <Text style={styles.certPreview}>
                  Unlocks Certificate: <Text style={{ fontWeight: '700' }}>{badge.certificateTitle}</Text>
                </Text>
              )}
            </AppCard>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  card: { marginBottom: spacing.md },
  lockedCard: { opacity: 0.92 },
  topRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  iconBox: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badges: { flexDirection: 'row', gap: 6, marginBottom: 4 },
  title: { fontSize: 16, fontWeight: '800', color: colors.navy },
  desc: { fontSize: 12.5, color: colors.slate600, marginTop: 2, lineHeight: 18 },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.sky100,
    overflow: 'hidden',
    marginVertical: 12,
  },
  fill: { height: '100%', borderRadius: 4 },
  certPreview: { fontSize: 12, color: colors.slate500 },
});
