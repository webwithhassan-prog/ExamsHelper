# PrepVault launch checks — evidence, not a release declaration

## Verified locally

- Isolated backend content, access, payment, scoring, planner, mapping and recovery regression tests.
- Production frontend build.
- SQLite backup restored to a separate temporary database; every table fingerprint matched. Evidence: backups/review-calculators-20261116.verification.json.
- Additive import preserves counts for users, progress, payments, enrollments, mistakes and bookmarks. Evidence: CURRICULUM_AUDIT.json.
- Browser fixtures cover planner save, quiz submission, feedback, error handling and horizontal overflow. Run npm run test:ui from frontend. These tests use mocked API responses; they are not a live payment or full-device certification.

## Required before a public launch

- [ ] Finish official outcome transcription and lesson/assessment mapping for every advertised curriculum and batch. The 25 course-placement samples are introductory mappings only; 264 placements await transcription.
- [ ] Complete varied assessment coverage and implement timed, official-pattern mocks before advertising them. Current MDCAT readiness reports deficits only.
- [ ] Configure and evaluate the optional AI provider with representative student questions and academic review before advertising generated tutoring. Local reference-mode tests do not establish live model quality.
- [ ] Obtain actual academic reviewer decisions, including qualified clinical review for nursing. Record evidence and scope through the admin academic panel.
- [ ] Resolve the 26 elective slots from each college's approved selections. Do not guess a subject from its semester.
- [ ] Add enough varied assessment and authentic provenance for any advertised past papers. Original questions are not official exam papers.
- [ ] Configure the owner's MERCHANT_TITLE and actual JAZZCASH_NUMBER, EASYPAISA_NUMBER or RAAST_ID/RAAST_IBAN on the backend. Confirm account ownership and displayed scope/price. No example receiving accounts are supplied.
- [ ] Set production SECRET_KEY, ADMIN_PHONE, ADMIN_PASSWORD, DATABASE_URL and explicit ALLOWED_ORIGINS. Remove or disable local demo accounts in the deployed database. Never commit secrets or database backups.
- [ ] Validate migrations and renewals on a restored PostgreSQL staging copy. Run verify_postgres.py with POSTGRES_TEST_URL for isolated schema/seed checks. Local PostgreSQL 18.7 fixture migration and dump/restore checks passed (docs/postgres-validation.json); the actual deployment database still needs staging validation.
- [ ] Exercise real signup/login/logout, expired-subscription access and payment review in staging using test records. Browser fixtures do not prove third-party payment settlement.
- [ ] Inspect all major routes on real phones, including keyboard, screen reader, Urdu/Arabic, long content, modals and offline behavior. Headless Chrome emulation does not certify Safari or physical devices.
- [ ] Rehearse operational restore to the hosting environment, protect off-device backups and document the owner responsible for recovery.
- [ ] Confirm HTTPS, approved frontend/backend domains, CORS, security headers and /api/health after deployment.

## Repeatable commands

From backend: python test_e2e.py -q

From frontend: npm run build

From frontend: npm run test:ui

From backend: python export_academic_review.py

From backend: python verify_backup.py --source prepvault.db --destination ../backups/NEW-UNIQUE-NAME.db

Official operational references: https://docs.python.org/3/library/sqlite3.html and https://www.postgresql.org/docs/current/backup-dump.html.

No public deployment or academic certification is implied by the local checks above.
