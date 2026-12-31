import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton, AppCard, AppInput, Chip, ScreenHeader } from '../../components/ui';
import { GuestRestrictedView } from '../../components/GuestRestrictedView';
import { useAppData } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { formatFileSize } from '../../lib/format';
import { evidenceSchema } from '../../lib/validation';
import { colors, radius, spacing } from '../../theme/theme';
import {
  AttachmentSource,
  EvidenceSeverity,
  FraudCategory,
  RootStackParamList,
} from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'RecordEvidence'>;

interface PendingFile {
  uri: string;
  fileName: string;
  mimeType: string;
  sizeBytes?: number;
  sourceType: AttachmentSource;
}

const CATEGORIES: FraudCategory[] = [
  'Payment Fraud',
  'Phishing',
  'Impersonation',
  'Investment Scam',
  'E-Commerce Fraud',
  'Identity Theft',
  'Job & Loan Scam',
  'Other',
];

const SEVERITIES: EvidenceSeverity[] = ['low', 'medium', 'high', 'critical'];

export const RecordEvidenceScreen: React.FC<Props> = ({ route, navigation }) => {
  const { isGuest } = useAuth();
  const { evidenceList, createEvidenceRecord, updateEvidenceRecord, attachFileToEvidence } =
    useAppData();
  const editId = route.params?.editId;
  const editing = editId ? evidenceList.find((e) => e.id === editId) : undefined;

  const [title, setTitle] = useState(editing?.title ?? '');
  const [category, setCategory] = useState<FraudCategory>(editing?.category ?? 'Payment Fraud');
  const [severity, setSeverity] = useState<EvidenceSeverity>(editing?.severity ?? 'high');
  const [incidentDate, setIncidentDate] = useState(
    editing ? editing.incidentDate.slice(0, 10) : new Date().toISOString().slice(0, 10)
  );
  const [amountText, setAmountText] = useState(editing ? String(editing.amountLost) : '');
  const [currency, setCurrency] = useState(editing?.currency ?? 'INR');
  const [platform, setPlatform] = useState(editing?.platform ?? '');
  const [transactionRef, setTransactionRef] = useState(editing?.transactionRef ?? '');
  const [suspectName, setSuspectName] = useState(editing?.suspectName ?? '');
  const [suspectPhone, setSuspectPhone] = useState(editing?.suspectPhone ?? '');
  const [suspectEmail, setSuspectEmail] = useState(editing?.suspectEmail ?? '');
  const [suspectUpiOrAccount, setSuspectUpiOrAccount] = useState(editing?.suspectUpiOrAccount ?? '');
  const [suspectUrl, setSuspectUrl] = useState(editing?.suspectUrl ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [tagsText, setTagsText] = useState(editing?.tags.join(', ') ?? '');
  const [notes, setNotes] = useState(editing?.notes ?? '');
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const handleTakePhoto = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission Needed', 'Camera access is required to photograph fraud evidence.');
        return;
      }
      const res = await ImagePicker.launchCameraAsync({
        quality: 0.9,
        exif: true,
      });
      if (!res.canceled && res.assets[0]) {
        const asset = res.assets[0];
        setPendingFiles((prev) => [
          ...prev,
          {
            uri: asset.uri,
            fileName: asset.fileName ?? `evidence_cam_${Date.now()}.jpg`,
            mimeType: asset.mimeType ?? 'image/jpeg',
            sizeBytes: asset.fileSize,
            sourceType: 'camera',
          },
        ]);
      }
    } catch {
      Alert.alert('Camera Error', 'Unable to open camera on this device.');
    }
  };

  const handlePickGallery = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission Needed', 'Gallery permission lets you attach existing screenshots.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
        allowsMultipleSelection: true,
        selectionLimit: 5,
      });
      if (!res.canceled && res.assets.length > 0) {
        setPendingFiles((prev) => [
          ...prev,
          ...res.assets.map((a, idx) => ({
            uri: a.uri,
            fileName: a.fileName ?? `screenshot_${Date.now()}_${idx + 1}.jpg`,
            mimeType: a.mimeType ?? 'image/jpeg',
            sizeBytes: a.fileSize,
            sourceType: 'gallery' as const,
          })),
        ]);
      }
    } catch {
      Alert.alert('Gallery Error', 'Unable to access gallery right now.');
    }
  };

  const handlePickDocument = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*', 'text/plain', 'text/csv'],
        copyToCacheDirectory: true,
      });
      if (!res.canceled && res.assets[0]) {
        const doc = res.assets[0];
        if (doc.size && doc.size > 20 * 1024 * 1024) {
          Alert.alert('File Too Large', 'Maximum file size is 20 MB per attachment.');
          return;
        }
        setPendingFiles((prev) => [
          ...prev,
          {
            uri: doc.uri,
            fileName: doc.name,
            mimeType: doc.mimeType ?? 'application/octet-stream',
            sizeBytes: doc.size,
            sourceType: 'document',
          },
        ]);
      }
    } catch {
      Alert.alert('Document Picker Error', 'Unable to pick document.');
    }
  };

  const handleSave = async () => {
    const parsedAmount = amountText.trim() === '' ? 0 : Number(amountText.replace(/,/g, ''));
    if (Number.isNaN(parsedAmount)) {
      setErrors({ amountLost: 'Enter a valid numeric amount' });
      return;
    }

    const parsedDate = new Date(`${incidentDate.trim()}T12:00:00.000Z`);
    if (Number.isNaN(parsedDate.getTime())) {
      setErrors({ incidentDate: 'Use YYYY-MM-DD format (e.g., 2026-12-30)' });
      return;
    }

    const input = {
      title,
      category,
      severity,
      incidentDate: parsedDate.toISOString(),
      amountLost: parsedAmount,
      currency: currency.toUpperCase() || 'INR',
      platform,
      suspectName,
      suspectPhone,
      suspectEmail,
      suspectUpiOrAccount,
      suspectUrl,
      transactionRef,
      description,
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      notes,
    };

    const result = evidenceSchema.safeParse(input);
    if (!result.success) {
      const next: Record<string, string> = {};
      result.error.issues.forEach((i) => {
        next[String(i.path[0] ?? 'form')] = i.message;
      });
      setErrors(next);
      Alert.alert('Check Required Fields', 'Please fix the highlighted fields before saving.');
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      let recordId = editing?.id;
      if (editing) {
        await updateEvidenceRecord(editing.id, result.data, {
          action: 'Record Updated',
          detail: 'Updated incident details and recomputed integrity hash.',
        });
      } else {
        const created = await createEvidenceRecord(result.data);
        recordId = created.id;
      }

      if (recordId && pendingFiles.length > 0) {
        for (const f of pendingFiles) {
          await attachFileToEvidence(recordId, f);
        }
      }

      if (recordId) {
        navigation.replace('EvidenceDetail', { evidenceId: recordId });
      } else {
        navigation.goBack();
      }
    } catch (err) {
      Alert.alert('Save Failed', err instanceof Error ? err.message : 'Unable to save evidence.');
    } finally {
      setSaving(false);
    }
  };

  if (isGuest) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader
          title="Record Fraud Evidence"
          subtitle="Account required to save private evidence"
          onBack={() => navigation.goBack()}
        />
        <GuestRestrictedView
          title="Sign In to Record Evidence"
          subtitle="Private fraud incident logs and uploaded attachments are isolated to authenticated accounts. Sign in or create a free account to start preserving evidence."
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title={editing ? 'Edit Evidence' : 'Record Fraud Evidence'}
        subtitle="Automatically timestamped & SHA-256 hashed"
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Incident Basics */}
          <AppCard style={styles.section}>
            <Text style={styles.secHeading}>1. Incident Overview</Text>
            <AppInput
              label="Incident Title"
              required
              icon="document-text-outline"
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., Fake UPI Refund Call"
              error={errors.title}
            />

            <Text style={styles.fieldLabel}>Fraud Category *</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: spacing.md }}
            >
              {CATEGORIES.map((c) => (
                <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} />
              ))}
            </ScrollView>

            <Text style={styles.fieldLabel}>Severity Level *</Text>
            <View style={styles.sevRow}>
              {SEVERITIES.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[
                    styles.sevPill,
                    severity === s && {
                      backgroundColor:
                        s === 'critical'
                          ? colors.danger
                          : s === 'high'
                          ? colors.warning
                          : s === 'medium'
                          ? colors.royal600
                          : colors.slate700,
                      borderColor: 'transparent',
                    },
                  ]}
                  onPress={() => setSeverity(s)}
                >
                  <Text style={[styles.sevText, severity === s && { color: colors.white }]}>
                    {s.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.twoCol}>
              <AppInput
                label="Incident Date (YYYY-MM-DD)"
                required
                icon="calendar-outline"
                value={incidentDate}
                onChangeText={setIncidentDate}
                placeholder="2026-12-30"
                error={errors.incidentDate}
                containerStyle={{ flex: 1 }}
              />
              <AppInput
                label="Platform / App"
                icon="phone-portrait-outline"
                value={platform}
                onChangeText={setPlatform}
                placeholder="WhatsApp, GPay..."
                containerStyle={{ flex: 1 }}
              />
            </View>
          </AppCard>

          {/* Financial Details */}
          <AppCard style={styles.section}>
            <Text style={styles.secHeading}>2. Financial Impact</Text>
            <View style={styles.twoCol}>
              <AppInput
                label="Amount Lost"
                icon="cash-outline"
                value={amountText}
                onChangeText={setAmountText}
                placeholder="0"
                keyboardType="decimal-pad"
                error={errors.amountLost}
                containerStyle={{ flex: 1.5 }}
              />
              <AppInput
                label="Currency"
                value={currency}
                onChangeText={setCurrency}
                autoCapitalize="characters"
                maxLength={5}
                containerStyle={{ flex: 0.7 }}
              />
            </View>
            <AppInput
              label="Transaction Reference (UTR / RRN)"
              icon="receipt-outline"
              value={transactionRef}
              onChangeText={setTransactionRef}
              placeholder="12-digit UTR or bank ref number"
            />
          </AppCard>

          {/* Suspect Identifiers */}
          <AppCard style={styles.section}>
            <Text style={styles.secHeading}>3. Suspect Identifiers</Text>
            <AppInput
              label="Suspect Name / Alias"
              icon="person-outline"
              value={suspectName}
              onChangeText={setSuspectName}
              placeholder="Display name or claimed identity"
            />
            <View style={styles.twoCol}>
              <AppInput
                label="Phone Number"
                icon="call-outline"
                value={suspectPhone}
                onChangeText={setSuspectPhone}
                placeholder="+91..."
                keyboardType="phone-pad"
                containerStyle={{ flex: 1 }}
              />
              <AppInput
                label="Email"
                icon="mail-outline"
                value={suspectEmail}
                onChangeText={setSuspectEmail}
                placeholder="optional@domain"
                autoCapitalize="none"
                keyboardType="email-address"
                error={errors.suspectEmail}
                containerStyle={{ flex: 1 }}
              />
            </View>
            <AppInput
              label="UPI ID / Bank Account"
              icon="wallet-outline"
              value={suspectUpiOrAccount}
              onChangeText={setSuspectUpiOrAccount}
              placeholder="name@bank or account + IFSC"
              autoCapitalize="none"
            />
            <AppInput
              label="Suspicious URL / Domain"
              icon="link-outline"
              value={suspectUrl}
              onChangeText={setSuspectUrl}
              placeholder="Paste text only — do not open"
              autoCapitalize="none"
              error={errors.suspectUrl}
            />
          </AppCard>

          {/* Narrative */}
          <AppCard style={styles.section}>
            <Text style={styles.secHeading}>4. Chronological Statement</Text>
            <AppInput
              label="Describe what happened"
              required
              multiline
              value={description}
              onChangeText={setDescription}
              placeholder="Record facts objectively in order: who contacted you, what they claimed, what happened next..."
              error={errors.description}
            />
            <AppInput
              label="Tags (comma-separated)"
              icon="pricetag-outline"
              value={tagsText}
              onChangeText={setTagsText}
              placeholder="upi, sms, urgent"
            />
            <AppInput
              label="Private Notes"
              multiline
              value={notes}
              onChangeText={setNotes}
              placeholder="Next steps, bank branch details, follow-up dates..."
            />
          </AppCard>

          {/* Evidence Attachments */}
          <AppCard style={styles.section}>
            <Text style={styles.secHeading}>5. Attach Photos, Screenshots & Docs</Text>
            <Text style={styles.attachHint}>
              Keep screenshots uncropped with sender ID & timestamps. Each file gets a SHA-256 hash.
            </Text>

            <View style={styles.attachBtnRow}>
              <TouchableOpacity style={styles.attachAction} onPress={handleTakePhoto}>
                <Ionicons name="camera-outline" size={22} color={colors.royal600} />
                <Text style={styles.attachActionText}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.attachAction} onPress={handlePickGallery}>
                <Ionicons name="images-outline" size={22} color={colors.royal600} />
                <Text style={styles.attachActionText}>Gallery</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.attachAction} onPress={handlePickDocument}>
                <Ionicons name="document-attach-outline" size={22} color={colors.royal600} />
                <Text style={styles.attachActionText}>PDF / Doc</Text>
              </TouchableOpacity>
            </View>

            {pendingFiles.map((f, idx) => (
              <View key={`${f.uri}-${idx}`} style={styles.fileRow}>
                {f.mimeType.startsWith('image/') ? (
                  <Image source={{ uri: f.uri }} style={styles.thumb} />
                ) : (
                  <View style={styles.docThumb}>
                    <Ionicons name="document-text" size={20} color={colors.royal600} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.fileName} numberOfLines={1}>
                    {f.fileName}
                  </Text>
                  <Text style={styles.fileMeta}>
                    {f.sourceType.toUpperCase()} {f.sizeBytes ? `• ${formatFileSize(f.sizeBytes)}` : ''}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setPendingFiles((prev) => prev.filter((_, i) => i !== idx))}
                >
                  <Ionicons name="trash-outline" size={19} color={colors.danger} />
                </TouchableOpacity>
              </View>
            ))}
          </AppCard>

          <AppButton
            title={editing ? 'Save Changes & Re-Hash' : 'Save & Preserve Evidence (+30 XP)'}
            onPress={handleSave}
            loading={saving}
            icon="shield-checkmark-outline"
            size="lg"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  section: { marginBottom: spacing.md },
  secHeading: { fontSize: 15.5, fontWeight: '800', color: colors.navy950, marginBottom: spacing.md },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: colors.navy900, marginBottom: 7 },
  sevRow: { flexDirection: 'row', gap: 8, marginBottom: spacing.md },
  sevPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.slate200,
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  sevText: { fontSize: 11, fontWeight: '800', color: colors.slate600 },
  twoCol: { flexDirection: 'row', gap: 10 },
  attachHint: { fontSize: 12, color: colors.slate500, marginBottom: spacing.md, lineHeight: 17 },
  attachBtnRow: { flexDirection: 'row', gap: 10, marginBottom: spacing.sm },
  attachAction: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ice50,
    borderWidth: 1.2,
    borderColor: colors.sky200,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    paddingVertical: 14,
    gap: 5,
  },
  attachActionText: { fontSize: 12, fontWeight: '700', color: colors.royal700 },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.slate100,
  },
  thumb: { width: 44, height: 44, borderRadius: 8, backgroundColor: colors.slate100 },
  docThumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileName: { fontSize: 13, fontWeight: '600', color: colors.navy950 },
  fileMeta: { fontSize: 11, color: colors.slate500, marginTop: 1 },
});
