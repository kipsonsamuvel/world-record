# EVIDORA — Fraud Evidence & Legal Awareness Mobile App

> **Know Your Rights. Preserve Your Evidence.**

A complete, production-ready **React Native + Expo SDK 58 + TypeScript + Supabase** application helping students and everyday mobile users in India understand their legal rights, recognize scams early, preserve tamper-evident fraud evidence, and track learning progress.

## Complete Feature Suite (Prompts 01–25)

- **Brand & Onboarding**: Custom Navy (`#142B4A`), Royal Blue (`#2563EB`), Light Blue & White UI; animated shield-and-document **Splash Screen**; 3-slide illustrated **Onboarding** (*Understand Your Rights*, *Record and Preserve Evidence*, *Learn and Protect Yourself*).
- **Authentication & Guest Mode**: Supabase Auth integration (with automatic local fallback when `.env` is unset), Login, Registration with live password checklist & visibility toggles, Forgot Password, Logout, Account Deletion, and **Guest Learning Mode** restricting private evidence records.
- **Home Dashboard & Navigation**: Bottom tabs (**Home**, **Evidence**, **Learn**, **Progress**, **Profile**), personalized greeting, avatar, unread notifications bell, search bar, 2×2 quick access, learning progress ring, daily fraud tip, Golden Hour alert, and recent evidence records.
- **Global Search**: Suggestions, persistent recent searches (`AsyncStorage`), category filters (`Fraud Types`, `Rights`, `Guides`, `Learning`, `FAQs`, `Evidence`), clear button, and direct navigation.
- **Fraud Awareness & Explorer**: All **9 categories** (UPI Fraud, Phishing, Online Payment Scams, Identity Theft, Bank Fraud, Investment Fraud, Job Scams, Social Media Scams, Credit Card Fraud) in simple English with Meaning, Common Methods, Warning Signs, Practical Examples, Prevention Tips, and Recommended Actions.
- **Indian Legal Rights**: 7 plain-English guides covering Consumer Rights, Cybercrime Awareness (`1930`), Financial Fraud (RBI Liability & Ombudsman), Privacy (DPDP Act, IT Act Sec. 66C/D/E), Digital Safety (Sanchar Saathi / Chakshu / CERT-In), Electronic Evidence (Sec. 63 BSA), and Zero FIR / Complaint Procedures — with verified `.gov.in` / `.org.in` / `.nic.in` links and legal education disclaimers.
- **Evidence Vault (Core Priority)**:
  - **Record Fraud Evidence**: Title, category, evidence type, date, time (`HH:MM`), severity, description, optional amount/UTR, optional suspect info, Save Evidence & Cancel buttons, strict Zod validation.
  - **Attachments**: Camera, gallery, and document picker (`PDF`, images, `TXT`, `CSV`, `DOCX`) with MIME/20 MB validation, thumbnails, SHA-256 hashing, remove/replace support.
  - **My Evidence**: Search, status filters, sorting (`Newest`, `Oldest`, `Highest Loss`, `A–Z`), creation & incident dates, attachment count, edit & delete confirmation.
  - **Evidence Details & PDF Dossier**: Distinguishes user-provided entries vs system-generated SHA-256 hashes & timestamps, explicit admissibility notice, status workflow, chain-of-custody audit log, and `expo-print` / `expo-sharing` PDF dossier export.
  - **Preservation Guide**: 12-step interactive checklist with completion filter tabs, Do/Don't tips, and chain-of-custody guidance.
- **Learning System**:
  - **Interactive Labs**: Red-Flag Inspector & Emergency Triage simulators with level filters (`Beginner`, `Intermediate`, `Advanced`) and time estimates.
  - **Multiple-Choice Quizzes**: 4 quiz sets (24 MCQs), Previous/Next/Restart/Submit buttons, optional live timer, Instant vs End-of-Quiz feedback mode.
  - **Quiz Results**: Score ring, total/correct/incorrect breakdown, Review Answers toggle, Retry Quiz & Back to Learning.
  - **Learning Progress & Achievements**: Overall readiness ring, per-category progress bars, unlockable badges, and downloadable **PDF Educational Completion Certificates** (clearly marked as educational, not legal qualifications).
- **Reporting, Notifications & Profile**:
  - **Reporting Guide**: Manual submission notice (never claims auto-filing), `1930` / `cybercrime.gov.in` guidance, and Complaint Letter Draft Generator.
  - **Notifications**: Android channel, permission status indicator, local scheduled reminders (`expo-notifications`), and in-app inbox.
  - **Profile & Settings**: Profile photo picker, editable details, language preference selector (`English`, `Tamil preview`, `Hindi preview`), notification toggles, About, Help & Support, Terms & Conditions, Privacy Policy, Logout, and Account Deletion.

## Project Structure

```text
evidora/
├── assets/                   # App icon, adaptive icons, splash, favicon
├── supabase/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql
│   │   └── 002_achievements_and_faqs.sql
│   └── seed.sql
└── src/
    ├── components/           # BrandLogo, ProgressRing, GuestRestrictedView, ResponsiveContainer, ui/
    ├── constants/            # fraudModules, legalRights, preservation, quizzes, activities, faqs, achievements, appInfo, reportingGuide
    ├── context/              # AuthContext, AppContext
    ├── hooks/                # useDebounce, useEvidenceStats, useKeyboardVisible, useAppRefresh, useRecentSearches
    ├── lib/                  # supabase, validation, crypto, format
    ├── navigation/           # RootNavigator, MainTabs
    ├── screens/              # auth/, home/, learn/, evidence/, quiz/, profile/
    ├── services/             # authService, evidenceService, learningService, notificationService, pdfService, certificateService
    ├── theme/                # Navy (#142B4A), Royal (#2563EB), Light Blue & White tokens
    ├── types/                # Domain & navigation TypeScript types
    └── utils/                # platform, fileValidation
```

## Setup & Run

```powershell
cd evidora
npm install
npx expo start
```

- **Web preview in browser**: `npx expo start --web`
- **Android via Expo Go**: `npx expo start` and scan QR code
- **TypeScript check**: `npm run typecheck`
- **Android bundle verification**: `npm run export:android`

## Connect Live Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/001_initial_schema.sql`, `supabase/migrations/002_achievements_and_faqs.sql`, and `supabase/seed.sql` in the SQL Editor.
3. Copy `.env.example` to `.env` and add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` (never add a service-role key).
4. Restart Expo with `npx expo start --clear`.

## Android Production Build (EAS)

```powershell
npx eas-cli login
npx eas-cli build --platform android --profile preview     # Shareable APK
npx eas-cli build --platform android --profile production  # Play Store AAB
```

> **Disclaimer:** EVIDORA provides educational legal awareness and evidence organization tools only. It does not provide formal legal advice, guarantee legal admissibility, or automatically submit official complaints.
