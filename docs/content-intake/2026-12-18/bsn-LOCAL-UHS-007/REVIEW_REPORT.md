# Pilot review report: Fundamental of Nursing I (LOCAL-UHS-007)

- Batch: BSN MCQ bank pilot, drafted and reviewed 2026-12-18
- Course outline: UHS COMPASS curriculum v1 (13 June 2025), PDF pp. 72–74. It prints 11 units and a course total of 30 MCQ / 6 SEQ.
- Status: **all 359 items are `review_required`. Nothing is published.** No nursing educator has reviewed them yet.

## How the items were made

- Each unit was drafted by a separate Sonnet worker, 34 items per unit. The worker brief is [`docs/bsn-mcq-bank/briefs/LOCAL-UHS-007.md`](../../../bsn-mcq-bank/briefs/LOCAL-UHS-007.md).
- Every worker ran `check_unit_draft.py` and fixed any errors before handing back.
- The advisor (Opus) then read every item. It checked:
  - the key and each explanation
  - that the distractors are plausible
  - that no item is ambiguous
  - scope for a first-semester student
  - that the item maps to the printed unit topic
  - duplicates within the unit and across units
- Review decisions are in `review/decisions.json`.
- `assemble_pack.py` applied the decisions, built the prepvault-content-v1 pack in `pack/`, and validated it with the `bsn-mcq-bank-v1` profile:
  - 0 errors.
  - Text-similarity check: `review/near_duplicates.json` lists 2 pairs. Both only share the stem "Which statement best defines …", so both items in each pair were kept.
- The pack was staged into a throwaway SQLite DB outside the repo, not the real DB. The output is in `review/stage_result.json`: 11 units and 359 MCQs, all `review_required`.

## Counts per unit

| Unit | Printed title | Printed MCQ/SEQ | Drafted | Rejected | Accepted | Higher-order | Live app lesson |
|---|---|---|---|---|---|---|---|
| I | History of Nursing | 2/0 | 34 | 3 | 31 | 15 (48%) | none |
| II | Role of nurse in health care | 1/1 | 34 | 1 | 33 | 18 (55%) | 4386 (full) |
| III | Goals of nursing and related concepts | 2/1 | 34 | 2 | 32 | 17 (53%) | 4543 (partial) |
| IV | Communication | 3/1 | 34 | 1 | 33 | 22 (67%) | 4387 (full) |
| V | Nursing skills | 6/1 | 34 | 0 | 34 | 23 (68%) | none |
| VI | Skin management | 3/1 | 34 | 3 | 31 | 19 (61%) | none |
| VII | Concept of safety: risk management | 2/0 | 34 | 2 | 32 | 20 (62%) | 4543 (partial) |
| VIII | Concept of Teaching Learning | 2/0 | 34 | 2 | 32 | 21 (66%) | none |
| IX | Oxygenation: Respiratory Function & Cardiovascular | 5/1 | 34 | 0 | 34 | 22 (65%) | none |
| X | Activity and Exercise Pattern | 2/0 | 34 | 0 | 34 | 19 (56%) | none |
| XI | Process of Hospitalization | 2/0 | 34 | 1 | 33 | 21 (64%) | none |
| **Total** | | **30/6** | **374** | **15** | **359** | **217 (60%)** | 4 of 11 units |

- Overall mix: 142 recall, 154 application and 63 analysis.
- The exact per-unit cognitive, difficulty and answer-key spreads are in `pack/validation.json` under `bank_report.units`.
- Every unit is within 30–50 items and at or above the 40% higher-order target.

## Rejected items (15)

| Item | Reason |
|---|---|
| FON1-U01-Q020 | Duplicates Q019: hakims gave care in the Mughal period. |
| FON1-U01-Q025 | Duplicates U03-Q011, the WHO definition of *health*. The brief's wording caused this drift (see gaps). |
| FON1-U01-Q026 | Near-identical scenario to U03-Q013. |
| FON1-U02-Q020 | Third item using the same four career-role options as Q016 and Q017. |
| FON1-U03-Q033 | Repeats Q031: prolonged stress depletes adaptive reserves. |
| FON1-U03-Q034 | Implausible distractors (blood group, eye colour, birth height); the key can be guessed. |
| FON1-U04-Q009 | Tests the same fact as Q006. |
| FON1-U06-Q003 | Implausible distractors; Q002 and Q004 already cover the concept. |
| FON1-U06-Q005 | Same concept and key as Q029: use a draw/slide sheet, don't drag. |
| FON1-U06-Q013 | Weak distractors; the moisture concept is already tested by Q006 and Q027. |
| FON1-U07-Q002 | Duplicates U03-Q001 (Maslow's base). |
| FON1-U07-Q024 | Same concept as Q019: lowest bed position with brakes locked. |
| FON1-U08-Q012 | Same scenario as U04-Q016: interpreter for a Pashto-speaking patient. |
| FON1-U08-Q013 | Same scenario as U03-Q002: relieve pain before teaching. |
| FON1-U11-Q008 | Third version of the Pashto-interpreter scenario. |

**Patterns found:**
- 11 rejections were duplicates, 6 of them across units. Workers cannot see each other's units, so the advisor has to check for cross-unit duplicates.
- 4 rejections had implausible or weak distractors.
- Overall the rejection rate was 4% (15/374).

## Revised items (13)

- **FON1-U02-Q019: content fix.**
  - Problem: the worker's key and explanations were shifted by one option, so the key pointed at "Operating theatre nursing".
  - Fix: the key was changed to C and every explanation was rewritten.
  - This is the one keying error found in the pilot. A self-check cannot catch a key that disagrees with its own explanations, so human review is still needed.
- **FON1-U01-Q006: content fix.** Options B and D tested the same misconception, so D was replaced.
- **11 flag clearances.** For FON1-U01-Q007, Q014, Q015, Q021, Q034; U03-Q014, Q024, Q025, Q031; U06-Q020; U07-Q011:
  - The worker had flagged each item for fact-checking.
  - The content is standard fundamentals-of-nursing textbook material, so the advisor cleared the flag.
  - The educator still reviews these items like all the others.

## What the nursing educator must review

1. **All 359 items.** Nothing here counts as educator approval. Check each item for:
   - clinical accuracy
   - scope for a first-semester student
   - Pakistani practice context
   - wording
2. **7 items keep an open `verify_fact` flag** (all in Unit I history). Check each against a standard nursing-history source or the named body:
   - U01-Q005 and Q006: Rufaida al-Aslamia narrative details
   - U01-Q008: bimaristan features
   - U01-Q019: nursing and health care in the Mughal period
   - U01-Q023: ICN definition wording; check against the ICN source
   - U01-Q031: PNMC functions; check against the current PNMC source
   - U01-Q033: the shift in Pakistan from hospital diploma to BSN
3. **Ward-policy items.** Several items say "follow ward/hospital policy". Confirm the expected answer matches local teaching for:
   - valuables, discharge against medical advice, interpreter use
   - fire response (RACE), students with an infection on a newborn ward
4. **Scope-of-practice wording.** Many correct answers have the student "report to the nurse in charge". Confirm this matches how UHS examiners expect first-semester answers to be framed.

## Gaps and limits

- **The WHO definition of nursing is not covered.** It is a printed Unit I topic. The brief said "WHO definition", and the worker wrote about the definition of health instead; those items were rejected as duplicates. Top up 2–4 items in the next batch.
- **7 of the 11 units have no live app lesson.** The app has only three FON I lessons (4386, 4387, 4543) plus a workshop. Units I, V, VI, VIII, IX, X and XI:
  - carry `missing_live_lesson`
  - cannot be published until a matching lesson exists and passes review
- **The live importer cannot append.** `import_draft_pack` refuses a non-empty subject. To publish these items into the real FON I subject (id 382), it needs an append mode that adds questions to existing units. This pilot did not build it.
- **The educator-facing notes are stubs.** The lesson `notes`, `practice` and `cheat_sheet` fields hold placeholder text, because the bank only covers MCQs. Flashcards and exercises are empty.
- **Printed weights are not a quota.** The printed per-unit MCQ allocations (e.g. Unit V = 6) are UHS paper weights. They are recorded but not used as targets. Every unit is aimed at 30–50 items, as the project goal asks.
