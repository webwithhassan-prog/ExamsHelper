# Lessons package v2 intake

Nine new lesson drafts (L07-L15), no new questions. Combined with package v1: 15 proposed lessons and 270 question drafts. Targeted wording corrections applied to eight lessons; this is not exhaustive academic approval.

## Mapping validation

All 195 supplied mappings reference saved questions exactly once and resolve to existing lesson files. The package omitted Q171-Q195 because the generator lacked Batch 8; local files supplied those objectives. Added 25 topic-level candidate links without regenerating questions. The combined-proposed-crosswalk.json contains 270 unique question links and 15 existing draft lesson paths. Supplied links and local candidates are distinguished by status. Neither establishes full teaching depth or official outcome coverage.

Candidate depth gaps needing attention include peripheral nerve sheaths (Q188), precapillary regulation and large-vessel wall nutrition (Q190-Q191), and smooth-muscle architecture (Q195). Match against the corrected question explanations before publishing. Older questions retain their original live-catalog mapping fields; this crosswalk is a separate review artifact.

## Corrections and unresolved issues

Removed fixed injection and chest-puncture safety claims, replacing procedural examples with anatomy examples. Corrected skull-joint exceptions, abdominal sheath scope, ilioinguinal entry, pelvic variation, muscle-action exceptions, hilar relationships, ureteral stone overclaims, urethral classification, dermatome simplifications and CN VIII routing. Repeated summary claims were also screened. The audit records selected line and block changes; complete sentence-by-sentence fact verification remains pending.

All source IDs remain package-local. The 46 source records are retained as unverified references with generator statuses preserved separately, rather than merged by label with earlier batches. Do not adopt the manifest's textbook-grade completeness claim, numerical conceptual ceiling or other-course count as verified facts. Official UHS outcome codes, locators and cohort-specific exam blueprint remain unverified.

Resources opened during targeted review:

- [BTS pleural-procedure resource](https://www.brit-thoracic.org.uk/clinical-resources/clinical-statements/pleural-procedures/) — resource landing page, not full guideline verification.
- [ASIA expedited examination resource](https://asia-spinalinjury.org/expedited-isncsci-exam/) — standardized sensory assessment context.
- [University of Leeds cartilage teaching](https://histology.leeds.ac.uk/home/bone/cartilage_types/) — stain-dependent cartilage features.

## Reproduction and state

Run `python scripts/intake/prepare_bsn_anatomy_lessons_v2.py` from backend. Archive member paths and sizes are checked; original ZIP and member bytes/hashes are preserved. No submitted code was executed and no database rows were written. Lessons remain review_required, independent review false. The live lesson-mapping gap remains unchanged: 196 of the 270 questions lack a live catalog mapping.

Next unused question: Q000271. Next unused lesson: L16. No need to resend Batch 8.
