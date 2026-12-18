# PrepVault PK — UHS BSN Basic Anatomy (`LOCAL-UHS-006`) Editorial Review Package v1

This archive is an **editorial review package** (`review_required`, `independent_review_completed: false`) for Semester 1 **Basic Anatomy (`LOCAL-UHS-006`)** under the `UHS_BSN_COMPASS_2025` app mapping. It is **not** production-approved content and does not claim automatic import or official UHS endorsement.

## Package Contents

* `manifest.json` — Machine-readable inventory with exact item counts, ID ranges, validation summaries, deduplication status, and explicit unfinished work.
* `sources/source_registry.json` — Master source registry resolving `S1` through `S46` (covering all Batch 10–11 references plus prior visible `S1`–`S27`). Unverified sources explicitly keep `locator: null` and `verified_on: null`.
* `questions/LOCAL-UHS-006__batch_10__Q000221-Q000245.json` — 25 complete MCQs in `prepvault-bsn-editorial-review-v1` format (regional anatomical spaces, limb nerve plexuses, GI & cutaneous microscopy).
* `questions/LOCAL-UHS-006__batch_11__Q000246-Q000270.json` — 25 complete MCQs in `prepvault-bsn-editorial-review-v1` format (cranial nerve modalities, extraocular muscles, ANS gross layout, brain subregions, spinal tracts, BBB/neuroglia, and specialized musculoskeletal/organ histology).
* `lessons/lesson_mapping.json` — Exact mapping between `Q000221`–`Q000270` and the six detailed lesson files.
* `lessons/L01` through `lessons/L06` — Six detailed Markdown study lessons containing foundations, terminology glossaries, step-by-step explanations, worked examples, common mistakes, and revision summaries.

## Integration Note for Locally Saved Batches 1–9

Per project checkpoint instructions, **Batches 1–9 (`LOCAL-UHS-006__Q000001`–`Q000220`, 220 items)** were already saved locally and were **not** regenerated in this ZIP. Next unused ID after this package is `LOCAL-UHS-006__Q000271`. Before asserting global deduplication across `Q000001`–`Q000270`, reconcile your locally saved Batch 8 ledger (`Q000171`–`Q000195`), which was not visible in the current session.
