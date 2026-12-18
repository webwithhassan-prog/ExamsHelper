# Latest continuation: 16 November 2026

**Session limit:** Start with the "Resume here" section in [the current handoff](docs/CONTINUATION_2026-11-16.md). A backend regression rerun was still running when notes were saved; check its log before reporting final results.

Read [the current handoff](docs/CONTINUATION_2026-11-16.md) first. Latest local totals: 790 published lessons, 976 questions, 248 distinct titles and 289 course placements. SQLite import preserved student-history counts, the academic export was refreshed, and the backup passed restore verification. PostgreSQL 18.7 fixture migration and dump/restore checks passed. [Academic review queue](docs/ACADEMIC_REVIEW_QUEUE.md) lists all placements and their gaps. Guided calculators, personal study reports, safe note backups, quick actions and lesson-grounded tutoring are implemented. The missing react-markdown dependency and mobile AI-page overflow are fixed. Full material coverage and full-pattern mocks remain unfinished; the [Gemini prompt](docs/GEMINI_FULL_STUDY_MATERIAL_PROMPT.md) and [catalog](docs/gemini-course-catalog.json) support the next content-development stage. Older dated counts and test totals below describe earlier stages.

# App improvement report — 15 November 2026

## Delivered locally

All 258 named course placements in the 14 supported curriculum versions now have original revision material and a study-plan route. The database contains 748 published lessons and 896 explained original-practice questions. There are 241 distinct authored lesson titles; shared concepts appear in multiple appropriate courses. Counts are not equivalent to complete official learning-outcome coverage.

Each course study plan separates its official requirements, assessment/model-paper links, supporting reading, current lesson objectives and study sequence. The 26 unnamed elective slots remain selection-required because the published scheme does not specify their actual subject. No placeholder subject has been invented for them.

| Curriculum | Named courses with revision | Elective slots requiring college selection | Published lessons |
|---|---:|---:|---:|
| Punjab University BSCS — published scheme snapshot | 46/46 | 13 | 128 |
| FAST-NUCES BSCS — tentative published plan | 34/34 | 13 | 91 |
| UHS BS Nursing — COMPASS 2025 | 86/86 | 0 | 134 |
| NUST NET Engineering | 3/3 | 0 | 24 |
| FBISE HSSC Medical Group | 14/14 | 0 | 47 |
| FBISE HSSC Engineering Group | 14/14 | 0 | 50 |
| FBISE HSSC General Science / Computer Science | 18/18 | 0 | 55 |
| FBISE SSC Science | 18/18 | 0 | 60 |
| PMDC MDCAT 2025 subject structure | 5/5 | 0 | 29 |
| UET ECAT — Mathematics, Physics, Chemistry | 4/4 | 0 | 30 |
| UET ECAT — Mathematics, Physics, Computer Science | 4/4 | 0 | 26 |
| UET ECAT — Mathematics, Physics, Statistics | 4/4 | 0 | 26 |
| UET ECAT — Biology, Physics, Chemistry | 4/4 | 0 | 26 |
| UET ECAT — Mathematics, Statistics, Computer Science | 4/4 | 0 | 22 |

## Material and placement changes

- Corrected semantic FBISE subject identities and older-scheme assessment links. Kept PU, FAST, UHS, FBISE, MDCAT, NET and each ECAT combination distinct. Official source versions and batch limits remain visible.
- Added science, board mathematics, computing, Urdu/English, economics, general education, nursing, practical tasks, clinical preparation, communication and project workbooks. Religious-text examples are introductory; they do not claim to replace the specific passages assigned by a college or board.
- Replaced theory duplicates in dedicated computing labs with practical tasks and acceptance checks. Old IDs and student history remain stored; superseded content is unpublished.
- Course objectives match lessons by title rather than positional list order. Nursing capstone and internship content use nursing-specific resolution.
- Corrected personalized progress/bookmarks and curriculum-preserving search links. Added automatic text direction for Urdu/Arabic paragraphs.

## Integrity, access and scoring

- Paid access is checked against the purchased program/semester, including cached notes and AI lesson context. Logout/session claims and private JWT configuration are enforced.
- Payment approvals are idempotent, preserve renewal history and validate price/scope. An administrator can reconcile historical unscoped BS purchases using recorded receipt evidence without changing their original dates. No historical purchase scope was guessed or automatically changed.
- Competitive MCQ results and XP use server-verified attempts. Essay/viva word-count grading and invented handout exam claims were removed; these tools now provide unscored practice and clearly labeled excerpts.
- New progress/bookmark entries must reference accessible published content. Quarantined legacy questions remain stored but excluded from student APIs.
- Checkout shows only configured payment channels. The current local environment has zero configured merchant channels, so transfers/submissions are disabled rather than displaying invented receiving accounts.

## Verification and backup

- 36 isolated backend regression tests passed (28 existing plus 8 learning, mapping and backup checks).
- 8 isolated headless Chrome browser checks passed at desktop, tablet and two phone widths. The final production build passed.
- Frontend production build passed. Lint has no errors; existing warnings remain in the repository.
- Live API checks passed for all 14 curriculum lists and a representative study-plan response from each version.
- Local SQLite migration completed; counts of users, student progress, payments, enrollments, mistakes and bookmarks were unchanged.
- Backup: `D:\Exam_helper\backups\curriculum-snapshot-20261115T132310228297Z.db`. This is a snapshot of the database immediately before this import, not a claim of a pristine pre-project database.
- A manual walkthrough of the user’s browser was not completed. The latest computer-use attempt failed to activate its window. Separate headless Chrome tests use isolated API fixtures and cover the planner at 1280px, 768px, 360px and 320px; this is not full-app or real-device certification.
- PostgreSQL fixture validation subsequently passed; see docs/postgres-validation.json. Take a managed backup and validate a restored deployment database in staging before production.

## What “covered” means here

Every named course has a revision entry point. That does not make every course a complete textbook or a full exam-preparation pack. Some courses have only introductory lessons or a supervised-project workbook. Full outcome-by-outcome alignment, broader assessment depth, authenticated past papers and independent academic/clinical review remain necessary before claiming complete exam readiness. Clinical skills, internships and capstones require institutional performance assessment; app quizzes cannot award those competencies.

The remaining external decisions are the actual elective selections, batch-specific prescribed texts/passages, faculty review/sign-off and the owner’s merchant configuration. No shutdown was scheduled because the original request to finish all academic gaps has not been fully satisfied by revision coverage alone.

## Learning and academic-review continuation

- Added personal exam-date plans, editable daily study time, lesson schedules, deadline-overflow warnings and course-to-reader links. Schedules budget 20 minutes per available lesson and explicitly exclude missing syllabus topics.
- Added original diagnostic samples spread across lessons, weak-question practice and a due-review queue. Results are graded through issued server attempts. Correct answers on separate days use 1/3/7/14/30-day intervals; incorrect or skipped answers return in one day. Repeating submissions does not count twice, and same-day correct answers do not extend the interval.
- Added an administrator outcome-mapping editor under Bulk Import. Official outcome entries require source URLs and page/section locators. Lesson/question IDs must belong to that exact published course. Revision checks prevent stale overwrites.
- Added evidence-bearing faculty review records tied to a fingerprint of the exact manifest, lesson content and questions. Changed content makes a review outdated. No real faculty approval was created by this work.
- Added 14 paraphrased introductory CLO mappings for PU Programming Fundamentals, Database Systems and Discrete Structures, checked against each official course PDF. Two listed outcomes currently have no lesson mapping. Other courses remain explicitly not transcribed. These samples do not cover every topic in their official course descriptions.
- Added 19 distinct original assessment extensions with option-specific feedback, published in 148 relevant course/lesson placements. Questions span physics, chemistry, genetics, mathematics and SQL. This raises the bank from 748 to 896 published questions; it does not establish a full exam bank for all subjects.
- Exported all 284 course placements, sources, available lessons, answer keys, explanations and missing mappings into docs/academic-review-pack.json. No student records are exported.
- Added a repeatable SQLite backup/restore checker; the real local backup was restored to a temporary database and all table fingerprints matched. Evidence: backups/learning-features-final-20261115.verification.json. Fixed Windows connection cleanup discovered during this check.
- Added verify_postgres.py for disposable-schema migration and repeat-seed checks against a supplied staging database. Runtime PostgreSQL fixture migration and dump/restore validation subsequently passed; see docs/postgres-validation.json.
- Added isolated headless Chrome UI regression tests. Fixed navigation overflow uncovered during testing, replaced fabricated default XP/streak values, removed unsupported sidebar past-paper promises and removed fake merchant details from the frontend environment example.
- Replaced the stale launch checklist with current evidence and explicit release gates. Real merchant configuration and actual elective selections remain pending owner/institution input.

Use the app at http://localhost:5173/learning-plan, or open a course’s Study plan and choose Set exam date and practise. The same demo credentials remain valid. No public deployment has been performed.

## Official sources and supporting reading

- [Punjab University BSCS — published scheme snapshot](https://pu.edu.pk/home/bos2_pro/267/160)
- [FAST-NUCES BSCS — tentative published plan](https://www.nu.edu.pk/Program/BS(CS))
- [UHS BS Nursing — COMPASS 2025](https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf)
- [NUST NET Engineering](https://nust.edu.pk/admissions/undergraduates/subjects-included-in-net-with-weightings/)
- [FBISE HSSC Medical Group](https://mail.fbise.edu.pk/Syllabus/Scheme-of-Studies.pdf)
- [FBISE HSSC Engineering Group](https://mail.fbise.edu.pk/Syllabus/Scheme-of-Studies.pdf)
- [FBISE HSSC General Science / Computer Science](https://mail.fbise.edu.pk/Syllabus/Scheme-of-Studies.pdf)
- [FBISE SSC Science](https://mail.fbise.edu.pk/Syllabus/Scheme-of-Studies.pdf)
- [PMDC MDCAT 2025 subject structure](https://pmdc.pk/Documents/Others/Public%20Notice%20Regarding%20MDCAT-2025.pdf)
- [UET ECAT — Mathematics, Physics, Chemistry](https://admission.uet.edu.pk/faqs)
- [UET ECAT — Mathematics, Physics, Computer Science](https://admission.uet.edu.pk/faqs)
- [UET ECAT — Mathematics, Physics, Statistics](https://admission.uet.edu.pk/faqs)
- [UET ECAT — Biology, Physics, Chemistry](https://admission.uet.edu.pk/faqs)
- [UET ECAT — Mathematics, Statistics, Computer Science](https://admission.uet.edu.pk/faqs)
- [FBISE assessment frameworks and model papers](https://mail.fbise.edu.pk/curriculum_model_paper.php)
- [National Book Foundation textbook chapters](https://www.nbf.org.pk/chapters-of-text-books)
- [OpenStax nursing library](https://www2.openstax.org/nursing-2026)

Full machine-readable counts and per-course results: `CURRICULUM_AUDIT.json`.
