import { FraudModule } from '../types/models';

export const DAILY_FRAUD_TIPS: string[] = [
  'Never enter your UPI PIN or scan a QR code to receive money — a PIN always sends money out.',
  'Screenshot the full chat including phone number, timestamp, and profile before blocking a scammer.',
  'Report unauthorized money transfers within the first 2 hours ("Golden Hour") on 1930 to help freeze funds.',
  'No real company charges a registration or training fee before offering you a genuine job.',
  'Banks never ask for OTPs, CVVs, PINs, or passwords over calls, SMS, or WhatsApp.',
  'Always verify website links letter by letter; scammers replace letters like "m" with "rn" or add extra hyphens.',
];

export const FRAUD_MODULES: FraudModule[] = [
  /* ── 1. UPI Fraud ──────────────────────────────────────────────────────── */
  {
    id: 'mod-upi-scam',
    category: 'Payment Fraud',
    title: 'UPI Fraud',
    subtitle: 'QR code traps, collect requests & fake refund calls',
    icon: 'wallet-outline',
    difficulty: 'beginner',
    readMinutes: 4,
    summary:
      'UPI fraud happens when scammers trick you into sending money through apps like GPay, PhonePe, or Paytm by pretending to send you a payment, refund, or prize. The golden rule is simple: you only enter your UPI PIN to SEND money, never to receive it.',
    commonMethods: [
      'Sending a QR code and asking you to scan it and enter your PIN to "receive" money.',
      'Sending a fake "collect request" labeled as a cashback or buyer advance.',
      'Showing an edited payment screenshot claiming they sent extra money by mistake.',
      'Posting fake customer care numbers on search engines that ask you to install screen-sharing apps.',
    ],
    keyPoints: [
      'Entering your UPI PIN ALWAYS debits money from your account.',
      'Fake payment screenshots take seconds to create — always check your real bank balance.',
      'Report stolen transfers within the first 2 hours ("Golden Hour") to maximize recovery chances.',
    ],
    redFlags: [
      'Caller rushes you with countdown pressure ("approve in 1 minute or refund expires").',
      'Someone asks you to scan a QR code or approve a request to receive funds.',
      'Caller asks you to install AnyDesk, TeamViewer, or RustDesk for "refund help".',
      'Buyer agrees to full price instantly without checking the item in person.',
    ],
    realExample: {
      title: 'Online Furniture Sale Trap',
      scenario:
        'A seller lists a used sofa online. A buyer quickly offers full price and sends a QR code saying, "Scan this and enter your PIN to receive ₹15,000."',
      outcome:
        'The seller enters the PIN and loses ₹15,000 instead of receiving money.',
      lesson:
        'Never scan a QR code or type your UPI PIN when someone says they are paying you.',
    },
    moreExamples: [
      {
        title: 'Fake Double Payment Refund',
        scenario:
          'A stranger sends a fake screenshot claiming they transferred ₹5,000 instead of ₹500 and begs for an urgent refund.',
        lesson:
          'Open your official bank app and check your settled statement before returning any money.',
      },
    ],
    preventionTips: [
      'Remember: receiving money requires ZERO action and NO PIN.',
      'Keep separate daily spending limits on your UPI app.',
      'Find bank or app helpline numbers only inside the official app or website.',
      'Turn on SMS and email alerts for every bank debit.',
    ],
    recommendedActions: [
      'Stop talking to the caller and lock/pause UPI inside your bank app immediately.',
      'Call 1930 or report at cybercrime.gov.in with the 12-digit UTR number and exact time.',
      'Save full uncropped screenshots of the UPI transaction, QR image, chat, and call log.',
      'File a written dispute with your bank and save the complaint acknowledgement number.',
    ],
    legalTip:
      'Preserve the 12-digit UTR/RRN number, recipient UPI ID, full SMS debit alert, and official PDF bank statement.',
  },

  /* ── 2. Phishing ───────────────────────────────────────────────────────── */
  {
    id: 'mod-phishing',
    category: 'Phishing',
    title: 'Phishing',
    subtitle: 'Fake bank links, SMS traps (smishing) & malicious APKs',
    icon: 'fish-outline',
    difficulty: 'beginner',
    readMinutes: 5,
    summary:
      'Phishing is when scammers send fake emails, SMS messages, or WhatsApp links that look like trusted banks, courier companies, or electricity boards. Their goal is to steal your passwords, OTPs, card numbers, or install spyware on your phone.',
    commonMethods: [
      'SMS threats claiming your bank account, SIM, or electricity will be cut off tonight.',
      'Lookalike websites with misspelled URLs (for example, "hdfc-kyc-fix.xyz").',
      'Fake courier or customs fee links asking for a small ₹10–₹50 payment.',
      'Sending APK app files on WhatsApp disguised as KYC updates or utility apps.',
    ],
    keyPoints: [
      'Banks and government offices never ask for OTPs, CVVs, or passwords via SMS links.',
      'Never install APK files received over messages or email.',
      'Shortened URLs (bit.ly, tinyurl) hide the real destination website.',
    ],
    redFlags: [
      'Urgent threat like "Account blocked in 2 hours" or "Power cut at 9:30 PM".',
      'Bank or utility alert coming from a normal 10-digit mobile number.',
      'Spelling mistakes, weird grammar, or strange website endings like .top or .xyz.',
      'Link asks for your ATM PIN, card expiry, CVV, and OTP all on one page.',
    ],
    realExample: {
      title: 'Electricity Bill Disconnection SMS',
      scenario:
        'An SMS warns power will be disconnected unless ₹12 is paid via a linked app file downloaded outside the Play Store.',
      outcome:
        'Installing the APK lets attackers silently read incoming OTP SMS messages and steal ₹48,000.',
      lesson:
        'Always open official utility or bank apps directly — never follow urgent payment links in messages.',
    },
    moreExamples: [
      {
        title: 'Fake Parcel Address Link',
        scenario:
          'You get a text saying a delivery failed due to an incomplete address and asking you to pay ₹25 to reschedule.',
        lesson:
          'Check tracking numbers only inside the shopping app or official courier website you used.',
      },
    ],
    preventionTips: [
      'Type website addresses yourself or use bookmarks instead of clicking message links.',
      'Disable "Install from unknown sources" on your Android phone.',
      'Turn on Two-Factor Authentication (2FA) using an authenticator app where possible.',
      'Check the full sender email address before trusting any notice.',
    ],
    recommendedActions: [
      'Do NOT click the link again or enter any more information.',
      'If you installed an APK, turn ON Airplane Mode right away to cut remote access.',
      'Change your banking and email passwords from a different clean device.',
      'Screenshot the SMS/email showing sender ID, URL text, and timestamp before reporting.',
    ],
    legalTip:
      'Keep original emails as .eml / "Show Original" headers and save uncropped SMS screenshots showing the sender number.',
  },

  /* ── 3. Online Payment Scams ───────────────────────────────────────────── */
  {
    id: 'mod-online-payment',
    category: 'E-Commerce Fraud',
    title: 'Online Payment Scams',
    subtitle: 'Fake shopping sites, non-delivery & marketplace traps',
    icon: 'cart-outline',
    difficulty: 'beginner',
    readMinutes: 4,
    summary:
      'Online payment scams occur when you pay for products, tickets, hotel bookings, or services online — often on fake stores or social ads — and either receive nothing, a cheap fake item, or get blocked right after payment.',
    commonMethods: [
      'Creating fake shopping websites that advertise huge 70–90% discounts on branded items.',
      'Taking prepaid bank/UPI transfers directly and disabling Cash on Delivery (COD).',
      'Shipping empty boxes, bricks, or cheap counterfeit goods instead of the ordered item.',
      'Offering fake event tickets, rental deposits, or holiday packages online.',
    ],
    keyPoints: [
      'If a deal looks way too cheap compared to official prices, it is usually a trap.',
      'Paying by credit card or trusted marketplace escrow gives better dispute protection than direct UPI to strangers.',
      'Record a continuous unboxing video for expensive orders starting from the sealed box.',
    ],
    redFlags: [
      'Brand-new phone or branded shoes offered at 80% off.',
      'Store only accepts direct UPI/bank transfer with no COD or verified card gateway.',
      'No real physical address, GST number, or working customer support email.',
      'Reviews sound robotic or exist only inside the seller’s own website/comments.',
    ],
    realExample: {
      title: 'Instagram Clearance Electronics Store',
      scenario:
        'A sponsored ad offers brand-new wireless earbuds for ₹999 instead of ₹14,999. The buyer pays upfront via UPI.',
      outcome:
        'The package never arrives, and the website vanishes two weeks later.',
      lesson:
        'Check independent reviews and domain trustworthiness before paying any unfamiliar seller.',
    },
    moreExamples: [
      {
        title: 'Rental Deposit Before Visit',
        scenario:
          'A "landlord" asks for a ₹10,000 token deposit just to hold the keys before showing the flat.',
        lesson:
          'Never pay a token or booking deposit before seeing the property and verifying ownership.',
      },
    ],
    preventionTips: [
      'Search the website or store name plus the word "scam" or "review" before ordering.',
      'Prefer established platforms or payment methods with chargeback protection.',
      'Save order confirmations, ad screenshots, and seller details right away.',
      'Keep an uncut unboxing video showing the shipping label clearly.',
    ],
    recommendedActions: [
      'Stop any extra payments for "customs" or "delivery clearance".',
      'Save the ad screenshot, website URL, order receipt, chats, and payment proof.',
      'Contact your bank/card issuer to request a fraud dispute or chargeback.',
      'Report online fraud on 1930 / cybercrime.gov.in and consumer scams on 1915 (consumerhelpline.gov.in).',
    ],
    legalTip:
      'Keep the invoice, product ad screenshot showing promised price, courier tracking slip, and unboxing video intact.',
  },

  /* ── 4. Identity Theft ─────────────────────────────────────────────────── */
  {
    id: 'mod-identity',
    category: 'Identity Theft',
    title: 'Identity Theft',
    subtitle: 'Stolen IDs, SIM swaps & unauthorized loan misuse',
    icon: 'finger-print-outline',
    difficulty: 'intermediate',
    readMinutes: 5,
    summary:
      'Identity theft happens when someone steals your personal information — such as your Aadhaar, PAN, passport, phone number, or bank details — and pretends to be you to take loans, open fake accounts, or commit fraud.',
    commonMethods: [
      'Reusing leaked or unmasked photocopies of your PAN or Aadhaar to open accounts or SIM cards.',
      'SIM swap attacks where scammers hijack your mobile number to steal banking OTPs.',
      'Predatory unverified loan apps stealing your contacts, gallery, and personal IDs.',
      'Data breaches from unsafe Wi-Fi networks or suspicious registration forms.',
    ],
    keyPoints: [
      'Share masked ID copies whenever possible and write the date and purpose across them.',
      'A sudden loss of mobile network ("No Service") can be an early sign of a SIM swap.',
      'Checking your credit report periodically helps catch unauthorized loans early.',
    ],
    redFlags: [
      'Unexpected OTP messages for account changes you never requested.',
      'Your phone suddenly loses mobile signal for hours while nearby phones work fine.',
      'Emails or SMS about loans, credit cards, or orders you never applied for.',
      'Loan app asks permission to read your contacts, call logs, or photo gallery.',
    ],
    realExample: {
      title: 'Unauthorized Loan Under Stolen PAN',
      scenario:
        'A student uploaded an unmasked ID photo to an unverified part-time job site. Months later, a recovery agent calls about an overdue ₹25,000 instant loan.',
      outcome:
        'The student’s credit score drops until formal complaints and identity theft proofs are filed.',
      lesson:
        'Always watermark ID copies ("For XYZ purpose only — Date") and avoid sharing IDs with unverified sites.',
    },
    moreExamples: [
      {
        title: 'Silent SIM Swap Attack',
        scenario:
          'A victim’s SIM suddenly stops working on Friday evening; by Saturday morning, scammers used intercepted OTPs to reset net banking.',
        lesson:
          'Call your mobile carrier immediately from another phone if your signal drops unexpectedly.',
      },
    ],
    preventionTips: [
      'Lock sensitive biometrics (such as Aadhaar biometrics) when not actively needed.',
      'Use strong, unique passwords for email, banking, and government portals.',
      'Avoid public Wi-Fi for banking or uploading personal documents.',
      'Review your credit report every few months for unknown accounts.',
    ],
    recommendedActions: [
      'Alert your mobile operator and bank immediately if you suspect a SIM swap or stolen OTP.',
      'Place a dispute with credit bureaus for any unauthorized loan appearing in your name.',
      'Save threatening messages, app names, credit report pages, and ID submission screenshots.',
      'Report identity theft and impersonation on cybercrime.gov.in and request platform takedowns.',
    ],
    legalTip:
      'Identity theft and cheating by personation are punishable under the IT Act (Sec. 66C & 66D). Save exact dates of first unauthorized alerts.',
  },

  /* ── 5. Bank Fraud ─────────────────────────────────────────────────────── */
  {
    id: 'mod-bank-fraud',
    category: 'Impersonation',
    title: 'Bank Fraud',
    subtitle: 'Fake bank officers, KYC freeze calls & digital arrest coercion',
    icon: 'business-outline',
    difficulty: 'intermediate',
    readMinutes: 5,
    summary:
      'Bank fraud involves scammers posing as your bank’s security team, RBI, or police/court officials to panic you into revealing net-banking details, sharing OTPs, or transferring your savings to a "safe verification account".',
    commonMethods: [
      'Calling as "bank fraud department" claiming a suspicious transfer happened and asking for an OTP to cancel it.',
      'Threatening "Digital Arrest" on video call by pretending to be police, customs, or RBI officers.',
      'Sending fake cheques, forged FIR PDFs, or fake account freeze notices.',
      'Tampering with ATMs (skimmers/keypads) or tricking people while helping at an ATM.',
    ],
    keyPoints: [
      'No real bank employee ever asks for your OTP, PIN, or net-banking password.',
      'No police, court, or RBI officer ever arrests people over video call or asks you to move money to a "safe account".',
      'Prompt reporting within 3 working days activates RBI zero-liability protections for eligible unauthorized fraud.',
    ],
    redFlags: [
      'Caller demands secrecy: "Do not hang up or tell your family or bank manager."',
      'Transferring the call to a person in uniform on a WhatsApp/Skype video call.',
      'Asking you to move savings to a new "government verification" bank account.',
      'Sending forged arrest warrants or notices with spelling errors over WhatsApp.',
    ],
    realExample: {
      title: 'Fake Bank Security Call',
      scenario:
        'A caller claims ₹40,000 is being stolen from the victim’s account and reads an OTP prompt saying, "Read me this code right now to cancel the debit."',
      outcome:
        'The OTP actually approves the scammer’s outgoing transfer of ₹40,000.',
      lesson:
        'Hang up and call the official helpline number printed on the back of your bank card yourself.',
    },
    moreExamples: [
      {
        title: 'Digital Arrest Coercion Call',
        scenario:
          'Fake customs officers claim a parcel holds contraband and force the victim to stay on video call and transfer savings for "clearance".',
        lesson:
          'Disconnect immediately — real legal notices never demand instant bank transfers over video.',
      },
    ],
    preventionTips: [
      'Never share OTPs or read verification codes aloud to any caller.',
      'Always double-check urgent calls by hanging up and dialing your branch directly.',
      'Cover the keypad when entering your PIN at ATMs and check card slots for loose attachments.',
      'Set lower daily limits for online and international bank transfers.',
    ],
    recommendedActions: [
      'Block affected cards, UPI, and net banking immediately through the bank app or 24x7 desk.',
      'Call 1930 and file on cybercrime.gov.in within 2 hours of any unauthorized transfer.',
      'Submit a written fraud dispute to your bank and keep the acknowledgement receipt.',
      'Escalate to the RBI Integrated Ombudsman (cms.rbi.org.in) if unresolved after 30 days.',
    ],
    legalTip:
      'Keep your exact call timestamps, forged PDF notices, official bank dispute email, and acknowledgement number to protect RBI limited-liability rights.',
  },

  /* ── 6. Investment Fraud ───────────────────────────────────────────────── */
  {
    id: 'mod-investment',
    category: 'Investment Scam',
    title: 'Investment Fraud',
    subtitle: 'Guaranteed returns, fake trading apps & Telegram groups',
    icon: 'trending-up-outline',
    difficulty: 'intermediate',
    readMinutes: 6,
    summary:
      'Investment fraud tricks people into putting money into fake stock tips, crypto apps, Ponzi schemes, or daily task groups by promising fast, risk-free, abnormally high profits. Fake dashboards display huge gains until you try to withdraw.',
    commonMethods: [
      'Adding you to WhatsApp or Telegram "VIP stock trading" groups full of fake winners.',
      'Directing you to download fake trading apps via APK links instead of official app stores.',
      'Paying small early profits ("bait") to win trust before asking for large deposits.',
      'Demanding extra "withdrawal tax", "margin fee", or "unlock deposit" to release money.',
    ],
    keyPoints: [
      'No regulated investment guarantees fixed, high daily or weekly returns.',
      'Always check advisor/broker registration with SEBI (or your country’s regulator).',
      'Paying "taxes" upfront to withdraw profits is always a scam.',
    ],
    redFlags: [
      'Promises of "double your money in 30 days" or "100% risk-free profit".',
      'Asked to deposit investment funds into rotating personal or unrelated bank accounts.',
      'Group admins push urgency ("last chance to join today’s IPO block").',
      'Account suddenly freezes when you ask to withdraw your profits.',
    ],
    realExample: {
      title: 'VIP Stock Group Trap',
      scenario:
        'A user joins a social media ad’s VIP stock group and deposits ₹1,20,000 into a custom trading app that shows ₹3,40,000 profit.',
      outcome:
        'When withdrawing, the app demands ₹50,000 extra "tax fee" before locking the user out completely.',
      lesson:
        'Real brokers deduct applicable charges automatically and never collect deposits in personal accounts.',
    },
    moreExamples: [
      {
        title: 'Paid Rating Task Escalation',
        scenario:
          'Scammers pay ₹150 for liking videos, then ask for ₹20,000 "prepaid VIP tasks" promising 30% bonus returns.',
        lesson:
          'Small initial payouts are bait — stop immediately before depositing any of your own money.',
      },
    ],
    preventionTips: [
      'Verify every broker or investment advisor on official regulator websites (e.g., sebi.gov.in).',
      'Never transfer investment capital to personal UPI IDs or unrelated shell companies.',
      'Download financial apps only from official Google Play / Apple App Stores.',
      'Talk to a trusted family member or independent advisor before investing large sums.',
    ],
    recommendedActions: [
      'Do NOT pay any more "tax", "release", or "recovery" fees — scammers will not refund it.',
      'Export the full WhatsApp/Telegram chat before group admins remove you or delete history.',
      'Record every bank account, IFSC, UPI ID, UTR, and app screenshot in EVIDORA.',
      'Report immediately on 1930 and cybercrime.gov.in and alert your bank.',
    ],
    legalTip:
      'Preserve screenshots of the fake profit dashboard, group admin phone numbers, APK link/file name, and every deposit UTR receipt.',
  },

  /* ── 7. Job Scams ──────────────────────────────────────────────────────── */
  {
    id: 'mod-job-scams',
    category: 'Job & Loan Scam',
    title: 'Job Scams',
    subtitle: 'Fake work-from-home offers, upfront fees & cheque traps',
    icon: 'briefcase-outline',
    difficulty: 'beginner',
    readMinutes: 4,
    summary:
      'Job scams lure students, fresh graduates, and job seekers with easy work-from-home roles or high salaries — then steal money through fake registration fees, laptop deposits, training charges, or paid task traps.',
    commonMethods: [
      'Offering high pay for simple tasks like typing, form-filling, or rating hotels.',
      'Demanding "refundable" interview, uniform, visa, laptop, or security fees before joining.',
      'Impersonating famous companies using free Gmail/Yahoo addresses instead of company domains.',
      'Sending fake offer letters and asking for sensitive ID copies and bank details immediately.',
    ],
    keyPoints: [
      'Legitimate employers NEVER charge money for interviews, offer letters, or training.',
      'Always verify job openings directly on the company’s official Careers webpage.',
      'Be cautious of job interviews conducted only through WhatsApp or Telegram text messages.',
    ],
    redFlags: [
      'Unrealistically high pay for very easy part-time work with no experience required.',
      'Urgent request to pay a "registration" or "kit deposit" fee to confirm your slot.',
      'Offer email sent from @gmail.com or misspelled domains instead of official company email.',
      'No real video/in-person interview or verifiable recruiter on LinkedIn.',
    ],
    realExample: {
      title: 'Fake Work-From-Home Data Entry Offer',
      scenario:
        'A graduate receives an email promising ₹38,000/month for simple data entry and pays ₹4,500 as a "refundable laptop & ID card deposit".',
      outcome:
        'Once paid, the recruiter stops replying and disconnects the phone number.',
      lesson:
        'Genuine companies supply tools without asking candidates to pay deposits via UPI.',
    },
    moreExamples: [
      {
        title: 'Overseas Visa Job Fee Scam',
        scenario:
          'An unlicensed agent promises a quick overseas job and asks for ₹30,000 upfront for "processing" without a written contract.',
        lesson:
          'Verify overseas recruiting agents through official government emigration registries before paying.',
      },
    ],
    preventionTips: [
      'Never pay fees to apply for, interview for, or accept a job.',
      'Cross-check every job posting on the employer’s official website.',
      'Research recruiter emails, phone numbers, and company names online for complaints.',
      'Do not send bank passwords, OTPs, or unmasked ID copies during initial chat.',
    ],
    recommendedActions: [
      'Stop paying any additional "verification", "bond", or "cancellation" charges.',
      'Save the offer letter PDF, recruiter phone/email, job ad screenshot, and payment proofs.',
      'Report financial loss quickly on 1930 and cybercrime.gov.in.',
      'Warn the real impersonated company if a scammer abused their brand name.',
    ],
    legalTip:
      'Keep full headers of the fake offer email, recruiter contact details, and exact UTR numbers of any fee paid.',
  },

  /* ── 8. Social Media Scams ─────────────────────────────────────────────── */
  {
    id: 'mod-social-media',
    category: 'Impersonation',
    title: 'Social Media Scams',
    subtitle: 'Impersonated friends, hacked profiles & giveaway traps',
    icon: 'people-outline',
    difficulty: 'beginner',
    readMinutes: 4,
    summary:
      'Social media scams take place on Instagram, WhatsApp, Facebook, X, and Telegram. Scammers clone or hack profiles of your friends, family, or influencers to ask for emergency money, promote fake giveaways, or trick people into romance/extortion scams.',
    commonMethods: [
      'Creating a fake profile using a friend’s photo and messaging contacts for urgent hospital or travel cash.',
      'Hacking an account through a fake "vote for me" or "verify your badge" phishing link.',
      'Running fake giveaway or influencer prize posts requiring shipping/tax payments.',
      'Befriending victims romantically or recording private video calls for blackmail/sextortion.',
    ],
    keyPoints: [
      'Always call a friend on their known phone number before sending emergency money requested on chat.',
      'Never share login OTPs or click "vote in my contest" links sent even by close friends.',
      'Do not pay blackmailers — paying rarely stops demands and usually makes them ask for more.',
    ],
    redFlags: [
      'Friend asks for urgent money on a new account or refuses to take a quick voice call.',
      'Suspicious DM asking you to click a link to "vote", "claim free iPhone", or "keep your account active".',
      'Stranger quickly professes deep love or pressures you onto private video calls.',
      'Giveaway insists you pay a courier/GST fee to unlock a free prize.',
    ],
    realExample: {
      title: 'Cloned Friend Emergency Request',
      scenario:
        'Scammers copy a cousin’s Facebook photos, message relatives saying their phone is broken, and ask for ₹8,000 urgently via UPI.',
      outcome:
        'Two relatives transfer money before realizing the real cousin never messaged them.',
      lesson:
        'Verify every emergency money request with a real phone call to the person’s saved number.',
    },
    moreExamples: [
      {
        title: 'Instagram "Help Me Vote" Account Hijack',
        scenario:
          'A hacked friend asks you to click a voting link and share the 6-digit code sent to your phone.',
        lesson:
          'That 6-digit code is your own login/reset OTP — never share it with anyone.',
      },
    ],
    preventionTips: [
      'Turn on Two-Factor Authentication (2FA) on WhatsApp, Instagram, and Facebook.',
      'Set profile privacy settings so strangers cannot download photos or message you easily.',
      'Confirm emergency money requests with a direct voice call.',
      'Never share personal or intimate media with strangers online.',
    ],
    recommendedActions: [
      'Capture screenshots of the fake profile URL, username, messages, and payment details BEFORE blocking.',
      'Report the impersonating account directly inside the platform and save the confirmation.',
      'If your own account was hacked, reset passwords, remove unknown linked devices, and warn friends.',
      'For financial loss or harassment/extortion, report immediately on 1930 / cybercrime.gov.in.',
    ],
    legalTip:
      'Copy the exact profile URL (handles change often) and capture uncropped screenshots showing usernames, dates, and messages.',
  },

  /* ── 9. Credit Card Fraud ──────────────────────────────────────────────── */
  {
    id: 'mod-credit-card',
    category: 'Payment Fraud',
    title: 'Credit Card Fraud',
    subtitle: 'Card skimming, CVV theft & unauthorized online charges',
    icon: 'card-outline',
    difficulty: 'intermediate',
    readMinutes: 5,
    summary:
      'Credit card fraud happens when someone steals your card number, expiry date, CVV, or PIN — online or in person — to make purchases or cash withdrawals without your permission.',
    commonMethods: [
      'Fake "reward points expiring" or "card limit increase" calls asking for CVV and OTP.',
      'Skimming devices attached to payment terminals or ATMs that copy card stripe data.',
      'Entering card details on unsafe, cloned, or unencrypted shopping websites.',
      'Hidden recurring subscriptions or international card-not-present charges.',
    ],
    keyPoints: [
      'Your CVV (3-digit back code) and OTP should never be shared on a call, SMS, or WhatsApp.',
      'Switching OFF international and contactless usage when not needed blocks most silent card abuse.',
      'Credit cards have strong dispute/chargeback rights when unauthorized charges are reported quickly.',
    ],
    redFlags: [
      'Caller claims "Your 4,500 reward points expire tonight — read this OTP to redeem cash."',
      'Small unknown test charges (₹10–₹100) appearing on your statement before a large debit.',
      'Merchant takes your physical card out of sight during a restaurant or shop payment.',
      'Payment page URL lacks HTTPS or redirects through strange popup windows.',
    ],
    realExample: {
      title: 'Expiring Reward Points Call',
      scenario:
        'A scammer pretending to be from the card team offers to convert expiring points into cash and asks for the CVV and incoming OTP.',
      outcome:
        'Two unauthorized online shopping orders totaling ₹32,000 are charged within minutes.',
      lesson:
        'Redeem reward points only inside your official bank mobile app — never through a caller.',
    },
    moreExamples: [
      {
        title: 'Unknown Small Test Charge',
        scenario:
          'A cardholder ignores an unknown ₹50 online alert at midnight; two hours later, ₹18,000 is charged abroad.',
        lesson:
          'Freeze your card immediately at the very first unrecognized alert, no matter how small.',
      },
    ],
    preventionTips: [
      'Turn OFF international, online, or tap-to-pay limits inside your card app until you need them.',
      'Never share photos of the front or back of your card on messaging apps.',
      'Always keep your card in sight when paying at shops or restaurants.',
      'Set low per-transaction alerts and check monthly card statements carefully.',
    ],
    recommendedActions: [
      'Temporarily lock or permanently block the card right away inside your bank app.',
      'Call the bank’s 24x7 card fraud helpline and request a replacement card and chargeback dispute.',
      'Report unauthorized online card charges on 1930 / cybercrime.gov.in promptly.',
      'Save SMS/email transaction alerts, disputed statement PDF, and bank ticket number in EVIDORA.',
    ],
    legalTip:
      'Reporting unauthorized card charges promptly activates limited-liability protection and preserves your chargeback window.',
  },
];
