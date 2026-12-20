# BSN MCQ bank pipeline

**Goal:** 30–50 original, reviewed MCQs for every unit of every UHS COMPASS 2025 BSN course. UHS finals become MCQ-only from 2026.

This document describes:
- the repeatable process
- the worker brief template
- the review checklist
- the plan for the remaining courses

The first course through the pipeline was Fundamental of Nursing I (LOCAL-UHS-007). Its results are in [`docs/content-intake/2026-12-18/bsn-LOCAL-UHS-007/REVIEW_REPORT.md`](../content-intake/2026-12-18/bsn-LOCAL-UHS-007/REVIEW_REPORT.md).

## Rules that never change

- **Original content only.**
  - No past papers, leaked papers, or text copied from textbooks or question banks.
  - Workers write from general nursing knowledge, guided by the published course outline.
- **Correct mapping.**
  - Every item maps to one printed COMPASS unit of the correct course.
  - It also maps to a live app lesson only if that lesson genuinely covers the item.
  - The validator enforces both.
- **Full explanations.** Every option has its own explanation, and there is exactly one key among 4 options.
- **Only source-checked content goes live, and it carries a label.** (Owner decision, 20 December 2026.)
  - Every published lesson and MCQ must be checked against a source that was actually opened, with a locator.
  - Students see: "Checked against sources, not yet reviewed by a nursing educator".
  - Medicine doses and emergency care stay hidden until a qualified nurse checks them.
  - Never record or imply educator approval, official UHS weightings, or any UHS affiliation that does not exist.
- **Never write to the real database.** `backend/prepvault.db` is only ever opened read-only, for the inventory. Staging always goes into a new, throwaway SQLite file.

## Roles

| Role | Who | Does |
|---|---|---|
| Advisor | Opus session | Checks the outline, writes the course config and brief, reviews every item, records decisions, assembles, validates, stages and reports |
| Worker | One Sonnet subagent per unit | Drafts 34 items for one unit to the brief and passes the self-check |
| Educator | Qualified nursing educator (human) | Reviews published items, and must clear dose and emergency items before they are shown |

## Tools

All tools are in `backend/scripts/bsn_mcq_bank/`. Run them from `backend/`.

| Tool | Purpose |
|---|---|
| `extract_compass_units.py PDF OUT` | Parses the COMPASS PDF into `docs/bsn-mcq-bank/compass_official_units.json`: courses, printed units and per-unit MCQ/SEQ allocations. Takes about 2 minutes, so run it in the background. |
| `build_inventory.py` | Joins the parsed outline with the app DB (opened read-only) and writes `docs/bsn-mcq-bank/inventory.json` and `INVENTORY.md`. The validator uses the inventory as its unit catalog. |
| `check_unit_draft.py FILE [MIN] [MAX]` | Worker self-check for a `bsn-unit-draft-v1` file. Checks the format, 4 distinct options, one key, every explanation, labels, banned options, duplicate stems and the ≥40% higher-order share. Warns about key-length cues and unbalanced keys. |
| `assemble_pack.py FOLDER` | Applies `review/decisions.json` to `drafts/`. Builds a prepvault-content-v1 pack with `bank_profile: bsn-mcq-bank-v1`, validates it, and writes `pack/` plus `review/rejected.json`, `revised.json` and `near_duplicates.json`. |
| `../validate_study_pack.py` | Runs the bank-profile checks; see "Validator rules" below. |
| `../stage_study_pack.py BUNDLE NEW.sqlite` | Imports the bundle into a new, isolated SQLite DB and prints the result. |

## Per-course steps

1. **Verify the outline on the PDF page.**
   - Open the course's pages in the COMPASS PDF. `compass_page` in `inventory.json` gives the start page.
   - Confirm the unit list and titles.
   - The extractor could not find allocations for some units (`allocation_parse: not_found`); 16 target courses have at least one such unit (see below). Allocations are recorded only and are not quotas, but titles and unit order must be right.
2. **Write the course config:** `docs/content-intake/<date>/bsn-<course-code>/course_config.json`. Copy its shape from the FON I pilot. For each unit, give:
   - sequence, printed label, exact printed title, page, printed MCQ/SEQ
   - `live_unit_id` and `live_unit_fit` (`full`/`partial`), or `null` when no live lesson really fits
   - Get live units from the course's `app_lessons` in `inventory.json`. Only published lessons are accepted.
3. **Write the brief:** `docs/bsn-mcq-bank/briefs/<course-code>.md`, from the template below.
   - Paraphrase each unit's printed topics precisely. Name the exact concept: "the WHO definition of *nursing*", not "the WHO definition".
   - Add boundary notes saying which neighbouring unit owns overlapping topics.
4. **Dispatch the workers:** one Sonnet subagent per unit, 34 items each. Run them in parallel batches of 4–6.
   - Each worker writes `drafts/unit-NN.json` and must pass `check_unit_draft.py` with 0 errors.
   - Drafting 34 items leaves room to reject a few and still keep ≥30.
5. **Advisor review.** Read every item against the checklist below.
   - Record each item's outcome in `review/decisions.json`, under `items`: `accept`, `revise` (with `set` and a reason) or `reject` (with a reason). Add the unit to `reviewed_units`.
   - In the pilot, a small helper merged decision files. Any editor works, as long as the JSON shape matches what `assemble_pack.py` reads.
6. **Top up if needed.** If a unit drops below 30, or a printed topic is not covered, send a worker a short top-up brief. Tell it which topics to cover and which existing stems not to duplicate.
7. **Assemble and validate:** `python scripts/bsn_mcq_bank/assemble_pack.py ../docs/content-intake/<date>/bsn-<code>`.
   - Fix every error.
   - Read `review/near_duplicates.json` and reject any real duplicates.
8. **Stage in isolation:** `python stage_study_pack.py <folder>/pack/bundle.json <scratch>/<code>.sqlite`.
   - The output path must be new and outside the repo.
   - Save the printed result as `review/stage_result.json`.
   - Check that every unit and MCQ is `review_required`.
9. **Write the report:** `REVIEW_REPORT.md` in the course folder, covering:
   - counts per unit
   - every rejection and revision with its reason
   - open `verify_fact` flags
   - live-lesson gaps
   - uncovered printed topics
10. **Queue for the educator.** The course folder, report and pack are the hand-off. Publishing is a separate step: a release file in `backend/app/content_releases/`, gated by `app/seeds/source_checked_releases.py`.

### What publishing will need later

The importer exists; the lessons still have to be written course by course:
- **A live lesson for every unit.** Items with `missing_live_lesson` cannot be published until a reviewed lesson exists for their unit. In FON I, 7 of 11 units have no live lesson.
- **An append importer (built: `app/seeds/source_checked_releases.py`).** `import_draft_pack` only imports into an empty subject. The release importer:
  - adds one new lesson per printed unit with its MCQs, matched by `release_key`, and leaves existing lessons alone
  - dedupes against existing stems
  - publishes only source-checked items with the label, and hides dose, emergency, flagged or unchecked items

## Validator rules (`bank_profile: "bsn-mcq-bank-v1"`)

These checks are added on top of the normal prepvault-content-v1 rules:
- `curriculum_id` must be `UHS_BSN_COMPASS_2025`, and the course must be in the inventory.
- Each lesson's `official_unit` must be a printed unit of that course with a matching title. No unit may be mapped twice.
- A `live_unit_id` must belong to the same course, be published, and have `live_unit_fit` `full` or `partial`. If it is `null`, `missing_live_lesson` must be listed in `unresolved_items`.
- 30–50 MCQs per unit, set by `bank_targets`.
- Every MCQ has 4 options and one key, plus:
  - `option_explanations` for A–D, all non-empty
  - `difficulty` of Easy, Medium or Hard
  - `cognitive_level` of recall, application or analysis
- No "all of the above", "none of the above" or "both of the above" options.
- No duplicate stems within a course, after normalisation (case-folded, with punctuation removed).
- At least 40% of items must be application or analysis, both per unit and per course.

Tests are in `backend/test_bsn_mcq_bank.py`, and `test_e2e.py` runs them.

## Worker brief template

```markdown
# Worker brief: <course name> (<course code>), Unit <N>

You are drafting original MCQs for the PrepVault PK BSN MCQ bank. Every item will be checked against an opened source before any student sees it, and a nursing educator may review it later.

## Scope
- Course: <name> (<code>), semester <s>, UHS COMPASS 2025, PDF p.<page>
- Your unit: Unit <roman> "<exact printed title>"
- Printed topics (paraphrased): <bullet list, naming each concept exactly>
- Out of scope (owned by other units): <boundary notes>
- Learner level: semester <s> BSN student in Pakistan. Set scenarios in Pakistani wards, BHUs and communities, use local names, and keep within student scope (report to the nurse in charge, follow ward policy).

## Output
Write `docs/content-intake/<date>/bsn-<code>/drafts/unit-NN.json`:
{"format":"bsn-unit-draft-v1","course_code":"<code>","official_unit":{"sequence":N,"title":"<exact title>"},
 "items":[{"id":"<PREFIX>-UNN-Q001","topic":"<printed topic>","objective":"<what it tests>",
  "difficulty":"Easy|Medium|Hard","cognitive_level":"recall|application|analysis",
  "stem":"...","options":{"A":"...","B":"...","C":"...","D":"..."},"correct_option":"B",
  "option_explanations":{"A":"why wrong","B":"Correct. why right","C":"...","D":"..."},
  "reference_ids":["S3", ...],"review_flags":[]}]}

## Targets
- 34 items. Cover every printed topic at least twice.
- At least 50% application or analysis. Mix difficulty roughly 30% Easy, 50% Medium, 20% Hard.
- Spread the keys: each of A–D is the key 7–10 times.

## Quality rules
1. Original wording only: no past-paper, textbook or question-bank text.
2. One clearly best answer, defensible from standard fundamentals texts.
3. Distractors are plausible misconceptions from the same topic area, never absurd fillers.
4. Options are similar in length and grammar. Do not make the key the longest option.
5. No "all/none/both of the above". No negatively worded stems unless the NOT is in capitals and necessary.
6. Every explanation says *why*, not just "incorrect".
7. Do not repeat a concept already tested in this unit; test a different angle instead.
8. Stay inside the unit's printed topics.
9. Never claim UHS weighting, educator approval or official status.
10. If a fact depends on a contested or local source, add `"verify_fact: <what to check>"` to review_flags instead of guessing.
11. Allowed reference ids: <list with what each is>. S3 (COMPASS) comes first on every item.

## Before handing back
Run `python scripts/bsn_mcq_bank/check_unit_draft.py <file>` from backend/ and fix every error and warning. Report: item count, mix, key spread, any flags.
```

## Advisor review checklist (every item)

- [ ] **Key correct.** The marked option is the single best answer, and its explanation says so. Check that the explanations line up with their options: the pilot found one item whose explanations were shifted by one option.
- [ ] **Every explanation is accurate** and explains *why*.
- [ ] **Distractors are plausible.** Reject absurd fillers such as blood group or eye colour.
- [ ] **No clues.** The key is not the longest option, has no grammar cue, and does not repeat stem words; the wording is not absolute.
- [ ] **Not ambiguous.** No second defensible answer, and no missing information.
- [ ] **In scope.** The item fits the printed unit topic and the semester level, not a neighbouring unit.
- [ ] **Right for students in Pakistan.** The setting is realistic, and student-scope actions are correct (escalate, follow policy).
- [ ] **No duplicate within the unit or across units.** Watch for recurring scenarios: in the pilot, the "Pashto interpreter" item appeared in 3 units and "relieve pain before teaching" in 2.
- [ ] **Labels honest.** Difficulty and cognitive level match the item; "analysis" really needs comparing or prioritising.
- [ ] **Flags handled.** Clear a `verify_fact` flag only for standard textbook content. Keep it open for anything about local history, the institution or exact wording.
- [ ] **Unit coverage.** After all units: every printed topic is covered (the pilot missed "WHO definition of nursing"). Each unit has ≥30 items and ≥40% higher-order.

## What the pilot taught us

- **Rejection rate:** 15/374 (4%).
  - 11 rejections were duplicates, 6 of them across units, because workers cannot see each other's units.
  - 4 had weak distractors.
  - Brief the workers on the scenarios other units already use, or do a cross-unit pass before review.
- **Brief wording drives coverage.** The brief said "WHO definition", and the worker produced items on the definition of health, duplicating Unit III. Name the exact concept.
- **The self-check cannot catch a misaligned key.** Human review of every item is needed.
- **Workers over-flag.** About 18 `verify_fact` flags were raised and 11 were cleared as standard content. That is the right direction: over-flagging is safer than guessing.
- **Throughput.** One course of 11 units took 11 worker runs and roughly one advisor review session of reading 374 items.

## Plan for the remaining courses

**Size of the work:**
- 43 courses have a printed outline with a theory exam: 345 printed units in total.
- At 34 drafts per unit, that is about 11,700 drafts.
- At the pilot's 96% keep rate, the result is about 11,200 accepted items, and 30 per unit is reached comfortably.

**Not in scope:**
- 19 clinical, lab or internship courses, which are practical assessments.
- 24 courses without an outline (PERLS, COMPASS, English proficiency, capstone, Arabic).
- Both groups are listed in `INVENTORY.md`.

**Order** (semester first, so each cohort's current exams are covered; nursing core courses before general-education courses):

| Wave | Semester | Courses (units) | Units |
|---|---|---|---|
| 0 (done) | 1 | Fundamental of Nursing I (11), the pilot | 11 |
| 1 | 1 | Basic Anatomy (9)†, Natural Sciences (8), Arts and Humanities (5), Ideology and Constitution of Pakistan (6), Functional English (3), Quantitative Reasoning I (3) | 34 |
| 2 | 2 | Fundamental of Nursing II (13), Basic Physiology (7), Basic Biochemistry (10), Social Sciences (9), Islamic Studies (6), Expository Writing (6), Quantitative Reasoning II (3) | 54 |
| 3 | 3 | Adult Health Nursing I (6), Health Assessment I (7), Pharmacology I (5), Microbiology (5), General Pathology I (8), ICT (7), Civics (7), Entrepreneurship (7) | 52 |
| 4 | 4 | Adult Health Nursing II (7), Health Assessment II (7), Pharmacology II (7), Special Pathology II (6), Developmental Psychology (14) | 41 |
| 5 | 5 | Pediatric Health Nursing I (10), Community Health Nursing I (7), Reproductive Health (8), Teaching/Learning (8), Nursing Ethics (8) | 41 |
| 6 | 6 | Pediatric Health Nursing II (10), Mental Health Nursing (15), Epidemiology (10), Nursing Theories & Models (8), Leadership/Management (15), Applied Nutrition (8) | 66 |
| 7 | 7–8 | Nursing Research (12), Critical Nursing Care (3), Diagnostic Procedures (9), Community Health Nursing II (6), Oncology & Palliative Care (16) | 46 |

† Basic Anatomy already has 270 draft items in `docs/content-intake/2026-12-02`. Map those to its 9 COMPASS units and top them up, rather than drafting from scratch.

**Pace:**
- About one course of 8–13 units per advisor session, at 4–6 parallel workers per batch.
- Each wave is about 5–8 sessions, so all 334 remaining units take about 35–45 advisor sessions.
- Educator review is the real bottleneck. At a careful 2 minutes per item, 11k items is about 370 educator hours, so start the educator queue with wave 1 rather than waiting for the whole bank.

**Outlines to check by hand first.** The extractor could not find a per-unit allocation for these courses, so confirm the unit list on the PDF before writing their configs:
- Ideology & Constitution
- Basic Anatomy
- Social Sciences
- Basic Biochemistry
- Fundamental of Nursing II
- General Pathology I
- ICT
- Civics
- Entrepreneurship
- Adult Health Nursing I (5 of 6 units)
- Pharmacology II
- Nursing Ethics
- Pediatric Health Nursing II
- Nursing Research
- Community Health Nursing II (all units)
- Oncology & Palliative Care

**Before any course can be published**, build the append importer and create, or map, a live lesson for each printed unit (see "What publishing will need later").
