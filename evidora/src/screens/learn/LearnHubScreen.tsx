import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppCard, Badge, Chip, InfoCallout, ScreenHeader, SectionHeader } from '../../components/ui';
import { FRAUD_MODULES } from '../../constants/fraudModules';
import { useAppData } from '../../context/AppContext';
import { colors, radius, spacing } from '../../theme/theme';
import { MainTabParamList, RootStackParamList } from '../../types/models';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'LearnTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const LearnHubScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { completedModules, bookmarks } = useAppData();
  const [selectedCat, setSelectedCat] = useState<string>('All');

  const categories = useMemo(
    () => ['All', 'Saved', ...Array.from(new Set(FRAUD_MODULES.map((m) => m.category)))],
    []
  );

  const visible = useMemo(() => {
    return FRAUD_MODULES.filter((m) => {
      if (selectedCat === 'All') return true;
      if (selectedCat === 'Saved') return bookmarks.includes(`module:${m.id}`);
      return m.category === selectedCat;
    });
  }, [selectedCat, bookmarks]);

  const hubs: {
    title: string;
    sub: string;
    icon: keyof typeof Ionicons.glyphMap;
    bg: string;
    color: string;
    onPress: () => void;
  }[] = [
    {
      title: 'Legal Rights',
      sub: '7 verified Indian guides',
      icon: 'shield-checkmark-outline',
      bg: colors.sky100,
      color: colors.royal700,
      onPress: () => navigation.navigate('LegalRights'),
    },
    {
      title: 'Preservation',
      sub: '12-step checklist',
      icon: 'checkbox-outline',
      bg: '#E0F2FE',
      color: '#0369A1',
      onPress: () => navigation.navigate('Preservation'),
    },
    {
      title: 'Interactive Labs',
      sub: 'Red flags & triage',
      icon: 'game-controller-outline',
      bg: '#EDE9FE',
      color: '#6D28D9',
      onPress: () => navigation.navigate('Activities'),
    },
    {
      title: 'Report Fraud',
      sub: '1930 & letter draft',
      icon: 'megaphone-outline',
      bg: colors.dangerLight,
      color: colors.danger,
      onPress: () => navigation.navigate('ReportingGuide'),
    },
    {
      title: 'Achievements',
      sub: 'Badges & certificates',
      icon: 'ribbon-outline',
      bg: '#FEF3C7',
      color: '#D97706',
      onPress: () => navigation.navigate('Achievements'),
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Legal Awareness Hub"
        subtitle={`${completedModules.length} of ${FRAUD_MODULES.length} education modules completed`}
        right={
          <TouchableOpacity
            onPress={() => navigation.navigate('Search')}
            style={styles.searchBtn}
          >
            <Ionicons name="search" size={19} color={colors.white} />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        <InfoCallout
          tone="tip"
          title="Beginner Learning Path"
          body="Start with Legal Rights and the UPI & Payment Scams module, then practice spotting traps inside Interactive Labs."
          style={{ marginBottom: spacing.lg }}
        />

        <View style={styles.hubGrid}>
          {hubs.map((h) => (
            <TouchableOpacity
              key={h.title}
              style={styles.hubCard}
              activeOpacity={0.86}
              onPress={h.onPress}
            >
              <View style={[styles.hubIcon, { backgroundColor: h.bg }]}>
                <Ionicons name={h.icon} size={22} color={h.color} />
              </View>
              <Text style={styles.hubTitle}>{h.title}</Text>
              <Text style={styles.hubSub}>{h.sub}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <SectionHeader
          title={`Fraud Types (${FRAUD_MODULES.length})`}
          actionLabel="Explore Interactive"
          onAction={() => navigation.navigate('FraudTypes')}
          style={{ marginTop: spacing.lg }}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: spacing.md }}
        >
          {categories.map((c) => (
            <Chip key={c} label={c} active={selectedCat === c} onPress={() => setSelectedCat(c)} />
          ))}
        </ScrollView>

        {visible.map((m) => {
          const isDone = completedModules.includes(m.id);
          const isSaved = bookmarks.includes(`module:${m.id}`);
          return (
            <AppCard
              key={m.id}
              onPress={() => navigation.navigate('ModuleDetail', { moduleId: m.id })}
              style={{ marginBottom: spacing.md }}
            >
              <View style={styles.modTop}>
                <View style={[styles.modIcon, isDone && { backgroundColor: colors.successLight }]}>
                  <Ionicons
                    name={
                      (isDone ? 'checkmark-circle' : m.icon) as keyof typeof Ionicons.glyphMap
                    }
                    size={24}
                    color={isDone ? colors.success : colors.royal600}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.badgeRow}>
                    <Badge label={m.category} tone="blue" />
                    <Badge
                      label={m.difficulty}
                      tone={
                        m.difficulty === 'beginner'
                          ? 'green'
                          : m.difficulty === 'intermediate'
                          ? 'amber'
                          : 'red'
                      }
                    />
                  </View>
                  <Text style={styles.modTitle}>{m.title}</Text>
                  <Text style={styles.modSub}>{m.subtitle}</Text>
                </View>
                {isSaved ? (
                  <Ionicons name="bookmark" size={18} color={colors.royal600} />
                ) : null}
              </View>
              <View style={styles.modFooter}>
                <Text style={styles.modMeta}>
                  <Ionicons name="time-outline" size={12} /> {m.readMinutes} min read
                </Text>
                <Text style={[styles.modMeta, { color: isDone ? colors.success : colors.royal600, fontWeight: '700' }]}>
                  {isDone ? 'Completed' : 'Start learning →'}
                </Text>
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
  searchBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  hubCard: {
    width: '48.2%',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#E8EFFA',
  },
  hubIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  hubTitle: { fontSize: 14.5, fontWeight: '700', color: colors.navy950 },
  hubSub: { fontSize: 12, color: colors.slate500, marginTop: 2 },
  modTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  modIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeRow: { flexDirection: 'row', gap: 6, marginBottom: 6, flexWrap: 'wrap' },
  modTitle: { fontSize: 15.5, fontWeight: '700', color: colors.navy950 },
  modSub: { fontSize: 12.5, color: colors.slate500, marginTop: 2, lineHeight: 18 },
  modFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.slate100,
  },
  modMeta: { fontSize: 12, color: colors.slate500, fontWeight: '600' },
});
