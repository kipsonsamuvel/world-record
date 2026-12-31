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
import { FAQ_ITEMS, SEARCH_SUGGESTIONS } from '../../constants/faqs';
import { INTERACTIVE_ACTIVITIES } from '../../constants/activities';
import { useAppData } from '../../context/AppContext';
import { useDebounce, useRecentSearches } from '../../hooks';
import { colors, radius, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;
type FilterKey = 'All' | 'Evidence' | 'Fraud Types' | 'Rights' | 'Guides' | 'Learning' | 'FAQs';

interface SearchResult {
  id: string;
  type: Exclude<FilterKey, 'All'>;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}

const FILTERS: FilterKey[] = [
  'All',
  'Fraud Types',
  'Rights',
  'Guides',
  'Learning',
  'FAQs',
  'Evidence',
];

export const SearchScreen: React.FC<Props> = ({ navigation }) => {
  const { evidenceList } = useAppData();
  const { recentSearches, addSearch, removeSearch, clearSearches } = useRecentSearches();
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
        type: 'Fraud Types',
        title: m.title,
        subtitle: `${m.category} • ${m.subtitle} • ${m.summary.slice(0, 60)}`,
        icon: 'alert-circle-outline',
        onPress: () => navigation.navigate('ModuleDetail', { moduleId: m.id }),
      });
    }
    for (const r of LEGAL_RIGHTS) {
      items.push({
        id: `r-${r.id}`,
        type: 'Rights',
        title: r.title,
        subtitle: `${r.category} • ${r.legalBasis}`,
        icon: 'shield-checkmark-outline',
        onPress: () => navigation.navigate('LegalRights'),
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
    for (const a of INTERACTIVE_ACTIVITIES) {
      items.push({
        id: `act-${a.id}`,
        type: 'Learning',
        title: a.title,
        subtitle: `Activity • ${a.difficulty} • ${a.channel}`,
        icon: 'game-controller-outline',
        onPress: () => navigation.navigate('ActivityPlayer', { activityId: a.id }),
      });
    }
    for (const q of QUIZ_SETS) {
      items.push({
        id: `q-${q.id}`,
        type: 'Learning',
        title: q.title,
        subtitle: `Quiz • ${q.category} • ${q.questions.length} MCQs`,
        icon: 'trophy-outline',
        onPress: () => navigation.navigate('QuizPlay', { quizId: q.id }),
      });
    }
    for (const faq of FAQ_ITEMS) {
      items.push({
        id: faq.id,
        type: 'FAQs',
        title: faq.question,
        subtitle: `${faq.category} • ${faq.answer.slice(0, 75)}`,
        icon: 'help-circle-outline',
        onPress: () => {
          if (faq.targetRoute === 'InfoDocument') {
            navigation.navigate('InfoDocument', { docKey: 'help' });
          } else {
            navigation.navigate(faq.targetRoute);
          }
        },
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

  const handleSelectSuggestion = (term: string) => {
    setQuery(term);
    addSearch(term);
  };

  const handleOpenResult = (item: SearchResult) => {
    if (query.trim().length >= 2) addSearch(query.trim());
    item.onPress();
  };

  const showDiscovery = query.trim().length === 0 && filter === 'All';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Search EVIDORA"
        subtitle="Fraud types, rights, guides, learning & FAQs"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={colors.royal} />
          <TextInput
            accessibilityLabel="Search EVIDORA"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => addSearch(query)}
            placeholder="Search UPI, 1930, Zero FIR, FAQ, screenshot..."
            placeholderTextColor={colors.slate400}
            style={styles.searchInput}
            autoFocus
            returnKeyType="search"
          />
          {query.length > 0 ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
              hitSlop={8}
            >
              <Ionicons name="close-circle" size={19} color={colors.slate400} />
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
        showsVerticalScrollIndicator={false}
      >
        {showDiscovery ? (
          <View style={styles.discoveryWrap}>
            {recentSearches.length > 0 ? (
              <View style={styles.discBlock}>
                <View style={styles.discHeader}>
                  <Text style={styles.discTitle}>Recent Searches</Text>
                  <TouchableOpacity onPress={clearSearches} hitSlop={8}>
                    <Text style={styles.clearText}>Clear All</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.pillWrap}>
                  {recentSearches.map((term) => (
                    <View key={term} style={styles.recentPill}>
                      <TouchableOpacity
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                        onPress={() => handleSelectSuggestion(term)}
                      >
                        <Ionicons name="time-outline" size={13} color={colors.slate500} />
                        <Text style={styles.recentText}>{term}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => removeSearch(term)} hitSlop={6}>
                        <Ionicons name="close" size={13} color={colors.slate400} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            <View style={styles.discBlock}>
              <Text style={[styles.discTitle, { marginBottom: 8 }]}>Popular Suggestions</Text>
              <View style={styles.pillWrap}>
                {SEARCH_SUGGESTIONS.map((term) => (
                  <TouchableOpacity
                    key={term}
                    style={styles.suggestPill}
                    onPress={() => handleSelectSuggestion(term)}
                  >
                    <Ionicons name="sparkles-outline" size={12} color={colors.royal} />
                    <Text style={styles.suggestText}>{term}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        ) : null}

        <Text style={styles.countText}>
          {results.length} result{results.length === 1 ? '' : 's'}
        </Text>

        {results.length === 0 ? (
          <EmptyState
            icon="search-outline"
            title="No matches found"
            subtitle="Try searching broader words like 'UPI', 'FIR', 'hash', 'FAQ', or clear filters."
            actionLabel="Clear Search"
            onAction={() => {
              setQuery('');
              setFilter('All');
            }}
          />
        ) : (
          results.slice(0, 45).map((item) => (
            <AppCard
              key={item.id}
              onPress={() => handleOpenResult(item)}
              style={{ marginBottom: spacing.sm }}
            >
              <View style={styles.row}>
                <View style={styles.iconBox}>
                  <Ionicons name={item.icon} size={20} color={colors.royal} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={styles.itemSub} numberOfLines={2}>
                    {item.subtitle}
                  </Text>
                </View>
                <Badge
                  label={item.type}
                  tone={item.type === 'Evidence' ? 'navy' : item.type === 'FAQs' ? 'amber' : 'blue'}
                />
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
    borderWidth: 1.3,
    borderColor: colors.sky200,
    paddingHorizontal: 13,
    height: 48,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.navy },
  discoveryWrap: { marginBottom: spacing.md },
  discBlock: { marginBottom: spacing.md },
  discHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  discTitle: { fontSize: 12.5, fontWeight: '800', color: colors.navy },
  clearText: { fontSize: 12, fontWeight: '700', color: colors.royal },
  pillWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  recentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.slate200,
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  recentText: { fontSize: 12, fontWeight: '600', color: colors.slate700 },
  suggestPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.ice50,
    borderWidth: 1,
    borderColor: colors.sky200,
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  suggestText: { fontSize: 12, fontWeight: '700', color: colors.royal700 },
  countText: {
    fontSize: 11.5,
    fontWeight: '800',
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
  itemTitle: { fontSize: 13.5, fontWeight: '700', color: colors.navy },
  itemSub: { fontSize: 12, color: colors.slate500, marginTop: 2, lineHeight: 16 },
});
