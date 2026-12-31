import { FraudModule } from '../types/models';

export const DAILY_FRAUD_TIPS: string[] = [
  'Never enter your UPI PIN or scan a QR code to receive money — a PIN always authorizes debit.',
  'Screenshot the full chat including phone number, timestamp, and profile header before blocking a scammer.',
  'Report unauthorized electronic banking transactions within the first 2 hours ("Golden Hour") to help freeze funds.',
  'No police, court, or customs agency conducts arrests or bail verification over video calls.',
  'Preserve original SMS, email headers, and PDF bank statements — cropped images lose evidentiary metadata.',
  'Always verify URLs character by character; scammers replace letters like "m" with "rn" or add extra hyphens.',
];

export const FRAUD_MODULES: FraudModule[] = [
  {
    id: 'mod-upi-scam',
    category: 'Payment Fraud',
    title: 'UPI & Instant Payment Scams',
    subtitle: 'Collect-request traps, QR scams & fake refund links',
    icon: 'wallet-outline',
    difficulty: 'beginner',
    readMinutes: 4,
    summary:
      'Instant payment scams exploit speed and confusion. Fraudsters send collect requests, QR codes, or fake payment screenshots while pressuring victims to act quickly before verifying their actual bank balance.',
    keyPoints: [
      'Entering a UPI PIN ALWAYS sends money out of your account — you never need a PIN to receive funds.',
      'Fake payment receipt screenshots are generated in seconds using prank apps. Always confirm inside your bank app.',
      'Act within the Golden Hour (first 2 hours) by calling the cyber helpline and your bank fraud desk to trace and freeze funds.',
      'Save the 12-digit UTR/RRN transaction reference, recipient UPI ID, and timestamp immediately.',
    ],
    redFlags: [
      'Caller insists you scan a QR code or approve a collect request to receive a refund or prize.',
      'Urgent countdown pressure during an online marketplace sale or purchase.',
      'Buyer claims they "accidentally paid double" and sends an edited screenshot demanding an instant refund.',
      'Fake customer care number found through search results asks you to install a screen-sharing app.',
    ],
    realExample: {
      title: 'Marketplace Advance Deposit Trap',
      scenario:
        'A seller lists a laptop online. A "buyer" quickly agrees to full price, claims to be an army officer transferring funds via QR, and sends a collect request labeled "₹22,000 Received".',
      outcome:
        'Distracted by urgency, the seller enters their UPI PIN and loses ₹22,000 instead of receiving it.',
      lesson:
        'Treat every incoming QR code or approval prompt as a debit request until verified otherwise.',
    },
    legalTip:
      'Capture the UTR/RRN number, full transaction detail screen, recipient VPA/UPI handle, SMS debit alert, and call log before escalating to 1930 and your bank.',
  },
  {
    id: 'mod-phishing',
    category: 'Phishing',
    title: 'Phishing, Smishing & Fake KYC',
    subtitle: 'Clone banking portals, SMS links & malicious APK files',
    icon: 'fish-outline',
    difficulty: 'beginner',
    readMinutes: 5,
    summary:
      'Phishing attacks imitate trusted banks, telecom providers, courier firms, or electricity boards via SMS, email, or WhatsApp to steal OTPs, net-banking credentials, and card details or sneak spyware onto your phone.',
    keyPoints: [
      'Legitimate banks never ask for OTPs, PINs, CVVs, or passwords over phone calls, SMS, or links.',
      'Never install APK files sent over WhatsApp or SMS claiming to update KYC or pay a small utility bill.',
      'Check the full sender address and domain name — official bank websites do not use shortened links.',
      'Preserve the original SMS or email with full headers instead of deleting it; headers help trace originating servers.',
    ],
    redFlags: [
      'Threat of account freeze, SIM deactivation, or electricity cutoff within 24 hours.',
      'Shortened URLs (bit.ly, tinyurl) or misspelled domains like "hdfc-kyc-update.xyz".',
      'Alert sent from a regular 10-digit mobile number instead of an official registered sender ID.',
      'Small ₹1–₹10 "verification charge" requested on an unfamiliar link.',
    ],
    realExample: {
      title: 'Electricity Disconnection SMS Trap',
      scenario:
        'An SMS warns power will be cut at 9:30 PM unless ₹12 is paid via a linked utility support app downloaded outside the Play Store.',
      outcome:
        'Installing the APK grants SMS-read permission; attackers silently capture OTPs and drain ₹64,000 overnight.',
      lesson:
        'Always open official utility or banking apps directly — never follow payment links in urgent messages.',
    },
    legalTip:
      'Do not click the link again. Copy the exact URL text, screenshot the SMS with the sender number visible, and document the date/time received.',
  },
  {
    id: 'mod-digital-arrest',
    category: 'Impersonation',
    title: 'Digital Arrest & Authority Scams',
    subtitle: 'Coercive video calls posing as police, customs or courts',
    icon: 'shield-half-outline',
    difficulty: 'intermediate',
    readMinutes: 5,
    summary:
      'Organized syndicates impersonate police, CBI, customs, RBI, or court officials via WhatsApp/Skype video calls. They accuse victims of money laundering or contraband parcels and force them to stay on camera and transfer savings for "verification".',
    keyPoints: [
      'No government agency, court, or police department conducts "digital arrests" or online bail hearings.',
      'Scammers rely on panic and isolation — they forbid you from calling family, friends, or a lawyer.',
      'Fake FIRs, arrest warrants, and agency logos are trivially forged into PDFs.',
      'Disconnect the call, verify independently with local police, and save all caller IDs and forged documents.',
    ],
    redFlags: [
      'Threatening call about an illegal parcel intercepted in your name with your Aadhaar number.',
      'Transferring the call to an "officer" in uniform against a staged backdrop.',
      'Ordering you to keep your camera on continuously and stay silent to relatives.',
      'Demanding funds be moved to a "Supreme Court / RBI safe verification account".',
    ],
    realExample: {
      title: 'Forged Customs Parcel Coercion',
      scenario:
        'A student receives a call stating a FedEx parcel linked to their ID contains illegal items. Over a 4-hour video call, fake officers share a forged warrant PDF.',
      outcome:
        'Frightened of arrest, the victim borrows money from relatives and transfers ₹95,000 for "asset clearance".',
      lesson:
        'Real legal notices arrive through formal written channels — never demand instant bank transfers over video.',
    },
    legalTip:
      'Preserve the forged warrant PDF, WhatsApp profile screenshot with phone number visible, call duration logs, and beneficiary bank details.',
  },
  {
    id: 'mod-investment',
    category: 'Investment Scam',
    title: 'Investment, Trading & Crypto Traps',
    subtitle: 'Fake profit dashboards, Telegram task groups & Ponzi apps',
    icon: 'trending-up-outline',
    difficulty: 'intermediate',
    readMinutes: 6,
    summary:
      'Fraudulent investment schemes lure people with guaranteed high returns, stock-tip Telegram groups, or paid rating tasks. Fake dashboards show soaring profits until victims try to withdraw and get blocked.',
    keyPoints: [
      'No regulated investment guarantees fixed, abnormally high daily or weekly returns.',
      'Check advisor/broker registration with SEBI (or your local financial regulator) before investing.',
      'Early small payouts are bait used to build false trust before demanding huge deposits.',
      'Never pay "withdrawal taxes" or "unlock fees" to release trapped funds — scammers simply steal more.',
    ],
    redFlags: [
      'Added suddenly to a WhatsApp or Telegram group filled with fake "profit testimonials".',
      'Directed to transfer investment capital into rotating personal or unrelated shell-company accounts.',
      'Trading app downloaded via APK link rather than verified official app stores.',
      'Support refuses withdrawal unless you deposit another 20–30% as "margin" or "clearance tax".',
    ],
    realExample: {
      title: 'Telegram VIP Stock Group Scam',
      scenario:
        'A user sees a social media ad for free institutional stock tips, joins a VIP group, and deposits funds through an exclusive trading app showing 180% gains.',
      outcome:
        'When requesting withdrawal, the platform demands a ₹50,000 tax deposit before locking the account completely.',
      lesson:
        'Legitimate brokers deduct applicable taxes automatically and hold client money in regulated clearing accounts.',
    },
    legalTip:
      'Export the full Telegram/WhatsApp chat log before group admins delete it, and save every bank account number and IFSC used for deposits.',
  },
  {
    id: 'mod-ecommerce',
    category: 'E-Commerce Fraud',
    title: 'Fake Stores & Social Media Scams',
    subtitle: 'Counterfeit goods, non-delivery & clone seller pages',
    icon: 'cart-outline',
    difficulty: 'beginner',
    readMinutes: 4,
    summary:
      'Cloned Instagram/Facebook ads advertise branded electronics, footwear, or furniture at unrealistic discounts. After collecting prepaid payments, sellers either vanish, ship empty boxes, or block the buyer.',
    keyPoints: [
      'Verify business domain age, real physical address, GST/registration number, and independent reviews.',
      'Use protected payment methods with chargeback support instead of direct bank/UPI transfers to strangers.',
      'Record an unboxing video continuously for high-value deliveries showing the intact seal and shipping label.',
      'Screenshot product ads, price promises, and order confirmations before sellers delete listings.',
    ],
    redFlags: [
      '70–90% discounts on flagship phones, laptops, or designer items.',
      'Checkout only accepts direct UPI/wallet transfer with no Cash on Delivery or card protection.',
      'Zero verifiable customer reviews outside comments controlled by the seller page.',
      'Seller refuses to share GST invoice, return address, or courier tracking details.',
    ],
    realExample: {
      title: 'Instagram Clearance Sale Store',
      scenario:
        'A sponsored post sells brand-new wireless earbuds for ₹899 instead of ₹14,999. The buyer pays online and receives a generic wired earphone or nothing at all.',
      outcome:
        'Within a week, the website disappears and the Instagram handle changes its name.',
      lesson:
        'Always capture the seller profile URL, ad screenshot, order confirmation, and parcel unboxing video.',
    },
    legalTip:
      'In addition to cybercrime reporting, you may file a consumer dispute with order screenshots, payment proofs, and written refund refusal.',
  },
  {
    id: 'mod-identity',
    category: 'Identity Theft',
    title: 'Identity Theft & Loan App Fraud',
    subtitle: 'Unauthorized KYC misuse, SIM swap & predatory apps',
    icon: 'finger-print-outline',
    difficulty: 'advanced',
    readMinutes: 6,
    summary:
      'Stolen identity documents (PAN, Aadhaar, driver’s license) can be abused to open mule bank accounts, obtain SIM cards, or take instant digital loans in your name without consent.',
    keyPoints: [
      'Share masked ID copies whenever full details are not legally required, and add purpose/date watermarks.',
      'Check your credit report regularly to catch unauthorized loans or credit cards early.',
      'Beware of abrupt loss of mobile network signal — it can indicate an unauthorized SIM swap attack.',
      'Verify digital lending apps against official regulated lender (RBI/NBFC) lists before granting permissions.',
    ],
    redFlags: [
      'Loan app asks for contact list, gallery, and call-log access to process a micro-loan.',
      'Unexpected OTPs for bank or telecom changes you did not request.',
      'Your mobile SIM suddenly shows "No Service" for hours while nearby phones work normally.',
      'Collection agents threaten to send morphed photos to your contacts.',
    ],
    realExample: {
      title: 'Unauthorized Instant Loan Extortion',
      scenario:
        'A borrower installs an unverified quick-loan app granting contacts access. After deducting massive "processing fees", scammers harass relatives using morphed images.',
      outcome:
        'Victim suffers financial extortion and reputational distress until police intervene.',
      lesson:
        'Uninstall unauthorized apps after capturing screenshots of permissions, disbursement credit, and threatening messages.',
    },
    legalTip:
      'Save threatening message threads, app store URL/APK name, bank statement showing exact amount credited, and contact your telecom/credit bureau immediately.',
  },
];
