import { QuizSet } from '../types/models';

export const QUIZ_SETS: QuizSet[] = [
  {
    id: 'quiz-evidence-basics',
    category: 'Evidence Basics',
    title: 'Digital Evidence Fundamentals',
    description: 'Test how well you know screenshot integrity, SHA-256 hashing, and admissibility.',
    difficulty: 'beginner',
    passingScore: 70,
    icon: 'document-text-outline',
    questions: [
      {
        id: 'q-eb-1',
        question: 'Which practice gives a fraud screenshot the STRONGEST legal credibility?',
        options: [
          'Cropping out the phone number and adding red circles',
          'Keeping the full uncropped screen with sender ID, date, and timestamp',
          'Editing the image to brighten dark text',
          'Taking a blurry photo of the chat from another room',
        ],
        correctIndex: 1,
        explanation:
          'Uncropped original captures showing sender identity, date, time, and surrounding context resist claims of tampering.',
        legalRef: 'Electronic Evidence Integrity Standard (Sec. 63 BSA)',
      },
      {
        id: 'q-eb-2',
        question: 'What does a SHA-256 hash prove about an uploaded evidence file?',
        options: [
          'That the suspect is automatically guilty',
          'That the file can be decrypted by anyone',
          'That the file has not been altered since the hash was recorded',
          'That the bank will refund the money instantly',
        ],
        correctIndex: 2,
        explanation:
          'Even a single-pixel or one-byte modification changes the SHA-256 hash completely, helping establish tamper resistance.',
        legalRef: 'Chain of Custody Best Practice',
      },
      {
        id: 'q-eb-3',
        question: 'Why should you avoid merely forwarding a phishing email before saving evidence?',
        options: [
          'Forwarding deletes your bank account',
          'Forwarding strips original technical headers needed to trace the sender',
          'Email providers block forwards forever',
          'It automatically pays the scammer',
        ],
        correctIndex: 1,
        explanation:
          'Original email headers (.eml or "Show Original") preserve server hops, IP metadata, and spoofing indicators.',
        legalRef: 'Digital Forensics Preservation Guide',
      },
      {
        id: 'q-eb-4',
        question: 'What is "Chain of Custody" in fraud evidence management?',
        options: [
          'A list of passwords for your social media apps',
          'A documented log tracking who captured, stored, modified, or exported evidence and when',
          'A bank loan collateral agreement',
          'A type of anti-virus firewall',
        ],
        correctIndex: 1,
        explanation:
          'Maintaining a timestamped custody trail shows investigators how each piece of evidence was handled from collection onward.',
        legalRef: 'Evidentiary Integrity Protocol',
      },
      {
        id: 'q-eb-5',
        question: 'Which financial document carries the highest weight as proof of an unauthorized transfer?',
        options: [
          'A handwritten note recalling the approximate amount',
          'An official PDF bank statement showing the UTR/RRN reference number',
          'A forwarded WhatsApp message about the debit',
          'A cropped notification banner without a date',
        ],
        correctIndex: 1,
        explanation:
          'Official PDF bank statements with unique UTR/RRN identifiers allow banks and cyber police to trace exact fund flows.',
        legalRef: 'Financial Tracing Requirements',
      },
      {
        id: 'q-eb-6',
        question: 'What should you do right after capturing evidence of a scammer on WhatsApp?',
        options: [
          'Immediately delete the entire chat and factory reset your phone',
          'Threaten the scammer so they delete their messages',
          'Save full screenshots and chat export BEFORE blocking or reporting',
          'Post the scammer’s personal Aadhaar online',
        ],
        correctIndex: 2,
        explanation:
          'Deleting or confronting too early lets scammers wipe disappearing chats or block you before you secure proof.',
        legalRef: 'Evidence Preservation Sequence',
      },
    ],
  },
  {
    id: 'quiz-upi-phishing',
    category: 'Payment Fraud',
    title: 'UPI, QR & Phishing Defense',
    description: 'Spot everyday payment scams, fake KYC SMS traps, and APK malware lures.',
    difficulty: 'beginner',
    passingScore: 70,
    icon: 'wallet-outline',
    questions: [
      {
        id: 'q-up-1',
        question: 'A marketplace buyer sends you a QR code and asks you to enter your UPI PIN to receive ₹15,000. What happens if you do?',
        options: [
          'You receive ₹15,000 immediately',
          '₹15,000 is DEBITED from your bank account',
          'The bank verifies your identity safely',
          'Nothing happens until you sign a paper',
        ],
        correctIndex: 1,
        explanation:
          'Entering your UPI PIN always authorizes an outgoing payment — it is never required to receive money.',
        legalRef: 'NPCI UPI Safety Guidelines',
      },
      {
        id: 'q-up-2',
        question: 'What is the "Golden Hour" in cyber financial fraud reporting?',
        options: [
          'Filing a complaint after 30 days',
          'The first 2 hours after fraud, when banks and 1930 have the best chance to freeze funds',
          'Midnight when banks perform maintenance',
          'Waiting for the next business week',
        ],
        correctIndex: 1,
        explanation:
          'Rapid reporting allows the cyber fraud reporting system to alert receiving banks before funds are withdrawn.',
        legalRef: '1930 Cyber Financial Fraud Protocol',
      },
      {
        id: 'q-up-3',
        question: 'An SMS from a personal 10-digit number warns your electricity will be cut in 2 hours unless you install an APK file. What is it?',
        options: [
          'A standard government update',
          'A phishing/malware smishing scam designed to steal OTPs',
          'A legally binding court order',
          'An automatic cashback offer',
        ],
        correctIndex: 1,
        explanation:
          'Malicious APKs abuse SMS-reading permissions to intercept banking OTPs silently and drain accounts.',
        legalRef: 'Phishing & Malware Awareness',
      },
      {
        id: 'q-up-4',
        question: 'Which number is India’s official National Cyber Crime Helpline for immediate financial fraud reporting?',
        options: ['1098', '1930', '1800', '1144'],
        correctIndex: 1,
        explanation:
          'Call 1930 immediately or visit cybercrime.gov.in to register financial cyber fraud complaints.',
        legalRef: 'MHA Cyber Crime Reporting Framework',
      },
      {
        id: 'q-up-5',
        question: 'Someone claims they accidentally sent you ₹20,000 and shows a WhatsApp screenshot. What should you check FIRST?',
        options: [
          'Trust the screenshot and refund immediately',
          'Ask them for another screenshot',
          'Log directly into your official bank/UPI app to verify actual settled balance and statement',
          'Forward the screenshot to friends',
        ],
        correctIndex: 2,
        explanation:
          'Payment receipt screenshots are trivially forged. Always verify credited entries directly inside your bank ledger.',
        legalRef: 'Payment Verification Rule',
      },
      {
        id: 'q-up-6',
        question: 'Which indicator strongly signals a phishing website URL?',
        options: [
          'It matches the official domain you bookmarked earlier',
          'It uses unusual misspellings or random extra domains like "bank-kyc-fix.xyz"',
          'It appears inside your official pre-installed banking app',
          'It asks you to visit a physical branch',
        ],
        correctIndex: 1,
        explanation:
          'Lookalike domains and suspicious TLDs are classic hallmarks of credential-harvesting clone sites.',
        legalRef: 'URL Verification Practice',
      },
    ],
  },
  {
    id: 'quiz-legal-rights',
    category: 'Legal Rights',
    title: 'Your Legal & Banking Rights',
    description: 'Master RBI liability protection, Zero FIR rights, and consumer remedies.',
    difficulty: 'intermediate',
    passingScore: 70,
    icon: 'scale-balance' as string,
    questions: [
      {
        id: 'q-lr-1',
        question: 'Under RBI rules, if unauthorized fraud occurs due to a third-party breach (not your fault) and you notify the bank within 3 working days, what is your liability?',
        options: ['100% liability', '50% liability', 'Zero liability', 'Fixed ₹25,000 penalty'],
        correctIndex: 2,
        explanation:
          'Prompt reporting within 3 working days protects customers with zero liability for eligible third-party breaches.',
        legalRef: 'RBI Customer Protection Circular',
      },
      {
        id: 'q-lr-2',
        question: 'What does a "Zero FIR" allow a fraud victim to do?',
        options: [
          'Cancel all bank loans permanently',
          'File a complaint at any police station regardless of where the fraud occurred',
          'Skip presenting any identity or facts',
          'Demand instant cash compensation from the station',
        ],
        correctIndex: 1,
        explanation:
          'A Zero FIR prevents territorial jurisdiction refusals — the receiving station registers it and transfers it to the concerned station.',
        legalRef: 'BNSS, 2023 Zero FIR Provision',
      },
      {
        id: 'q-lr-3',
        question: 'A video caller wearing a police uniform threatens "Digital Arrest" unless you transfer ₹1 lakh to a safe verification account. What is true?',
        options: [
          'Police frequently conduct arrests over Skype/WhatsApp',
          'Paying immediately closes a real warrant',
          'There is NO legal concept of "Digital Arrest" — it is an impersonation scam',
          'You must stay on camera until they approve',
        ],
        correctIndex: 2,
        explanation:
          'Law enforcement never executes arrests or collects bail/verification funds through video calls or secret bank transfers.',
        legalRef: 'Cyber Impersonation Advisory',
      },
      {
        id: 'q-lr-4',
        question: 'If a bank fails to resolve your written fraud dispute within 30 days, where can you escalate?',
        options: [
          'Social media comments only',
          'The Banking Ombudsman (RBI Integrated Ombudsman Scheme)',
          'The scammer’s customer support',
          'Nowhere — decisions are permanent after 30 days',
        ],
        correctIndex: 1,
        explanation:
          'Customers can escalate unresolved banking disputes to the Ombudsman free of charge with their complaint acknowledgement.',
        legalRef: 'RBI Integrated Ombudsman Scheme',
      },
      {
        id: 'q-lr-5',
        question: 'For a counterfeit product or non-delivery scam from an e-commerce seller, which right helps you claim a refund?',
        options: [
          'Right to remain silent only',
          'Consumer Protection Act remedies for unfair trade practices',
          'Maritime shipping law',
          'Motor vehicles insurance claim',
        ],
        correctIndex: 1,
        explanation:
          'The Consumer Protection Act, 2019 protects buyers against misleading ads, defective goods, and e-commerce non-delivery.',
        legalRef: 'Consumer Protection Act, 2019',
      },
      {
        id: 'q-lr-6',
        question: 'When reporting to cyber police or your bank, why should you always insist on an acknowledgement number?',
        options: [
          'It lets you track status, prove reporting date for liability rules, and escalate legally',
          'It gives extra internet speed',
          'It replaces your bank card automatically',
          'It is only decorative',
        ],
        correctIndex: 0,
        explanation:
          'The exact reporting timestamp proven by an acknowledgement number is essential for banking liability protections and escalations.',
        legalRef: 'Dispute Resolution Best Practice',
      },
    ],
  },
  {
    id: 'quiz-reporting-scenarios',
    category: 'Reporting',
    title: 'Reporting & Action Readiness',
    description: 'Scenario-based questions on investment traps, SIM swaps, and dossier preparation.',
    difficulty: 'advanced',
    passingScore: 70,
    icon: 'megaphone-outline',
    questions: [
      {
        id: 'q-rs-1',
        question: 'A trading app shows ₹4 lakh profit but demands ₹50,000 upfront "withdrawal tax" to release funds. What should you do?',
        options: [
          'Pay ₹50,000 quickly to unlock the profits',
          'Borrow money to pay faster',
          'Stop paying immediately, preserve chat/deposit proofs, and report the fraud',
          'Delete the app and forget all records',
        ],
        correctIndex: 2,
        explanation:
          'Advance-fee demands to withdraw "profits" are classic secondary-loss traps. Legitimate brokers deduct taxes from payouts.',
        legalRef: 'Investment Scam Prevention',
      },
      {
        id: 'q-rs-2',
        question: 'Your mobile SIM unexpectedly shows "No Service" for hours while nearby phones on the same network work fine. What should you suspect?',
        options: [
          'Normal battery optimization',
          'A possible SIM swap identity theft attempt — contact telecom & bank immediately',
          'A free network speed upgrade',
          'Nothing important',
        ],
        correctIndex: 1,
        explanation:
          'Attackers hijack phone numbers via SIM swaps to receive banking OTPs. Act immediately to block banking access and notify the carrier.',
        legalRef: 'Identity Theft Mitigation',
      },
      {
        id: 'q-rs-3',
        question: 'Which item belongs INSIDE a complete Fraud Evidence Dossier PDF?',
        options: [
          'Your ATM PIN and net-banking password',
          'Case reference, incident timeline, suspect identifiers, UTR numbers, and SHA-256 attachment hashes',
          'Unrelated vacation photos',
          'Guesses about unrelated people',
        ],
        correctIndex: 1,
        explanation:
          'Never include secret passwords/PINs in reports — include structured facts, identifiers, financial proof, and integrity hashes.',
        legalRef: 'EVIDORA Dossier Standard',
      },
      {
        id: 'q-rs-4',
        question: 'An unverified quick-loan app demands contact-list and photo-gallery access before lending ₹5,000. What is the safest move?',
        options: [
          'Grant all permissions immediately',
          'Refuse permissions, uninstall, and verify regulated lenders only',
          'Upload your blank signed cheque photo',
          'Share your family members’ ID cards',
        ],
        correctIndex: 1,
        explanation:
          'Predatory loan apps abuse contact lists and gallery photos for extortion and harassment.',
        legalRef: 'RBI Digital Lending Directions',
      },
      {
        id: 'q-rs-5',
        question: 'What is the smartest precaution when sharing an ID photocopy for non-banking verification?',
        options: [
          'Share unmasked high-resolution original everywhere',
          'Use a masked copy watermarked with the specific purpose and date',
          'Post it on public social media for backup',
          'Let strangers take multiple selfies with your ID',
        ],
        correctIndex: 1,
        explanation:
          'Watermarking ("For X verification only — DD/MM/YYYY") prevents reuse of your document for unauthorized SIMs or accounts.',
        legalRef: 'Identity Document Safety',
      },
      {
        id: 'q-rs-6',
        question: 'Why should you keep a second encrypted backup of your collected fraud evidence?',
        options: [
          'So scammers can download it',
          'In case your primary device is lost, damaged, or wiped before investigation finishes',
          'To increase phone screen brightness',
          'To automatically skip court dates',
        ],
        correctIndex: 1,
        explanation:
          'Redundant secure storage protects original files and audit logs throughout lengthy bank or police investigations.',
        legalRef: 'Evidence Continuity Principle',
      },
    ],
  },
];
