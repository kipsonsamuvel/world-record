# EVIDORA — Testing & Deployment Checklist

## Automated Checks Run
- [x] TypeScript strict check (`npx tsc --noEmit`) — 0 errors
- [x] Expo public config validation (`npx expo config --type public --json`) — SDK 58.0.0, Android/iOS plugins valid
- [x] Android Hermes JS bundle export (`npx expo export --platform android`) — passes cleanly
- [x] Web bundle check (`npx expo export --platform web` / live browser launch)

## Functional End-to-End Test Matrix
- [ ] Splash screen animation auto-navigates to Onboarding
- [ ] 3 Onboarding slides swipe cleanly (`Skip`, `Next`, indicators, `Get Started`)
- [ ] Registration validates name, email, password rules, and confirm password match
- [ ] Login validates credentials, password toggle works, clear error banners appear
- [ ] Forgot Password validates email and calls Supabase `resetPasswordForEmail`
- [ ] Guest Learning Mode allows Learn/Rights/Activities/Quizzes while locking Evidence Vault
- [ ] Home Dashboard renders welcome message, avatar, bell, search bar, quick access, progress ring, recent evidence
- [ ] Global Search supports suggestions, recent searches, category filters, FAQs, and clickable navigation
- [ ] Fraud Types Explorer filters all 9 categories with scenarios, red flags, prevention tips & Learn More
- [ ] Indian Legal Rights shows official links (`1930`, `1915`, `14440`, `.gov.in` portals) & disclaimers
- [ ] Record Fraud Evidence validates required fields, time (`HH:MM`), evidence type, Save & Cancel
- [ ] Attachments work via camera, gallery, and PDF/document picker with 20 MB + MIME validation
- [ ] My Evidence supports search, status filter, sort, edit, delete confirmation & user-scoped access
- [ ] Evidence Details distinguishes user-provided vs verified data & exports PDF dossier
- [ ] Preservation Guide checklist tracks completion & shows filter tabs
- [ ] Interactive Labs filter by difficulty and save attempt scores
- [ ] Multiple-Choice Quiz supports Previous, Next, Restart, Timer toggle & Instant/End feedback
- [ ] Quiz Results shows totals, correct/incorrect counts, percentage, Review Answers & Retry
- [ ] Achievements unlocks badges & exports educational PDF completion certificates
- [ ] Settings supports photo picker, profile validation, language preference, reminders, logout & delete account
- [ ] Live Supabase sync tested with `.env` keys + `001_initial_schema.sql` + `002_achievements_and_faqs.sql` + `seed.sql`

## Android Production Build (Expo EAS)
```powershell
cd evidora
npx eas-cli login
npx eas-cli build --platform android --profile preview     # Shareable APK
npx eas-cli build --platform android --profile production  # Play Store AAB
```
