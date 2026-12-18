# Bulk anatomy package intake

50 questions (Q221-Q270) and six lesson drafts preserved. Twelve questions revised; all 50 have validated links to proposed lessons. Seven match existing catalog titles; 43 do not. Across all 270 drafts, 196 lack live lesson mappings. The six proposed lessons do not yet reduce that live-catalog gap. No database writes or publication occurred.

## Checks

Archive paths, sizes and member names checked before extraction; originals and SHA-256 hashes retained. Question counts, IDs, four options/explanations, answer letters, source references, review status, existing lesson titles, lesson files and one proposed lesson link per question validated. No exact stem duplicates against the prior 220 drafts or live database. Fourteen manually identified concept-overlap candidates are recorded in audit.json; semantic uniqueness is not certified.

Batch 8 is present locally. The earlier Q246-Q270 Python fragment is retained as historical evidence and superseded for active intake by the complete package, not counted twice. Its source IDs must not be resolved using this different registry by label alone.

## Editorial findings and remaining work

Revisions cover sciatic division variation, jejunal glands, epithelial turnover, autonomic exceptions, diencephalic regions, BBB support cells, glial-count overstatement, mixed ossification and airway generalizations. Lessons have editorial notes and selected text corrections; exhaustive sentence-by-sentence academic review remains pending. Some long multi-part options and weak distractors need assessment review. Proposed lesson mapping validates file links, not complete official-outcome coverage.

The source registry preserves the generator's claims separately. Only the publisher small/large intestine section was successfully accessed as substantive full-page text in this intake; other submitted verification claims remain unverified. Primary research search excerpts supported removing overclaims, but full-paper review remains pending:

- [Chondrocyte lineage study](https://pubmed.ncbi.nlm.nih.gov/25092332/)
- [Pericyte barrier study](https://www.nature.com/articles/nature09522)
- [Publisher intestine section](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-5-the-small-and-large-intestines)

Do not adopt the manifest's unsupported 800-1,500-question capacity estimate or its other-program count. This archive covers Basic Anatomy only. Exact official UHS outcomes and the cohort-specific exam blueprint remain unverified. Source identifiers are package-local and cannot be used to merge earlier registries blindly.

Reproduce from backend with `python scripts/intake/prepare_bsn_anatomy_bulk.py`. The script stages this specific archive and its editorial revisions, uses read-only database checks and preserves original files. It is not a production importer. Next ID: LOCAL-UHS-006__Q000271.
