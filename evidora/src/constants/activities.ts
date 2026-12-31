import { InteractiveActivity } from '../types/models';

export const INTERACTIVE_ACTIVITIES: InteractiveActivity[] = [
  {
    id: 'act-rf-sms',
    type: 'red_flag',
    title: 'Spot the Red Flags: Bank KYC SMS',
    category: 'Phishing',
    difficulty: 'beginner',
    channel: 'SMS Message',
    messageSender: '+91 98400 12345',
    messageTime: 'Today, 9:42 PM',
    scenarioPrompt:
      'Tap every suspicious element in this SMS message to uncover the phishing indicators. Avoid tapping normal/benign parts!',
    xpReward: 50,
    clues: [
      {
        id: 'c1',
        label: 'Sender ID',
        snippet: 'From: +91 98400 12345',
        isRedFlag: true,
        explanation:
          'Official bank alerts come from registered alphanumeric headers (e.g., VK-HDFCBK), never personal 10-digit mobile numbers.',
      },
      {
        id: 'c2',
        label: 'Greeting',
        snippet: 'Dear Customer,',
        isRedFlag: false,
        explanation:
          'Generic greetings are common in both real and fake alerts, so alone it is not proof of phishing — check sender and urgency instead.',
      },
      {
        id: 'c3',
        label: 'Urgent Threat',
        snippet: 'Your bank account & debit card will be PERMANENTLY BLOCKED within 2 hours!',
        isRedFlag: true,
        explanation:
          'Extreme artificial urgency pressures victims to bypass rational verification.',
      },
      {
        id: 'c4',
        label: 'Suspicious Link',
        snippet: 'Update PAN/KYC immediately at http://sbi-kyc-verify.top/login',
        isRedFlag: true,
        explanation:
          'Uses insecure HTTP and an unofficial lookalike domain (.top) instead of the bank’s real verified website.',
      },
      {
        id: 'c5',
        label: 'Sensitive Request',
        snippet: 'Enter ATM PIN & OTP to keep services active.',
        isRedFlag: true,
        explanation:
          'No legitimate bank ever requests your ATM PIN or OTP through an SMS link.',
      },
      {
        id: 'c6',
        label: 'Footer Sign-off',
        snippet: 'Thank you.',
        isRedFlag: false,
        explanation:
          'A polite closing word is normal text and not a fraud indicator by itself.',
      },
    ],
  },
  {
    id: 'act-rf-whatsapp',
    type: 'red_flag',
    title: 'Spot the Red Flags: Digital Arrest Message',
    category: 'Impersonation',
    difficulty: 'intermediate',
    channel: 'WhatsApp Chat',
    messageSender: 'Officer Vikram (Unknown)',
    messageTime: 'Today, 2:15 PM',
    scenarioPrompt:
      'Analyze this WhatsApp message from someone claiming to be an enforcement officer. Tap all red flags!',
    xpReward: 60,
    clues: [
      {
        id: 'w1',
        label: 'Opening',
        snippet: 'Hello, am I speaking with the phone owner?',
        isRedFlag: false,
        explanation:
          'A standard identity check question alone is neutral — evaluate the claims and demands that follow.',
      },
      {
        id: 'w2',
        label: 'Legal Threat',
        snippet: 'A warrant has been issued for your DIGITAL ARREST on this video call.',
        isRedFlag: true,
        explanation:
          'There is no legal concept called "Digital Arrest" via WhatsApp or video call in India.',
      },
      {
        id: 'w3',
        label: 'Secrecy Demand',
        snippet: 'Do NOT disconnect your camera or speak to any family member or lawyer.',
        isRedFlag: true,
        explanation:
          'Isolation tactics prevent victims from getting calm advice that would expose the scam.',
      },
      {
        id: 'w4',
        label: 'Safe Account Transfer',
        snippet: 'Transfer ₹85,000 to RBI Verification Account (personal UPI: rbi.desk99@okaxis) — refundable in 30 mins.',
        isRedFlag: true,
        explanation:
          'Government agencies and courts never receive "verification" funds into personal UPI handles.',
      },
      {
        id: 'w5',
        label: 'Timestamp',
        snippet: 'Sent on Tuesday afternoon.',
        isRedFlag: false,
        explanation:
          'Normal message metadata — useful to preserve as evidence, not itself a scam tactic.',
      },
    ],
  },
  {
    id: 'act-triage-upi',
    type: 'triage',
    title: 'Emergency Triage: Unauthorized UPI Debit',
    category: 'Payment Fraud',
    difficulty: 'beginner',
    channel: 'Incident Response Simulator',
    scenarioPrompt:
      '₹24,500 was just debited from your bank account after a fake refund call. Tap the actions in the BEST priority order (1st to 4th)!',
    xpReward: 60,
    triageSteps: [
      {
        id: 't1',
        label: 'Freeze UPI, cards & net banking via bank app or 24x7 fraud line',
        correctOrder: 1,
        reason: 'Stopping further unauthorized debits immediately prevents additional losses.',
      },
      {
        id: 't2',
        label: 'Call 1930 / file on cybercrime.gov.in with UTR, amount & timestamp',
        correctOrder: 2,
        reason: 'Golden Hour reporting notifies receiving banks to hold stolen funds before withdrawal.',
      },
      {
        id: 't3',
        label: 'Capture full screenshots, call logs & PDF bank statement in EVIDORA',
        correctOrder: 3,
        reason: 'Preserving hashed, uncropped evidence locks in proof before threads or logs disappear.',
      },
      {
        id: 't4',
        label: 'Submit formal written bank dispute & record the acknowledgement number',
        correctOrder: 4,
        reason: 'Creates a dated paper trail triggering RBI customer-liability protections.',
      },
    ],
  },
  {
    id: 'act-triage-apk',
    type: 'triage',
    title: 'Emergency Triage: Malicious APK Installed',
    category: 'Phishing',
    difficulty: 'intermediate',
    channel: 'Incident Response Simulator',
    scenarioPrompt:
      'You accidentally installed a fake "ElectricityBill.apk" file from an SMS. Tap the safest response sequence (1st to 4th)!',
    xpReward: 70,
    triageSteps: [
      {
        id: 'a1',
        label: 'Turn ON Airplane Mode / disconnect Wi-Fi & mobile data immediately',
        correctOrder: 1,
        reason: 'Cuts off remote control and stops OTPs from being silently transmitted out.',
      },
      {
        id: 'a2',
        label: 'Use a DIFFERENT clean device to change banking & email passwords',
        correctOrder: 2,
        reason: 'Changing passwords on an infected phone risks exposing the new credentials too.',
      },
      {
        id: 'a3',
        label: 'Screenshot the SMS sender, link & app info/permissions before uninstalling',
        correctOrder: 3,
        reason: 'Preserves forensic indicators without leaving the malware running afterward.',
      },
      {
        id: 'a4',
        label: 'Uninstall the APK, run a security scan & monitor bank alerts closely',
        correctOrder: 4,
        reason: 'Removes the threat and verifies no unauthorized transactions occurred.',
      },
    ],
  },
];
