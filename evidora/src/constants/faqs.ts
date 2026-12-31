export interface FaqItem {
  id: string;
  category: 'General' | 'Evidence' | 'Legal' | 'Reporting' | 'Privacy';
  question: string;
  answer: string;
  targetRoute: 'LegalRights' | 'Preservation' | 'ReportingGuide' | 'FraudTypes' | 'BackendGuide' | 'InfoDocument';
}

export const SEARCH_SUGGESTIONS: string[] = [
  'UPI fraud',
  '1930 helpline',
  'Phishing SMS',
  'Screenshot evidence',
  'Zero FIR',
  'RBI liability',
  'WhatsApp chat',
  'SHA-256 hash',
  'Job scam',
  'Credit card fraud',
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'General',
    question: 'Is EVIDORA a substitute for a lawyer or police complaint?',
    answer:
      'No. EVIDORA is an educational legal awareness platform and personal evidence organizer. It does not provide professional legal advice or submit official complaints automatically.',
    targetRoute: 'LegalRights',
  },
  {
    id: 'faq-2',
    category: 'Reporting',
    question: 'What should I do within the first 2 hours of losing money online?',
    answer:
      'Freeze your cards or UPI in your bank app immediately, call the National Cyber Financial Fraud Helpline at 1930, and file details on cybercrime.gov.in with your UTR number.',
    targetRoute: 'ReportingGuide',
  },
  {
    id: 'faq-3',
    category: 'Evidence',
    question: 'Should I crop or circle text on screenshots before uploading?',
    answer:
      'Never alter original evidence files. Keep full, uncropped screenshots showing the phone number, sender ID, date, time, and URL bar so metadata and context stay intact.',
    targetRoute: 'Preservation',
  },
  {
    id: 'faq-4',
    category: 'Evidence',
    question: 'Does recording evidence in EVIDORA guarantee legal admissibility?',
    answer:
      'No. Recording timestamps and SHA-256 hashes helps preserve integrity and organize facts, but formal court admissibility depends on applicable laws (such as Section 63 of the Bharatiya Sakshya Adhiniyam, 2023) and statutory certification.',
    targetRoute: 'Preservation',
  },
  {
    id: 'faq-5',
    category: 'Legal',
    question: 'Can a police station refuse my complaint saying it happened elsewhere?',
    answer:
      'Under Zero FIR provisions, police cannot refuse to register information of a cognizable offence based on territorial jurisdiction. You may also report online at cybercrime.gov.in.',
    targetRoute: 'LegalRights',
  },
  {
    id: 'faq-6',
    category: 'Legal',
    question: 'What is the RBI 3-day rule for unauthorized banking fraud?',
    answer:
      'Under RBI customer protection circulars, reporting an eligible third-party unauthorized electronic banking transaction within 3 working days may entitle you to zero customer liability.',
    targetRoute: 'LegalRights',
  },
  {
    id: 'faq-7',
    category: 'Privacy',
    question: 'Can guests see private evidence records?',
    answer:
      'No. Guest Learning Mode restricts access to the Evidence Vault, uploads, and PDF exports. Private evidence records are accessible only to the authenticated owner via Row Level Security.',
    targetRoute: 'BackendGuide',
  },
  {
    id: 'faq-8',
    category: 'General',
    question: 'I entered my UPI PIN on a QR code — why did money get debited?',
    answer:
      'In UPI, entering your PIN ALWAYS authorizes sending money out. Receiving money never requires scanning a QR code or entering a PIN.',
    targetRoute: 'FraudTypes',
  },
];
