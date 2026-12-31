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
import { AppButton, AppCard, AppInput, Chip, InfoCallout, ScreenHeader } from '../../components/ui';
import { GuestRestrictedView } from '../../components/GuestRestrictedView';
import { useAppData } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { formatFileSize } from '../../lib/format';
import { evidenceSchema } from '../../lib/validation';
import { validateEvidenceFile } from '../../utils/fileValidation';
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

const EVIDENCE_TYPES = [
  'Screenshot',
  'Chat / Message',
  'Call Log',
  'Email',
  'Payment Receipt',
  'Bank Statement',
  'Website / Link',
  'Document / PDF',
  'Photo / Video',
  'Other',
] as const;

const SEVERITIES: EvidenceSeverity[] = ['low', 'medium', 'high', 'critical'];

function getCurrentTimeHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export const RecordEvidenceScreen: React.FC<Props> = ({ route, navigation }) => {
  const { isGuest } = useAuth();
  const { evidenceList, createEvidenceRecord, updateEvidenceRecord, attachFileToEvidence } =
    useAppData();
  const editId = route.params?.editId;
  const editing = editId ? evidenceList.find((e) => e.id === editId) : undefined;

  const [title, setTitle] = useState(editing?.title ?? '');
  const [category, setCategory] = useState<FraudCategory>(editing?.category ?? 'Payment Fraud');
  const [evidenceType, setEvidenceType] = useState<string>(editing?.evidenceType ?? 'Screenshot');
  const [severity, setSeverity] = useState<EvidenceSeverity>(editing?.severity ?? 'high');
  const [incidentDate, setIncidentDate] = useState(
    editing ? editing.incidentDate.slice(0, 10) : new Date().toISOString().slice(0, 10)
  );
  const [incidentTime, setIncidentTime] = useState(
    editing?.incidentTime || getCurrentTimeHHMM()
  );
  const [amountText, setAmountText] = useState(
    editing && editing.amountLost > 0 ? String(editing.amountLost) : ''
  );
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

  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const hasUnsavedInput =
    !editing &&
    (title.trim().length > 0 ||
      description.trim().length > 0 ||
      amountText.trim().length > 0 ||
      suspectPhone.trim().length > 0 ||
      pendingFiles.length > 0);

  const handleCancel = () => {
    if (hasUnsavedInput) {
      Alert.alert(
        'Discard Evidence Draft?',
        'You have unsaved details on this form. Are you sure you want to cancel?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
        ]
      );
      return;
    }
    navigation.goBack();
  };

  const handleTakePhoto = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission Needed', 'Camera access is required to photograph fraud evidence.');
        return;
      }
      const res = await ImagePicker.launchCameraAsync({ quality: 0.9, exif: true });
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
        const validation = validateEvidenceFile({
          fileName: doc.name,
          mimeType: doc.mimeType ?? 'application/octet-stream',
          sizeBytes: doc.size,
        });
        if (!validation.valid) {
          Alert.alert('Unsupported File', validation.error ?? 'Choose a valid file under 20 MB.');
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
    const cleanAmount = amountText.replace(/,/g, '').trim();
    const parsedAmount = cleanAmount === '' ? 0 : Number(cleanAmount);
    if (Number.isNaN(parsedAmount) || parsedAmount < 0) {
      setErrors({ amountLost: 'Enter a valid non-negative amount (or leave blank)' });
      Alert.alert('Invalid Amount', 'Please enter a valid number for Amount Involved.');
      return;
    }

    const trimmedDate = incidentDate.trim();
    const trimmedTime = incidentTime.trim();
    const isoDatePart = /^\d{4}-\d{2}-\d{2}$/.test(trimmedDate) ? trimmedDate : '';
    const timePart = /^([01]\d|2[0-3]):[0-5]\d$/.test(trimmedTime) ? trimmedTime : '12:00';
    const combinedIso = isoDatePart
      ? new Date(`${isoDatePart}T${timePart}:00.000Z`)
      : new Date('invalid');

    const validationTarget = {
      title,
      category,
      evidenceType,
      severity,
      incidentDate: isoDatePart ? combinedIso.toISOString() : trimmedDate,
      incidentTime: trimmedTime,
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

    const result = evidenceSchema.safeParse(validationTarget);
    const nextErrors: Record<string, string> = {};
    if (!result.success) {
      result.error.issues.forEach((i) => {
        const key = String(i.path[0] ?? 'form');
        if (!nextErrors[key]) nextErrors[key] = i.message;
      });
    }
    if (!isoDatePart || Number.isNaN(combinedIso.getTime())) {
      nextErrors.incidentDate = 'Use YYYY-MM-DD format (e.g., 2026-12-30)';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      Alert.alert(
        'Check Required Fields',
        'Please complete the highlighted fields accurately before saving.'
      );
      return;
    }

    if (!result.success) return;

    setErrors({});
    setSaving(true);
    try {
      let recordId = editing?.id;
      if (editing) {
        await updateEvidenceRecord(editing.id, result.data, {
          action: 'Record Updated',
          detail: 'Updated incident details and recomputed SHA-256 integrity hash.',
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
        title={editing ? 'Edit Fraud Evidence' : 'Record Fraud Evidence'}
        subtitle="Encrypted storage • Timestamped & SHA-256 hashed"
        onBack={handleCancel}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <InfoCallout
            tone="info"
            icon="shield-checkmark-outline"
            title="Required fields are marked with *"
            body="Save factual details as soon as possible. Optional fields like Amount Involved and Suspect Contact can be added or updated anytime."
            style={{ marginBottom: spacing.md }}
          />

          {/* 1. Incident Details */}
          <AppCard style={styles.section}>
            <Text style={styles.secHeading}>1. Incident Details</Text>
            <AppInput
              label="Incident Title"
              required
              icon="document-text-outline"
              value={title}
              onChangeText={(v) => {
                setTitle(v);
                clearError('title');
              }}
              placeholder="e.g., Fake UPI Refund Call"
              error={errors.title}
            />

            <Text style={styles.fieldLabel}>
              Fraud Category <Text style={{ color: colors.danger }}>*</Text>
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: spacing.md }}
            >
              {CATEGORIES.map((c) => (
                <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} />
              ))}
            </ScrollView>

            <Text style={styles.fieldLabel}>
              Evidence Type <Text style={{ color: colors.danger }}>*</Text>
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: spacing.md }}
            >
              {EVIDENCE_TYPES.map((et) => (
                <Chip
                  key={et}
                  label={et}
                  active={evidenceType === et}
                  onPress={() => {
                    setEvidenceType(et);
                    clearError('evidenceType');
                  }}
                />
              ))}
            </ScrollView>
            {errors.evidenceType ? (
              <Text style={styles.inlineErr}>{errors.evidenceType}</Text>
            ) : null}

            <Text style={styles.fieldLabel}>Severity Level</Text>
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
                          ? colors.royal
                          : colors.navy,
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
                label="Incident Date"
                required
                icon="calendar-outline"
                value={incidentDate}
                onChangeText={(v) => {
                  setIncidentDate(v);
                  clearError('incidentDate');
                }}
                placeholder="YYYY-MM-DD"
                error={errors.incidentDate}
                containerStyle={{ flex: 1.15 }}
              />
              <AppInput
                label="Incident Time"
                required
                icon="time-outline"
                value={incidentTime}
                onChangeText={(v) => {
                  setIncidentTime(v);
                  clearError('incidentTime');
                }}
                placeholder="HH:MM (24h)"
                error={errors.incidentTime}
                containerStyle={{ flex: 0.95 }}
              />
            </View>

            <AppInput
              label="Platform / App (Optional)"
              icon="phone-portrait-outline"
              value={platform}
              onChangeText={setPlatform}
              placeholder="e.g., WhatsApp, GPay, SMS, Instagram"
            />
          </AppCard>

          {/* 2. Description */}
          <AppCard style={styles.section}>
            <Text style={styles.secHeading}>2. Description of Incident</Text>
            <AppInput
              label="What happened?"
              required
              multiline
              value={description}
              onChangeText={(v) => {
                setDescription(v);
                clearError('description');
              }}
              placeholder="Write facts in order: who contacted you, what they claimed, links/messages sent, and what happened next..."
              helperText="Minimum 15 characters. Stick to objective facts."
              error={errors.description}
            />
            <AppInput
              label="Tags (Optional, comma-separated)"
              icon="pricetag-outline"
              value={tagsText}
              onChangeText={setTagsText}
              placeholder="upi, sms, urgent"
            />
          </AppCard>

          {/* 3. Amount Involved (Optional) */}
          <AppCard style={styles.section}>
            <Text style={styles.secHeading}>3. Amount Involved (Optional)</Text>
            <View style={styles.twoCol}>
              <AppInput
                label="Amount Lost"
                icon="cash-outline"
                value={amountText}
                onChangeText={(v) => {
                  setAmountText(v);
                  clearError('amountLost');
                }}
                placeholder="Leave blank if no loss"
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
                containerStyle={{ flex: 0.65 }}
              />
            </View>
            <AppInput
              label="Transaction Ref / UTR (Optional)"
              icon="receipt-outline"
              value={transactionRef}
              onChangeText={setTransactionRef}
              placeholder="12-digit UTR or bank ref number"
            />
          </AppCard>

          {/* 4. Suspected Contact Info (Optional) */}
          <AppCard style={styles.section}>
            <Text style={styles.secHeading}>4. Suspected Contact Information (Optional)</Text>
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
                onChangeText={(v) => {
                  setSuspectEmail(v);
                  clearError('suspectEmail');
                }}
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
              onChangeText={(v) => {
                setSuspectUrl(v);
                clearError('suspectUrl');
              }}
              placeholder="Paste text only — do not open"
              autoCapitalize="none"
              error={errors.suspectUrl}
            />
            <AppInput
              label="Private Notes (Optional)"
              multiline
              value={notes}
              onChangeText={setNotes}
              placeholder="Next steps, bank branch details, complaint reminders..."
            />
          </AppCard>

          {/* 5. Attachments */}
          <AppCard style={styles.section}>
            <Text style={styles.secHeading}>5. Attach Files (Optional)</Text>
            <Text style={styles.attachHint}>
              Keep screenshots uncropped with sender ID & timestamps. Each uploaded file gets a SHA-256 fingerprint.
            </Text>

            <View style={styles.attachBtnRow}>
              <TouchableOpacity style={styles.attachAction} onPress={handleTakePhoto}>
                <Ionicons name="camera-outline" size={22} color={colors.royal} />
                <Text style={styles.attachActionText}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.attachAction} onPress={handlePickGallery}>
                <Ionicons name="images-outline" size={22} color={colors.royal} />
                <Text style={styles.attachActionText}>Gallery</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.attachAction} onPress={handlePickDocument}>
                <Ionicons name="document-attach-outline" size={22} color={colors.royal} />
                <Text style={styles.attachActionText}>PDF / Doc</Text>
              </TouchableOpacity>
            </View>

            {pendingFiles.map((f, idx) => (
              <View key={`${f.uri}-${idx}`} style={styles.fileRow}>
                {f.mimeType.startsWith('image/') ? (
                  <Image source={{ uri: f.uri }} style={styles.thumb} />
                ) : (
                  <View style={styles.docThumb}>
                    <Ionicons name="document-text" size={20} color={colors.royal} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.fileName} numberOfLines={1}>
                    {f.fileName}
                  </Text>
                  <Text style={styles.fileMeta}>
                    {f.sourceType.toUpperCase()}{' '}
                    {f.sizeBytes ? `• ${formatFileSize(f.sizeBytes)}` : ''}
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

          {/* Save Evidence & Cancel Buttons */}
          <View style={styles.bottomActions}>
            <AppButton
              title={editing ? 'Update & Save Evidence' : 'Save Evidence'}
              onPress={handleSave}
              loading={saving}
              icon="shield-checkmark-outline"
              size="lg"
            />
            <AppButton
              title="Cancel"
              variant="outline"
              onPress={handleCancel}
              disabled={saving}
              size="lg"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  section: { marginBottom: spacing.md },
  secHeading: { fontSize: 15.5, fontWeight: '800', color: colors.navy, marginBottom: spacing.md },
  fieldLabel: { fontSize: 13.5, fontWeight: '700', color: colors.navy, marginBottom: 7 },
  inlineErr: { fontSize: 12, color: colors.danger, fontWeight: '600', marginTop: -8, marginBottom: 10 },
  sevRow: { flexDirection: 'row', gap: 8, marginBottom: spacing.md },
  sevPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.slate200,
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  sevText: { fontSize: 11, fontWeight: '800', color: colors.slate600 },
  twoCol: { flexDirection: 'row', gap: 10 },
  attachHint: { fontSize: 12.5, color: colors.slate500, marginBottom: spacing.md, lineHeight: 18 },
  attachBtnRow: { flexDirection: 'row', gap: 10, marginBottom: spacing.sm },
  attachAction: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ice50,
    borderWidth: 1.3,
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
  fileName: { fontSize: 13, fontWeight: '600', color: colors.navy },
  fileMeta: { fontSize: 11, color: colors.slate500, marginTop: 1 },
  bottomActions: {
    gap: 10,
    marginTop: spacing.xs,
  },
});
