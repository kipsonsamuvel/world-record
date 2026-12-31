import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppCard, Badge, Chip, EmptyState, ScreenHeader } from '../../components/ui';
import { FRAUD_MODULES } from '../../constants/fraudModules';
import { LEGAL_RIGHTS } from '../../constants/legalRights';
import { PRESERVATION_STEPS } from '../../constants/preservation';
import { QUIZ_SETS } from '../../constants/quizzes';
import { REPORTING_STEPS } from '../../constants/reportingGuide';
import { useAppData } from '../../context/AppContext';
import { useDebounce } from '../../hooks';
import { colors, radius, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;
type FilterKey = 'All' | 'Evidence' | 'Education' | 'Rights' | 'Quizzes' | 'Guides';

interface SearchResult {
  id: string;
  type: Exclude<FilterKey, 'All'>;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}

const FILTERS: FilterKey[] = ['All', 'Evidence', 'Education', 'Rights', 'Quizzes', 'Guides'];

export const SearchScreen: React.FC<Props> = ({ navigation }) => {
  const { evidenceList } = useAppData();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 180);
  const [filter, setFilter] = useState<FilterKey>('All');

  const allItems = useMemo<SearchResult[]>(() => {
    const items: SearchResult[] = [];
    for (const ev of evidenceList) {
      items.push({
        id: `ev-${ev.id}`,
        type: 'Evidence',
        title: ev.title,
        subtitle: `${ev.caseRef} • ${ev.category} • ${ev.suspectPhone || ev.suspectUpiOrAccount || ev.status}`,
        icon: 'document-lock-outline',
        onPress: () => navigation.navigate('EvidenceDetail', { evidenceId: ev.id }),
      });
    }
    for (const m of FRAUD_MODULES) {
      items.push({
        id: `m-${m.id}`,
        type: 'Education',
        title: m.title,
        subtitle: `${m.category} • ${m.subtitle} • ${m.summary.slice(0, 60)}`,
        icon: 'book-outline',
        onPress: () => navigation.navigate('ModuleDetail', { moduleId: m.id }),
      });
    }
    for (const r of LEGAL_RIGHTS) {
      items.push({
        id: `r-${r.id}`,
        type: 'Rights',
        title: r.title,
        subtitle: `${r.legalBasis}`,
        icon: 'shield-checkmark-outline',
        onPress: () => navigation.navigate('LegalRights'),
      });
    }
    for (const q of QUIZ_SETS) {
      items.push({
        id: `q-${q.id}`,
        type: 'Quizzes',
        title: q.title,
        subtitle: `${q.category} • ${q.questions.length} MCQs`,
        icon: 'trophy-outline',
        onPress: () => navigation.navigate('QuizPlay', { quizId: q.id }),
      });
    }
    for (const p of PRESERVATION_STEPS) {
      items.push({
        id: `p-${p.id}`,
        type: 'Guides',
        title: p.title,
        subtitle: `Preservation • ${p.group}`,
        icon: 'checkbox-outline',
        onPress: () => navigation.navigate('Preservation'),
      });
    }
    for (const s of REPORTING_STEPS) {
      items.push({
        id: `s-${s.id}`,
        type: 'Guides',
        title: `Report Step ${s.stepNumber}: ${s.title}`,
        subtitle: `${s.timeframe} • ${s.contactValue ?? 'Reporting Guide'}`,
        icon: 'megaphone-outline',
        onPress: () => navigation.navigate('ReportingGuide'),
      });
    }
    return items;
  }, [evidenceList, navigation]);

  const results = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (filter !== 'All' && item.type !== filter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
      );
    });
  }, [allItems, filter, debouncedQuery]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Search EVIDORA"
        subtitle="Evidence, laws, modules, quizzes & guides"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={colors.slate400} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search UPI, 1930, Zero FIR, screenshot, case ref..."
            placeholderTextColor={colors.slate400}
            style={styles.searchInput}
            autoFocus
            returnKeyType="search"
          />
          {query.length > 0 ? (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.slate400} />
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: spacing.md }}
        >
          {FILTERS.map((f) => (
            <Chip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />
          ))}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.countText}>
          {results.length} result{results.length === 1 ? '' : 's'}
        </Text>

        {results.length === 0 ? (
          <EmptyState
            icon="search-outline"
            title="No matches found"
            subtitle="Try searching for broader keywords like 'UPI', 'FIR', 'hash', or 'phishing'."
          />
        ) : (
          results.slice(0, 40).map((item) => (
            <AppCard key={item.id} onPress={item.onPress} style={{ marginBottom: spacing.sm }}>
              <View style={styles.row}>
                <View style={styles.iconBox}>
                  <Ionicons name={item.icon} size={20} color={colors.royal600} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.itemSub} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                </View>
                <Badge label={item.type} tone={item.type === 'Evidence' ? 'navy' : 'blue'} />
              </View>
            </AppCard>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  searchWrap: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1.2,
    borderColor: colors.sky200,
    paddingHorizontal: 13,
    height: 48,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.navy950 },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.slate500,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitle: { fontSize: 14, fontWeight: '700', color: colors.navy950 },
  itemSub: { fontSize: 12, color: colors.slate500, marginTop: 2 },
});
