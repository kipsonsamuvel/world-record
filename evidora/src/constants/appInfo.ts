export type InfoDocKey = 'about' | 'help' | 'terms' | 'privacy';

export interface InfoDocContent {
  key: InfoDocKey;
  title: string;
  subtitle: string;
  sections: { heading: string; body: string }[];
}

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ் (Preview)' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी (Preview)' },
] as const;

export const INFO_DOCUMENTS: Record<InfoDocKey, InfoDocContent> = {
  about: {
    key: 'about',
    title: 'About EVIDORA',
    subtitle: 'Legal Awareness & Fraud Evidence Platform',
    sections: [
      {
        heading: 'Our Mission',
        body: 'EVIDORA helps students and everyday mobile users in India understand their legal rights, spot online scams early, preserve digital evidence responsibly, and prepare organized reports.',
      },
      {
        heading: 'What EVIDORA Does',
        body: '• Educates users in simple English across 9 fraud categories and 7 verified Indian legal guides.\n• Provides a structured Evidence Vault with camera/gallery/document uploads and SHA-256 integrity fingerprints.\n• Generates clean PDF Evidence Dossiers and educational completion certificates.',
      },
      {
        heading: 'What EVIDORA Does Not Do',
        body: 'EVIDORA does not provide professional legal advice, guarantee legal admissibility of any record, or submit official complaints automatically to police or government portals.',
      },
    ],
  },
  help: {
    key: 'help',
    title: 'Help & Support',
    subtitle: 'Quick answers & emergency contacts',
    sections: [
      {
        heading: 'Immediate Financial Fraud Emergency',
        body: 'Do NOT wait for app support. Immediately freeze your bank/UPI app, call the National Cyber Financial Fraud Helpline at 1930, and report at cybercrime.gov.in.',
      },
      {
        heading: 'Using the Evidence Vault',
        body: 'Sign in with an account to unlock private evidence recording. Guest Learning Mode can view education guides and quizzes, but cannot store private records.',
      },
      {
        heading: 'Backing Up Your Evidence',
        body: 'Always keep your original uncropped screenshots, PDFs, and devices intact. Export a PDF Evidence Dossier and store redundant copies safely.',
      },
      {
        heading: 'Official Support Portals',
        body: '• Cybercrime Portal: cybercrime.gov.in (1930)\n• Consumer Helpline: consumerhelpline.gov.in (1915)\n• RBI Banking Ombudsman: cms.rbi.org.in (14440)\n• Fraud Call Reporting: sancharsaathi.gov.in',
      },
    ],
  },
  terms: {
    key: 'terms',
    title: 'Terms & Conditions',
    subtitle: 'Effective for EVIDORA v1.0.0',
    sections: [
      {
        heading: '1. Educational Purpose Only',
        body: 'All guides, rights summaries, quizzes, activities, and certificates inside EVIDORA are provided strictly for legal education and personal awareness — not as formal legal counsel.',
      },
      {
        heading: '2. Evidence Accuracy & Responsibility',
        body: 'Users are responsible for the accuracy and lawful collection of information and files they record. Saving an entry in EVIDORA does not verify its truthfulness or guarantee court admissibility.',
      },
      {
        heading: '3. Acceptable Use',
        body: 'Do not upload unlawful, defamatory, or unauthorized third-party private content. Never use EVIDORA to harass individuals or falsify records.',
      },
      {
        heading: '4. No Automatic Complaint Filing',
        body: 'Complaint letter drafts and PDF dossiers must be manually reviewed and submitted by the user on official government or banking channels.',
      },
    ],
  },
  privacy: {
    key: 'privacy',
    title: 'Privacy Policy',
    subtitle: 'How EVIDORA protects your data',
    sections: [
      {
        heading: '1. Strict User Isolation',
        body: 'When connected to Supabase, PostgreSQL Row Level Security (RLS) restricts every profile, evidence record, attachment, and quiz attempt strictly to auth.uid() = user_id.',
      },
      {
        heading: '2. Local Persistent Mode',
        body: 'When running without Supabase environment variables, data stays on your device inside AsyncStorage, SecureStore (session tokens), and the app-sandboxed vault directory.',
      },
      {
        heading: '3. Private File Storage',
        body: 'Uploaded evidence images and PDFs are validated for type and size (max 20 MB), stored in a private bucket scoped by user ID, and never published publicly.',
      },
      {
        heading: '4. Account Deletion',
        body: 'You can permanently delete your account data from Settings → Delete Account. Always export any needed PDF dossiers before deleting your records.',
      },
    ],
  },
};
