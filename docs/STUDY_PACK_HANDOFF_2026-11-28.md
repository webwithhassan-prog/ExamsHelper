# Study-pack improvements — 28 November 2026

## Current artifact

Use `docs/content-intake/2026-11-25/review-bundle/bundle.json`. It supersedes the individual intake drafts for review. Originals are preserved. The bundle contains 16 Biology lessons, 413 MCQs, 81 exercises and 237 flashcards. Each of the 69 mapped outcomes now has an MCQ and an exercise; L003-E006 closes the O5 exercise gap.

The official PMDC syllabus and 19 May 2026 applicability notice were downloaded and hashed. Biology outcomes were checked on PDF pages 5–8 (printed pages 3–6), including visual inspection. The notice explicitly applies the 2025 syllabus to MDCAT 2026. This confirms the batch mapping, not every teaching or clinical statement. The official syllabus gives a 15/70/15 difficulty mix; this bank's author-assigned labels are 200 Easy, 162 Medium and 51 Hard, not a calibrated exam.

## Review in the app

Sign in as an administrator and open `/admin/study-pack-preview` (also linked from the admin bulk-content area). Select the bundle above. Search lesson content, jump between lessons, inspect notes/exercises/Roman Urdu, filter MCQs by difficulty, reveal rationales and view source check status. This local preview uploads nothing and grants no publication approval.

The reader now shares a Markdown component supporting tables, KaTeX equations and Mermaid diagrams. Diagram SVG is sanitized; embedded diagram configuration/interactions are rejected; failed diagrams retain accessible source text. Uploaded HTML and unsafe links are not executed. The review screen also provides full-lesson search, previous/next navigation, difficulty filters and explicit source-verification status.

## Import and isolation

`backend/app/services/study_pack_import.py` imports only into an empty unpublished subject whose curriculum ID and course code exactly match. An active administrator is required. It attaches questions to their lessons, preserves exercise/source provenance and maps outcome IDs to database IDs. All rows remain `review_required`; repeat imports and published targets are rejected. The caller owns the transaction. There is no new public HTTP import endpoint.

`backend/stage_study_pack.py BUNDLE.json NEW_OUTPUT.sqlite` creates a new isolated review database and refuses existing output paths. A successful run is saved as `review-bundle/biology-review.sqlite`. Its administrator row is a disabled-login fixture, not a reviewer or demo credential. No production database was imported or changed.

Rebuild artifacts with `python backend/prepare_biology_review.py`. Earlier per-lesson preparation scripts are historical intake steps and can reset an earlier manifest; do not use them to regenerate the current review bundle. Do not rerun staging against an existing output.

## Remaining limits

Final UI verification: all 14 browser tests passed across desktop and 320-pixel phone layouts, including all 16 Biology lessons, diagram/math rendering, search, navigation, difficulty filtering, malformed-file handling and HTML/link safety. Desktop and phone screenshots were inspected.

Independent academic/clinical review and qualified Roman Urdu editing have not occurred. Targeted consistency corrections and technical validation are not a full factual certification; the per-lesson unresolved items remain relevant except for official outcome locators and the now-resolved batch applicability. No independent reviewer was invented. Practice sufficiency and question difficulty still need pedagogical evaluation, and administrative registration details are separate from study-content alignment.

The full MDCAT mock and other subject packs are outside this Biology completion. Publication remains unapproved. Test results are recorded in `logs/study-pack-backend.log`, `logs/study-pack-ui.log`, `logs/study-pack-build.log` and `logs/study-pack-lint.log`. Backend regression: 49 passing tests; calculator/backup Node checks: 7 passing. Production build passes with a large deferred Mermaid/ELK chunk warning; lint has existing warnings and a new non-failing diagram state-reset warning. Browser tests use dedicated port 5189 and refuse server reuse, avoiding accidental testing against an unrelated service on 5173.
