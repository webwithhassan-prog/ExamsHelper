# Official source records — current state (before the December 2026 refresh)

Snapshot taken 2026-12-18 from branch `claude/official-sources-refresh-e70fb4` (base `6612085`).
Sources read: `backend/app/services/curriculum_registry.py`, `board_sources.py`, `source_outcomes.py`,
`pu_outcomes_extended.py`, `health_outcome_samples.py`, `bsn_preparation.py`, `exam_readiness.py`,
`docs/fbise_source_links.json`, `docs/sources/uhs-mcq-evidence-2026-12-01.json`,
`docs/academic-review-pack.json` / `docs/ACADEMIC_REVIEW_QUEUE.md`, `CURRICULUM_AUDIT.json`,
`docs/CONTINUATION_2026-11-16.md`.

Registry check date (`CHECKED`) for most versions: **2026-11-15**. Codes prefixed `LOCAL-` are app identifiers, not official codes.

Counts: "Lessons/Questions" are published revision items mapped to that version (from the academic review pack). "Outcomes" = outcome transcription status per placement: `sample` (paraphrased introductory CLO sample), `not_transcribed`, or `selection` (unnamed elective slot).

## Summary table

| Version id | Track | Source recorded | Version/date recorded | Placements | Outcomes (sample / not / selection) | Lessons | Qs |
| --- | ---: | --- | --- | ---: | --- | ---: | ---: |
| PU_BSCS_SNAPSHOT_2026_11 | 7 | https://pu.edu.pk/home/bos2_pro/267/160 | Published scheme, checked 15 Nov 2026 | 59 (137 cr) | 15 / 31 / 13 | 133 | 155 |
| FAST_BSCS_TENTATIVE_2026_11 | 7 | https://www.nu.edu.pk/Program/BS(CS) | Tentative plan, checked 15 Nov 2026 | 47 (134 cr) | 0 / 34 / 13 | 95 | 108 |
| UHS_BSN_COMPASS_2025 | 6 | https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf | COMPASS 2025, scheme pp. 19–22 | 86 (184.5 cr) | 6 / 80 / 0 | 134 | 136 |
| LOCAL_PNC_FOUNDATIONS_2026 | 8 | https://pnmc.gov.pk/nursing-curriculum/ | Editorial supplement, 28 Nov 2026; exam blueprint unverified | 4 | n/a (not in review pack) | – | – |
| NUST_NET_ENGINEERING_2026_11 | 5 | https://nust.edu.pk/admissions/undergraduates/subjects-included-in-net-with-weightings/ | Weighting page checked 15 Nov 2026 | 3 | 0 / 3 / 0 | 24 | 33 |
| FBISE_HSSC_MEDICAL_2024 | 1 | https://mail.fbise.edu.pk/Syllabus/Scheme-of-Studies.pdf | Inclusive Scheme of Studies 2024 | 14 | 0 / 14 / 0 | 47 | 63 |
| FBISE_HSSC_ENGINEERING_2024 | 2 | same | same | 14 | 0 / 14 / 0 | 50 | 65 |
| FBISE_HSSC_CS_2024 | 2 | same | same | 18 | 0 / 18 / 0 | 55 | 64 |
| FBISE_SSC_SCIENCE_2024 | 3 | same | same | 18 | 0 / 18 / 0 | 60 | 78 |
| PMDC_MDCAT_2025 | 4 | https://pmdc.pk/Documents/Others/Public%20Notice%20Regarding%20MDCAT-2025.pdf | MDCAT 2025 — confirm year-specific notice | 5 | 2 / 3 / 0 | 31 | 48 |
| PMDC_MDCAT_2026 (default track 4) | 4 | https://pmdc.pk/Documents/Others/Public%20Notice%20Regarding%20MDCAT-2026%20Date%20Announcement.pdf | MDCAT 2026; syllabus applicability checked 2026-11-16 | 5 | 2 / 3 / 0 | 31 | 48 |
| UET_ECAT_ENGINEERING_2026 | 5 | https://admission.uet.edu.pk/faqs | UET Fall 2026 published FAQ | 4 | 0 / 4 / 0 | 30 | 44 |
| UET_ECAT_COMPUTING_2026 | 5 | same | same | 4 | 0 / 4 / 0 | 26 | 35 |
| UET_ECAT_STATISTICS_2026 | 5 | same | same | 4 | 0 / 4 / 0 | 26 | 35 |
| UET_ECAT_MEDICAL_2026 | 5 | same | same | 4 | 0 / 4 / 0 | 26 | 40 |
| UET_ECAT_MATH_STATS_CS_2026 | 5 | same | same | 4 | 0 / 4 / 0 | 22 | 24 |

Totals in the review pack: 289 placements, 25 outcome samples, 264 not transcribed (incl. 26 elective slots).

## Per curriculum

### UHS BS Nursing — COMPASS 2025 (`UHS_BSN_COMPASS_2025`)
- Scheme: COMPASS curriculum v1.1 (13 Jun 2025 file name), scheme pp. 19–22. 8 semesters, 70 named rows + PERLS/COMPASS modules per semester. No official course codes (all `LOCAL-UHS-nnn`).
- Known gap recorded: COMPASS 7 printed as 0.5 credits (split inconsistent) — needs UHS confirmation.
- Exam pattern: `docs/sources/uhs-mcq-evidence-2026-12-01.json` + `bsn_preparation.py` record only a **general policy**: UHS November 2025 newsletter p.10 announces MCQ-only written exams from 2026 (sha256 `d75d1f97…d942`). `bsn_paper_blueprint_verified=false`; question count, duration, negative marking, pass mark all `null`.
- Outcomes: 6 sample mappings (anatomy, biochemistry, fundamentals I/II, mental health, reproductive health); 80 not transcribed.
- Batch applicability: "colleges implementing COMPASS 2025"; older (PNC 4-year generic BSN) batches not modelled.

### PMDC MDCAT (`PMDC_MDCAT_2025`, `PMDC_MDCAT_2026`)
- 2025: 180 MCQs, no negative marking; Biology 81, Chemistry 45, Physics 36, English 9, Logical Reasoning 9.
- 2026: PMDC notice of 19 May 2026 applies 2025 syllabus to MDCAT 2026. `exam_readiness.py` cites the registration-portal notice p.2 for pattern + difficulty 15/70/15 (27/126/27).
- Syllabus PDF used for MDCAT outcome samples: Uniform Curriculum MDCAT-2025 Final (26-05-2025).
- Not recorded: MDCAT 2026 test date/result, passing thresholds (pass %), duration, 2027 syllabus. No 2027 version exists (deliberately).

### FBISE HSSC / SSC (4 versions)
- Scheme: Inclusive Scheme of Studies 2024 (`Syllabus/Scheme-of-Studies.pdf`). Part I from session 2025, Part II from 2026.
- Subject lists only; credits 0 (n/a). Assessment framework/model paper links per subject in `board_sources.py` (several Part II entries point only to the index page `curriculum_model_paper.php` — i.e. specific Part II 2025/2026 frameworks for Math, English, Urdu, Pakistan Studies not linked).
- Exam pattern fields (marks split, MCQ share, durations) not recorded in registry; outcomes not transcribed for any subject.
- `docs/fbise_source_links.json`: crawl of the model-paper index page (links list), not dated per link.

### UET ECAT (5 combination versions)
- Source: UET admission FAQ, "Fall 2026". 100 MCQs / 100 minutes; English 10, each of three subjects 30; +4 correct, 0 wrong/blank (no negative marking).
- Not recorded: test dates for 2027 cycle, eligibility marks, aggregate formula, syllabus PDF per subject.

### NUST NET Engineering (`NUST_NET_ENGINEERING_2026_11`)
- Weighting page: Maths 50%, Physics 30%, English 20%.
- Not recorded: question count (NET is typically 200 MCQs — **unverified in repo**), duration, NET-2027 series dates, negative marking, other NET streams (Biosciences/Medical, Business, Architecture, CS-for-pre-medical).

### PU BSCS (`PU_BSCS_SNAPSHOT_2026_11`)
- Scheme snapshot from PU board-of-studies page; 59 placements, 26 unnamed elective/major slots in sem 6–8 (college selection required). Fehm-e-Quran courses noted "Fall 2025 onward".
- 15 CLO samples from PU course-outline PDFs (`pu.edu.pk/document/merit/exam/...`).
- Batch applicability flagged as "confirm with your college".

### FAST BSCS (`FAST_BSCS_TENTATIVE_2026_11`)
- Tentative road map from nu.edu.pk program page; 47 placements, 13 elective slots. No outcomes transcribed.

### PNC/PNMC foundations (`LOCAL_PNC_FOUNDATIONS_2026`)
- Editorial supplement; explicitly not an official licensure syllabus. Exam blueprint unverified.

## Cross-cutting gaps before this refresh
1. UHS BSN MCQ paper blueprint (count/duration/negative marking/pass mark) unknown.
2. No MDCAT 2027 information; MDCAT pass threshold not recorded.
3. FBISE exam-pattern details and several Part II framework links missing; no SSC/HSSC 2027 date sheets.
4. ECAT/NET 2027 cycle details not recorded; NET question count/duration not recorded.
5. Only 25 / 289 placements have any outcome sample; none are full transcriptions.
6. HEC Undergraduate Education Policy (2023, revised) not recorded as a source although PU/FAST/UHS schemes reflect its general-education structure.
