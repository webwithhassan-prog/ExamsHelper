# Historical content-intake scripts

One-off scripts that staged the December 2026 BSN anatomy submissions into
`docs/content-intake/2026-12-02/`. They read source files from paths outside
this repository (local attachment and download folders), so most cannot be
rerun on another machine. They are kept for provenance only.

Run from `backend`, for example `python scripts/intake/prepare_bsn_anatomy_bulk.py`.
None of them write to application tables.
