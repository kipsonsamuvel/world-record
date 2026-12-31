import React, { useMemo, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppCard, Badge, Chip, EmptyState, ScreenHeader } from '../../components/ui';
import { GuestRestrictedView } from '../../components/GuestRestrictedView';
import { useAppData } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks';
import { formatCurrency, formatDate, shortHash } from '../../lib/format';
import { colors, radius, shadows, spacing } from '../../theme/theme';
import { EvidenceStatus, MainTabParamList, RootStackParamList } from '../../types/models';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'EvidenceTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type SortKey = 'newest' | 'oldest' | 'amount' | 'title';
const STATUS_FILTERS: ('all' | EvidenceStatus)[] = ['all', 'draft', 'preserved', 'reported', 'archived'];
const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'newest', label: 'Newest' },
  { key: 'oldest', label: 'Oldest' },
  { key: 'amount', label: 'Highest Loss' },
  { key: 'title', label: 'A–Z' },
];

export const EvidenceListScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { isGuest } = useAuth();
  const { evidenceList, loadingData, refreshAll, deleteEvidenceRecord } = useAppData();
  const [statusFilter, setStatusFilter] = useState<'all' | EvidenceStatus>('all');
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 180);

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    const list = evidenceList.filter((ev) => {
      if (statusFilter !== 'all' && ev.status !== statusFilter) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.caseRef.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q) ||
        ev.suspectPhone.toLowerCase().includes(q) ||
        ev.suspectUpiOrAccount.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.incidentDate).getTime() - new Date(b.incidentDate).getTime();
      }
      if (sortBy === 'amount') {
        return (b.amountLost ?? 0) - (a.amountLost ?? 0);
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [evidenceList, statusFilter, sortBy, debouncedQuery]);

  const totalLoss = useMemo(
    () => filtered.reduce((sum, ev) => sum + (Number.isFinite(ev.amountLost) ? ev.amountLost : 0), 0),
    [filtered]
  );

  const confirmDelete = (id: string, title: string) => {
    Alert.alert(
      'Delete Evidence Record?',
      `Permanently delete "${title}" and its attached files?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteEvidenceRecord(id),
        },
      ]
    );
  };

  if (isGuest) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title="My Evidence" subtitle="Restricted in Guest Learning Mode" />
        <GuestRestrictedView />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="My Evidence"
        subtitle={`${evidenceList.length} record(s) • User-scoped & SHA-256 hashed`}
        right={
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Add evidence record"
            onPress={() => navigation.navigate('RecordEvidence')}
            style={styles.addHeaderBtn}
          >
            <Ionicons name="add" size={22} color={colors.navy} />
          </TouchableOpacity>
        }
      />

      <View style={styles.topControls}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={17} color={colors.royal} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search title, case ref, phone or UPI..."
            placeholderTextColor={colors.slate400}
            style={styles.searchInput}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={17} color={colors.slate400} />
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: spacing.sm }}
        >
          {STATUS_FILTERS.map((s) => (
            <Chip
              key={s}
              label={s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
              active={statusFilter === s}
              onPress={() => setStatusFilter(s)}
            />
          ))}
        </ScrollView>

        {/* Sort Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: spacing.xs, alignItems: 'center' }}
        >
          <Ionicons name="swap-vertical" size={14} color={colors.slate500} style={{ marginRight: 6 }} />
          {SORT_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.key}
              onPress={() => setSortBy(opt.key)}
              style={[styles.sortPill, sortBy === opt.key && styles.sortPillActive]}
            >
              <Text style={[styles.sortText, sortBy === opt.key && { color: colors.royal700 }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {filtered.length > 0 ? (
          <View style={styles.summaryStrip}>
            <Text style={styles.sumText}>
              <Text style={styles.sumBold}>{filtered.length}</Text> record(s)
            </Text>
            <Text style={styles.sumText}>
              Total loss: <Text style={[styles.sumBold, { color: colors.royal700 }]}>{formatCurrency(totalLoss)}</Text>
            </Text>
          </View>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 100 }}
        refreshControl={
          <RefreshControl refreshing={loadingData} onRefresh={refreshAll} tintColor={colors.royal} />
        }
      >
        {filtered.length === 0 ? (
          <EmptyState
            icon="shield-outline"
            title={evidenceList.length === 0 ? 'No evidence recorded yet' : 'No matching records'}
            subtitle={
              evidenceList.length === 0
                ? 'Log fraud details, attach original screenshots or PDFs, and export a structured evidence dossier.'
                : 'Try adjusting your search query or status filter.'
            }
            actionLabel="Record Evidence"
            onAction={() => navigation.navigate('RecordEvidence')}
          />
        ) : (
          filtered.map((ev) => (
            <AppCard
              key={ev.id}
              onPress={() => navigation.navigate('EvidenceDetail', { evidenceId: ev.id })}
              style={{ marginBottom: spacing.md }}
            >
              <View style={styles.cardTop}>
                <Text style={styles.caseRef}>{ev.caseRef}</Text>
                <View style={styles.badgeGroup}>
                  <Badge
                    label={ev.severity}
                    tone={ev.severity === 'critical' ? 'red' : ev.severity === 'high' ? 'amber' : 'slate'}
                  />
                  <Badge
                    label={ev.status}
                    tone={
                      ev.status === 'reported'
                        ? 'green'
                        : ev.status === 'preserved'
                        ? 'blue'
                        : ev.status === 'archived'
                        ? 'slate'
                        : 'amber'
                    }
                  />
                </View>
              </View>

              <Text style={styles.evTitle}>{ev.title}</Text>
              <Text style={styles.evDesc} numberOfLines={2}>
                {ev.description}
              </Text>

              <View style={styles.metaGrid}>
                <View style={styles.metaItem}>
                  <Ionicons name="folder-outline" size={13} color={colors.slate500} />
                  <Text style={styles.metaText}>{ev.category}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Ionicons name="calendar-outline" size={13} color={colors.slate500} />
                  <Text style={styles.metaText}>Incident: {formatDate(ev.incidentDate)}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Ionicons name="time-outline" size={13} color={colors.slate500} />
                  <Text style={styles.metaText}>Added: {formatDate(ev.createdAt)}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Ionicons name="attach-outline" size={13} color={colors.slate500} />
                  <Text style={styles.metaText}>{ev.attachments.length} file(s)</Text>
                </View>
              </View>

              <View style={styles.cardFooter}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <Ionicons name="finger-print" size={13} color={colors.royal} />
                  <Text style={styles.hashText}>{shortHash(ev.integrityHash, 6)}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  {ev.amountLost > 0 ? (
                    <Text style={styles.amount}>{formatCurrency(ev.amountLost, ev.currency)}</Text>
                  ) : null}
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${ev.title}`}
                    onPress={() => navigation.navigate('RecordEvidence', { editId: ev.id })}
                    hitSlop={8}
                  >
                    <Ionicons name="create-outline" size={18} color={colors.royal} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${ev.title}`}
                    onPress={() => confirmDelete(ev.id, ev.title)}
                    hitSlop={8}
                  >
                    <Ionicons name="trash-outline" size={18} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            </AppCard>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Record new fraud evidence"
        activeOpacity={0.9}
        onPress={() => navigation.navigate('RecordEvidence')}
        style={[styles.fab, shadows.elevated]}
      >
        <Ionicons name="add" size={26} color={colors.white} />
        <Text style={styles.fabText}>New Evidence</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  addHeaderBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topControls: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xs },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1.2,
    borderColor: colors.sky200,
    paddingHorizontal: 12,
    height: 46,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: colors.navy },
  sortPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.slate200,
    marginRight: 6,
  },
  sortPillActive: {
    backgroundColor: colors.sky100,
    borderColor: colors.sky300,
  },
  sortText: { fontSize: 11.5, fontWeight: '700', color: colors.slate500 },
  summaryStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  sumText: { fontSize: 12, color: colors.slate500 },
  sumBold: { fontWeight: '800', color: colors.navy },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  caseRef: { fontSize: 11.5, fontWeight: '800', color: colors.royal700, letterSpacing: 0.4 },
  badgeGroup: { flexDirection: 'row', gap: 5 },
  evTitle: { fontSize: 15.5, fontWeight: '700', color: colors.navy, marginBottom: 4 },
  evDesc: { fontSize: 12.5, color: colors.slate600, lineHeight: 18, marginBottom: 10 },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11.5, color: colors.slate500, fontWeight: '600' },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.slate100,
  },
  hashText: { fontSize: 11, color: colors.slate500, fontFamily: 'monospace' },
  amount: { fontSize: 13.5, fontWeight: '800', color: colors.navy },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.royal,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: radius.pill,
    gap: 6,
  },
  fabText: { color: colors.white, fontSize: 14, fontWeight: '700' },
});
