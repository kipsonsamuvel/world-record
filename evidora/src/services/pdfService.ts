import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { EvidenceRecord, UserProfile } from '../types/models';
import { formatCurrency, formatDate, formatDateTime, formatFileSize } from '../lib/format';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function buildEvidenceDossierHtml(record: EvidenceRecord, user: UserProfile): string {
  const generatedAt = formatDateTime(new Date().toISOString());

  const attachmentRows =
    record.attachments.length > 0
      ? record.attachments
          .map(
            (a, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${escapeHtml(a.fileName)}</strong><br/><span class="muted">${escapeHtml(a.caption || a.sourceType.toUpperCase())}</span></td>
          <td>${escapeHtml(a.mimeType)}<br/><span class="muted">${formatFileSize(a.sizeBytes)}</span></td>
          <td>${escapeHtml(formatDateTime(a.capturedAt))}</td>
          <td class="mono">${escapeHtml(a.sha256Hash)}</td>
        </tr>`
          )
          .join('')
      : `<tr><td colspan="5" class="muted" style="text-align:center;padding:16px;">No digital attachments added to this record yet.</td></tr>`;

  const custodyRows = record.custodyLogs
    .map(
      (log) => `
      <tr>
        <td>${escapeHtml(formatDateTime(log.createdAt))}</td>
        <td><strong>${escapeHtml(log.action)}</strong></td>
        <td>${escapeHtml(log.detail)}</td>
        <td>${escapeHtml(log.actorLabel)}</td>
      </tr>`
    )
    .join('');

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>EVIDORA Evidence Dossier - ${escapeHtml(record.caseRef)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 28px;
      background: #ffffff;
      font-size: 12px;
      line-height: 1.5;
    }
    .header {
      background: linear-gradient(135deg, #142B4A 0%, #1B3A63 58%, #2563EB 100%);
      color: #ffffff;
      padding: 24px 28px;
      border-radius: 12px;
      margin-bottom: 20px;
    }
    .brand { font-size: 11px; letter-spacing: 2px; font-weight: 700; color: #93c5fd; text-transform: uppercase; }
    .header h1 { margin: 6px 0 4px; font-size: 22px; font-weight: 800; }
    .header p { margin: 0; color: #dbeafe; font-size: 12px; }
    .badge-row { margin-top: 12px; }
    .badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      background: rgba(255,255,255,0.16);
      color: #fff;
      margin-right: 6px;
    }
    .section {
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 16px 18px;
      margin-bottom: 16px;
      page-break-inside: avoid;
    }
    .section h2 {
      margin: 0 0 12px;
      font-size: 13px;
      color: #0f2342;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      border-bottom: 2px solid #dbeafe;
      padding-bottom: 6px;
    }
    .grid { width: 100%; border-collapse: collapse; }
    .grid td { padding: 6px 8px; vertical-align: top; width: 50%; }
    .label { font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: 700; letter-spacing: 0.4px; }
    .value { font-size: 13px; font-weight: 600; color: #0f172a; margin-top: 2px; }
    .loss-box {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 8px;
      padding: 12px 14px;
      margin-top: 8px;
    }
    table.data { width: 100%; border-collapse: collapse; font-size: 10.5px; }
    table.data th {
      background: #f0f6ff;
      color: #0f2342;
      text-align: left;
      padding: 8px;
      border-bottom: 1px solid #bfdbfe;
      font-weight: 700;
    }
    table.data td {
      padding: 8px;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: top;
      word-break: break-word;
    }
    .mono { font-family: "Courier New", monospace; font-size: 9px; color: #1e3a8a; }
    .muted { color: #64748b; font-size: 10px; }
    .hash-banner {
      background: #f8fafc;
      border-left: 4px solid #1d4ed8;
      padding: 10px 12px;
      margin-top: 8px;
    }
    .footer {
      margin-top: 20px;
      padding-top: 12px;
      border-top: 1px solid #cbd5e1;
      font-size: 10px;
      color: #64748b;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">EVIDORA • Fraud Evidence Dossier</div>
    <h1>${escapeHtml(record.title)}</h1>
    <p>Case Reference: <strong>${escapeHtml(record.caseRef)}</strong> &nbsp;|&nbsp; Generated: ${escapeHtml(generatedAt)}</p>
    <div class="badge-row">
      <span class="badge">${escapeHtml(record.category)}</span>
      <span class="badge">Severity: ${escapeHtml(record.severity)}</span>
      <span class="badge">Status: ${escapeHtml(record.status)}</span>
    </div>
  </div>

  <div class="section">
    <h2>1. Reporter & Incident Overview</h2>
    <table class="grid">
      <tr>
        <td><div class="label">Recorded By</div><div class="value">${escapeHtml(user.fullName || user.email)}</div><div class="muted">${escapeHtml(user.email)} ${user.phone ? '• ' + escapeHtml(user.phone) : ''}</div></td>
        <td><div class="label">Incident Date & Time</div><div class="value">${escapeHtml(formatDate(record.incidentDate))}${record.incidentTime ? ' • ' + escapeHtml(record.incidentTime) : ''}</div><div class="muted">Type: ${escapeHtml(record.evidenceType || 'Screenshot')} • Logged: ${escapeHtml(formatDateTime(record.createdAt))}</div></td>
      </tr>
      <tr>
        <td><div class="label">Platform / Channel</div><div class="value">${escapeHtml(record.platform || 'Not specified')}</div></td>
        <td><div class="label">Official Report Reference</div><div class="value">${escapeHtml(record.reportReference || 'Not filed yet')}</div></td>
      </tr>
    </table>
    <div class="loss-box">
      <div class="label">Financial Impact & Transaction Reference</div>
      <div class="value" style="font-size:17px;color:#1d4ed8;">${escapeHtml(formatCurrency(record.amountLost, record.currency))}</div>
      <div class="muted">UTR / RRN / Reference: <strong>${escapeHtml(record.transactionRef || 'N/A')}</strong></div>
    </div>
  </div>

  <div class="section">
    <h2>2. Suspect Identifiers</h2>
    <table class="grid">
      <tr>
        <td><div class="label">Name / Alias</div><div class="value">${escapeHtml(record.suspectName || 'Unknown')}</div></td>
        <td><div class="label">Phone Number</div><div class="value">${escapeHtml(record.suspectPhone || 'Not provided')}</div></td>
      </tr>
      <tr>
        <td><div class="label">UPI ID / Bank Account</div><div class="value">${escapeHtml(record.suspectUpiOrAccount || 'Not provided')}</div></td>
        <td><div class="label">Email Address</div><div class="value">${escapeHtml(record.suspectEmail || 'Not provided')}</div></td>
      </tr>
      <tr>
        <td colspan="2"><div class="label">Suspicious URL / Domain</div><div class="value" style="word-break:break-all;">${escapeHtml(record.suspectUrl || 'Not provided')}</div></td>
      </tr>
    </table>
  </div>

  <div class="section">
    <h2>3. Chronological Statement of Facts</h2>
    <p style="white-space:pre-wrap;margin:0;">${escapeHtml(record.description)}</p>
    ${record.notes ? `<p style="margin-top:10px;"><strong>Additional Notes:</strong> ${escapeHtml(record.notes)}</p>` : ''}
    <div class="hash-banner">
      <div class="label">Record Integrity Fingerprint (SHA-256)</div>
      <div class="mono">${escapeHtml(record.integrityHash)}</div>
    </div>
  </div>

  <div class="section">
    <h2>4. Preserved Digital Attachments (${record.attachments.length})</h2>
    <table class="data">
      <thead>
        <tr>
          <th style="width:28px;">#</th>
          <th>File & Caption</th>
          <th>Type / Size</th>
          <th>Captured At</th>
          <th>SHA-256 Hash</th>
        </tr>
      </thead>
      <tbody>${attachmentRows}</tbody>
    </table>
  </div>

  <div class="section">
    <h2>5. Chain of Custody Audit Log</h2>
    <table class="data">
      <thead>
        <tr>
          <th style="width:125px;">Timestamp</th>
          <th style="width:130px;">Action</th>
          <th>Details</th>
          <th style="width:70px;">Actor</th>
        </tr>
      </thead>
      <tbody>${custodyRows}</tbody>
    </table>
  </div>

  <div class="footer">
    <strong>User-Provided vs. Verified Notice:</strong> Incident descriptions, amounts, and suspect identifiers in this summary are <em>user-provided records</em>. SHA-256 hashes and upload timestamps are generated by EVIDORA to assist integrity tracking. Recording a case in EVIDORA does <strong>not</strong> verify truthfulness or automatically establish legal admissibility in court.<br/><br/>
    <strong>Legal Education Disclaimer:</strong> This dossier was organized by the user inside EVIDORA for structured evidence preservation and complaint preparation. It is not formal legal advice or a substitute for statutory certification (e.g., Section 63 BSA, 2023 certificate) required by a court or investigating authority. Keep original unedited source files and devices preserved safely.
  </div>
</body>
</html>
`;
}

export async function exportEvidencePdf(
  record: EvidenceRecord,
  user: UserProfile
): Promise<{ uri: string; shared: boolean }> {
  const html = buildEvidenceDossierHtml(record, user);

  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return { uri: 'printed-web', shared: true };
  }

  const { uri } = await Print.printToFileAsync({
    html,
    base64: false,
  });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Share EVIDORA Dossier (${record.caseRef})`,
      UTI: 'com.adobe.pdf',
    });
    return { uri, shared: true };
  }

  return { uri, shared: false };
}
