import { LegalRight } from '../types/models';

export const LEGAL_RIGHTS: LegalRight[] = [
  {
    id: 'right-golden-hour',
    category: 'Emergency Protocol',
    title: 'The Golden Hour Response Right',
    legalBasis: 'National Cyber Crime Reporting System (1930 & cybercrime.gov.in)',
    icon: 'timer-outline',
    urgencyLevel: 'critical',
    summary:
      'Acting within the first 2 hours of an online financial fraud enables law enforcement and banks to trace and freeze stolen money before scammers withdraw or launder it.',
    yourRights: [
      'You have the right to immediate financial fraud reporting through helpline 1930 without visiting a station first.',
      'Banks and payment wallets participating in the Citizen Financial Cyber Fraud Reporting System can place temporary holds on disputed beneficiary accounts.',
      'You must receive an official acknowledgement complaint number to track your case.',
    ],
    actionSteps: [
      'Stop all communication with the suspect and do not transfer any additional "recovery" fee.',
      'Call 1930 immediately or submit a complaint online with exact UTR, amount, timestamp, and beneficiary account.',
      'Simultaneously call your bank’s 24x7 fraud line to freeze compromised cards, UPI, or net banking.',
      'Generate your EVIDORA PDF Evidence Dossier to attach clean, organized records to the complaint.',
    ],
  },
  {
    id: 'right-banking-liability',
    category: 'Banking Rights',
    title: 'Limited Customer Liability for Unauthorized Fraud',
    legalBasis: 'RBI Circular on Customer Protection — Limiting Liability (DBR.No.Leg.BC.78)',
    icon: 'card-outline',
    urgencyLevel: 'critical',
    summary:
      'Regulatory banking rules cap or eliminate customer liability for unauthorized electronic transactions when reported promptly and accurately.',
    yourRights: [
      'Zero liability if fraud results from contributory negligence/deficiency by the bank OR a third-party breach reported within 3 working days.',
      'Limited liability applies for third-party breaches reported between 4 and 7 working days (capped by account type).',
      'Banks must credit provisional/resolved amounts within regulatory timelines (typically 10 working days for eligible shadow reversals) and resolve complaints within 90 days.',
      'Banks cannot refuse to accept a written fraud dispute complaint or deny an acknowledgement receipt.',
    ],
    actionSteps: [
      'Submit a written dispute to your branch and official grievance email quoting the transaction reference.',
      'Keep timestamped proof of when you first notified the bank (SMS, call log, email acknowledgement).',
      'Escalate to the Banking Ombudsman (RBI Integrated Ombudsman Scheme) if unresolved after 30 days.',
    ],
  },
  {
    id: 'right-electronic-evidence',
    category: 'Evidence Law',
    title: 'Right to Present Electronic Evidence',
    legalBasis: 'Bharatiya Sakshya Adhiniyam, 2023 (Section 63) & IT Act, 2000',
    icon: 'document-lock-outline',
    urgencyLevel: 'high',
    summary:
      'Screenshots, SMS messages, emails, call logs, bank statements, and audio recordings are legally recognizable electronic records when preserved accurately without tampering.',
    yourRights: [
      'You can submit digital evidence alongside a police FIR, cyber complaint, or consumer claim.',
      'Unmodified source files, full-screen captures showing timestamps/sender details, and original device retention carry higher credibility.',
      'Recording SHA-256 cryptographic hashes at capture time demonstrates your files were not altered afterward.',
    ],
    actionSteps: [
      'Never crop out timestamps, phone numbers, sender IDs, or URL bars when taking screenshots.',
      'Do not edit, annotate, or compress original evidence images — keep raw copies untouched.',
      'Log each file immediately inside EVIDORA to record capture timestamp and SHA-256 integrity hash.',
    ],
  },
  {
    id: 'right-fir',
    category: 'Reporting Rights',
    title: 'Right to Register an FIR / Cyber Complaint',
    legalBasis: 'Bharatiya Nagarik Suraksha Sanhita, 2023 (Zero FIR & e-FIR provisions)',
    icon: 'megaphone-outline',
    urgencyLevel: 'high',
    summary:
      'You can report cyber fraud regardless of where the scammer operates or where you currently are located, including through online portals and Zero FIR procedures.',
    yourRights: [
      'Police cannot refuse to register information of a cognizable offence citing territorial jurisdiction ("Zero FIR").',
      'You are entitled to receive a free copy of the registered FIR / complaint acknowledgement.',
      'If a station declines registration, you may escalate in writing to the Superintendent of Police (SP) or file online.',
    ],
    actionSteps: [
      'Prepare a clear chronological summary listing dates, amounts, suspect handles, and transaction IDs.',
      'Attach your exported EVIDORA PDF report along with original bank statements and screenshots.',
      'Keep your complaint number, investigating officer name, and follow-up dates in your evidence notes.',
    ],
  },
  {
    id: 'right-consumer',
    category: 'Consumer Law',
    title: 'Consumer Protection Against Unfair Trade',
    legalBasis: 'Consumer Protection Act, 2019 (E-Commerce & Unfair Trade Practices)',
    icon: 'briefcase-outline',
    urgencyLevel: 'standard',
    summary:
      'When fraud involves counterfeit products, misleading ads, non-delivery, or refusal to refund, consumer protection law offers accessible dispute remedies.',
    yourRights: [
      'Right to be informed about product price, seller identity, return policy, and total charges before payment.',
      'Right to seek refund, replacement, or compensation for defective goods, counterfeit items, or unfair trade practices.',
      'Online marketplaces must display seller contact details and maintain a grievance officer who acknowledges complaints promptly.',
    ],
    actionSteps: [
      'Save the product listing, advertised price, invoice, delivery label, and unboxing video.',
      'Lodge a grievance with the platform grievance officer first and keep the ticket number.',
      'File on the National Consumer Helpline (1915 / consumerhelpline.gov.in) or e-Daakhil if unresolved.',
    ],
  },
  {
    id: 'right-privacy',
    category: 'Privacy & Data',
    title: 'Digital Privacy & Protection Against Harassment',
    legalBasis: 'Digital Personal Data Protection Act, 2023 & IT Act, 2000 (Sec. 66C / 66D / 66E)',
    icon: 'lock-closed-outline',
    urgencyLevel: 'high',
    summary:
      'Impersonating you online, stealing your identity, misusing your private data, or sending abusive/extortionate content are punishable offences with takedown remedies.',
    yourRights: [
      'Identity theft and cheating by personation using digital resources carry criminal penalties.',
      'Social media and intermediary platforms must respond to lawful takedown requests for impersonation or non-consensual imagery.',
      'You have the right to withdraw consent and request erasure where unauthorized personal data is processed.',
    ],
    actionSteps: [
      'Capture profile URLs, handles, threatening messages, and timestamps before reporting the account.',
      'Use platform reporting forms to flag impersonation/extortion and save the confirmation email.',
      'Report online harassment or morphed imagery immediately on cybercrime.gov.in.',
    ],
  },
];
