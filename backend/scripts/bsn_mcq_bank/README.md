# BSN MCQ bank scripts

These are the tools for building the UHS COMPASS 2025 BSN MCQ bank. The full process, the worker brief template and the review checklist are in [`docs/bsn-mcq-bank/PIPELINE.md`](../../../docs/bsn-mcq-bank/PIPELINE.md).

Run every script from `backend/`:

```
python -I scripts/bsn_mcq_bank/extract_compass_units.py <COMPASS.pdf> ../docs/bsn-mcq-bank/compass_official_units.json
python scripts/bsn_mcq_bank/build_inventory.py            # opens the app DB read-only
python scripts/bsn_mcq_bank/check_unit_draft.py <drafts/unit-NN.json> [30] [50]
python scripts/bsn_mcq_bank/assemble_pack.py ../docs/content-intake/<date>/bsn-<course-code>
python stage_study_pack.py <folder>/pack/bundle.json <new scratch path>.sqlite
```

- Never point `stage_study_pack.py` at `prepvault.db`.
- Imported items always stay `review_required` until a qualified nursing educator approves them.
