# PrepVault PK

A React/Vite and FastAPI study app. Curriculum placements are versioned and source-linked. The catalog is not yet a complete exam-preparation product: published lessons are revision material, and full academic coverage remains under review.

## Run locally

From `backend`: `python -m uvicorn app.main:app --reload --port 8000`

From `frontend`: `npm run dev`

For a fresh checkout, install backend dependencies with `python -m pip install -r requirements.txt` from `backend`, and frontend dependencies with `npm ci` from `frontend`. Optional Gemini generation also requires `python -m pip install -r requirements-ai.txt` in the backend environment.

Set `SECRET_KEY`, `ADMIN_PHONE`, and `ADMIN_PASSWORD` in the environment before deployment. Set `DATABASE_URL` for the database. New demo accounts are disabled by default. Existing historical demo accounts must have their credentials changed before deployment.

## Tests and build

From `backend`: `python test_e2e.py -q`

The test entry point now uses isolated in-memory fixtures. The previous integration script is archived as `legacy_e2e_reference.py`; it is not safe to run against a real student database.

From `frontend`: `npm run build`

From `frontend`: `npm run test:ui` runs isolated Chrome browser fixtures at desktop, tablet and two phone widths. Chrome must be installed. The tests intercept API calls and do not create accounts, payments or scores in the live database.

## Curriculum migration and review

From `backend`: `python migrate_curriculum.py`

This command snapshots local SQLite, applies additive columns, imports versioned curricula, retains legacy records, and writes `CURRICULUM_AUDIT.json`. For PostgreSQL, take a managed database backup first. Startup also performs the idempotent import; use the migration command before starting a new deployment when you need a pre-upgrade snapshot.

- Published subjects represent curriculum placements, not complete material coverage.
- Only published units/questions appear in student APIs. Invalid answer keys are also excluded at query time.
- Legacy material is retained with `review_required` or `quarantined` status. Student history remains attached to its original IDs; no automatic equivalence mapping is assumed.
- Admin imports create unpublished drafts. Do not publish a course by changing its title or code to another subject.
- `GET /api/catalog/curricula`: versioned source registry.
- `GET /api/catalog/subjects/{id}/coverage`: lesson objective mappings and outstanding review tasks.
- `GET /api/admin/content-audit`: administrator-only quality counts.
- Generated exam predictions, encyclopedic supplements and lab outlines are held back pending academic review.

Read `IMPROVEMENT_HANDOFF.md` for the completed changes, limitations and next steps. Do not use the archived README (`docs/archive/LEGACY_README.md`) as current product documentation.

## Current revision coverage

All 263 named course placements have revision material; 26 unnamed elective slots require college selection. There are 790 published lessons and 976 explained questions across 248 distinct lesson titles and 15 curriculum versions. These are revision packs, not certified full syllabus coverage. The course study-plan panel links official requirements and supporting reading.

Legacy BS purchases requiring program/semester confirmation appear in the administrator payment tab. Confirm the original receipt scope; do not infer it from a changed student profile. Configure real merchant details before enabling checkout. Optional AI generation requires both `GEMINI_API_KEY` and an available `GEMINI_MODEL`; otherwise the app provides reference-based, unscored assistance.

## Learning plans and academic review

Open a course's study plan and choose **Set exam date and practise**. Personal schedules budget 20 minutes per available lesson. Diagnostic practice, weak-question practice and due reviews use server-issued attempts. Correct answers on separate days schedule intervals of 1, 3, 7, 14 and 30 days; incorrect/skipped answers return in one day. Schedules exclude missing syllabus content and do not certify mastery.

Saved plans show completed versus accessible lessons, excluded locked lessons, today's lesson target and a direct **Continue studying** link. Expired exam dates prompt replanning. Completing available lessons does not imply full syllabus coverage or mastery.

The administrator's Bulk Import tab includes the academic review panel. Each official outcome needs a source URL and locator. The panel rejects cross-course lesson/question mappings and stale edits. Faculty decisions are bound to a content fingerprint and become outdated when the reviewed material changes. Record actual faculty assessments only. 25 course placements have introductory outcome samples (15 PU, six UHS nursing and four across the two MDCAT versions); other courses explicitly await transcription. See docs/ACADEMIC_REVIEW_QUEUE.md for the per-course queue.

## Student tools and content development

The quick-action bar opens lessons, saved plans, mistake revision, the lesson study assistant, guided calculators and personal study reports. Reports use server records and do not issue academic certificates. Local note backups exclude login credentials and server-held progress. The tutor labels reference-only responses when generation is not configured; generated explanations still need academic review.

Copy [the complete Gemini content prompt](docs/GEMINI_FULL_STUDY_MATERIAL_PROMPT.md) into Gemini and attach [the curriculum identity catalog](docs/gemini-course-catalog.json). Return the generated files for validation, review and a version-aware import. The exchange format is not compatible with the legacy admin bulk-import endpoint. See [the current handoff](docs/CONTINUATION_2026-11-16.md) for evidence and remaining work.

Run `python export_academic_review.py` from `backend` to export all courses, available lessons/questions, sources and mapping gaps to `docs/academic-review-pack.json`. This contains academic content, not student records.

## Recovery checks

From `backend`: `python verify_backup.py --source prepvault.db --destination ../backups/NEW-UNIQUE-NAME.db`. It creates a consistent snapshot, restores into a temporary database and compares every table's contents. It refuses to overwrite files.

Set `POSTGRES_TEST_URL` to a staging PostgreSQL URL and run `python verify_postgres.py` to exercise schema creation, migrations and repeatable seeding in a disposable schema. This is not a substitute for testing a restored copy of the deployed database. Local PostgreSQL 18.7 migration, repeat-seed, legacy-progress preservation and dump/restore checks passed; see docs/postgres-validation.json. Repeat locally with python verify_local_postgres.py using Docker. A restored production database still needs staging validation.
