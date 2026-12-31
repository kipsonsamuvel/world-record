# EVIDORA — Fraud Evidence & Legal Awareness Mobile App

A complete React Native + Expo + TypeScript + Supabase mobile application built to educate users on legal rights, help identify scams early, preserve tamper-evident fraud evidence with SHA-256 hashes, and generate shareable PDF Evidence Dossiers.

## Core Features

1. **Authentication & Registration** — Sign up, sign in, forgot password, persistent sessions via `expo-secure-store`, demo quick-entry in local mode.
2. **Modern Home Dashboard** — Navy/Royal Blue hero banner, Legal Readiness Score ring, quick actions, daily tip, emergency Golden Hour card, recent evidence timeline.
3. **Fraud Awareness & Education** — 6 categorized modules covering UPI/QR scams, phishing/APK traps, digital arrest coercion, investment scams, fake e-commerce stores, and identity theft.
4. **Legal Rights Guide** — Organized rights cards covering Golden Hour reporting (1930), RBI limited customer liability, Section 63 BSA electronic evidence, Zero FIR, consumer protection, and digital privacy.
5. **Fraud Evidence Recording** — Structured validated intake form with severity, financial loss, UTR/RRN, suspect identifiers, tags, narrative, and SHA-256 record integrity hash.
6. **Camera & Gallery Integration** — Real `expo-image-picker` camera capture and screenshot selection with permissions and preview thumbnails.
7. **Document & Screenshot Uploads** — `expo-document-picker` for PDFs, images, text logs, and CSV statements (up to 20 MB), stored privately in Supabase Storage (`evidence-files`) or app sandbox vault.
8. **Evidence History & Management** — Filter by status (`draft`, `preserved`, `reported`, `archived`), search, status workflow, official report reference linking, chain-of-custody log, edit & delete.
9. **Evidence Preservation Guidelines** — 12-step interactive checklist with Do/Don't tips and synced completion progress.
10. **Interactive Learning Activities** — Hands-on "Spot the Red Flags" scam message inspector and "Emergency Triage" response-order simulators.
11. **Multiple-Choice Quizzes** — 4 quiz sets (24 practical MCQs) with instant feedback, legal references, and progress bar.
12. **Quiz Results & Progress Tracking** — Score ring, pass/review badge, question-by-question breakdown, attempt history, XP & streak tracking.
13. **Fraud Reporting Guidance** — 6-step Golden Hour workflow, one-tap 1930 dialer/portal links, and auto-filled Complaint Letter Draft Generator with copy & share.
14. **Global Search** — Instant search across evidence records, education modules, legal rights, preservation guides, reporting steps, and quizzes.
15. **User Profile & Settings** — Editable profile, reminder toggles, saved bookmark count, and progress reset.
16. **Notifications & Reminders** — Android notification channel, local scheduled reminders (`expo-notifications`), and in-app notification inbox.
17. **PDF Evidence Dossier Generation** — Styled legal-tech PDF generated via `expo-print` and shared via `expo-sharing`, complete with case overview, suspect identifiers, attachments table, SHA-256 hashes, and chain of custody.
18. **Secure Database & File Storage** — Complete PostgreSQL schema with Row-Level Security (RLS) policies and private Supabase Storage bucket policies.

## Architecture: Dual-Mode Backend

- **Live Supabase Mode**: Connect a Supabase project via `.env` (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`) to sync auth, PostgreSQL tables, and private Storage uploads directly.
- **Local Persistent Mode**: Works immediately out of the box with zero configuration using `AsyncStorage`, `expo-secure-store`, and `expo-file-system` so every screen and feature is testable right away on Android / Expo Go.

## Setup & Run

```bash
cd evidora
npm install
npx expo start
```

### Android Testing
- Scan the QR code with **Expo Go** on an Android device, or press `a` with an Android emulator running.
- Run typecheck: `npx tsc --noEmit`
- Verify Android bundle export: `npx expo export --platform android`

### Connect Live Supabase
1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/001_initial_schema.sql` in the SQL Editor.
3. Run `supabase/seed.sql` to populate sample public reference tables.
4. Copy `.env.example` to `.env` and fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
5. Restart Expo with `npx expo start --clear`.

> **Disclaimer:** EVIDORA provides educational legal awareness and evidence organization tools. It does not constitute formal legal advice.
