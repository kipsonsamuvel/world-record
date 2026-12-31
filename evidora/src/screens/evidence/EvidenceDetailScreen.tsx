import React, { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton, AppCard, Badge, EmptyState, InfoCallout, ScreenHeader } from '../../components/ui';
import { GuestRestrictedView } from '../../components/GuestRestrictedView';
import { useAppData } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatFileSize,
  shortHash,
} from '../../lib/format';
import { exportEvidencePdf } from '../../services/pdfService';
import { colors, radius, spacing } from '../../theme/theme';
import { EvidenceStatus, RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'EvidenceDetail'>;

const STATUS_LIST: EvidenceStatus[] = ['draft', 'preserved', 'reported', 'archived'];

export const EvidenceDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { user, isGuest } = useAuth();
  const {
    evidenceList,
    updateEvidenceRecord,
    deleteEvidenceRecord,
    attachFileToEvidence,
    removeFileFromEvidence,
    recordCustodyEvent,
  } = useAppData();

  const record = evidenceList.find((e) => e.id === route.params.evidenceId);
  const [exporting, setExporting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [reportRefInput, setReportRefInput] = useState(record?.reportReference ?? '');
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  if (isGuest) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title="Evidence Detail" onBack={() => navigation.goBack()} />
        <GuestRestrictedView />
      </SafeAreaView>
    );
  }

  if (!record) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title="Evidence Detail" onBack={() => navigation.goBack()} />
        <EmptyState
          icon="document-outline"
          title="Record not found"
          subtitle="This evidence record may have been deleted."
          actionLabel="Go Back"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const handleStatusChange = async (status: EvidenceStatus) => {
    if (status === record.status) return;
    await updateEvidenceRecord(
      record.id,
      { status },
      { action: 'Status Updated', detail: `Status moved from ${record.status} to ${status}.` }
    );
  };

  const handleSaveReportRef = async () => {
    await updateEvidenceRecord(
      record.id,
      { reportReference: reportRefInput.trim(), status: reportRefInput.trim() ? 'reported' : record.status },
      {
        action: 'Report Ref Saved',
        detail: reportRefInput.trim()
          ? `Linked official reference ${reportRefInput.trim()}.`
          : 'Cleared official reference.',
      }
    );
    Alert.alert('Saved', 'Official report reference updated.');
  };

  const handleAddAttachment = async (mode: 'camera' | 'gallery' | 'document') => {
    setUploading(true);
    try {
      if (mode === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          Alert.alert('Permission Needed', 'Grant camera access to capture evidence.');
          return;
        }
        const res = await ImagePicker.launchCameraAsync({ quality: 0.9, exif: true });
        if (!res.canceled && res.assets[0]) {
          const a = res.assets[0];
          await attachFileToEvidence(record.id, {
            uri: a.uri,
            fileName: a.fileName ?? `cam_${Date.now()}.jpg`,
            mimeType: a.mimeType ?? 'image/jpeg',
            sizeBytes: a.fileSize,
            sourceType: 'camera',
          });
        }
      } else if (mode === 'gallery') {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          Alert.alert('Permission Needed', 'Grant gallery access to select screenshots.');
          return;
        }
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 1,
        });
        if (!res.canceled && res.assets[0]) {
          const a = res.assets[0];
          await attachFileToEvidence(record.id, {
            uri: a.uri,
            fileName: a.fileName ?? `gallery_${Date.now()}.jpg`,
            mimeType: a.mimeType ?? 'image/jpeg',
            sizeBytes: a.fileSize,
            sourceType: 'gallery',
          });
        }
      } else {
        const res = await DocumentPicker.getDocumentAsync({
          type: ['application/pdf', 'image/*', 'text/plain', 'text/csv'],
          copyToCacheDirectory: true,
        });
        if (!res.canceled && res.assets[0]) {
          const d = res.assets[0];
          await attachFileToEvidence(record.id, {
            uri: d.uri,
            fileName: d.name,
            mimeType: d.mimeType ?? 'application/octet-stream',
            sizeBytes: d.size,
            sourceType: 'document',
          });
        }
      }
    } catch (err) {
      Alert.alert('Upload Failed', err instanceof Error ? err.message : 'Unable to attach file.');
    } finally {
      setUploading(false);
    }
  };

  const handleExportPdf = async () => {
    if (!user) return;
    setExporting(true);
    try {
      await exportEvidencePdf(record, user);
      await recordCustodyEvent(record.id, 'PDF Exported', 'Generated structured Evidence Dossier PDF.');
    } catch (err) {
      Alert.alert('PDF Export Error', err instanceof Error ? err.message : 'Could not generate PDF.');
    } finally {
      setExporting(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Evidence Record?',
      'This will permanently remove the record and its attached copies from your vault.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteEvidenceRecord(record.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const copyHash = async (text: string, label: string) => {
    await Clipboard.setStringAsync(text);
    Alert.alert('Copied', `${label} copied to clipboard.`);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title={record.caseRef}
        subtitle={`${record.category} • ${formatDate(record.incidentDate)}${record.incidentTime ? ` at ${record.incidentTime}` : ''}`}
        onBack={() => navigation.goBack()}
        right={
          <TouchableOpacity
            onPress={() => navigation.navigate('RecordEvidence', { editId: record.id })}
            style={styles.headerBtn}
          >
            <Ionicons name="create-outline" size={20} color={colors.white} />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        {/* Summary Hero Card */}
        <AppCard style={styles.heroCard}>
          <View style={styles.badgeRow}>
            <Badge
              label={record.severity}
              tone={record.severity === 'critical' ? 'red' : record.severity === 'high' ? 'amber' : 'blue'}
            />
            <Badge
              label={record.status}
              tone={
                record.status === 'reported'
                  ? 'green'
                  : record.status === 'preserved'
                  ? 'blue'
                  : 'amber'
              }
            />
          </View>
          <Text style={styles.title}>{record.title}</Text>
          <Text style={styles.amount}>
            {record.amountLost > 0
              ? formatCurrency(record.amountLost, record.currency)
              : 'No financial loss recorded'}
          </Text>

          <View style={styles.primaryActions}>
            <AppButton
              title="Export PDF Dossier"
              icon="document-text-outline"
              onPress={handleExportPdf}
              loading={exporting}
              style={{ flex: 1 }}
            />
            <AppButton
              title="Draft Report"
              variant="secondary"
              icon="megaphone-outline"
              onPress={() => navigation.navigate('ReportingGuide', { evidenceId: record.id })}
              style={{ flex: 1 }}
            />
          </View>
        </AppCard>

        {/* Status Workflow */}
        <AppCard style={styles.section}>
          <Text style={styles.secTitle}>Case Status</Text>
          <View style={styles.statusRow}>
            {STATUS_LIST.map((s) => (
              <TouchableOpacity
                key={s}
                onPress={() => handleStatusChange(s)}
                style={[styles.statusChip, record.status === s && styles.statusChipActive]}
              >
                <Text style={[styles.statusText, record.status === s && { color: colors.white }]}>
                  {s.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.refRow}>
            <TextInput
              value={reportRefInput}
              onChangeText={setReportRefInput}
              placeholder="Official NCRP / FIR / Bank Ref #"
              placeholderTextColor={colors.slate400}
              style={styles.refInput}
            />
            <AppButton title="Save" size="sm" onPress={handleSaveReportRef} />
          </View>
        </AppCard>

        {/* User-Provided vs Verified Notice */}
        <InfoCallout
          tone="warning"
          icon="information-circle-outline"
          title="User-Provided Record Notice"
          body="Incident details, amounts, and suspect identifiers below are user-provided entries. SHA-256 hashes and timestamps are system-generated integrity markers. Saving a record does NOT automatically verify truth or establish legal admissibility."
          style={{ marginBottom: spacing.md }}
        />

        {/* Integrity Hash */}
        <AppCard style={styles.hashCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="finger-print" size={18} color={colors.royal} />
              <Text style={styles.hashHeading}>System-Generated SHA-256 Fingerprint</Text>
            </View>
            <TouchableOpacity onPress={() => copyHash(record.integrityHash, 'SHA-256 hash')}>
              <Ionicons name="copy-outline" size={18} color={colors.royal} />
            </TouchableOpacity>
          </View>
          <Text style={styles.hashValue}>{record.integrityHash}</Text>
        </AppCard>

        {/* Facts & Identifiers */}
        <AppCard style={styles.section}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text style={[styles.secTitle, { marginBottom: 0 }]}>Incident Statement</Text>
            <Badge label="User-Provided" tone="amber" />
          </View>
          <Text style={styles.desc}>{record.description}</Text>

          <View style={styles.kvGrid}>
            <KV label="Evidence Type" value={record.evidenceType} />
            <KV label="Incident Time" value={record.incidentTime} />
            <KV label="Platform" value={record.platform} />
            <KV label="UTR / RRN" value={record.transactionRef} />
            <KV label="Suspect Name" value={record.suspectName} />
            <KV label="Suspect Phone" value={record.suspectPhone} />
            <KV label="UPI / Account" value={record.suspectUpiOrAccount} />
            <KV label="Suspect Email" value={record.suspectEmail} />
            <KV label="Suspicious URL" value={record.suspectUrl} />
          </View>

          {record.notes ? (
            <View style={styles.noteBox}>
              <Text style={styles.noteLabel}>PRIVATE NOTES</Text>
              <Text style={styles.noteBody}>{record.notes}</Text>
            </View>
          ) : null}
        </AppCard>

        {/* Attachments */}
        <AppCard style={styles.section}>
          <Text style={styles.secTitle}>
            Attached Files ({record.attachments.length})
          </Text>
          <View style={styles.addAttachBar}>
            <AppButton
              title="Camera"
              size="sm"
              variant="secondary"
              icon="camera-outline"
              loading={uploading}
              onPress={() => handleAddAttachment('camera')}
              style={{ flex: 1 }}
            />
            <AppButton
              title="Gallery"
              size="sm"
              variant="secondary"
              icon="images-outline"
              loading={uploading}
              onPress={() => handleAddAttachment('gallery')}
              style={{ flex: 1 }}
            />
            <AppButton
              title="PDF/Doc"
              size="sm"
              variant="secondary"
              icon="document-attach-outline"
              loading={uploading}
              onPress={() => handleAddAttachment('document')}
              style={{ flex: 1 }}
            />
          </View>

          {record.attachments.length === 0 ? (
            <Text style={styles.mutedText}>
              No files attached yet. Add uncropped screenshots, photos, or official bank PDFs.
            </Text>
          ) : (
            record.attachments.map((att) => (
              <View key={att.id} style={styles.attRow}>
                {att.mimeType.startsWith('image/') && att.previewUri ? (
                  <TouchableOpacity onPress={() => setPreviewUri(previewUri === att.previewUri ? null : att.previewUri!)}>
                    <Image source={{ uri: att.previewUri }} style={styles.attThumb} />
                  </TouchableOpacity>
                ) : (
                  <View style={styles.attDocIcon}>
                    <Ionicons name="document-text" size={22} color={colors.royal600} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.attName} numberOfLines={1}>
                    {att.fileName}
                  </Text>
                  <Text style={styles.attMeta}>
                    {att.sourceType.toUpperCase()} • {formatFileSize(att.sizeBytes)}
                  </Text>
                  <Text style={styles.attHash}>SHA-256: {shortHash(att.sha256Hash, 8)}</Text>
                </View>
                <TouchableOpacity
                  onPress={() =>
                    Alert.alert('Remove Attachment?', att.fileName, [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Remove',
                        style: 'destructive',
                        onPress: () => removeFileFromEvidence(record.id, att),
                      },
                    ])
                  }
                >
                  <Ionicons name="trash-outline" size={19} color={colors.danger} />
                </TouchableOpacity>
              </View>
            ))
          )}

          {previewUri ? (
            <Image source={{ uri: previewUri }} style={styles.fullPreview} resizeMode="contain" />
          ) : null}
        </AppCard>

        {/* Chain of Custody Log */}
        <AppCard style={styles.section}>
          <Text style={styles.secTitle}>Chain of Custody Log</Text>
          {record.custodyLogs.map((log, i) => (
            <View key={log.id} style={styles.logRow}>
              <View style={styles.logLineWrap}>
                <View style={styles.logDot} />
                {i < record.custodyLogs.length - 1 ? <View style={styles.logLine} /> : null}
              </View>
              <View style={{ flex: 1, paddingBottom: 14 }}>
                <Text style={styles.logAction}>{log.action}</Text>
                <Text style={styles.logDetail}>{log.detail}</Text>
                <Text style={styles.logTime}>{formatDateTime(log.createdAt)}</Text>
              </View>
            </View>
          ))}
        </AppCard>

        <AppButton
          title="Delete Evidence Record"
          variant="danger"
          icon="trash-outline"
          onPress={handleDelete}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const KV: React.FC<{ label: string; value?: string }> = ({ label, value }) => {
  if (!value) return null;
  return (
    <View style={styles.kvItem}>
      <Text style={styles.kvLabel}>{label}</Text>
      <Text style={styles.kvValue}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: { marginBottom: spacing.md },
  badgeRow: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  title: { fontSize: 19, fontWeight: '800', color: colors.navy950 },
  amount: { fontSize: 22, fontWeight: '800', color: colors.royal600, marginTop: 6, marginBottom: 14 },
  primaryActions: { flexDirection: 'row', gap: 10 },
  section: { marginBottom: spacing.md },
  secTitle: { fontSize: 15, fontWeight: '800', color: colors.navy950, marginBottom: 10 },
  statusRow: { flexDirection: 'row', gap: 6, marginBottom: spacing.md },
  statusChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.slate200,
    alignItems: 'center',
  },
  statusChipActive: { backgroundColor: colors.navy900, borderColor: colors.navy900 },
  statusText: { fontSize: 10.5, fontWeight: '800', color: colors.slate600 },
  refRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  refInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.slate200,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    height: 40,
    fontSize: 13,
    color: colors.navy950,
    backgroundColor: colors.white,
  },
  hashCard: { marginBottom: spacing.md, backgroundColor: colors.ice50, borderColor: colors.sky200 },
  hashHeading: { fontSize: 12.5, fontWeight: '800', color: colors.navy900 },
  hashValue: {
    fontSize: 11,
    color: colors.royal700,
    fontFamily: 'monospace',
    marginTop: 6,
    lineHeight: 16,
  },
  desc: { fontSize: 13.5, color: colors.slate700, lineHeight: 20, marginBottom: spacing.md },
  kvGrid: { gap: 8 },
  kvItem: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.slate100,
  },
  kvLabel: { fontSize: 11, fontWeight: '700', color: colors.slate400, textTransform: 'uppercase' },
  kvValue: { fontSize: 13.5, fontWeight: '600', color: colors.navy950, marginTop: 1 },
  noteBox: {
    backgroundColor: colors.warningLight,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  noteLabel: { fontSize: 10.5, fontWeight: '800', color: colors.warningText, marginBottom: 2 },
  noteBody: { fontSize: 12.5, color: colors.warningText, lineHeight: 18 },
  addAttachBar: { flexDirection: 'row', gap: 8, marginBottom: spacing.md },
  mutedText: { fontSize: 12.5, color: colors.slate500, fontStyle: 'italic' },
  attRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.slate100,
  },
  attThumb: { width: 52, height: 52, borderRadius: 10, backgroundColor: colors.slate100 },
  attDocIcon: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attName: { fontSize: 13, fontWeight: '700', color: colors.navy950 },
  attMeta: { fontSize: 11, color: colors.slate500, marginTop: 1 },
  attHash: { fontSize: 10.5, color: colors.royal700, fontFamily: 'monospace', marginTop: 2 },
  fullPreview: {
    width: '100%',
    height: 240,
    borderRadius: radius.md,
    marginTop: spacing.md,
    backgroundColor: colors.slate100,
  },
  logRow: { flexDirection: 'row', gap: 10 },
  logLineWrap: { alignItems: 'center', width: 14 },
  logDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.royal600, marginTop: 4 },
  logLine: { flex: 1, width: 2, backgroundColor: colors.sky200, marginTop: 2 },
  logAction: { fontSize: 13, fontWeight: '700', color: colors.navy950 },
  logDetail: { fontSize: 12, color: colors.slate600, marginTop: 1 },
  logTime: { fontSize: 11, color: colors.slate400, marginTop: 2 },
});
