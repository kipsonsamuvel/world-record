import { LegalRight, OfficialSourceLink } from '../types/models';

export const LEGAL_DISCLAIMER =
  'EVIDORA provides legal education and awareness information in simple language to help users understand their rights and organize evidence. It does NOT constitute professional legal advice, legal representation, or an attorney-client relationship. Laws and procedures may evolve — please consult a qualified advocate, District Legal Services Authority (DLSA), or the concerned official authority for advice on your specific case.';

export const OFFICIAL_INDIAN_HELPLINES = [
  { label: 'National Cyber Financial Fraud Helpline', value: '1930', note: '24x7 • First 2 hours (Golden Hour)' },
  { label: 'National Consumer Helpline (NCH)', value: '1915', note: 'Pre-litigation consumer grievances' },
  { label: 'RBI Banking Ombudsman Helpline', value: '14440', note: 'Banking & unauthorized debit queries' },
] as const;

export const OFFICIAL_INDIAN_PORTALS: OfficialSourceLink[] = [
  { label: 'National Cyber Crime Reporting Portal', url: 'https://cybercrime.gov.in', description: 'Report online & financial cybercrime' },
  { label: 'RBI Complaint Management System (CMS)', url: 'https://cms.rbi.org.in', description: 'Escalate unresolved bank disputes' },
  { label: 'Sanchar Saathi & Chakshu (DoT)', url: 'https://www.sancharsaathi.gov.in', description: 'Report fraud calls, SMS & lost SIMs' },
  { label: 'National Consumer Helpline', url: 'https://consumerhelpline.gov.in', description: 'Online consumer grievance filing' },
  { label: 'e-Jagriti Consumer Commission Portal', url: 'https://e-jagriti.gov.in', description: 'E-file cases with Consumer Commissions' },
  { label: 'CERT-In (Cyber Security Advisories)', url: 'https://www.cert-in.org.in', description: 'National cybersecurity alerts & guidance' },
  { label: 'India Code (Central Acts Repository)', url: 'https://www.indiacode.nic.in', description: 'Official texts of Indian laws & acts' },
];

export const LEGAL_RIGHTS: LegalRight[] = [
  {
    id: 'right-golden-hour',
    category: 'Cybercrime Awareness',
    title: 'Golden Hour Cyber Fraud Reporting (1930)',
    legalBasis: 'Citizen Financial Cyber Fraud Reporting & Management System (MHA)',
    icon: 'timer-outline',
    urgencyLevel: 'critical',
    summary:
      'Reporting online money theft inside the first 2 hours ("Golden Hour") helps police and participating banks trace and place temporary holds on stolen funds before scammers withdraw them.',
    yourRights: [
      'You can report online financial fraud immediately by dialing 1930 without visiting a police station first.',
      'You can submit cybercrime complaints online anytime at cybercrime.gov.in and track case status.',
      'You are entitled to receive an official Complaint Acknowledgement Number for follow-up.',
    ],
    actionSteps: [
      'Stop all contact with the suspect and never pay any "recovery" or "clearance" fee.',
      'Call 1930 right away with exact amount lost, date/time, bank/UPI name, and 12-digit UTR number.',
      'Submit supporting screenshots and bank statements online on cybercrime.gov.in.',
      'Export your EVIDORA PDF Evidence Dossier to keep all facts neatly organized.',
    ],
    importantNotice:
      'Do NOT trust private "cyber recovery agents" on social media claiming they can hack back stolen money for a fee — these are secondary scams.',
    sources: [
      { label: 'cybercrime.gov.in — Official Reporting Portal', url: 'https://cybercrime.gov.in' },
      { label: 'CERT-In — National Cyber Security Agency', url: 'https://www.cert-in.org.in' },
    ],
  },
  {
    id: 'right-banking-liability',
    category: 'Financial Fraud',
    title: 'Limited Customer Liability for Unauthorized Banking Fraud',
    legalBasis: 'RBI Circular on Customer Protection — Limiting Liability & Integrated Ombudsman Scheme',
    icon: 'card-outline',
    urgencyLevel: 'critical',
    summary:
      'Reserve Bank of India (RBI) rules protect customers from bearing full losses on eligible unauthorized electronic bank or card transactions when reported promptly.',
    yourRights: [
      'Zero liability may apply when fraud happens due to bank negligence OR a third-party breach reported within 3 working days.',
      'For third-party breaches reported between 4 and 7 working days, liability is capped according to account type under RBI rules.',
      'Banks must acknowledge written fraud dispute complaints and resolve eligible cases within regulatory timelines.',
      'If a bank fails to resolve your grievance satisfactorily within 30 days, you can escalate free of cost to the RBI Ombudsman.',
    ],
    actionSteps: [
      'Call your bank’s 24x7 fraud desk immediately to block compromised cards, UPI, or net banking.',
      'Send a written dispute email citing the exact UTR/transaction ID and save the acknowledgement receipt.',
      'Keep proof of the exact date and time you first notified the bank.',
      'Escalate unresolved disputes on cms.rbi.org.in or call RBI helpline 14440.',
    ],
    importantNotice:
      'Notice the strict 3-working-day reporting window: delays beyond 7 working days may shift liability under the bank’s Board-approved policy. Also note that voluntarily sharing your OTP/PIN can affect liability decisions.',
    sources: [
      { label: 'Reserve Bank of India (rbi.org.in)', url: 'https://www.rbi.org.in' },
      { label: 'RBI CMS Portal (cms.rbi.org.in)', url: 'https://cms.rbi.org.in' },
    ],
  },
  {
    id: 'right-consumer',
    category: 'Consumer Rights',
    title: 'Basic Consumer Rights & E-Commerce Protection',
    legalBasis: 'Consumer Protection Act, 2019 & E-Commerce Rules',
    icon: 'cart-outline',
    urgencyLevel: 'standard',
    summary:
      'If you face fake products, misleading ads, hidden charges, non-delivery, or unfair refusal to refund, Indian consumer law gives you simple and affordable remedies.',
    yourRights: [
      'Right to Safety — protection against hazardous or unsafe goods and services.',
      'Right to Be Informed — clear details on price, seller identity, return policy, and expiry before paying.',
      'Right to Choose & Be Heard — access to fair choices and a formal grievance officer on online marketplaces.',
      'Right to Seek Redressal — claim refund, replacement, or compensation for defective goods or unfair trade practices.',
    ],
    actionSteps: [
      'Save the product ad screenshot, price promise, invoice, courier slip, and continuous unboxing video.',
      'Contact the seller/platform Grievance Officer in writing and keep your ticket number.',
      'Register a pre-litigation complaint on the National Consumer Helpline (1915 or consumerhelpline.gov.in).',
      'If unresolved, e-file a formal consumer case on the e-Jagriti portal (e-jagriti.gov.in).',
    ],
    importantNotice:
      'Always keep proof of payment and written refund refusal. Do not discard damaged packaging or shipping labels until your dispute closes.',
    sources: [
      { label: 'National Consumer Helpline (consumerhelpline.gov.in)', url: 'https://consumerhelpline.gov.in' },
      { label: 'e-Jagriti Portal (e-jagriti.gov.in)', url: 'https://e-jagriti.gov.in' },
      { label: 'India Code — Consumer Protection Act', url: 'https://www.indiacode.nic.in' },
    ],
  },
  {
    id: 'right-privacy',
    category: 'Privacy',
    title: 'Digital Privacy, Data Protection & Anti-Impersonation',
    legalBasis: 'Digital Personal Data Protection (DPDP) Act, 2023 & IT Act, 2000 (Sec. 66C / 66D / 66E)',
    icon: 'lock-closed-outline',
    urgencyLevel: 'high',
    summary:
      'Your personal data, identity documents, and private images are legally protected. Stealing identities, pretending to be you online, or misusing private photos are punishable offences.',
    yourRights: [
      'You have the right to clear notice and informed consent before organizations collect or process your personal data.',
      'Under the DPDP Act framework, you have rights to access, correct, and request erasure of personal data where applicable, and to withdraw consent.',
      'Identity theft (Sec. 66C), cheating by personation online (Sec. 66D), and privacy violations (Sec. 66E) are criminal offences under the IT Act, 2000.',
      'Social media platforms must act on lawful complaints involving impersonation or non-consensual private imagery.',
    ],
    actionSteps: [
      'Capture exact profile URLs, usernames, dates, and offending messages BEFORE blocking the account.',
      'Submit an in-app impersonation/privacy report and save the confirmation email or ticket number.',
      'Share masked ID copies watermarked with purpose and date whenever full details are not mandatory.',
      'Report extortion, morphed images, or identity theft immediately at cybercrime.gov.in.',
    ],
    importantNotice:
      'Never pay blackmailers or extortionists demanding money to delete images or chats. Paying rarely stops harassment — preserve evidence and report promptly.',
    sources: [
      { label: 'MeitY — Acts & Data Protection (meity.gov.in)', url: 'https://www.meity.gov.in' },
      { label: 'India Code — IT Act & DPDP Act Texts', url: 'https://www.indiacode.nic.in' },
      { label: 'National Cyber Crime Portal', url: 'https://cybercrime.gov.in' },
    ],
  },
  {
    id: 'right-digital-safety',
    category: 'Digital Safety',
    title: 'Telecom Safety, Fraud Call Reporting & CERT-In Alerts',
    legalBasis: 'Department of Telecommunications (Sanchar Saathi / Chakshu) & CERT-In Guidelines',
    icon: 'phone-portrait-outline',
    urgencyLevel: 'high',
    summary:
      'Indian citizens have free official tools to report suspected scam calls/SMS/WhatsApp messages, check SIM cards registered under their name, and block lost or stolen phones.',
    yourRights: [
      'You can report suspected fraud calls, SMS, and WhatsApp messages using the Chakshu facility on Sanchar Saathi.',
      'You can verify all mobile connections issued in your name and report unauthorized SIMs.',
      'You can block and trace lost or stolen mobile phones through the CEIR service on Sanchar Saathi.',
      'You can check national cybersecurity advisories on phishing, fake apps, and vulnerabilities at CERT-In.',
    ],
    actionSteps: [
      'Screenshot suspicious call logs, SMS sender IDs, and WhatsApp profiles showing phone numbers.',
      'Report suspected scam communication proactively on sancharsaathi.gov.in (Chakshu) even if no money was lost.',
      'Check if unknown mobile numbers are registered in your name and request disconnection if unauthorized.',
      'Keep your Android OS, banking apps, and Play Protect updated regularly.',
    ],
    importantNotice:
      'Chakshu is for reporting SUSPECTED fraud communications before loss occurs. If money has ALREADY been stolen, call 1930 or file on cybercrime.gov.in immediately.',
    sources: [
      { label: 'Sanchar Saathi & Chakshu (sancharsaathi.gov.in)', url: 'https://www.sancharsaathi.gov.in' },
      { label: 'CERT-In Advisories (cert-in.org.in)', url: 'https://www.cert-in.org.in' },
    ],
  },
  {
    id: 'right-electronic-evidence',
    category: 'Cybercrime Awareness',
    title: 'Admissibility of Electronic Evidence',
    legalBasis: 'Bharatiya Sakshya Adhiniyam, 2023 (Section 63) & IT Act, 2000',
    icon: 'document-lock-outline',
    urgencyLevel: 'high',
    summary:
      'Digital records — such as screenshots, SMS, emails, call logs, bank statements, and chat exports — can be presented as legal evidence when kept accurate and unedited.',
    yourRights: [
      'You can submit electronic records to support police complaints, cyber reports, and consumer disputes.',
      'Uncropped original captures showing sender details, URLs, and timestamps are far stronger than edited images.',
      'Cryptographic SHA-256 hashes recorded at capture time help show your files were not altered afterward.',
    ],
    actionSteps: [
      'Never crop out phone numbers, sender IDs, date/time bars, or draw markings on original files.',
      'Keep original devices and source messages intact — make separate copies for sharing.',
      'Upload and hash every file inside EVIDORA so capture timestamps and audit logs are preserved.',
    ],
    importantNotice:
      'Formal court proceedings generally require a statutory electronic record certificate (under Section 63 of the Bharatiya Sakshya Adhiniyam, 2023). An EVIDORA dossier helps organize evidence cleanly but does not replace statutory certification.',
    sources: [
      { label: 'India Code — Bharatiya Sakshya Adhiniyam, 2023', url: 'https://www.indiacode.nic.in' },
    ],
  },
  {
    id: 'right-complaint-procedures',
    category: 'Complaint Procedures',
    title: 'Zero FIR, e-FIR & Escalation Procedures',
    legalBasis: 'Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023',
    icon: 'megaphone-outline',
    urgencyLevel: 'high',
    summary:
      'Indian criminal procedure gives you the right to report cognizable fraud offences at any police station (Zero FIR) or through authorized online complaint channels, regardless of where the scammer sits.',
    yourRights: [
      'Police cannot refuse to register information about a cognizable offence citing territorial jurisdiction ("Zero FIR").',
      'You have the right to receive a free copy of your registered FIR / complaint acknowledgement.',
      'If a police station refuses registration, you may send your written complaint to the Superintendent of Police (SP) or approach the Magistrate.',
      'Free legal aid may be available to eligible citizens through your State or District Legal Services Authority (DLSA).',
    ],
    actionSteps: [
      'Prepare a calm, chronological complaint with exact dates, amounts, UTRs, suspect handles, and attachments.',
      'Use EVIDORA’s Reporting Guide to copy/share a clean complaint letter draft and attach your PDF dossier.',
      'Save your FIR / complaint number, officer name, and follow-up dates inside your case notes.',
    ],
    importantNotice:
      'Always insist on a dated receipt or acknowledgement number when submitting any written complaint to a police station, bank branch, or regulator.',
    sources: [
      { label: 'National Cyber Crime Reporting Portal', url: 'https://cybercrime.gov.in' },
      { label: 'India Code — BNSS, 2023 & Central Acts', url: 'https://www.indiacode.nic.in' },
    ],
  },
];
