import React, { useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton, AppCard, Badge, Chip, InfoCallout, ScreenHeader, SectionHeader } from '../../components/ui';
import {
  LEGAL_DISCLAIMER,
  LEGAL_RIGHTS,
  OFFICIAL_INDIAN_HELPLINES,
  OFFICIAL_INDIAN_PORTALS,
} from '../../constants/legalRights';
import { useAppData } from '../../context/AppContext';
import { colors, radius, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'LegalRights'>;

export const LegalRightsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { completedRights, bookmarks, toggleRightComplete, toggleBookmarkItem } = useAppData();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedId, setExpandedId] = useState<string>(
    route.params?.rightId && LEGAL_RIGHTS.some((right) => right.id === route.params?.rightId)
      ? route.params.rightId
      : LEGAL_RIGHTS[0].id
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(LEGAL_RIGHTS.map((r) => r.category)))],
    []
  );

  const visibleRights = useMemo(
    () =>
      selectedCategory === 'All'
        ? LEGAL_RIGHTS
        : LEGAL_RIGHTS.filter((r) => r.category === selectedCategory),
    [selectedCategory]
  );

  const openUrl = (url: string, label: string) => {
    Linking.openURL(url).catch(() => {
      Alert.alert(label, `Please open this official portal in your browser:\n${url}`);
    });
  };

  const dialNumber = (num: string, label: string) => {
    Linking.openURL(`tel:${num}`).catch(() => {
      Alert.alert(label, `Dial ${num} from your phone app.`);
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Indian Legal Rights"
        subtitle={`${completedRights.length}/${LEGAL_RIGHTS.length} guides reviewed • Verified sources`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}
        showsVerticalScrollIndicator={false}
      >
        {/* Legal Education Disclaimer (Top) */}
        <InfoCallout
          tone="info"
          icon="information-circle"
          title="Legal Education Disclaimer"
          body={LEGAL_DISCLAIMER}
          style={{ marginBottom: spacing.lg }}
        />

        {/* Official Helplines Quick Bar */}
        <SectionHeader title="Official Indian Helplines" />
        <View style={styles.helplineRow}>
          {OFFICIAL_INDIAN_HELPLINES.map((hl) => (
            <TouchableOpacity
              key={hl.value}
              accessibilityRole="button"
              accessibilityLabel={`Call ${hl.label} at ${hl.value}`}
              activeOpacity={0.84}
              onPress={() => dialNumber(hl.value, hl.label)}
              style={styles.hlCard}
            >
              <Ionicons name="call" size={16} color={colors.white} />
              <Text style={styles.hlNumber}>{hl.value}</Text>
              <Text style={styles.hlLabel} numberOfLines={2}>
                {hl.value === '1930' ? 'Cyber Fraud' : hl.value === '1915' ? 'Consumer' : 'RBI Banking'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Category Filters */}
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

        {/* Expandable Legal Rights Cards */}
        {visibleRights.map((right) => {
          const expanded = expandedId === right.id;
          const isDone = completedRights.includes(right.id);
          const isSaved = bookmarks.includes(`right:${right.id}`);

          return (
            <AppCard
              key={right.id}
              accentColor={right.urgencyLevel === 'critical' ? colors.danger : colors.royal}
              style={styles.card}
            >
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                activeOpacity={0.85}
                onPress={() => setExpandedId(expanded ? '' : right.id)}
              >
                <View style={styles.topRow}>
                  <View style={[styles.iconWrap, isDone && { backgroundColor: colors.successLight }]}>
                    <Ionicons
                      name={(isDone ? 'checkmark-circle' : right.icon) as keyof typeof Ionicons.glyphMap}
                      size={22}
                      color={isDone ? colors.success : colors.royal}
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
                      <Ionicons name="shield-checkmark" size={14} color={colors.royal} style={{ marginTop: 3 }} />
                      <Text style={styles.itemText}>{yr}</Text>
                    </View>
                  ))}

                  <Text style={[styles.subHead, { marginTop: 12 }]}>ACTION STEPS</Text>
                  {right.actionSteps.map((step, i) => (
                    <View key={i} style={styles.itemRow}>
                      <View style={styles.stepNum}>
                        <Text style={styles.stepNumText}>{i + 1}</Text>
                      </View>
                      <Text style={styles.itemText}>{step}</Text>
                    </View>
                  ))}

                  {/* Important Notice */}
                  <View style={styles.noticeBox}>
                    <View style={styles.noticeHead}>
                      <Ionicons name="warning" size={15} color={colors.warning} />
                      <Text style={styles.noticeTitle}>IMPORTANT NOTICE</Text>
                    </View>
                    <Text style={styles.noticeBody}>{right.importantNotice}</Text>
                  </View>

                  {/* Official Source Links */}
                  <Text style={[styles.subHead, { marginTop: 12 }]}>VERIFIED OFFICIAL SOURCES</Text>
                  {right.sources.map((src) => (
                    <TouchableOpacity
                      key={`${right.id}-${src.url}`}
                      accessibilityRole="link"
                      onPress={() => openUrl(src.url, src.label)}
                      style={styles.sourceLink}
                    >
                      <Ionicons name="globe-outline" size={15} color={colors.royal} />
                      <Text style={styles.sourceText} numberOfLines={1}>
                        {src.label}
                      </Text>
                      <Ionicons name="open-outline" size={14} color={colors.royal700} />
                    </TouchableOpacity>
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
                      accessibilityRole="button"
                      accessibilityLabel={isSaved ? 'Remove bookmark' : 'Save legal right'}
                      onPress={() => toggleBookmarkItem('right', right.id)}
                      style={styles.bmSquare}
                    >
                      <Ionicons
                        name={isSaved ? 'bookmark' : 'bookmark-outline'}
                        size={19}
                        color={colors.royal}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              ) : null}
            </AppCard>
          );
        })}

        {/* Official Portals Directory */}
        <SectionHeader title="Official Government Portals" style={{ marginTop: spacing.lg }} />
        <AppCard style={{ paddingVertical: 6, marginBottom: spacing.lg }}>
          {OFFICIAL_INDIAN_PORTALS.map((portal, idx) => (
            <TouchableOpacity
              key={portal.url}
              accessibilityRole="link"
              onPress={() => openUrl(portal.url, portal.label)}
              style={[
                styles.portalRow,
                idx < OFFICIAL_INDIAN_PORTALS.length - 1 && styles.portalBorder,
              ]}
            >
              <View style={styles.portalIcon}>
                <Ionicons name="shield-checkmark-outline" size={18} color={colors.navy} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.portalLabel}>{portal.label}</Text>
                <Text style={styles.portalDesc}>{portal.description}</Text>
                <Text style={styles.portalUrl}>{portal.url.replace('https://', '')}</Text>
              </View>
              <Ionicons name="open-outline" size={17} color={colors.royal} />
            </TouchableOpacity>
          ))}
        </AppCard>

        {/* Bottom Disclaimer Reminder */}
        <View style={styles.footerDisclaimer}>
          <Ionicons name="document-text-outline" size={16} color={colors.slate500} />
          <Text style={styles.footerText}>
            Educational Content Only — EVIDORA is not a law firm and does not provide formal legal
            advice. Verify current statutory provisions on indiacode.nic.in or with a qualified lawyer.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  helplineRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: spacing.xs,
  },
  hlCard: {
    flex: 1,
    backgroundColor: colors.navy,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 3,
  },
  hlNumber: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  hlLabel: {
    color: colors.sky200,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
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
  badges: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginBottom: 4 },
  title: { fontSize: 15.5, fontWeight: '700', color: colors.navy },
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
    color: colors.navy,
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  itemRow: { flexDirection: 'row', gap: 8, marginBottom: 7, alignItems: 'flex-start' },
  itemText: { flex: 1, fontSize: 13, color: colors.slate700, lineHeight: 19 },
  stepNum: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumText: { color: colors.white, fontSize: 10.5, fontWeight: '800' },
  noticeBox: {
    backgroundColor: colors.warningLight,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
  },
  noticeHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  noticeTitle: { fontSize: 10.5, fontWeight: '800', color: colors.warningText, letterSpacing: 0.5 },
  noticeBody: { fontSize: 12.5, color: colors.warningText, lineHeight: 18 },
  sourceLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.ice50,
    borderWidth: 1,
    borderColor: colors.sky200,
    borderRadius: radius.sm,
    paddingHorizontal: 11,
    paddingVertical: 9,
    marginBottom: 6,
  },
  sourceText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.royal700,
  },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: spacing.md, alignItems: 'center' },
  bmSquare: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    borderWidth: 1.2,
    borderColor: colors.sky200,
    backgroundColor: colors.ice50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  portalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
  },
  portalBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.slate100,
  },
  portalIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  portalLabel: { fontSize: 13.5, fontWeight: '700', color: colors.navy },
  portalDesc: { fontSize: 12, color: colors.slate500, marginTop: 1 },
  portalUrl: { fontSize: 11.5, color: colors.royal, fontWeight: '700', marginTop: 2 },
  footerDisclaimer: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: colors.slate100,
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: 'flex-start',
  },
  footerText: {
    flex: 1,
    fontSize: 11.5,
    color: colors.slate600,
    lineHeight: 17,
  },
});
