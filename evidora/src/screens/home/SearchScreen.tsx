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
  searchText: string;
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

const normalize = (value: string) => value.normalize('NFKD').toLocaleLowerCase().trim();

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
        searchText: [ev.title, ev.caseRef, ev.category, ev.evidenceType, ev.description, ev.platform,
          ev.suspectName, ev.suspectPhone, ev.suspectEmail, ev.suspectUpiOrAccount, ev.suspectUrl,
          ev.transactionRef, ev.status, ...ev.tags].filter(Boolean).join(' '),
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
        searchText: [m.category, m.title, m.subtitle, m.summary, ...m.commonMethods, ...m.keyPoints,
          ...m.redFlags, m.realExample.title, m.realExample.scenario, m.realExample.outcome,
          m.realExample.lesson, ...(m.moreExamples ?? []).flatMap((example) => [example.title, example.scenario, example.lesson]),
          ...m.preventionTips, ...m.recommendedActions, m.legalTip].join(' '),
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
        searchText: [r.category, r.title, r.legalBasis, r.summary, ...r.yourRights, ...r.actionSteps,
          r.importantNotice, ...r.sources.map((source) => source.label)].join(' '),
        icon: 'shield-checkmark-outline',
        onPress: () => navigation.navigate('LegalRights', { rightId: r.id }),
      });
    }
    for (const p of PRESERVATION_STEPS) {
      items.push({
        id: `p-${p.id}`,
        type: 'Guides',
        title: p.title,
        subtitle: `Preservation • ${p.group}`,
        searchText: [p.title, p.group, p.description, p.doTip, p.dontTip, p.priority].join(' '),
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
        searchText: [s.title, s.timeframe, s.contactValue, s.description].filter(Boolean).join(' '),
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
        searchText: [a.title, a.category, a.difficulty, a.channel, a.scenarioPrompt,
          ...(a.clues ?? []).flatMap((clue) => [clue.label, clue.snippet, clue.explanation]),
          ...(a.triageSteps ?? []).flatMap((step) => [step.label, step.reason])].join(' '),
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
        searchText: [q.title, q.category, ...q.questions.flatMap((question) => [question.question,
          question.explanation, question.legalRef, ...question.options])].join(' '),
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
        searchText: [faq.category, faq.question, faq.answer].join(' '),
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
    const queryTerms = normalize(debouncedQuery).split(/\s+/).filter(Boolean);
    return allItems.filter((item) => {
      if (filter !== 'All' && item.type !== filter) return false;
      if (queryTerms.length === 0) return true;
      const searchableText = normalize(`${item.searchText} ${item.type}`);
      return queryTerms.every((term) => searchableText.includes(term));
    });
  }, [allItems, filter, debouncedQuery]);

  const handleSelectSuggestion = (term: string) => {
    setQuery(term);
    addSearch(term);
  };

  const matchingSuggestions = useMemo(() => {
    const q = normalize(query);
    if (q.length < 2) return [];
    return SEARCH_SUGGESTIONS.filter((term) => normalize(term).includes(q) && normalize(term) !== q).slice(0, 5);
  }, [query]);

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

      {matchingSuggestions.length > 0 ? (
        <View style={styles.inlineSuggestions} accessibilityLabel="Search suggestions">
          <Text style={styles.suggestionLabel}>Suggestions</Text>
          {matchingSuggestions.map((term) => (
            <TouchableOpacity
              key={term}
              accessibilityRole="button"
              accessibilityLabel={`Search for ${term}`}
              onPress={() => handleSelectSuggestion(term)}
              style={styles.inlineSuggestion}
            >
              <Ionicons name="search-outline" size={14} color={colors.slate500} />
              <Text style={styles.inlineSuggestionText}>{term}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}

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

        {query.trim().length > 0 || filter !== 'All' ? <Text style={styles.countText}>
          {results.length} result{results.length === 1 ? '' : 's'}
        </Text> : null}

        {(query.trim().length > 0 || filter !== 'All') && results.length === 0 ? (
          <EmptyState
            icon="search-outline"
            title={query.trim().length > 0 ? 'No matches found' : `No ${filter} results yet`}
            subtitle="Try a broader search or clear the active filters."
            actionLabel="Clear Search"
            onAction={() => {
              setQuery('');
              setFilter('All');
            }}
          />
        ) : query.trim().length > 0 || filter !== 'All' ? (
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
        ) : null}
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
  inlineSuggestions: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs },
  suggestionLabel: { fontSize: 11, color: colors.slate500, fontWeight: '700', marginBottom: 4 },
  inlineSuggestion: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 7 },
  inlineSuggestionText: { fontSize: 13, color: colors.slate700 },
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
