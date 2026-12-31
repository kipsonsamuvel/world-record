import { EvidenceRecord, ReportingStep } from '../types/models';
import { formatCurrency, formatDate } from '../lib/format';

export const REPORTING_STEPS: ReportingStep[] = [
  {
    id: 'rep-1',
    stepNumber: 1,
    title: 'Immediate Freeze & Containment',
    timeframe: 'Within 5–15 minutes',
    description:
      'Secure your bank accounts, payment apps, cards, and SIM before calling anyone else. Stop further unauthorized transfers.',
    checklist: [
      'Block affected debit/credit cards and disable UPI temporarily',
      'Reset net-banking & email passwords from a clean device',
      'Do NOT send any "clearance fee" or "refund verification" payment',
    ],
    contactLabel: 'Bank Fraud Desk',
    contactValue: 'Use official number printed on the back of your card',
  },
  {
    id: 'rep-2',
    stepNumber: 2,
    title: 'Call the Cybercrime Helpline (Golden Hour)',
    timeframe: 'Within 2 hours',
    description:
      'Report financial cyber fraud immediately so law enforcement and receiving banks can flag and freeze the disputed funds trail.',
    checklist: [
      'Keep your exact transaction amount, date/time, and 12-digit UTR/RRN ready',
      'Provide the suspect phone number, UPI ID, or bank account',
      'Write down your official Complaint Acknowledgement Number',
    ],
    contactLabel: 'National Cyber Crime Helpline (India)',
    contactValue: '1930',
  },
  {
    id: 'rep-3',
    stepNumber: 3,
    title: 'File Official Online Portal Complaint',
    timeframe: 'Same day',
    description:
      'Submit full structured evidence online with attachments, suspect details, and a calm chronological incident description.',
    checklist: [
      'Select category: Financial Fraud / Cybercrime / Impersonation',
      'Upload uncropped screenshots, SMS/email headers, and official PDF bank statement',
      'Attach your EVIDORA PDF Evidence Dossier for clean reference',
    ],
    contactLabel: 'Official Portal',
    contactValue: 'cybercrime.gov.in',
    url: 'https://cybercrime.gov.in',
  },
  {
    id: 'rep-4',
    stepNumber: 4,
    title: 'Written Bank Dispute & Chargeback',
    timeframe: 'Within 3 working days',
    description:
      'File a formal written unauthorized-transaction dispute with your bank to activate customer-liability protections.',
    checklist: [
      'Cite the cybercrime acknowledgement number and UTR reference',
      'Request an official stamped receipt or email ticket ID',
      'Note the reporting date — critical for RBI 3-day liability rules',
    ],
  },
  {
    id: 'rep-5',
    stepNumber: 5,
    title: 'Platform & Telecom Reporting',
    timeframe: 'Within 24–48 hours',
    description:
      'Report fraudulent phone numbers, phishing links, fake seller pages, and impersonation accounts to prevent further harm.',
    checklist: [
      'Report spam/fraud SMS headers and phishing numbers on Chakshu / Sanchar Saathi (sancharsaathi.gov.in)',
      'Report fake Instagram/WhatsApp/Telegram profiles inside the app after saving URLs',
      'For e-commerce scams, escalate via National Consumer Helpline (1915)',
    ],
    contactLabel: 'Consumer Helpline',
    contactValue: '1915',
    url: 'https://consumerhelpline.gov.in',
  },
  {
    id: 'rep-6',
    stepNumber: 6,
    title: 'Follow Up & Escalate If Delayed',
    timeframe: 'After 30 days if unresolved',
    description:
      'Track complaint status regularly and escalate unresolved banking disputes or refused complaints using your preserved dossier.',
    checklist: [
      'Update your EVIDORA evidence record status to "Reported" with the official reference number',
      'Escalate unresolved bank complaints to the RBI Integrated Ombudsman (cms.rbi.org.in)',
      'Keep all original files and emails safely backed up until closure',
    ],
    contactLabel: 'RBI Ombudsman Portal',
    contactValue: 'cms.rbi.org.in',
    url: 'https://cms.rbi.org.in',
  },
];

export function generateComplaintDraft(
  record?: EvidenceRecord | null,
  userName = 'Complainant',
  userPhone = '',
  userEmail = ''
): string {
  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  if (!record) {
    return `Date: ${today}

To,
The Cyber Crime Investigation Cell / Nodal Grievance Officer,

Subject: Formal Complaint Regarding Online Fraud Incident

Respected Sir/Madam,

I, ${userName}, am writing to formally report an incident of online fraud. I request immediate registration of this complaint and urgent action to trace/freeze the beneficiary account(s).

Incident Summary:
• Date & Time of Incident: [Insert exact date & time]
• Category of Fraud: [e.g., UPI Fraud / Phishing / Impersonation]
• Total Amount Lost: [Insert exact amount & currency]
• Transaction Reference (UTR/RRN): [Insert 12-digit reference]
• Suspect Identifiers (Phone / UPI / Account / URL): [Insert details]
• Brief Facts: [Describe chronologically what occurred]

Preserved Evidence Attached:
1. Uncropped screenshots of communication & profile
2. Official PDF bank statement showing debit entry
3. SMS/Email notifications and call logs
4. EVIDORA Evidence Dossier PDF (with SHA-256 integrity hashes)

Kindly provide an official acknowledgement complaint number and advise on next steps.

Sincerely,
${userName}
Phone: ${userPhone || '[Insert phone]'}
Email: ${userEmail || '[Insert email]'}`;
  }

  return `Date: ${today}

To,
The Cyber Crime Investigation Cell / Nodal Grievance Officer,

Subject: Formal Fraud Complaint — Case Ref: ${record.caseRef} (${record.category})

Respected Sir/Madam,

I, ${userName}, wish to formally report a ${record.category} incident documented under reference ${record.caseRef}. I request urgent registration and action to freeze/trace the fraudulent funds and investigate the suspect identifiers below.

Incident Details:
• Title: ${record.title}
• Date of Incident: ${formatDate(record.incidentDate)}
• Severity: ${record.severity.toUpperCase()}
• Platform / Channel: ${record.platform || 'Not specified'}
• Amount Lost: ${formatCurrency(record.amountLost, record.currency)}
• Transaction Reference (UTR/RRN): ${record.transactionRef || 'Not available'}

Suspect Identifiers:
• Name / Alias: ${record.suspectName || 'Unknown'}
• Phone Number: ${record.suspectPhone || 'Not provided'}
• Email: ${record.suspectEmail || 'Not provided'}
• UPI / Bank Account: ${record.suspectUpiOrAccount || 'Not provided'}
• Suspicious URL: ${record.suspectUrl || 'Not provided'}

Statement of Facts:
${record.description}

Evidence Integrity & Attachments:
• Evidence Record SHA-256: ${record.integrityHash}
• Preserved Files Attached: ${record.attachments.length} item(s)
${record.attachments.map((a, i) => `  ${i + 1}. ${a.fileName} (${a.sourceType}) — SHA-256: ${a.sha256Hash.slice(0, 16)}…`).join('\n') || '  (No digital files attached yet)'}

Kindly register this complaint, issue an official acknowledgement number, and notify the concerned banking/telecom authorities for urgent tracing and recovery.

Sincerely,
${userName}
Phone: ${userPhone || '[Insert phone]'}
Email: ${userEmail || '[Insert email]'}`;
}
