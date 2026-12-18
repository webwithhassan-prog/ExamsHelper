# Study depth expansion — 28 November 2026

Installed in the local application database. This is an additive expansion across all eight listed program tracks, not full coverage of every course or official outcome. Existing lessons, questions and student records were preserved.

15 original lesson topics are shared where relevant across 124 course entries: 115 published supplements and 9 clinical review drafts. There are 124 associated MCQs, 124 practice tasks with model answers/rubrics and 248 recall cards across these placements. Reuse across curricula is not counted as new unique authorship.

| Program | Added lesson placements | Clinical drafts |
|---|---:|---:|
| FBISE HSSC Medical Group | 7 | 0 |
| FBISE HSSC Engineering / Computer Science | 17 | 0 |
| FBISE SSC Science | 7 | 0 |
| PMDC MDCAT 2026 — 2025 syllabus retained | 14 | 0 |
| Engineering entry tests — NET / ECAT | 34 | 0 |
| BS Nursing | 15 | 8 |
| BS Computer Science | 26 | 0 |
| PNC nursing foundations | 4 | 1 |

## Use in the app

Open Explore, select your program and curriculum, then open the relevant subject. New lessons use “workshop” in their titles. PNC Nursing Foundations is now a program option and linked from the nursing career panel. Patient safety cases remain unpublished pending qualified review. If an already-open app shows stale catalog counts, refresh after the catalog cache expires (up to five minutes); a backend without automatic reload needs its normal restart to load the new registry.

## PNC scope

[PNMC’s official curriculum index](https://pnmc.gov.pk/nursing-curriculum/) distinguishes qualification pathways. The official pages inspected did not establish a current general nursing licensure blueprint for this user. LOCAL_PNC_FOUNDATIONS_2026 is explicitly an editorial supplemental collection, not an official scheme. No exam weights, passing score, registration eligibility or complete syllabus is asserted. The old unsupported percentage/pass-mark claims were removed from the PNC panel. The qualification and current examination notice remain needed for an exam-specific pack.

## Validation and preservation

62 backend tests passed: 61 in logs/depth-expansion-final-tests.log and the additional PNC catalog/coverage regression passed separately. The production frontend build passed (logs/depth-expansion-build.log); the existing deferred diagram bundle-size warning remains. No new browser visual test was run for this expansion.

A consistent SQLite backup was created and checked before installation: `D:\Exam_helper\backups\before-depth-20261127T222224259962Z.sqlite`. Row-by-row comparison confirmed all pre-existing 2,366 study units, 45,544 MCQs, 70 users, 24 progress records, 65 payments and 65 enrollments were unchanged. Repeat-seeding is tested to preserve later editorial changes and avoid duplicate lessons. The lesson installer checks registered curriculum, track, course code and canonical subject key, rather than matching words in titles.

## Files and maintenance

- backend/app/seeds/depth_expansion.py: authored lessons and additive seed routine.
- backend/expand_study_depth.py: local SQLite installer with backup; default is read-only preview.
- docs/DEPTH_EXPANSION_2026-11-28.json: course-by-course counts and remaining coverage status.
- docs/DEPTH_LESSONS_2026-11-28.md: readable export of all 15 unique lessons.

Normal startup seeding includes this expansion. Do not treat structural tests, published supplementary status or word counts as academic approval. Official outcome mapping and expert depth review remain incomplete, especially outside these topics. The previous 16-lesson Biology review bundle remains separate and unpublished.

## Supporting references checked during authoring

- [Supporting reading](https://openstax.org/books/chemistry-2e/pages/4-3-reaction-stoichiometry)
- [Supporting reading](https://openstax.org/books/college-physics-2e/pages/19-2-electric-potential-in-a-uniform-electric-field)
- [Supporting reading](https://openstax.org/books/algebra-and-trigonometry-2e/pages/3-3-rates-of-change-and-behavior-of-graphs)
- [Supporting reading](https://openstax.org/books/biology-2e/pages/5-2-passive-transport)
- [Supporting reading](https://docs.python.org/3/tutorial/errors.html)
- [Supporting reading](https://www.postgresql.org/docs/current/transaction-iso.html)
- [Supporting reading](https://openstax.org/books/introductory-statistics-2e/pages/1-3-frequency-frequency-tables-and-levels-of-measurement)
- [Supporting reading](https://owl.purdue.edu/owl/general_writing/academic_writing/paragraphs_and_paragraphing/index.html)
- [Supporting reading](https://www.who.int/news-room/fact-sheets/detail/patient-safety)
- [Supporting reading](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/)
- [Supporting reading](https://openstax.org/books/calculus-volume-1/pages/4-7-applied-optimization-problems)
- [Supporting reading](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/)
- [Supporting reading](https://openstax.org/books/biology-2e/pages/12-1-mendels-experiments-and-the-laws-of-probability)
- [Supporting reading](https://openstax.org/books/physics/pages/2-4-velocity-vs-time-graphs)
