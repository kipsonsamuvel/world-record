import React, { useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton, AppCard, Badge, Chip, InfoCallout, ScreenHeader, SectionHeader } from '../../components/ui';
import { REPORTING_STEPS, generateComplaintDraft } from '../../constants/reportingGuide';
import { useAppData } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { colors, radius, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'ReportingGuide'>;

export const ReportingGuideScreen: React.FC<Props> = ({ route, navigation }) => {
  const { user } = useAuth();
  const { evidenceList } = useAppData();
  const [selectedEvId, setSelectedEvId] = useState<string>(route.params?.evidenceId ?? '');

  const selectedRecord = useMemo(
    () => evidenceList.find((e) => e.id === selectedEvId) ?? null,
    [evidenceList, selectedEvId]
  );

  const draftText = useMemo(
    () =>
      generateComplaintDraft(
        selectedRecord,
        user?.fullName || 'Complainant',
        user?.phone || '',
        user?.email || ''
      ),
    [selectedRecord, user]
  );

  const handleCopy = async () => {
    await Clipboard.setStringAsync(draftText);
    Alert.alert('Copied', 'Complaint letter draft copied to clipboard.');
  };

  const handleShare = async () => {
    try {
      await Share.share({
        title: selectedRecord ? `Fraud Complaint - ${selectedRecord.caseRef}` : 'Fraud Complaint Draft',
        message: draftText,
      });
    } catch {
      // ignore cancel
    }
  };

  const handleCall = (num: string) => {
    Linking.openURL(`tel:${num}`).catch(() => {
      Alert.alert('Dial Helpline', `Please call ${num} from your phone dialer.`);
    });
  };

  const handleOpenUrl = (url: string) => {
    Linking.openURL(url).catch(() => {
      Alert.alert('Open Portal', `Visit ${url} in your browser.`);
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Fraud Reporting Guide"
        subtitle="Golden Hour steps, helplines & complaint drafter"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        <InfoCallout
          tone="info"
          icon="information-circle-outline"
          title="Manual Official Submission Notice"
          body="EVIDORA helps you organize facts and draft complaints, but does NOT submit complaints automatically. Please file directly via 1930 or cybercrime.gov.in."
          style={{ marginBottom: spacing.md }}
        />

        {/* Emergency Helpline Card */}
        <AppCard style={styles.helplineCard}>
          <View style={styles.hlRow}>
            <View style={styles.hlIcon}>
              <Ionicons name="call" size={24} color={colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.hlTitle}>Immediate Cyber Fraud Helpline</Text>
              <Text style={styles.hlSub}>Report financial fraud inside the first 2 hours</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: spacing.md }}>
            <AppButton
              title="Call 1930"
              variant="danger"
              icon="call-outline"
              onPress={() => handleCall('1930')}
              style={{ flex: 1 }}
            />
            <AppButton
              title="Open Portal"
              variant="outline"
              icon="open-outline"
              onPress={() => handleOpenUrl('https://cybercrime.gov.in')}
              style={{ flex: 1 }}
            />
          </View>
        </AppCard>

        {/* Step-by-Step Timeline */}
        <SectionHeader title="6-Step Reporting Workflow" />
        {REPORTING_STEPS.map((step) => (
          <AppCard key={step.id} style={styles.stepCard}>
            <View style={styles.stepHeader}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepNum}>{step.stepNumber}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Badge label={step.timeframe} tone={step.stepNumber <= 2 ? 'red' : 'blue'} />
              </View>
            </View>
            <Text style={styles.stepDesc}>{step.description}</Text>
            {step.checklist.map((item, i) => (
              <View key={i} style={styles.checkRow}>
                <Ionicons name="checkmark-circle" size={15} color={colors.royal600} style={{ marginTop: 2 }} />
                <Text style={styles.checkText}>{item}</Text>
              </View>
            ))}
            {step.contactLabel && step.contactValue ? (
              <TouchableOpacity
                style={styles.contactPill}
                onPress={() => {
                  if (/^\d+$/.test(step.contactValue!)) handleCall(step.contactValue!);
                  else if (step.url) handleOpenUrl(step.url);
                }}
              >
                <Ionicons name="link-outline" size={14} color={colors.royal700} />
                <Text style={styles.contactText}>
                  {step.contactLabel}: <Text style={{ fontWeight: '800' }}>{step.contactValue}</Text>
                </Text>
              </TouchableOpacity>
            ) : null}
          </AppCard>
        ))}

        {/* Written Complaint Draft Generator */}
        <SectionHeader title="Written Complaint Draft Generator" style={{ marginTop: spacing.lg }} />
        <AppCard>
          <Text style={styles.draftHint}>
            Select one of your recorded evidence cases to auto-fill a structured formal complaint letter:
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingVertical: spacing.sm }}
          >
            <Chip
              label="Blank Template"
              active={selectedEvId === ''}
              onPress={() => setSelectedEvId('')}
            />
            {evidenceList.map((ev) => (
              <Chip
                key={ev.id}
                label={ev.caseRef}
                active={selectedEvId === ev.id}
                onPress={() => setSelectedEvId(ev.id)}
              />
            ))}
          </ScrollView>

          <View style={styles.draftBox}>
            <Text style={styles.draftText}>{draftText}</Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: spacing.md }}>
            <AppButton
              title="Copy Draft"
              icon="copy-outline"
              onPress={handleCopy}
              style={{ flex: 1 }}
            />
            <AppButton
              title="Share"
              variant="secondary"
              icon="share-social-outline"
              onPress={handleShare}
              style={{ flex: 1 }}
            />
          </View>
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  helplineCard: {
    backgroundColor: '#FFF5F5',
    borderColor: '#FECACA',
    marginBottom: spacing.xl,
  },
  hlRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hlIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hlTitle: { fontSize: 16, fontWeight: '800', color: colors.dangerText },
  hlSub: { fontSize: 12.5, color: '#7F1D1D', marginTop: 2 },
  stepCard: { marginBottom: spacing.md },
  stepHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  stepBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.navy900,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNum: { color: colors.white, fontSize: 15, fontWeight: '800' },
  stepTitle: { fontSize: 15, fontWeight: '700', color: colors.navy950, marginBottom: 4 },
  stepDesc: { fontSize: 13, color: colors.slate600, lineHeight: 19, marginBottom: 8 },
  checkRow: { flexDirection: 'row', gap: 7, marginBottom: 5, alignItems: 'flex-start' },
  checkText: { flex: 1, fontSize: 12.5, color: colors.slate700, lineHeight: 18 },
  contactPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    backgroundColor: colors.sky100,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.md,
    alignSelf: 'flex-start',
  },
  contactText: { fontSize: 12, color: colors.royal700 },
  draftHint: { fontSize: 12.5, color: colors.slate600, lineHeight: 18, marginBottom: 4 },
  draftBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: colors.slate200,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.xs,
  },
  draftText: { fontSize: 11.5, color: colors.navy900, lineHeight: 18, fontFamily: 'monospace' },
});
