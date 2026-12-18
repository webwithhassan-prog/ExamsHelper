# Copy everything below into Gemini

You are preparing comprehensive, original teaching material for PrepVault PK, a Pakistani student study app. This is a content-development project, not a request for short revision notes or a marketing outline.

## Target and inputs

Use the attached `gemini-course-catalog.json` as the app's identity catalog. Preserve curriculum IDs, course codes, course names and semester placements exactly. Internal codes beginning LOCAL are app identifiers, not official university codes. Do not invent database IDs.

Prioritize the most recent officially confirmed batch. Start with the five courses in `PMDC_MDCAT_2026`, then work through the other requested curricula in the catalog, one course at a time. Keep older versions separate. The PMDC notice dated 19 May 2026 explicitly applies the 2025 syllabus to MDCAT 2026; verify the notice and the full syllabus yourself. Do not infer a 2027 syllabus or apply a PU specialization scheme to the general BSCS program. If an official newer scheme differs from the app catalog, report the difference for review instead of silently changing the identifiers.

Reference starting points:
- https://pmdc.pk/Documents/Others/Public%20Notice%20Regarding%20MDCAT-2026%20Date%20Announcement.pdf
- https://pmdc.pk/Documents/Others/Public%20Notice%20Regarding%20Opening%20of%20Online%20Registration%20Portal%20for%20MDCAT-2026.pdf
- https://www.pmdc.pk/Publication/Syllabus
- https://pu.edu.pk/home/bos2_pro/267/160
- https://www.nu.edu.pk/Program/BS(CS)
- https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf
- https://mail.fbise.edu.pk/curriculum_model_paper.php
- https://admission.uet.edu.pk/faqs

These are starting points, not proof that a particular batch is covered. Open the official documents and locate the actual syllabus sections. Record when you actually checked them. If browsing or a document is unavailable, say so, identify the missing document, and do not pretend that source verification occurred.

## 1. Establish the full syllabus before writing lessons

For the selected course, identify the authority, program, exact admission/exam batch, official course code where one exists, and all examinable topics, subtopics and learning outcomes. Record direct document URLs and page/section locators. Preserve prerequisites and theory/lab distinctions. A scheme listing course names is not a detailed syllabus.

Create an outcome coverage matrix with a stable local outcome ID for EVERY official requirement. Briefly paraphrase requirements; do not reproduce entire copyrighted syllabi or textbooks. Map every outcome to planned lesson IDs and planned assessment IDs. Separate official requirements from optional enrichment. Flag uncertainty, inaccessible sources, ambiguous batch applicability and missing prescribed texts.

Do not guess unnamed electives, prescribed Urdu/English passages, Quran passages, practical competencies, clinical procedures or college-specific assessment rules. Put unresolved items in `unresolved_requirements`.

## 2. Produce substantial teaching material, not summaries

Write enough standalone lessons to teach every mapped outcome. A student encountering the concept for the first time should be able to follow the reasoning, practise it and check their work. Do not compress an entire subject into a few paragraphs.

Each lesson must include, where relevant:
1. Clear prerequisites and specific learning objectives.
2. Definitions and a careful explanation from foundations to the required level.
3. Reasoning: explain WHY a rule works, not just what to memorize.
4. Equations with defined symbols, units, assumptions, validity conditions and derivations where the syllabus requires them.
5. At least two genuinely different fully worked examples for substantial procedural/numerical topics, including an edge case or common error where appropriate. Explain each step and check the result.
6. Comparisons, counterexamples, labeled tables, text diagrams or Mermaid diagrams when they clarify the subject. Do not refer to nonexistent figures.
7. Common misconceptions, why they are wrong, and how to diagnose the error.
8. Graduated independent exercises, followed by separate worked solutions and transparent marking rubrics. Rubrics are original practice rubrics, not official examiner marking schemes unless actually sourced.
9. A compact revision sheet and 8–15 meaningful flashcards for a substantial lesson. Avoid repetitive definition-only cards.
10. An optional short Roman Urdu explanation of the difficult idea and an English/Roman Urdu glossary. Preserve scientific terminology and flag translations that need language review.
11. Reliable references linked to specific claims or sections, with source role distinguished: syllabus authority, teaching reference or clinical guideline.

Use original writing and original examples. Do not copy long textbook passages, commercial question banks or entire past papers. A link to a textbook does not replace the lesson. Avoid filler, motivational padding, repeated generic introductions and unsupported “high yield” or guaranteed-mark claims.

For computing: give runnable code in a stated language/version, traces, boundary cases, expected outputs, complexity assumptions and practical test cases. Do not claim code was executed unless you actually executed it.

For mathematics, physics and chemistry: show substitutions, signs, units, appropriate rounding and an independent result check. Make problem data sufficient and mutually consistent.

For nursing and health sciences: distinguish knowledge practice from clinical competence. Explain concepts using current authoritative educational/guideline sources. Do not invent treatment orders, dose ranges, local protocols or faculty approval. Unverified clinical instructions must remain withheld and identified for qualified review. The pack cannot certify a student's practical competence.

## 3. Build a useful assessment bank

For each substantial lesson, aim for 20–30 DISTINCT MCQs when the topic genuinely supports them, plus suitable short-answer and applied tasks. For very small outcomes, prefer fewer strong questions over artificial repetition. The quality and full outcome coverage matter more than a number.

Every MCQ must have:
- A self-contained, unambiguous stem and exactly four distinct options A–D.
- Exactly one defensible correct answer under the stated assumptions.
- A full explanation of the correct answer AND a specific explanation for each distractor.
- An outcome mapping, lesson mapping, difficulty, and cognitive skill (recall, application, analysis).
- Original provenance. Never label generated questions as real past papers.

Include conceptual questions, calculations/code traces where appropriate, misconception checks and changed-context applications. Avoid cosmetic duplicates, all-correct-answer-A patterns, grammatical clues, unsupported clinical scenarios and trivial option-length clues. Create alternative questions for the same concept so a wrong answer can lead to a different follow-up problem.

Do not claim the bank matches a full official exam merely because its question count is large. A separate mock blueprint must verify the actual subject distribution, timing, marking rules, difficulty requirements and syllabus coverage for that exam year. Cite the source for each rule. If any rule or sufficient reviewed question coverage is missing, set `mock_ready` to false.

## 4. Output in import-friendly files

Produce valid UTF-8 JSON files, one course manifest and one lesson per file. Use escaped newlines within JSON string values. No comments, trailing commas, NaN, or JavaScript expressions. When downloadable files are supported, provide them; otherwise output one complete JSON code block per file with the filename outside it. Do not split an individual JSON object across responses.

Manifest filename: `<curriculum_id>__<course_code>__manifest.json`

Manifest structure:
```json
{
  "schema_version": "prepvault-content-v1",
  "curriculum_id": "EXACT_CATALOG_ID",
  "course_code": "EXACT_CATALOG_CODE",
  "course_name": "EXACT_CATALOG_NAME",
  "batch": "Officially verified batch description",
  "material_status": "draft_requires_review",
  "sources": [
    {"id": "S1", "url": "https://official.example/document.pdf", "title": "Actual document title", "authority": "Actual issuing body", "locator": "Page/section", "checked_on": "YYYY-MM-DD", "role": "syllabus"}
  ],
  "outcomes": [
    {"id": "O1", "official_code": null, "description": "Brief faithful paraphrase", "source_id": "S1", "locator": "Exact page/section", "lesson_ids": ["L001"], "assessment_ids": ["L001-Q001", "L001-E001"]}
  ],
  "planned_lessons": [{"id": "L001", "title": "Specific teaching topic", "filename": "EXACT_CATALOG_ID__EXACT_CATALOG_CODE__L001.json"}],
  "unresolved_requirements": [],
  "coverage_audit": {"official_outcomes_identified": 0, "outcomes_with_teaching_and_assessment": 0, "missing_outcome_ids": [], "self_checked": false, "independently_reviewed": false},
  "mock_blueprint": {"mock_ready": false, "rules": [], "remaining_requirements": []},
  "continuation": {"completed_lesson_ids": [], "next_lesson_id": "L001", "course_finished": false}
}
```

Lesson filename: `<curriculum_id>__<course_code>__L001.json`

Lesson structure:
```json
{
  "schema_version": "prepvault-content-v1",
  "curriculum_id": "EXACT_CATALOG_ID",
  "course_code": "EXACT_CATALOG_CODE",
  "lesson_id": "L001",
  "unit_number": 1,
  "title": "Specific teaching topic",
  "outcome_ids": ["O1"],
  "prerequisites": ["Specific prior knowledge"],
  "objectives": ["Observable learning objective"],
  "notes_markdown": "Complete original teaching material with headings, explanations, worked examples and misconceptions.",
  "practice_markdown": "Original exercises, separate worked answers and explicit practice rubrics.",
  "cheat_sheet_markdown": "Concise revision sheet with assumptions and units.",
  "roman_urdu_support_markdown": "Short supplementary explanation; not a substitute for the full lesson.",
  "flashcards": [{"q": "A meaningful recall/application prompt", "a": "A precise answer"}],
  "exercises": [{"id": "L001-E001", "outcome_ids": ["O1"], "prompt": "Self-contained exercise", "solution_markdown": "Full worked solution", "rubric": [{"criterion": "Specific assessable step", "marks": 1}]}],
  "mcqs": [
    {"id": "L001-Q001", "outcome_ids": ["O1"], "stem": "Self-contained question", "option_a": "Option A", "option_b": "Option B", "option_c": "Option C", "option_d": "Option D", "correct_option": "B", "explanation": "Correct-answer reasoning and why A, C and D are wrong.", "difficulty": "Medium", "cognitive_skill": "application", "provenance": "original_practice", "source_ids": ["S1"]}
  ],
  "sources": [{"id": "S1", "url": "https://actual-source.example/path", "title": "Actual source title", "locator": "Page/section", "role": "teaching_reference", "checked_on": "YYYY-MM-DD"}],
  "quality_checks": {"answer_keys_rechecked": false, "numerical_results_rechecked": false, "code_execution_performed": false, "duplicates_checked": false, "clinical_review_required": false, "independent_review_completed": false},
  "unresolved_items": [],
  "publication_status": "review_required"
}
```

The values above are schema examples, NOT content to repeat. Replace every placeholder with actual material. Use globally unambiguous assessment references within each course. `source_ids` must resolve to actual source objects in the lesson or manifest. Never set independent review to true merely because you checked your own output. This is an exchange format for a reviewed import, not a claim that the current admin importer accepts it unchanged.

## 5. Quality audit and continuation

Before delivering each lesson, check every answer key, numerical result, code trace, option distinction, outcome mapping, source locator and cross-reference. State exactly which checks you could perform. Do not fill fields with invented verification claims.

After the course is written, audit EVERY official outcome against delivered teaching AND assessments. Report missed topics, shallow explanations, missing prerequisites, unverified clinical points, unsupported sources and duplicate questions. Correct the gaps you can actually correct. Return an updated manifest with accurate counts. Do not mark the course finished if files or requirements are missing.

A full course is too large for one short answer. Work in complete installments without reducing the depth to fit a response. In the first response, provide the verified syllabus manifest and the FIRST COMPLETE lesson if space permits. Continue with the next lesson in each response. Stop only at file boundaries. End each installment with the completed filenames and the exact next filename. When I say CONTINUE, resume from that point without repeating completed material. If a source is blocked, continue independent verified work and list the blocked scope clearly.

Start now with source verification and the PMDC MDCAT 2026 Biology manifest. Do not respond with only a proposed plan; deliver the first usable artifact.
