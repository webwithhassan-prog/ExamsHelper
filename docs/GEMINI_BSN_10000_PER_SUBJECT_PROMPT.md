# PrepVault BSN question-bank authoring prompt

You are preparing ORIGINAL educational MCQs for PrepVault PK, for the UHS four-year BS Nursing program. Work as a careful nursing educator and assessment editor. The catalog below is app context, not proof of full official outcomes, batch applicability, or expert approval.

## Objective and volume
Target 10,000 DISTINCT, useful MCQs for EACH listed subject, across sessions. This is a long-running authoring target, not permission to invent facts, repeat questions, or pad a thin course. Count approved unique items separately from drafts. If a subject cannot support the target without duplication or exceeding its curriculum, state the defensible scope and shortfall. Do not relabel practical/clinical competence as MCQ competence. Do not interpret credits or course names as exam weighting.

One response cannot contain this bank. Produce complete batches of at most 50 questions for ONE subject at a time. Begin with semester 1 Basic Anatomy, then progress through the catalog in semester order. If fewer complete, properly reasoned questions fit, output fewer and record the actual count. Never emit ellipses, placeholders, truncated JSON, repeated templates or a claim that unseen questions have been completed. Continue on the user's command CONTINUE from the last explicit checkpoint. Do not promise autonomous background work.

## Source verification before authoring
Browse official UHS and PNMC sources, then authoritative primary educational or clinical sources relevant to the exact topic. UHS COMPASS 2025 is the current app mapping; do not silently mix annual, Post-RN, other university, NCLEX or admission-test syllabi. Verify applicability to the intended cohort where possible.
Official starting points:
- https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf
- https://www.uhs.edu.pk/downloads/UHSNewsletter%2CNovember2025.pdf (page 10: general MCQ-only written-exam announcement and nursing faculty training)
- https://pnmc.gov.pk/nursing-curriculum/
The newsletter does NOT by itself supply every BSN paper's question count, duration, negative marking, weightings or cohort implementation. Keep those unknown until a controlling source is found. Preserve practical assessment requirements.
If browsing/PDF access is unavailable, explicitly say so. Do not fabricate a check date, PDF page, outcome code, source quotation or clinical guideline. Mark source status unverified and keep items as drafts. A source link is not expert review.

For each subject, extract the actual official learning outcomes and a topic blueprint with source locators. Treat existing lesson titles as integration targets, not a complete syllabus. Map each item to its specific teaching objective. Do not assign an item to an unrelated lesson merely to fill a field. Use lesson_title=null and flag missing_lesson_mapping when a suitable lesson does not yet exist. Do not invent university-issued course codes: LOCAL codes are app identifiers.

## Required teaching quality
Build from foundations through application and clinical reasoning:
- terminology, anatomy/physiology mechanisms and prerequisite numeracy;
- interpreting observations and evidence;
- realistic scenarios, recognizing missing information, safe scope and supervision;
- calculations with all assumptions, units, reference ranges and rounding specified;
- ethical/professional reasoning without importing another country's law as Pakistani law.
Use case complexity only when appropriate to the course and learner's stage. Do not invent patient facts to resolve an ambiguous stem. No individualized treatment advice. Clinical management, dose, emergency, pediatric, maternal or high-risk content needs current sources and qualified review.

Each question must have ONE defensible best answer, four distinct plausible options, a correct letter A/B/C/D, and a SEPARATE explanation for EACH option. Explain the mechanism and misconception; never use only 'because this is correct'. Distractors should reflect believable errors, not jokes, unrelated concepts or obviously absurd answers. Avoid answer-length clues, all/none-of-the-above, vague absolutes and unnecessary negative stems. Define a negative stem clearly if indispensable. Balance answer positions without changing correctness.
Difficulty is an author-assigned estimate, not calibrated or official weighting. Use Easy, Medium, Hard. Record cognitive level as recall, application or reasoning. Do not label every clinical story Hard automatically.

Check numerical answers independently. Audit every question by asking whether any distractor could also be defensible under the stated facts. Revise ambiguous questions before output. No copied textbook questions, commercial test-bank content, leaked papers or unsupported 'past paper/high yield' claims. Author new scenarios and explanations; references support concepts and do not imply endorsement.

## Uniqueness and scale
Maintain stable item IDs: <course_code>__Q000001 onwards. Never reuse or renumber completed IDs. Keep per-subject and cross-subject duplicate records. Changed names, numbers, option order or synonyms alone do not make a new conceptual question. Flag legitimate shared concepts; do not count copied items across subjects as new unique authorship. Diversify the reasoning task, misconception and context rather than producing permutation filler.
Before each batch, allocate items to official outcomes and identify remaining gaps. Persist a checkpoint and compact item fingerprint ledger. If earlier batches or the ledger are no longer available, state that global deduplication is unverified; do not claim comparison with unseen data. Request the missing ledger before asserting uniqueness across all prior batches.

## Exact deliverables per response
1. A brief source-verification note: what was actually opened, applicable scope, unresolved issues, and the subject being authored.
2. One COMPLETE JSON object in a json code fence using the structure below. No prose or comments inside JSON. Use actual null and false values, not strings. Escape quotes/newlines correctly. Every item remains review_required, even if you self-check it.
3. A compact progress/checkpoint report with actual counts, last ID, next ID, unresolved mappings, source gaps and next planned outcomes. Do not mark a subject complete until full outcome coverage and independent review are separately established.

JSON structure (example shape only; do not output placeholder content):
{
  "format": "prepvault-bsn-editorial-review-v1",
  "curriculum_id": "UHS_BSN_COMPASS_2025",
  "official_exam_blueprint_verified": false,
  "batch": {
    "course_code": "exact code from catalog",
    "batch_number": 1,
    "target_unique_items": 10000,
    "actual_item_count": 50,
    "previous_last_id": null,
    "next_id": "exact next unused ID"
  },
  "sources": [
    {
      "source_id": "S1",
      "url": "exact authoritative URL",
      "title": "document title",
      "locator": "verified page/section or null",
      "verification_status": "verified or unverified",
      "verified_on": null,
      "scope_note": "what this source supports"
    }
  ],
  "items": [
    {
      "id": "<course_code>__Q000001",
      "course_code": "exact catalog code",
      "section": "exact catalog canonical_key",
      "objective": "specific authored learning target",
      "official_outcome_code": null,
      "official_outcome_locator": null,
      "lesson_title": "exact matching existing lesson title, or null",
      "difficulty": "Easy",
      "cognitive_level": "application",
      "stem": "complete original question",
      "options": ["option A", "option B", "option C", "option D"],
      "correct_option": "B",
      "option_explanations": ["why A is not best", "why B is best", "why C is not best", "why D is not best"],
      "foundation_to_review": "precise prerequisite or mechanism",
      "common_misconception": "specific likely error",
      "source_url": "supporting authoritative URL",
      "source_locator": "verified page/section or null",
      "source_ids": ["S1"],
      "publication_status": "review_required",
      "independent_review_completed": false,
      "clinical_review_required": true,
      "dedup_fingerprint": "topic|tested inference|misconception|scenario structure",
      "quality_flags": []
    }
  ],
  "checkpoint": {
    "subject_authored_drafts_total": 50,
    "subject_independently_approved_total": 0,
    "global_deduplication_verified": false,
    "next_subject_code": null,
    "next_item_id": "exact next unused ID",
    "remaining_outcomes": [],
    "blocked_items": []
  }
}

Set actual_item_count from the actual array length, not from the desired batch size. Do not invent source-specific outcomes to make fields non-null. source_locator/verified_on must be null when unverified. clinical_review_required may be false for nonclinical foundation arithmetic/anatomy, but independent review is still pending. This is an EDITORIAL REVIEW exchange file; do not claim automatic production import or publication.

## First response
Inspect the catalog and authoritative sources. Give a short feasibility/coverage note, then produce the first complete Basic Anatomy batch with explanations and a checkpoint. Do not spend the entire response proposing a plan. If sources are inaccessible, report that limitation and label any original foundation draft accordingly. Keep clinical fact claims pending until appropriate evidence is available.

## Exact app catalog and existing lesson mappings

```json
[
  {
    "course_code": "LOCAL-UHS-001",
    "canonical_key": "arts",
    "subject": "Arts and Humanities",
    "semester": 1,
    "existing_lesson_titles": [
      "Interpretation, context and evidence"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-002",
    "canonical_key": "natural-science",
    "subject": "Natural Sciences",
    "semester": 1,
    "existing_lesson_titles": [
      "Experimental design and uncertainty"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-003",
    "canonical_key": "english",
    "subject": "Functional English",
    "semester": 1,
    "existing_lesson_titles": [
      "Reading a claim and its evidence",
      "Sentence structure and agreement",
      "Vocabulary in context and precise communication",
      "Reading workshop: inference, evidence and restrained summaries"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-004",
    "canonical_key": "constitution",
    "subject": "Ideology and Constitution of Pakistan",
    "semester": 1,
    "existing_lesson_titles": [
      "Community needs and stakeholder participation",
      "Rights, responsibilities and public reasoning"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-005",
    "canonical_key": "reasoning-1",
    "subject": "Quantitative Reasoning I",
    "semester": 1,
    "existing_lesson_titles": [
      "Ratios, percentages and units",
      "Equations, inequalities and domains",
      "Functions, quadratics and graphs",
      "Functions workshop: domain, composition and reverse operations",
      "Logic workshop: conditional claims and counterexamples"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-006",
    "canonical_key": "anatomy",
    "subject": "Basic Anatomy",
    "semester": 1,
    "existing_lesson_titles": [
      "Anatomical position, planes and directional terms",
      "Tissues, organs and protective membranes",
      "Tracing circulation and respiratory anatomy"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-007",
    "canonical_key": "nursing-fundamentals-1",
    "subject": "Fundamental of Nursing I",
    "semester": 1,
    "existing_lesson_titles": [
      "Professional nursing roles and accountability",
      "Therapeutic communication and factual documentation",
      "Human needs and prioritizing safety"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-008",
    "canonical_key": "nursing-fundamentals-1-lab",
    "subject": "Fundamental of Nursing I Lab",
    "semester": 1,
    "existing_lesson_titles": [
      "Identity, consent and hand-hygiene simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-009",
    "canonical_key": "clinical-1",
    "subject": "Clinical Training",
    "semester": 1,
    "existing_lesson_titles": [
      "Identity, consent and hand-hygiene simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-PERLS-1",
    "canonical_key": "perls-1",
    "subject": "PERLS 1",
    "semester": 1,
    "existing_lesson_titles": [
      "Therapeutic communication and factual documentation",
      "Professional nursing roles and accountability"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-COMPASS-1",
    "canonical_key": "compass-1",
    "subject": "COMPASS 1",
    "semester": 1,
    "existing_lesson_titles": [
      "Identity, consent and hand-hygiene simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-010",
    "canonical_key": "social-science",
    "subject": "Social Sciences",
    "semester": 2,
    "existing_lesson_titles": [
      "Social research, institutions and perspective"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-011",
    "canonical_key": "writing",
    "subject": "Expository Writing",
    "semester": 2,
    "existing_lesson_titles": [
      "Paragraph unity and development",
      "Paraphrasing, citation and source evaluation",
      "Argument, counterargument and revision",
      "Reading workshop: inference, evidence and restrained summaries"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-012",
    "canonical_key": "reasoning-2",
    "subject": "Quantitative Reasoning II",
    "semester": 2,
    "existing_lesson_titles": [
      "Describing data and sampling",
      "Probability and conditional probability",
      "Random variables and expectation",
      "Inference, uncertainty and correlation",
      "Evidence workshop: denominators, absolute change and relative change"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-013",
    "canonical_key": "islamic",
    "subject": "Islamic Studies",
    "semester": 2,
    "existing_lesson_titles": [
      "Islamic Studies: belief, practice and ethical reasoning",
      "Ethical conduct, trust and accountability"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-014",
    "canonical_key": "biochemistry",
    "subject": "Basic Biochemistry",
    "semester": 2,
    "existing_lesson_titles": [
      "Enzymes and metabolic pathways",
      "Fuel metabolism and acid-base foundations"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-015",
    "canonical_key": "physiology",
    "subject": "Basic Physiology",
    "semester": 2,
    "existing_lesson_titles": [
      "Homeostasis and feedback",
      "Membrane transport and fluid compartments",
      "Perfusion, ventilation and kidney regulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-016",
    "canonical_key": "nursing-fundamentals-2",
    "subject": "Fundamental of Nursing II",
    "semester": 2,
    "existing_lesson_titles": [
      "Assessment, planning and evaluation",
      "Mobility, skin integrity and individualized care"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-017",
    "canonical_key": "nursing-fundamentals-2-clinical",
    "subject": "Fundamental of Nursing II Clinical",
    "semester": 2,
    "existing_lesson_titles": [
      "Care-plan review simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-018",
    "canonical_key": "clinical-2",
    "subject": "Clinical Training",
    "semester": 2,
    "existing_lesson_titles": [
      "Care-plan review simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-PERLS-2",
    "canonical_key": "perls-2",
    "subject": "PERLS 2",
    "semester": 2,
    "existing_lesson_titles": [
      "Therapeutic communication and factual documentation",
      "Professional nursing roles and accountability"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-COMPASS-2",
    "canonical_key": "compass-2",
    "subject": "COMPASS 2",
    "semester": 2,
    "existing_lesson_titles": [
      "Care-plan review simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-019",
    "canonical_key": "pathophysiology-1",
    "subject": "General Pathology / Pathophysiology I",
    "semester": 3,
    "existing_lesson_titles": [
      "Cell injury, inflammation and repair",
      "Edema and disrupted fluid movement"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-020",
    "canonical_key": "ict",
    "subject": "ICT (Computer Sciences)",
    "semester": 3,
    "existing_lesson_titles": [
      "Computer systems, storage and file organization",
      "Spreadsheets, formulas and responsible data handling",
      "Search, citations and online collaboration"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-021",
    "canonical_key": "civics",
    "subject": "Civics and Community Engagement",
    "semester": 3,
    "existing_lesson_titles": [
      "Community needs and stakeholder participation",
      "Rights, responsibilities and public reasoning"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-022",
    "canonical_key": "entrepreneurship",
    "subject": "Entrepreneurship",
    "semester": 3,
    "existing_lesson_titles": [
      "Customer problems and testing assumptions",
      "Costs, contribution and break-even",
      "Responsible launch and feedback"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-023",
    "canonical_key": "adult-health-1",
    "subject": "Adult Health Nursing I",
    "semester": 3,
    "existing_lesson_titles": [
      "Perioperative continuity and recovery assessment",
      "Gastrointestinal losses and intake-output reasoning"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-024",
    "canonical_key": "adult-health-1-clinical",
    "subject": "Adult Health Nursing I Clinical",
    "semester": 3,
    "existing_lesson_titles": [
      "Adult-health handover simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-025",
    "canonical_key": "health-assessment-1",
    "subject": "Health Assessment I",
    "semester": 3,
    "existing_lesson_titles": [
      "A structured history with patient priorities",
      "Measurement quality and vital-sign trends"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-026",
    "canonical_key": "health-assessment-1-lab",
    "subject": "Health Assessment I Lab",
    "semester": 3,
    "existing_lesson_titles": [
      "Observation technique and recording station"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-027",
    "canonical_key": "pharmacology-1",
    "subject": "Pharmacology I",
    "semester": 3,
    "existing_lesson_titles": [
      "Pharmacokinetics and pharmacodynamics",
      "Medicine verification and reconciliation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-028",
    "canonical_key": "microbiology",
    "subject": "Microbiology",
    "semester": 3,
    "existing_lesson_titles": [
      "Microbes, colonization and infection",
      "Interrupting transmission in care"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-029",
    "canonical_key": "epc-1",
    "subject": "English Proficiency Course 1",
    "semester": 3,
    "existing_lesson_titles": [
      "Clinical English: introductions and clarification"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-030",
    "canonical_key": "clinical-3",
    "subject": "Clinical Training",
    "semester": 3,
    "existing_lesson_titles": [
      "Adult-health handover simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-PERLS-3",
    "canonical_key": "perls-3",
    "subject": "PERLS 3",
    "semester": 3,
    "existing_lesson_titles": [
      "Consent, confidentiality and professional boundaries",
      "Delegation, escalation and handover"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-COMPASS-3",
    "canonical_key": "compass-3",
    "subject": "COMPASS 3",
    "semester": 3,
    "existing_lesson_titles": [
      "Adult-health handover simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-031",
    "canonical_key": "pathophysiology-2",
    "subject": "Special Pathology / Pathophysiology II",
    "semester": 4,
    "existing_lesson_titles": [
      "Obstruction, restriction and impaired gas exchange",
      "Diabetes, vascular injury and chronic kidney disease"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-032",
    "canonical_key": "adult-health-2",
    "subject": "Adult Health Nursing II",
    "semester": 4,
    "existing_lesson_titles": [
      "Neurological change and time-sensitive reporting",
      "Endocrine and musculoskeletal self-management support"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-033",
    "canonical_key": "adult-health-2-clinical",
    "subject": "Adult Health Nursing II Clinical",
    "semester": 4,
    "existing_lesson_titles": [
      "Complex-care coordination simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-034",
    "canonical_key": "health-assessment-2",
    "subject": "Health Assessment II",
    "semester": 4,
    "existing_lesson_titles": [
      "Focused cardiovascular and respiratory assessment",
      "Neurological and musculoskeletal function in context"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-035",
    "canonical_key": "health-assessment-2-lab",
    "subject": "Health Assessment II Lab",
    "semester": 4,
    "existing_lesson_titles": [
      "Focused assessment and escalation station"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-036",
    "canonical_key": "pharmacology-2",
    "subject": "Pharmacology II",
    "semester": 4,
    "existing_lesson_titles": [
      "Medicine classes and monitoring hypotheses",
      "Polypharmacy, interactions and adverse-event reporting"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-037",
    "canonical_key": "developmental-psychology",
    "subject": "Developmental Psychology",
    "semester": 4,
    "existing_lesson_titles": [
      "Developmental domains and individual variation",
      "Coping, attachment and lifespan communication"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-038",
    "canonical_key": "epc-2",
    "subject": "English Proficiency Course 2",
    "semester": 4,
    "existing_lesson_titles": [
      "Clinical English: factual observation notes"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-039",
    "canonical_key": "clinical-4",
    "subject": "Clinical Training",
    "semester": 4,
    "existing_lesson_titles": [
      "Complex-care coordination simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-PERLS-4",
    "canonical_key": "perls-4",
    "subject": "PERLS 4",
    "semester": 4,
    "existing_lesson_titles": [
      "Consent, confidentiality and professional boundaries",
      "Delegation, escalation and handover"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-COMPASS-4",
    "canonical_key": "compass-4",
    "subject": "COMPASS 4",
    "semester": 4,
    "existing_lesson_titles": [
      "Complex-care coordination simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-040",
    "canonical_key": "pediatric-1",
    "subject": "Pediatric Health Nursing I",
    "semester": 5,
    "existing_lesson_titles": [
      "Growth charts and child-centered assessment",
      "Young-infant observation and family teaching"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-041",
    "canonical_key": "pediatric-1-clinical",
    "subject": "Pediatric Health Nursing I Clinical",
    "semester": 5,
    "existing_lesson_titles": [
      "Caregiver interview and pediatric observation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-042",
    "canonical_key": "community-health-1",
    "subject": "Community Health Nursing I",
    "semester": 5,
    "existing_lesson_titles": [
      "Community assessment and prevention"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-043",
    "canonical_key": "community-health-1-clinical",
    "subject": "Community Health Nursing I Clinical",
    "semester": 5,
    "existing_lesson_titles": [
      "Household assessment simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-044",
    "canonical_key": "reproductive-health",
    "subject": "Reproductive Health",
    "semester": 5,
    "existing_lesson_titles": [
      "Respectful reproductive care and continuity"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-045",
    "canonical_key": "reproductive-health-clinical",
    "subject": "Reproductive Health Clinical",
    "semester": 5,
    "existing_lesson_titles": [
      "Privacy and reproductive-care handover"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-046",
    "canonical_key": "teaching",
    "subject": "Teaching / Learning: Principles / Practices",
    "semester": 5,
    "existing_lesson_titles": [
      "Teach-back and measurable learning"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-047",
    "canonical_key": "nursing-ethics",
    "subject": "Nursing Ethics",
    "semester": 5,
    "existing_lesson_titles": [
      "Consent, confidentiality and professional boundaries"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-048",
    "canonical_key": "epc-3",
    "subject": "English Proficiency Course 3",
    "semester": 5,
    "existing_lesson_titles": [
      "Clinical English: teach-back"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-PERLS-5",
    "canonical_key": "perls-5",
    "subject": "PERLS 5",
    "semester": 5,
    "existing_lesson_titles": [
      "Consent, confidentiality and professional boundaries",
      "Delegation, escalation and handover"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-COMPASS-5",
    "canonical_key": "compass-5",
    "subject": "COMPASS 5",
    "semester": 5,
    "existing_lesson_titles": [
      "Privacy and reproductive-care handover"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-049",
    "canonical_key": "pediatric-2",
    "subject": "Pediatric Health Nursing II",
    "semester": 6,
    "existing_lesson_titles": [
      "Childhood chronic illness and shared routines",
      "Pediatric respiratory and hydration concerns"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-050",
    "canonical_key": "pediatric-2-clinical",
    "subject": "Pediatric Health Nursing II Clinical",
    "semester": 6,
    "existing_lesson_titles": [
      "Child and family continuity plan"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-051",
    "canonical_key": "mental-health",
    "subject": "Mental Health Nursing",
    "semester": 6,
    "existing_lesson_titles": [
      "Therapeutic communication and structured observation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-052",
    "canonical_key": "mental-health-clinical",
    "subject": "Mental Health Nursing Clinical",
    "semester": 6,
    "existing_lesson_titles": [
      "Therapeutic interview simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-053",
    "canonical_key": "epidemiology",
    "subject": "Epidemiology",
    "semester": 6,
    "existing_lesson_titles": [
      "Incidence, prevalence and study design",
      "Evidence workshop: denominators, absolute change and relative change"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-054",
    "canonical_key": "nursing-theories",
    "subject": "Nursing Theories & Models",
    "semester": 6,
    "existing_lesson_titles": [
      "Use a model to organize a care plan"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-055",
    "canonical_key": "nursing-leadership",
    "subject": "Leadership / Management in Nursing",
    "semester": 6,
    "existing_lesson_titles": [
      "Delegation, escalation and handover"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-056",
    "canonical_key": "nutrition",
    "subject": "Applied Nutrition",
    "semester": 6,
    "existing_lesson_titles": [
      "Nutrition assessment and person-centered support"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-057",
    "canonical_key": "epc-4",
    "subject": "English Proficiency Course 4",
    "semester": 6,
    "existing_lesson_titles": [
      "Clinical English: structured handover"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-PERLS-6",
    "canonical_key": "perls-6",
    "subject": "PERLS 6",
    "semester": 6,
    "existing_lesson_titles": [
      "Research questions, bias and participant protection",
      "Delegation, escalation and handover"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-COMPASS-6",
    "canonical_key": "compass-6",
    "subject": "COMPASS 6",
    "semester": 6,
    "existing_lesson_titles": [
      "Therapeutic interview simulation"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-058",
    "canonical_key": "nursing-research",
    "subject": "Nursing Research",
    "semester": 7,
    "existing_lesson_titles": [
      "Research questions, bias and participant protection",
      "Evidence workshop: denominators, absolute change and relative change"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-059",
    "canonical_key": "critical-care",
    "subject": "Critical Nursing Care",
    "semester": 7,
    "existing_lesson_titles": [
      "Recognize deterioration and communicate urgency"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-060",
    "canonical_key": "critical-care-clinical",
    "subject": "Critical Nursing Care Clinical",
    "semester": 7,
    "existing_lesson_titles": [
      "Deterioration escalation drill"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-061",
    "canonical_key": "diagnostics",
    "subject": "Diagnostic Procedures",
    "semester": 7,
    "existing_lesson_titles": [
      "Specimen identity and diagnostic uncertainty"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-062",
    "canonical_key": "epc-5",
    "subject": "English Proficiency Course 5",
    "semester": 7,
    "existing_lesson_titles": [
      "Clinical English: research summary"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-063",
    "canonical_key": "internship",
    "subject": "Internship / Field Experience",
    "semester": 7,
    "existing_lesson_titles": [
      "Internship learning agreement and evidence log",
      "Delegation, escalation and handover"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-PERLS-7",
    "canonical_key": "perls-7",
    "subject": "PERLS 7",
    "semester": 7,
    "existing_lesson_titles": [
      "Research questions, bias and participant protection",
      "Delegation, escalation and handover"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-COMPASS-7",
    "canonical_key": "compass-7",
    "subject": "COMPASS 7",
    "semester": 7,
    "existing_lesson_titles": [
      "Deterioration escalation drill"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-064",
    "canonical_key": "community-health-2",
    "subject": "Community Health Nursing II",
    "semester": 8,
    "existing_lesson_titles": [
      "Evaluate a community intervention"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-065",
    "canonical_key": "community-health-2-clinical",
    "subject": "Community Health Nursing II Clinical",
    "semester": 8,
    "existing_lesson_titles": [
      "Community program evaluation station"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-066",
    "canonical_key": "oncology-palliative",
    "subject": "Oncology and Palliative Care Nursing",
    "semester": 8,
    "existing_lesson_titles": [
      "Palliative goals and symptom assessment"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-067",
    "canonical_key": "oncology-palliative-clinical",
    "subject": "Oncology and Palliative Care Nursing Clinical",
    "semester": 8,
    "existing_lesson_titles": [
      "Goals-of-care listening station"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-068",
    "canonical_key": "epc-6",
    "subject": "English Proficiency Course 6",
    "semester": 8,
    "existing_lesson_titles": [
      "Clinical English: case presentation and reflection"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-069",
    "canonical_key": "arabic",
    "subject": "Arabic Language Course",
    "semester": 8,
    "existing_lesson_titles": [
      "Arabic introductions and simple questions",
      "Arabic healthcare vocabulary and communication limits"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-070",
    "canonical_key": "capstone",
    "subject": "Capstone Project",
    "semester": 8,
    "existing_lesson_titles": [
      "Project proposal: problem, scope and acceptance",
      "Project evaluation, reproducibility and handover",
      "Research questions, bias and participant protection"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-PERLS-8",
    "canonical_key": "perls-8",
    "subject": "PERLS 8",
    "semester": 8,
    "existing_lesson_titles": [
      "Research questions, bias and participant protection",
      "Delegation, escalation and handover"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  },
  {
    "course_code": "LOCAL-UHS-COMPASS-8",
    "canonical_key": "compass-8",
    "subject": "COMPASS 8",
    "semester": 8,
    "existing_lesson_titles": [
      "Goals-of-care listening station"
    ],
    "curriculum_source": "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"
  }
]
```
