import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { supabase, SUPABASE_CONFIG_INFO } from '../lib/supabase';
import { computeEvidenceHash, sha256Text } from '../lib/crypto';
import { generateCaseRef, generateId } from '../lib/format';
import { validateEvidenceFile } from '../utils/fileValidation';
import {
  AttachmentSource,
  CreateEvidenceInput,
  CustodyLog,
  EvidenceAttachment,
  EvidenceRecord,
  EvidenceStatus,
} from '../types/models';

const localKey = (userId: string) => `@evidora_evidence_v1_${userId}`;

function getVaultDirectory(): Directory {
  const dir = new Directory(Paths.document, 'evidora-vault');
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
}

function buildSeedDemoEvidence(userId: string): EvidenceRecord[] {
  const now = Date.now();
  const twoDaysAgo = new Date(now - 2 * 86400000).toISOString();
  const fiveDaysAgo = new Date(now - 5 * 86400000).toISOString();
  return [
    {
      id: 'ev-sample-1',
      userId,
      caseRef: 'EVD-2026-48219',
      title: 'Suspicious UPI Collect Request (Marketplace)',
      category: 'Payment Fraud',
      severity: 'high',
      status: 'preserved',
      incidentDate: twoDaysAgo,
      amountLost: 14500,
      currency: 'INR',
      platform: 'UPI / Marketplace Chat',
      suspectName: 'Unverified Buyer',
      suspectPhone: '+91 90000 11223',
      suspectEmail: '',
      suspectUpiOrAccount: 'quickpay.refund@okicici',
      suspectUrl: '',
      transactionRef: '412345678901',
      description:
        'Buyer agreed to purchase a study desk and sent a QR code claiming it was a payment credit link. Upon verification, it was a collect request debit attempt. Sample record included for walkthrough.',
      tags: ['upi', 'qr-scam', 'sample'],
      integrityHash: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
      reportReference: '',
      notes: 'Remember to attach the official PDF bank statement once downloaded.',
      attachments: [],
      custodyLogs: [
        {
          id: 'log-sample-1',
          evidenceId: 'ev-sample-1',
          action: 'Record Created',
          detail: 'Initial evidence record logged with SHA-256 integrity hash.',
          actorLabel: 'Owner',
          hashSnapshot: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
          createdAt: twoDaysAgo,
        },
        {
          id: 'log-sample-2',
          evidenceId: 'ev-sample-1',
          action: 'Status Updated',
          detail: 'Status moved from draft to preserved.',
          actorLabel: 'Owner',
          hashSnapshot: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
          createdAt: new Date(now - 86400000).toISOString(),
        },
      ],
      createdAt: twoDaysAgo,
      updatedAt: new Date(now - 86400000).toISOString(),
    },
    {
      id: 'ev-sample-2',
      userId,
      caseRef: 'EVD-2026-39104',
      title: 'Fake Electricity Disconnection SMS',
      category: 'Phishing',
      severity: 'medium',
      status: 'reported',
      incidentDate: fiveDaysAgo,
      amountLost: 0,
      currency: 'INR',
      platform: 'SMS',
      suspectName: 'Unknown Sender',
      suspectPhone: '+91 81234 56789',
      suspectEmail: '',
      suspectUpiOrAccount: '',
      suspectUrl: 'http://power-bill-pay.example-phish.invalid',
      transactionRef: '',
      description:
        'Received urgent SMS warning power would be cut tonight unless ₹12 was paid via an external link. Did not click link or share OTP. Sample record logged for awareness demonstration.',
      tags: ['smishing', 'kyc', 'sample'],
      integrityHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      reportReference: 'NCRP-DEMO-2026-0092',
      notes: 'Reported sender number for spam filtering.',
      attachments: [],
      custodyLogs: [
        {
          id: 'log-sample-3',
          evidenceId: 'ev-sample-2',
          action: 'Record Created',
          detail: 'Phishing SMS logged without opening malicious link.',
          actorLabel: 'Owner',
          hashSnapshot: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          createdAt: fiveDaysAgo,
        },
        {
          id: 'log-sample-4',
          evidenceId: 'ev-sample-2',
          action: 'Reported',
          detail: 'Added report acknowledgement NCRP-DEMO-2026-0092.',
          actorLabel: 'Owner',
          hashSnapshot: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          createdAt: new Date(now - 4 * 86400000).toISOString(),
        },
      ],
      createdAt: fiveDaysAgo,
      updatedAt: new Date(now - 4 * 86400000).toISOString(),
    },
  ];
}

async function readLocalEvidence(userId: string): Promise<EvidenceRecord[]> {
  const raw = await AsyncStorage.getItem(localKey(userId));
  if (raw) return JSON.parse(raw) as EvidenceRecord[];
  // Seed helpful walkthrough examples for the demo user only
  if (userId === 'usr-demo-evidora') {
    const seeded = buildSeedDemoEvidence(userId);
    await AsyncStorage.setItem(localKey(userId), JSON.stringify(seeded));
    return seeded;
  }
  return [];
}

async function writeLocalEvidence(userId: string, records: EvidenceRecord[]): Promise<void> {
  await AsyncStorage.setItem(localKey(userId), JSON.stringify(records));
}

function mapSupabaseRecord(
  row: Record<string, unknown>,
  attachments: EvidenceAttachment[],
  custodyLogs: CustodyLog[]
): EvidenceRecord {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    caseRef: String(row.case_ref),
    title: String(row.title),
    category: String(row.category) as EvidenceRecord['category'],
    evidenceType: String(row.evidence_type ?? 'Screenshot'),
    severity: String(row.severity) as EvidenceRecord['severity'],
    status: String(row.status) as EvidenceRecord['status'],
    incidentDate: String(row.incident_date),
    incidentTime: String(row.incident_time ?? ''),
    amountLost: Number(row.amount_lost ?? 0),
    currency: String(row.currency ?? 'INR'),
    platform: String(row.platform ?? ''),
    suspectName: String(row.suspect_name ?? ''),
    suspectPhone: String(row.suspect_phone ?? ''),
    suspectEmail: String(row.suspect_email ?? ''),
    suspectUpiOrAccount: String(row.suspect_upi_or_account ?? ''),
    suspectUrl: String(row.suspect_url ?? ''),
    transactionRef: String(row.transaction_ref ?? ''),
    description: String(row.description ?? ''),
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    integrityHash: String(row.integrity_hash ?? ''),
    reportReference: String(row.report_reference ?? ''),
    notes: String(row.notes ?? ''),
    attachments,
    custodyLogs,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function listEvidence(userId: string): Promise<EvidenceRecord[]> {
  if (supabase) {
    const { data: rows, error } = await supabase
      .from('evidence_records')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);

    const { data: attRows } = await supabase
      .from('evidence_attachments')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    const { data: logRows } = await supabase
      .from('evidence_custody_logs')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    const attByEv = new Map<string, EvidenceAttachment[]>();
    for (const a of attRows ?? []) {
      const evId = String(a.evidence_id);
      let previewUri: string | undefined;
      if (String(a.mime_type).startsWith('image/')) {
        const { data: signed } = await supabase.storage
          .from(SUPABASE_CONFIG_INFO.bucketName)
          .createSignedUrl(String(a.storage_path), 3600);
        previewUri = signed?.signedUrl;
      }
      const list = attByEv.get(evId) ?? [];
      list.push({
        id: String(a.id),
        evidenceId: evId,
        userId: String(a.user_id),
        fileName: String(a.file_name),
        storagePath: String(a.storage_path),
        previewUri,
        mimeType: String(a.mime_type),
        sizeBytes: Number(a.size_bytes ?? 0),
        sourceType: String(a.source_type) as AttachmentSource,
        caption: String(a.caption ?? ''),
        sha256Hash: String(a.sha256_hash),
        capturedAt: String(a.captured_at ?? a.created_at),
      });
      attByEv.set(evId, list);
    }

    const logByEv = new Map<string, CustodyLog[]>();
    for (const l of logRows ?? []) {
      const evId = String(l.evidence_id);
      const list = logByEv.get(evId) ?? [];
      list.push({
        id: String(l.id),
        evidenceId: evId,
        action: String(l.action),
        detail: String(l.detail ?? ''),
        actorLabel: String(l.actor_label ?? 'Owner'),
        hashSnapshot: String(l.hash_snapshot ?? ''),
        createdAt: String(l.created_at),
      });
      logByEv.set(evId, list);
    }

    return (rows ?? []).map((r) =>
      mapSupabaseRecord(r, attByEv.get(String(r.id)) ?? [], logByEv.get(String(r.id)) ?? [])
    );
  }

  return readLocalEvidence(userId);
}

export async function createEvidence(
  userId: string,
  input: CreateEvidenceInput
): Promise<EvidenceRecord> {
  const caseRef = generateCaseRef();
  const integrityHash = await computeEvidenceHash({
    caseRef,
    title: input.title,
    category: input.category,
    incidentDate: input.incidentDate,
    amountLost: input.amountLost,
    description: input.description,
    suspectUpiOrAccount: input.suspectUpiOrAccount,
    suspectPhone: input.suspectPhone,
    transactionRef: input.transactionRef,
  });
  const now = new Date().toISOString();

  if (supabase) {
    const { data, error } = await supabase
      .from('evidence_records')
      .insert({
        user_id: userId,
        case_ref: caseRef,
        title: input.title,
        category: input.category,
        evidence_type: input.evidenceType ?? 'Screenshot',
        severity: input.severity,
        status: 'draft',
        incident_date: input.incidentDate,
        incident_time: input.incidentTime ?? '',
        amount_lost: input.amountLost,
        currency: input.currency,
        platform: input.platform,
        suspect_name: input.suspectName,
        suspect_phone: input.suspectPhone,
        suspect_email: input.suspectEmail,
        suspect_upi_or_account: input.suspectUpiOrAccount,
        suspect_url: input.suspectUrl,
        transaction_ref: input.transactionRef,
        description: input.description,
        tags: input.tags,
        integrity_hash: integrityHash,
        notes: input.notes,
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);

    const { data: logRow } = await supabase
      .from('evidence_custody_logs')
      .insert({
        evidence_id: data.id,
        user_id: userId,
        action: 'Record Created',
        detail: `Initial record captured (${caseRef}) with SHA-256 integrity hash.`,
        actor_label: 'Owner',
        hash_snapshot: integrityHash,
      })
      .select('*')
      .single();

    return mapSupabaseRecord(
      data,
      [],
      logRow
        ? [
            {
              id: String(logRow.id),
              evidenceId: String(data.id),
              action: String(logRow.action),
              detail: String(logRow.detail),
              actorLabel: String(logRow.actor_label),
              hashSnapshot: String(logRow.hash_snapshot),
              createdAt: String(logRow.created_at),
            },
          ]
        : []
    );
  }

  const record: EvidenceRecord = {
    id: generateId('ev'),
    userId,
    caseRef,
    ...input,
    status: 'draft',
    integrityHash,
    reportReference: '',
    attachments: [],
    custodyLogs: [
      {
        id: generateId('log'),
        evidenceId: '',
        action: 'Record Created',
        detail: `Initial record captured (${caseRef}) with SHA-256 integrity hash.`,
        actorLabel: 'Owner',
        hashSnapshot: integrityHash,
        createdAt: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
  record.custodyLogs[0].evidenceId = record.id;

  const existing = await readLocalEvidence(userId);
  await writeLocalEvidence(userId, [record, ...existing]);
  return record;
}

export async function updateEvidence(
  userId: string,
  evidenceId: string,
  updates: Partial<CreateEvidenceInput & { status: EvidenceStatus; reportReference: string }>,
  custodyNote?: { action: string; detail: string }
): Promise<EvidenceRecord> {
  const now = new Date().toISOString();

  if (supabase) {
    const payload: Record<string, unknown> = {};
    if (updates.title !== undefined) payload.title = updates.title;
    if (updates.category !== undefined) payload.category = updates.category;
    if (updates.evidenceType !== undefined) payload.evidence_type = updates.evidenceType;
    if (updates.severity !== undefined) payload.severity = updates.severity;
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.incidentDate !== undefined) payload.incident_date = updates.incidentDate;
    if (updates.incidentTime !== undefined) payload.incident_time = updates.incidentTime;
    if (updates.amountLost !== undefined) payload.amount_lost = updates.amountLost;
    if (updates.currency !== undefined) payload.currency = updates.currency;
    if (updates.platform !== undefined) payload.platform = updates.platform;
    if (updates.suspectName !== undefined) payload.suspect_name = updates.suspectName;
    if (updates.suspectPhone !== undefined) payload.suspect_phone = updates.suspectPhone;
    if (updates.suspectEmail !== undefined) payload.suspect_email = updates.suspectEmail;
    if (updates.suspectUpiOrAccount !== undefined)
      payload.suspect_upi_or_account = updates.suspectUpiOrAccount;
    if (updates.suspectUrl !== undefined) payload.suspect_url = updates.suspectUrl;
    if (updates.transactionRef !== undefined) payload.transaction_ref = updates.transactionRef;
    if (updates.description !== undefined) payload.description = updates.description;
    if (updates.tags !== undefined) payload.tags = updates.tags;
    if (updates.notes !== undefined) payload.notes = updates.notes;
    if (updates.reportReference !== undefined) payload.report_reference = updates.reportReference;

    const { error } = await supabase
      .from('evidence_records')
      .update(payload)
      .eq('id', evidenceId)
      .eq('user_id', userId);
    if (error) throw new Error(error.message);

    if (custodyNote) {
      await supabase.from('evidence_custody_logs').insert({
        evidence_id: evidenceId,
        user_id: userId,
        action: custodyNote.action,
        detail: custodyNote.detail,
        actor_label: 'Owner',
      });
    }

    const refreshed = await listEvidence(userId);
    const target = refreshed.find((r) => r.id === evidenceId);
    if (!target) throw new Error('Evidence record not found after update.');
    return target;
  }

  const all = await readLocalEvidence(userId);
  const idx = all.findIndex((r) => r.id === evidenceId);
  if (idx === -1) throw new Error('Evidence record not found.');

  const prev = all[idx];
  const merged: EvidenceRecord = {
    ...prev,
    ...updates,
    updatedAt: now,
  };
  merged.integrityHash = await computeEvidenceHash({
    caseRef: merged.caseRef,
    title: merged.title,
    category: merged.category,
    incidentDate: merged.incidentDate,
    amountLost: merged.amountLost,
    description: merged.description,
    suspectUpiOrAccount: merged.suspectUpiOrAccount,
    suspectPhone: merged.suspectPhone,
    transactionRef: merged.transactionRef,
  });

  if (custodyNote) {
    merged.custodyLogs = [
      ...merged.custodyLogs,
      {
        id: generateId('log'),
        evidenceId,
        action: custodyNote.action,
        detail: custodyNote.detail,
        actorLabel: 'Owner',
        hashSnapshot: merged.integrityHash,
        createdAt: now,
      },
    ];
  }

  all[idx] = merged;
  await writeLocalEvidence(userId, all);
  return merged;
}

export async function addAttachment(
  userId: string,
  evidenceId: string,
  fileInput: {
    uri: string;
    fileName: string;
    mimeType: string;
    sizeBytes?: number;
    sourceType: AttachmentSource;
    caption?: string;
  }
): Promise<EvidenceAttachment> {
  const check = validateEvidenceFile({
    fileName: fileInput.fileName,
    mimeType: fileInput.mimeType,
    sizeBytes: fileInput.sizeBytes,
  });
  if (!check.valid) {
    throw new Error(check.error ?? 'Invalid evidence file.');
  }

  const safeName = fileInput.fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const uniqueName = `${Date.now()}_${safeName}`;
  const now = new Date().toISOString();

  // Compute deterministic SHA-256 fingerprint from content metadata (+ bytes when available on native)
  let sha256Hash = '';
  let sizeBytes = fileInput.sizeBytes ?? 0;

  if (Platform.OS !== 'web') {
    try {
      const srcFile = new File(fileInput.uri);
      const buffer = await srcFile.arrayBuffer();
      sizeBytes = sizeBytes || buffer.byteLength;
      const sampleBytes = new Uint8Array(buffer).slice(0, 65536);
      let hexSample = '';
      for (let i = 0; i < sampleBytes.length; i++) {
        hexSample += sampleBytes[i].toString(16).padStart(2, '0');
      }
      sha256Hash = await sha256Text(`${buffer.byteLength}:${fileInput.mimeType}:${hexSample}`);
    } catch {
      sha256Hash = await sha256Text(`${fileInput.uri}:${safeName}:${sizeBytes}:${now}`);
    }
  } else {
    sha256Hash = await sha256Text(`${fileInput.uri}:${safeName}:${sizeBytes}:${now}`);
  }

  if (supabase) {
    const storagePath = `${userId}/${evidenceId}/${uniqueName}`;
    const response = await fetch(fileInput.uri);
    const arrayBuffer = await response.arrayBuffer();
    const { error: uploadError } = await supabase.storage
      .from(SUPABASE_CONFIG_INFO.bucketName)
      .upload(storagePath, arrayBuffer, {
        contentType: fileInput.mimeType,
        upsert: false,
      });
    if (uploadError) throw new Error(uploadError.message);

    const { data, error } = await supabase
      .from('evidence_attachments')
      .insert({
        evidence_id: evidenceId,
        user_id: userId,
        file_name: fileInput.fileName,
        storage_path: storagePath,
        mime_type: fileInput.mimeType,
        size_bytes: sizeBytes || arrayBuffer.byteLength,
        source_type: fileInput.sourceType,
        caption: fileInput.caption ?? '',
        sha256_hash: sha256Hash,
        captured_at: now,
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);

    await supabase.from('evidence_custody_logs').insert({
      evidence_id: evidenceId,
      user_id: userId,
      action: 'Attachment Uploaded',
      detail: `Added ${fileInput.fileName} (${fileInput.sourceType}).`,
      actor_label: 'Owner',
      hash_snapshot: sha256Hash,
    });

    let previewUri: string | undefined;
    if (fileInput.mimeType.startsWith('image/')) {
      const { data: signed } = await supabase.storage
        .from(SUPABASE_CONFIG_INFO.bucketName)
        .createSignedUrl(storagePath, 3600);
      previewUri = signed?.signedUrl;
    }

    return {
      id: String(data.id),
      evidenceId,
      userId,
      fileName: fileInput.fileName,
      storagePath,
      previewUri,
      mimeType: fileInput.mimeType,
      sizeBytes: Number(data.size_bytes ?? sizeBytes),
      sourceType: fileInput.sourceType,
      caption: fileInput.caption ?? '',
      sha256Hash,
      capturedAt: now,
    };
  }

  // Persist file inside EVIDORA sandboxed app vault on Android/iOS
  let finalUri = fileInput.uri;
  if (Platform.OS !== 'web') {
    try {
      const vaultDir = getVaultDirectory();
      const destFile = new File(vaultDir, uniqueName);
      const srcFile = new File(fileInput.uri);
      srcFile.copy(destFile);
      finalUri = destFile.uri;
    } catch {
      finalUri = fileInput.uri;
    }
  }

  const attachment: EvidenceAttachment = {
    id: generateId('att'),
    evidenceId,
    userId,
    fileName: fileInput.fileName,
    storagePath: finalUri,
    previewUri: finalUri,
    mimeType: fileInput.mimeType,
    sizeBytes,
    sourceType: fileInput.sourceType,
    caption: fileInput.caption ?? '',
    sha256Hash,
    capturedAt: now,
  };

  const all = await readLocalEvidence(userId);
  const idx = all.findIndex((r) => r.id === evidenceId);
  if (idx === -1) throw new Error('Evidence record not found.');

  all[idx].attachments.push(attachment);
  all[idx].custodyLogs.push({
    id: generateId('log'),
    evidenceId,
    action: 'Attachment Captured',
    detail: `Added ${fileInput.fileName} via ${fileInput.sourceType}.`,
    actorLabel: 'Owner',
    hashSnapshot: sha256Hash,
    createdAt: now,
  });
  all[idx].updatedAt = now;
  await writeLocalEvidence(userId, all);
  return attachment;
}

export async function removeAttachment(
  userId: string,
  evidenceId: string,
  attachment: EvidenceAttachment
): Promise<void> {
  if (supabase) {
    await supabase.storage.from(SUPABASE_CONFIG_INFO.bucketName).remove([attachment.storagePath]);
    await supabase
      .from('evidence_attachments')
      .delete()
      .eq('id', attachment.id)
      .eq('user_id', userId);
    await supabase.from('evidence_custody_logs').insert({
      evidence_id: evidenceId,
      user_id: userId,
      action: 'Attachment Removed',
      detail: `Removed ${attachment.fileName}.`,
      actor_label: 'Owner',
    });
    return;
  }

  if (Platform.OS !== 'web') {
    try {
      const f = new File(attachment.storagePath);
      if (f.exists) f.delete();
    } catch {
      // ignore missing file
    }
  }

  const all = await readLocalEvidence(userId);
  const idx = all.findIndex((r) => r.id === evidenceId);
  if (idx === -1) return;
  all[idx].attachments = all[idx].attachments.filter((a) => a.id !== attachment.id);
  all[idx].custodyLogs.push({
    id: generateId('log'),
    evidenceId,
    action: 'Attachment Removed',
    detail: `Removed ${attachment.fileName}.`,
    actorLabel: 'Owner',
    hashSnapshot: all[idx].integrityHash,
    createdAt: new Date().toISOString(),
  });
  await writeLocalEvidence(userId, all);
}

export async function logCustodyEvent(
  userId: string,
  evidenceId: string,
  action: string,
  detail: string
): Promise<void> {
  if (supabase) {
    await supabase.from('evidence_custody_logs').insert({
      evidence_id: evidenceId,
      user_id: userId,
      action,
      detail,
      actor_label: 'Owner',
    });
    return;
  }
  const all = await readLocalEvidence(userId);
  const idx = all.findIndex((r) => r.id === evidenceId);
  if (idx === -1) return;
  all[idx].custodyLogs.push({
    id: generateId('log'),
    evidenceId,
    action,
    detail,
    actorLabel: 'Owner',
    hashSnapshot: all[idx].integrityHash,
    createdAt: new Date().toISOString(),
  });
  await writeLocalEvidence(userId, all);
}

export async function deleteEvidence(userId: string, evidenceId: string): Promise<void> {
  if (supabase) {
    const { data: atts } = await supabase
      .from('evidence_attachments')
      .select('storage_path')
      .eq('evidence_id', evidenceId)
      .eq('user_id', userId);
    const paths = (atts ?? []).map((a) => String(a.storage_path));
    if (paths.length > 0) {
      await supabase.storage.from(SUPABASE_CONFIG_INFO.bucketName).remove(paths);
    }
    const { error } = await supabase
      .from('evidence_records')
      .delete()
      .eq('id', evidenceId)
      .eq('user_id', userId);
    if (error) throw new Error(error.message);
    return;
  }

  const all = await readLocalEvidence(userId);
  const target = all.find((r) => r.id === evidenceId);
  if (target && Platform.OS !== 'web') {
    for (const att of target.attachments) {
      try {
        const f = new File(att.storagePath);
        if (f.exists) f.delete();
      } catch {
        // ignore
      }
    }
  }
  await writeLocalEvidence(
    userId,
    all.filter((r) => r.id !== evidenceId)
  );
}
