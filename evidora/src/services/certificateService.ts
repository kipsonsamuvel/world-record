import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { AchievementBadge, CERTIFICATE_DISCLAIMER } from '../constants/achievements';
import { formatDate } from '../lib/format';
import { UserProfile } from '../types/models';

function esc(v: string): string {
  return v
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildCertificateHtml(
  badge: AchievementBadge,
  user: UserProfile,
  completionDateIso = new Date().toISOString()
): string {
  const name = user.fullName || user.email || 'Learner';
  const dateText = formatDate(completionDateIso);

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>EVIDORA Certificate - ${esc(badge.certificateTitle)}</title>
  <style>
    body {
      margin: 0;
      padding: 36px;
      background: #f4f8fd;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #142B4A;
    }
    .frame {
      background: #ffffff;
      border: 8px solid #142B4A;
      outline: 3px solid #2563EB;
      outline-offset: -16px;
      border-radius: 14px;
      padding: 54px 48px;
      text-align: center;
      max-width: 780px;
      margin: 0 auto;
    }
    .brand {
      font-size: 22px;
      font-weight: 900;
      letter-spacing: 6px;
      color: #142B4A;
    }
    .subbrand {
      font-size: 11px;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: #2563EB;
      font-weight: 700;
      margin-top: 6px;
    }
    .pill {
      display: inline-block;
      margin-top: 24px;
      padding: 6px 16px;
      border-radius: 999px;
      background: #DBEAFE;
      color: #1D4ED8;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1px;
      text-transform: uppercase;
    }
    h1 {
      font-size: 32px;
      font-weight: 800;
      margin: 18px 0 8px;
      color: #142B4A;
    }
    .presented { font-size: 14px; color: #5B6B82; margin-top: 18px; }
    .recipient {
      font-size: 30px;
      font-weight: 800;
      color: #2563EB;
      margin: 10px 0 18px;
      border-bottom: 2px solid #DBEAFE;
      display: inline-block;
      padding: 0 24px 8px;
    }
    .body {
      font-size: 15px;
      color: #334155;
      line-height: 1.6;
      max-width: 560px;
      margin: 0 auto;
    }
    .activity {
      font-size: 20px;
      font-weight: 800;
      color: #142B4A;
      margin: 12px 0;
    }
    .meta {
      display: flex;
      justify-content: space-between;
      margin-top: 42px;
      padding-top: 18px;
      border-top: 1px solid #DCE5F2;
      font-size: 12px;
      color: #475569;
    }
    .disclaimer {
      margin-top: 28px;
      padding: 12px 16px;
      background: #EFF6FF;
      border-radius: 8px;
      font-size: 10.5px;
      color: #1E3A8A;
      line-height: 1.5;
    }
  </style>
</head>
<body>
  <div class="frame">
    <div class="brand">EVIDORA</div>
    <div class="subbrand">Know Your Rights. Preserve Your Evidence.</div>
    <div class="pill">Educational Completion Certificate</div>
    <h1>Certificate of Completion</h1>
    <div class="presented">This certificate is proudly presented to</div>
    <div class="recipient">${esc(name)}</div>
    <div class="body">
      for successfully completing the self-paced legal awareness &amp; fraud evidence milestone:
    </div>
    <div class="activity">${esc(badge.certificateTitle)} (${esc(badge.title)})</div>
    <div class="meta">
      <div><strong>Completion Date:</strong> ${esc(dateText)}</div>
      <div><strong>Certificate ID:</strong> EVD-CERT-${esc(badge.id.toUpperCase())}</div>
    </div>
    <div class="disclaimer">
      <strong>Notice:</strong> ${esc(CERTIFICATE_DISCLAIMER)}
    </div>
  </div>
</body>
</html>
`;
}

export async function downloadCertificatePdf(
  badge: AchievementBadge,
  user: UserProfile
): Promise<boolean> {
  const html = buildCertificateHtml(badge, user);
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return true;
  }
  const { uri } = await Print.printToFileAsync({ html, base64: false });
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `EVIDORA Certificate - ${badge.certificateTitle}`,
      UTI: 'com.adobe.pdf',
    });
    return true;
  }
  return false;
}
