-- ============================================================================
-- EVIDORA — Seed Data for Public Reference Tables
-- Run after 001_initial_schema.sql
-- ============================================================================

insert into public.fraud_modules (id, category, title, subtitle, difficulty, read_minutes, summary, key_points, red_flags, real_example, legal_tip, sort_order)
values
(
  'mod-upi-scam',
  'Payment Fraud',
  'UPI & Instant Payment Scams',
  'Collect-request traps, QR scams & fake refund links',
  'beginner',
  4,
  'Scammers exploit instant payment systems by tricking victims into approving collect requests or scanning QR codes while claiming to send money.',
  '["Entering your UPI PIN always sends money out — never receives it.","Fake payment screenshots can be edited in seconds; always verify in your bank statement.","Report unauthorized transfers within the Golden Hour (first 2 hours) to maximize freeze chances."]'::jsonb,
  '["Caller insists you scan a QR code to receive a refund or prize","Urgent countdown pressure during a marketplace sale","Collect request sent immediately after asking for your UPI ID"]'::jsonb,
  '{"title":"Online Marketplace Deposit Trap","scenario":"A buyer offers full payment for a used sofa and sends a QR code asking the seller to scan and enter their PIN to receive funds.","outcome":"The seller enters the PIN and loses ₹18,500 instead of receiving it.","lesson":"Never scan a QR code or enter a PIN to receive money."}'::jsonb,
  'Save the UTR/reference number, UPI handle, full SMS alert, and bank statement screenshot before filing at 1930 or cybercrime.gov.in.',
  1
),
(
  'mod-phishing',
  'Phishing',
  'Phishing, Smishing & Fake KYC',
  'Clone websites, SMS links & urgency-driven traps',
  'beginner',
  5,
  'Phishing disguises malicious links as trusted banks, delivery firms, or electricity boards to steal credentials, card details, and OTPs.',
  '["Inspect the full domain name — attackers swap letters like rn instead of m.","Banks never ask for OTPs, CVVs, or net-banking passwords over SMS or phone.","Do not delete phishing SMS or email headers; they are crucial digital evidence."]'::jsonb,
  '["Account suspension within 24 hours threat","Shortened URLs (bit.ly, tinyurl) for bank or utility alerts","Sender uses a personal mobile number instead of an official header"]'::jsonb,
  '{"title":"Electricity Disconnection SMS","scenario":"A message threatens power disconnection at 9:30 PM unless ₹12 is paid on a lookalike app link.","outcome":"Installing the APK lets attackers read OTPs silently and drain the account.","lesson":"Always verify utility bills only on official apps or portals."}'::jsonb,
  'Capture the full SMS showing sender ID and timestamp, copy the exact URL text, and never click it again.',
  2
),
(
  'mod-digital-arrest',
  'Impersonation',
  'Fake Authority & Digital Arrest',
  'Video-call coercion posing as police, customs or courts',
  'intermediate',
  5,
  'Organized rings impersonate law enforcement or customs officials over video calls, threatening arrest unless victims transfer money to "safe" verification accounts.',
  '["No legitimate police, court, or agency conducts arrests or bail hearings over video calls.","Isolation tactics are used to stop victims from talking to family or lawyers.","Record phone numbers, video-call handles, and fake warrant PDFs without complying."]'::jsonb,
  '["Fake FIR or arrest warrant sent on WhatsApp with spelling errors","Demands to stay on camera continuously","Request to transfer savings into a secret verification account"]'::jsonb,
  '{"title":"Illegal Parcel Coercion Call","scenario":"Callers claim a parcel in the victim''s name holds contraband and transfer the call to a fake officer in uniform.","outcome":"Under panic, the victim transfers savings for clearance.","lesson":"Hang up immediately and verify directly with your local police station."}'::jsonb,
  'Screenshot the caller profile, fake documents, and payment beneficiary details immediately while preserving call logs.',
  3
)
on conflict (id) do nothing;

insert into public.legal_rights (id, category, title, legal_basis, summary, your_rights, action_steps, urgency_level, sort_order)
values
(
  'right-electronic-evidence',
  'Evidence Law',
  'Admissibility of Electronic Evidence',
  'Bharatiya Sakshya Adhiniyam, 2023 (Sec. 63) / IT Act, 2000',
  'Screenshots, chats, emails, call logs, and digital payment records can be submitted as legal evidence when preserved with integrity and supporting certification.',
  '["You have the right to preserve and present digital records as evidence.","Original devices and unmodified exports carry stronger evidentiary weight.","Maintaining timestamps, sender details, and SHA-256 hashes helps prove records were not altered."]'::jsonb,
  '["Keep original messages and emails on the device without editing or cropping.","Record cryptographic hashes and capture dates using EVIDORA.","Do not forward-only and delete the source thread."]'::jsonb,
  'high',
  1
),
(
  'right-banking-liability',
  'Banking Rights',
  'Limited Customer Liability for Unauthorized Transfers',
  'RBI Circular on Unauthorized Electronic Banking Transactions',
  'If you report unauthorized electronic banking fraud promptly, regulatory rules protect you against liability depending on fault and reporting delay.',
  '["Zero liability when fraud occurs due to third-party breach and reported within 3 working days.","Banks must provide an acknowledgement number and resolve disputes within prescribed timelines.","Banks cannot refuse to accept a written fraud dispute complaint."]'::jsonb,
  '["Call bank fraud desk immediately to block cards, UPI, and net banking.","File written dispute citing transaction ID and keep acknowledgement receipt.","Escalate to the Banking Ombudsman if unresolved after 30 days."]'::jsonb,
  'critical',
  2
)
on conflict (id) do nothing;

-- Public FAQs seed
insert into public.faqs (id, category, question, answer, sort_order)
values
('faq-1', 'General', 'Is EVIDORA a substitute for a lawyer or police complaint?', 'No. EVIDORA is an educational legal awareness platform and personal evidence organizer. It does not provide professional legal advice or submit official complaints automatically.', 1),
('faq-2', 'Reporting', 'What should I do within the first 2 hours of losing money online?', 'Freeze your cards or UPI in your bank app immediately, call the National Cyber Financial Fraud Helpline at 1930, and file details on cybercrime.gov.in with your UTR number.', 2),
('faq-3', 'Evidence', 'Should I crop or circle text on screenshots before uploading?', 'Never alter original evidence files. Keep full, uncropped screenshots showing the phone number, sender ID, date, time, and URL bar.', 3),
('faq-4', 'Evidence', 'Does recording evidence in EVIDORA guarantee legal admissibility?', 'No. Recording timestamps and SHA-256 hashes helps preserve integrity, but formal court admissibility depends on applicable laws such as Section 63 BSA, 2023.', 4),
('faq-5', 'Legal', 'Can a police station refuse my complaint saying it happened elsewhere?', 'Under Zero FIR provisions, police cannot refuse to register information of a cognizable offence based on territorial jurisdiction.', 5),
('faq-6', 'Legal', 'What is the RBI 3-day rule for unauthorized banking fraud?', 'Reporting an eligible third-party unauthorized electronic banking transaction within 3 working days may entitle you to zero customer liability under RBI guidelines.', 6),
('faq-7', 'Privacy', 'Can guests see private evidence records?', 'No. Guest Learning Mode restricts access to the Evidence Vault, uploads, and PDF exports.', 7),
('faq-8', 'General', 'I entered my UPI PIN on a QR code — why did money get debited?', 'Entering your UPI PIN always authorizes sending money out. Receiving money never requires scanning a QR code or entering a PIN.', 8)
on conflict (id) do nothing;
