# UHS BSN MCQ preparation — evidence and implementation

## Research conclusion

UHS's own November 2025 newsletter, page 10/14, announces the move to MCQ-only written exams from 2026. The adjacent report describes a workshop for nursing principals and faculty on constructing MCQs. Both columns were visually inspected in the downloaded PDF. This supports developing focused BSN MCQ preparation; it does not establish the exact paper structure for every nursing cohort.

- [Official newsletter, page 10](https://www.uhs.edu.pk/downloads/UHSNewsletter%2CNovember2025.pdf#page=10)
- [Official nursing date sheets](https://datesheets.uhs.edu.pk/category/nursing?all_page=1&tab=all)
- [Older annual nursing regulations](https://www.uhs.edu.pk/downloads/nursingregulations_4year.pdf) contain mixed question formats and must not be used to override the later announcement.

The newsletter also reports a general restoration of passing/attendance thresholds. Those figures are not hardcoded as current BSN course rules: the controlling batch-specific regulations and later notices still need checking. News reports conflict on thresholds; an early newspaper account is not the basis for grading. Searches of official UHS pages and public results did not establish a complete BSN-specific MCQ implementation notice with question counts, duration, negative marking, subject weighting and cohort applicability. These remain explicitly unknown, not zero. Practical competence is not replaced by MCQ performance.

The source PDF is saved in docs/sources/uhs-november-2025.pdf; page render is uhs-november-2025.png. The SHA-256 hash, check date and precise scope are recorded in docs/sources/uhs-mcq-evidence-2026-12-01.json.

## Shipped locally

- `/bsn-mcqs`: authenticated hub with semester and subject filters, live accessible question counts, lesson links, tutor practice, timed practice and the mistake notebook.
- `/api/mcq/bsn-preparation`: read-only inventory, restricted to published UHS COMPASS 2025 nursing subjects and published, accessible questions attached to the correct published lesson. Whitespace/case-equivalent stems are deduplicated within a subject. No answer keys are exposed.
- The practice policy panel links to official evidence and distinguishes the confirmed general policy from an unverified exam blueprint. Timed-practice links carry a visible practice-settings notice.
- A quick-action link makes the hub discoverable. No official-pattern full mock or UHS affiliation is claimed. This hub does not silently map the older annual scheme or all admission cohorts to COMPASS 2025.

The no-paid-entitlement inventory at implementation time contains 150 accessible question entries across 86 courses (29, 26, 25, 17, 13, 15, 12, 13 by semester). Questions reused in different courses are not globally unique. This is far too little to claim comprehensive eight-semester exam preparation; the hub exposes the real counts instead of a marketing estimate.

## Concrete next release priorities

1. Build out one complete course bank at a time, mapping each item to a confirmed outcome and lesson. Use recall, application and reasoning questions with plausible distractors and an explanation for every option. Question volume follows coverage needs, not a claim of official weighting.
2. Have qualified nursing educators review clinical cases, answer keys and distractors; keep unresolved items out of student practice. Recheck mappings against the actual cohort's course outline.
3. Configure official-pattern mocks only after obtaining the controlling BSN notice and satisfying bank depth and academic review. Retain configurable original practice meanwhile.
4. Pilot the concept-to-question-to-mistake-review loop with one consenting class. Review item ambiguity, repeated errors and return usage before expanding to other cohorts.
5. Position the product as **BSN MCQ preparation with explanations and foundation lessons**. Use the existing semester access system; do not advertise guaranteed passes, leaked papers, university approval or an invented number of official questions. No outreach or campaign has been sent.

## Foundation work carried forward

The earlier request to strengthen basics has also been applied: 15 authored foundation layers enrich 124 existing workshop placements, adding 45 unique short-answer checks (372 placements), 124 foundation MCQs and 372 recall cards. Existing lesson text and publication states are preserved; nine clinical placements stay drafts. See FOUNDATION_EXPANSION_2026-11-28.json for the installation backup and FOUNDATION_LESSONS_2026-12-01.md for readable material. Markdown rendering now suppresses raw HTML, including internal comment markers.

## Verification

Backend: 28 passing content/foundation tests, including hub scope, unknown paper-rule fields, deduplication and draft exclusion. Production frontend build passes with the existing large diagram bundle warning. Both browser tests passed on desktop and a 320-pixel phone (logs/bsn-hub-browser.log), covering semester/search filters, practice links, unavailable-question states and horizontal overflow. The phone screenshot was visually inspected. No new clinical bank was published for this feature.
