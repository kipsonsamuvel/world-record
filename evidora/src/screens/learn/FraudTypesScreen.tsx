import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppButton,
  AppCard,
  Badge,
  Chip,
  EmptyState,
  InfoCallout,
  ScreenHeader,
} from '../../components/ui';
import { FRAUD_MODULES } from '../../constants/fraudModules';
import { useAppData } from '../../context/AppContext';
import { useDebounce } from '../../hooks';
import { colors, radius, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'FraudTypes'>;

export const FraudTypesScreen: React.FC<Props> = ({ navigation }) => {
  const { completedModules, bookmarks, toggleBookmarkItem } = useAppData();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 180);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedId, setExpandedId] = useState<string>(FRAUD_MODULES[0].id);

  const categories = useMemo(
    () => ['All', 'Saved', ...Array.from(new Set(FRAUD_MODULES.map((m) => m.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return FRAUD_MODULES.filter((m) => {
      if (selectedCategory === 'Saved' && !bookmarks.includes(`module:${m.id}`)) {
        return false;
      }
      if (
        selectedCategory !== 'All' &&
        selectedCategory !== 'Saved' &&
        m.category !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.realExample.scenario.toLowerCase().includes(q) ||
        m.redFlags.some((r) => r.toLowerCase().includes(q)) ||
        m.preventionTips.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [debouncedQuery, selectedCategory, bookmarks]);

  const clearFilters = () => {
    setQuery('');
    setSelectedCategory('All');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Fraud Types Explorer"
        subtitle={`${FRAUD_MODULES.length} interactive categories • Simple English`}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.controls}>
        {/* Search Input */}
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={colors.royal} />
          <TextInput
            accessibilityLabel="Search fraud types"
            value={query}
            onChangeText={setQuery}
            placeholder="Search UPI, QR, job, OTP, Instagram, card..."
            placeholderTextColor={colors.slate400}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {query.length > 0 ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
              hitSlop={8}
            >
              <Ionicons name="close-circle" size={18} color={colors.slate400} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Category Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: spacing.md }}
        >
          {categories.map((cat) => (
            <Chip
              key={cat}
              label={cat}
              active={selectedCategory === cat}
              onPress={() => setSelectedCategory(cat)}
            />
          ))}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <InfoCallout
          tone="tip"
          icon="school-outline"
          title="Student & Everyday Mobile Safety"
          body="Tap any category card to view a realistic example, warning signs, and quick prevention tips. Tap Learn More for full step-by-step action guidance."
          style={{ marginBottom: spacing.md }}
        />

        <View style={styles.countRow}>
          <Text style={styles.countText}>
            Showing {filtered.length} of {FRAUD_MODULES.length} categories
          </Text>
          {(query.length > 0 || selectedCategory !== 'All') ? (
            <TouchableOpacity onPress={clearFilters} hitSlop={8}>
              <Text style={styles.resetText}>Clear filters</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {filtered.length === 0 ? (
          <EmptyState
            icon="search-outline"
            title="No fraud types matched"
            subtitle="Try searching with everyday words like 'QR', 'OTP', 'job', 'bank', 'Instagram', or clear your filters."
            actionLabel="Show All Categories"
            onAction={clearFilters}
          />
        ) : (
          filtered.map((item) => {
            const isExpanded = expandedId === item.id;
            const isDone = completedModules.includes(item.id);
            const isSaved = bookmarks.includes(`module:${item.id}`);

            return (
              <AppCard
                key={item.id}
                accentColor={isDone ? colors.success : colors.royal}
                style={styles.card}
              >
                {/* Header Row (tap to expand/collapse) */}
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isExpanded }}
                  activeOpacity={0.85}
                  onPress={() => setExpandedId(isExpanded ? '' : item.id)}
                >
                  <View style={styles.cardTop}>
                    <View
                      style={[
                        styles.iconWrap,
                        isDone && { backgroundColor: colors.successLight },
                      ]}
                    >
                      <Ionicons
                        name={item.icon as keyof typeof Ionicons.glyphMap}
                        size={24}
                        color={isDone ? colors.success : colors.royal}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={styles.badgeRow}>
                        <Badge label={item.category} tone="blue" />
                        <Badge
                          label={item.difficulty}
                          tone={
                            item.difficulty === 'beginner'
                              ? 'green'
                              : item.difficulty === 'intermediate'
                              ? 'amber'
                              : 'red'
                          }
                        />
                        {isDone ? <Badge label="Done" tone="green" icon="checkmark" /> : null}
                      </View>
                      <Text style={styles.title}>{item.title}</Text>
                      <Text style={styles.subtitle}>{item.subtitle}</Text>
                    </View>
                    <View style={styles.headerActions}>
                      <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={isSaved ? 'Remove bookmark' : 'Bookmark category'}
                        onPress={() => toggleBookmarkItem('module', item.id)}
                        hitSlop={8}
                      >
                        <Ionicons
                          name={isSaved ? 'bookmark' : 'bookmark-outline'}
                          size={19}
                          color={isSaved ? colors.royal : colors.slate400}
                        />
                      </TouchableOpacity>
                      <Ionicons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={19}
                        color={colors.slate400}
                      />
                    </View>
                  </View>

                  {/* Short Plain-English Description always visible */}
                  <Text style={styles.desc} numberOfLines={isExpanded ? undefined : 2}>
                    {item.summary}
                  </Text>
                </TouchableOpacity>

                {/* Expanded Interactive Details */}
                {isExpanded ? (
                  <View style={styles.expanded}>
                    {/* Common Scenario */}
                    <View style={styles.scenarioBox}>
                      <View style={styles.miniHead}>
                        <Ionicons name="chatbubble-ellipses-outline" size={15} color={colors.royal700} />
                        <Text style={styles.scenarioHeading}>
                          COMMON SCENARIO: {item.realExample.title}
                        </Text>
                      </View>
                      <Text style={styles.scenarioText}>{item.realExample.scenario}</Text>
                      <Text style={styles.scenarioLesson}>
                        💡 Lesson: {item.realExample.lesson}
                      </Text>
                    </View>

                    {/* Warning Signs */}
                    <Text style={styles.sectionLabel}>WARNING SIGNS</Text>
                    {item.redFlags.slice(0, 3).map((flag, i) => (
                      <View key={i} style={styles.bulletRow}>
                        <Ionicons name="alert-circle" size={15} color={colors.danger} style={{ marginTop: 2 }} />
                        <Text style={styles.bulletText}>{flag}</Text>
                      </View>
                    ))}

                    {/* Prevention Methods */}
                    <Text style={[styles.sectionLabel, { marginTop: 10, color: colors.successText }]}>
                      HOW TO PREVENT IT
                    </Text>
                    {item.preventionTips.slice(0, 3).map((tip, i) => (
                      <View key={i} style={styles.bulletRow}>
                        <Ionicons name="checkmark-circle" size={15} color={colors.success} style={{ marginTop: 2 }} />
                        <Text style={styles.bulletText}>{tip}</Text>
                      </View>
                    ))}

                    {/* Learn More Button */}
                    <View style={styles.ctaRow}>
                      <AppButton
                        title="Learn More"
                        rightIcon="arrow-forward"
                        onPress={() => navigation.navigate('ModuleDetail', { moduleId: item.id })}
                        style={{ flex: 1 }}
                      />
                    </View>
                  </View>
                ) : (
                  <View style={styles.collapsedFooter}>
                    <TouchableOpacity
                      onPress={() => setExpandedId(item.id)}
                      hitSlop={8}
                    >
                      <Text style={styles.previewLink}>Tap to preview scenario</Text>
                    </TouchableOpacity>
                    <AppButton
                      title="Learn More"
                      size="sm"
                      variant="secondary"
                      rightIcon="arrow-forward"
                      onPress={() => navigation.navigate('ModuleDetail', { moduleId: item.id })}
                    />
                  </View>
                )}
              </AppCard>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  controls: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1.3,
    borderColor: colors.sky200,
    paddingHorizontal: 13,
    height: 48,
    gap: 9,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.navy,
  },
  countRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.slate500,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  resetText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.royal,
  },
  card: { marginBottom: spacing.md },
  cardTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeRow: { flexDirection: 'row', gap: 5, flexWrap: 'wrap', marginBottom: 4 },
  title: { fontSize: 16, fontWeight: '800', color: colors.navy },
  subtitle: { fontSize: 12, color: colors.slate500, marginTop: 1 },
  headerActions: { alignItems: 'center', gap: 8 },
  desc: {
    fontSize: 13.5,
    color: colors.slate700,
    lineHeight: 20,
    marginTop: 10,
  },
  expanded: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.slate100,
  },
  scenarioBox: {
    backgroundColor: colors.ice50,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.sky200,
    marginBottom: 12,
  },
  miniHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 5,
  },
  scenarioHeading: {
    flex: 1,
    fontSize: 11,
    fontWeight: '800',
    color: colors.royal700,
    letterSpacing: 0.4,
  },
  scenarioText: {
    fontSize: 13,
    color: colors.slate700,
    lineHeight: 19,
  },
  scenarioLesson: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.navy,
    marginTop: 6,
    lineHeight: 18,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.dangerText,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 6,
  },
  bulletText: {
    flex: 1,
    fontSize: 13,
    color: colors.slate700,
    lineHeight: 19,
  },
  ctaRow: {
    marginTop: spacing.md,
  },
  collapsedFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.slate100,
  },
  previewLink: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.royal,
  },
});
