# BSN MCQ bank inventory — UHS COMPASS 2025

Generated 2026-12-18 by `backend/scripts/bsn_mcq_bank/build_inventory.py` from the read-only app database and the [COMPASS 2025 curriculum PDF](https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf) (unit outlines extracted to `compass_official_units.json`).

> Published counts are not academic approval. Printed MCQ/SEQ allocations are parsed from the COMPASS text layer and must be checked on the cited page; they are paper-allocation figures printed in the curriculum, not a verified batch exam blueprint. Existing published questions are mapped to app lessons, not to official units, so official-unit gaps assume 0 mapped items.

## Totals

| Measure | Count |
|---|---:|
| Courses in app (`UHS_BSN_COMPASS_2025`) | 86 |
| Theory courses with a printed unit outline (MCQ target) | 43 |
| Clinical / lab / internship courses (no MCQ target) | 19 |
| Courses with no outline located (PERLS, COMPASS modules, English Proficiency, Capstone, Arabic, Clinical Training) | 24 |
| Official COMPASS units in MCQ-target courses | 345 |
| App lessons (all courses) | 149 |
| Published MCQs, all 86 courses | 185 |
| Published MCQs in MCQ-target courses | 130 |
| **Gap to 30 per official unit** | **10350** |
| **Gap to 50 per official unit** | **17250** |
| Gap to 30 per published app lesson (MCQ-target courses) | 2450 |
| Gap to 50 per published app lesson (MCQ-target courses) | 4170 |

**Key finding:** the official outline has far more units than the app has lessons (e.g. Fundamental of Nursing I: 11 printed units, 3 published app lessons). Mapping new items only to existing app lessons would force unrelated topics into the wrong lesson, so the bank maps every item to an official unit and to a live lesson only where one genuinely covers it. Items for units with no live lesson stay unpublishable until a lesson exists (see PIPELINE.md).

## Course summary

| Sem | Code | Course | Class | COMPASS p. | Printed MCQs | Official units | App lessons (pub) | Published MCQs | Gap→30 | Gap→50 |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | LOCAL-UHS-001 | Arts and Humanities | mcq_target | 24 | — | 5 | 1 (1) | 1 | 150 | 250 |
| 1 | LOCAL-UHS-002 | Natural Sciences | mcq_target | 26 | — | 8 | 1 (1) | 1 | 240 | 400 |
| 1 | LOCAL-UHS-003 | Functional English | mcq_target | 30 | — | 3 | 4 (4) | 5 | 90 | 150 |
| 1 | LOCAL-UHS-004 | Ideology and Constitution of Pakistan | mcq_target | 38 | — | 6 | 2 (2) | 2 | 180 | 300 |
| 1 | LOCAL-UHS-005 | Quantitative Reasoning I | mcq_target | 34 | — | 3 | 5 (5) | 9 | 90 | 150 |
| 1 | LOCAL-UHS-006 | Basic Anatomy | mcq_target | 61 | — | 9 | 3 (3) | 8 | 270 | 450 |
| 1 | LOCAL-UHS-007 | Fundamental of Nursing I | mcq_target | 72 | 30 | 11 | 4 (3) | 3 | 330 | 550 |
| 1 | LOCAL-UHS-008 | Fundamental of Nursing I Lab | practical | 75 | — | 0 | 1 (1) | 1 | — | — |
| 1 | LOCAL-UHS-009 | Clinical Training | practical | — | — | 0 | 1 (1) | 1 | — | — |
| 1 | LOCAL-UHS-PERLS-1 | PERLS 1 | no_outline | — | — | 0 | 2 (2) | 2 | — | — |
| 1 | LOCAL-UHS-COMPASS-1 | COMPASS 1 | no_outline | — | — | 0 | 1 (1) | 1 | — | — |
| 2 | LOCAL-UHS-010 | Social Sciences | mcq_target | 28 | — | 9 | 1 (1) | 1 | 270 | 450 |
| 2 | LOCAL-UHS-011 | Expository Writing | mcq_target | 32 | — | 6 | 4 (4) | 5 | 180 | 300 |
| 2 | LOCAL-UHS-012 | Quantitative Reasoning II | mcq_target | 36 | — | 3 | 5 (5) | 11 | 90 | 150 |
| 2 | LOCAL-UHS-013 | Islamic Studies | mcq_target | 40 | — | 6 | 2 (2) | 2 | 180 | 300 |
| 2 | LOCAL-UHS-014 | Basic Biochemistry | mcq_target | 62 | — | 10 | 2 (2) | 7 | 300 | 500 |
| 2 | LOCAL-UHS-015 | Basic Physiology | mcq_target | 64 | — | 7 | 3 (3) | 8 | 210 | 350 |
| 2 | LOCAL-UHS-016 | Fundamental of Nursing II | mcq_target | 76 | 30 | 13 | 3 (2) | 2 | 390 | 650 |
| 2 | LOCAL-UHS-017 | Fundamental of Nursing II Clinical | practical | 80 | — | 0 | 1 (1) | 1 | — | — |
| 2 | LOCAL-UHS-018 | Clinical Training | practical | — | — | 0 | 1 (1) | 1 | — | — |
| 2 | LOCAL-UHS-PERLS-2 | PERLS 2 | no_outline | — | — | 0 | 2 (2) | 2 | — | — |
| 2 | LOCAL-UHS-COMPASS-2 | COMPASS 2 | no_outline | — | — | 0 | 1 (1) | 1 | — | — |
| 3 | LOCAL-UHS-019 | General Pathology / Pathophysiology I | mcq_target | 49 | — | 8 | 2 (2) | 2 | 240 | 400 |
| 3 | LOCAL-UHS-020 | ICT (Computer Sciences) | mcq_target | 42 | — | 7 | 3 (3) | 3 | 210 | 350 |
| 3 | LOCAL-UHS-021 | Civics and Community Engagement | mcq_target | 46 | — | 7 | 2 (2) | 2 | 210 | 350 |
| 3 | LOCAL-UHS-022 | Entrepreneurship | mcq_target | 44 | — | 7 | 3 (3) | 3 | 210 | 350 |
| 3 | LOCAL-UHS-023 | Adult Health Nursing I | mcq_target | 81 | 30 | 6 | 2 (2) | 2 | 180 | 300 |
| 3 | LOCAL-UHS-024 | Adult Health Nursing I Clinical | practical | 84 | — | 0 | 1 (1) | 1 | — | — |
| 3 | LOCAL-UHS-025 | Health Assessment I | mcq_target | 85 | 15 | 7 | 3 (2) | 2 | 210 | 350 |
| 3 | LOCAL-UHS-026 | Health Assessment I Lab | practical | 87 | — | 0 | 1 (1) | 1 | — | — |
| 3 | LOCAL-UHS-027 | Pharmacology I | mcq_target | 88 | 30 | 5 | 2 (2) | 2 | 150 | 250 |
| 3 | LOCAL-UHS-028 | Microbiology | mcq_target | 65 | 15 | 5 | 2 (2) | 2 | 150 | 250 |
| 3 | LOCAL-UHS-029 | English Proficiency Course 1 | no_outline | — | — | 0 | 1 (1) | 1 | — | — |
| 3 | LOCAL-UHS-030 | Clinical Training | practical | — | — | 0 | 1 (1) | 1 | — | — |
| 3 | LOCAL-UHS-PERLS-3 | PERLS 3 | no_outline | — | — | 0 | 2 (2) | 2 | — | — |
| 3 | LOCAL-UHS-COMPASS-3 | COMPASS 3 | no_outline | — | — | 0 | 1 (1) | 1 | — | — |
| 4 | LOCAL-UHS-031 | Special Pathology / Pathophysiology II | mcq_target | 51 | 45 | 6 | 2 (2) | 2 | 180 | 300 |
| 4 | LOCAL-UHS-032 | Adult Health Nursing II | mcq_target | 90 | 60 | 7 | 2 (2) | 2 | 210 | 350 |
| 4 | LOCAL-UHS-033 | Adult Health Nursing II Clinical | practical | 92 | — | 0 | 1 (1) | 1 | — | — |
| 4 | LOCAL-UHS-034 | Health Assessment II | mcq_target | 95 | 15 | 7 | 2 (2) | 2 | 210 | 350 |
| 4 | LOCAL-UHS-035 | Health Assessment II Lab | practical | 97 | — | 0 | 1 (1) | 1 | — | — |
| 4 | LOCAL-UHS-036 | Pharmacology II | mcq_target | 98 | 30 | 7 | 2 (2) | 2 | 210 | 350 |
| 4 | LOCAL-UHS-037 | Developmental Psychology | mcq_target | 53 | 30 | 14 | 2 (2) | 2 | 420 | 700 |
| 4 | LOCAL-UHS-038 | English Proficiency Course 2 | no_outline | — | — | 0 | 1 (1) | 1 | — | — |
| 4 | LOCAL-UHS-039 | Clinical Training | practical | — | — | 0 | 1 (1) | 1 | — | — |
| 4 | LOCAL-UHS-PERLS-4 | PERLS 4 | no_outline | — | — | 0 | 2 (2) | 2 | — | — |
| 4 | LOCAL-UHS-COMPASS-4 | COMPASS 4 | no_outline | — | — | 0 | 1 (1) | 1 | — | — |
| 5 | LOCAL-UHS-040 | Pediatric Health Nursing I | mcq_target | 100 | 30 | 10 | 2 (2) | 2 | 300 | 500 |
| 5 | LOCAL-UHS-041 | Pediatric Health Nursing I Clinical | practical | 104 | — | 0 | 1 (1) | 1 | — | — |
| 5 | LOCAL-UHS-042 | Community Health Nursing I | mcq_target | 105 | 30 | 7 | 2 (1) | 1 | 210 | 350 |
| 5 | LOCAL-UHS-043 | Community Health Nursing I Clinical | practical | 107 | — | 0 | 1 (1) | 1 | — | — |
| 5 | LOCAL-UHS-044 | Reproductive Health | mcq_target | 108 | 30 | 8 | 1 (1) | 1 | 240 | 400 |
| 5 | LOCAL-UHS-045 | Reproductive Health Clinical | practical | 111 | — | 0 | 1 (1) | 1 | — | — |
| 5 | LOCAL-UHS-046 | Teaching / Learning: Principles / Practices | mcq_target | 55 | 45 | 8 | 1 (1) | 1 | 240 | 400 |
| 5 | LOCAL-UHS-047 | Nursing Ethics | mcq_target | 112 | 15 | 8 | 2 (1) | 1 | 240 | 400 |
| 5 | LOCAL-UHS-048 | English Proficiency Course 3 | no_outline | — | — | 0 | 1 (1) | 1 | — | — |
| 5 | LOCAL-UHS-PERLS-5 | PERLS 5 | no_outline | — | — | 0 | 2 (2) | 2 | — | — |
| 5 | LOCAL-UHS-COMPASS-5 | COMPASS 5 | no_outline | — | — | 0 | 1 (1) | 1 | — | — |
| 6 | LOCAL-UHS-049 | Pediatric Health Nursing II | mcq_target | 114 | 30 | 10 | 2 (2) | 2 | 300 | 500 |
| 6 | LOCAL-UHS-050 | Pediatric Health Nursing II Clinical | practical | 117 | — | 0 | 1 (1) | 1 | — | — |
| 6 | LOCAL-UHS-051 | Mental Health Nursing | mcq_target | 118 | 45 | 15 | 1 (1) | 1 | 450 | 750 |
| 6 | LOCAL-UHS-052 | Mental Health Nursing Clinical | practical | 121 | — | 0 | 1 (1) | 1 | — | — |
| 6 | LOCAL-UHS-053 | Epidemiology | mcq_target | 57 | 30 | 10 | 3 (2) | 8 | 300 | 500 |
| 6 | LOCAL-UHS-054 | Nursing Theories & Models | mcq_target | 122 | 30 | 8 | 1 (1) | 1 | 240 | 400 |
| 6 | LOCAL-UHS-055 | Leadership / Management in Nursing | mcq_target | 124 | 30 | 15 | 2 (1) | 1 | 450 | 750 |
| 6 | LOCAL-UHS-056 | Applied Nutrition | mcq_target | 59 | 15 | 8 | 1 (1) | 6 | 240 | 400 |
| 6 | LOCAL-UHS-057 | English Proficiency Course 4 | no_outline | — | — | 0 | 1 (1) | 1 | — | — |
| 6 | LOCAL-UHS-PERLS-6 | PERLS 6 | no_outline | — | — | 0 | 2 (2) | 2 | — | — |
| 6 | LOCAL-UHS-COMPASS-6 | COMPASS 6 | no_outline | — | — | 0 | 1 (1) | 1 | — | — |
| 7 | LOCAL-UHS-058 | Nursing Research | mcq_target | 129 | 45 | 12 | 3 (2) | 8 | 360 | 600 |
| 7 | LOCAL-UHS-059 | Critical Nursing Care | mcq_target | 133 | 60 | 3 | 1 (1) | 1 | 90 | 150 |
| 7 | LOCAL-UHS-060 | Critical Nursing Care Clinical | practical | 135 | — | 0 | 1 (1) | 1 | — | — |
| 7 | LOCAL-UHS-061 | Diagnostic Procedures | mcq_target | 67 | 30 | 9 | 1 (1) | 1 | 270 | 450 |
| 7 | LOCAL-UHS-062 | English Proficiency Course 5 | no_outline | — | — | 0 | 1 (1) | 1 | — | — |
| 7 | LOCAL-UHS-063 | Internship / Field Experience | practical | 148 | — | 0 | 2 (2) | 2 | — | — |
| 7 | LOCAL-UHS-PERLS-7 | PERLS 7 | no_outline | — | — | 0 | 2 (2) | 2 | — | — |
| 7 | LOCAL-UHS-COMPASS-7 | COMPASS 7 | no_outline | — | — | 0 | 1 (1) | 1 | — | — |
| 8 | LOCAL-UHS-064 | Community Health Nursing II | mcq_target | 136 | 30 | 6 | 1 (1) | 1 | 180 | 300 |
| 8 | LOCAL-UHS-065 | Community Health Nursing II Clinical | practical | 138 | — | 0 | 1 (1) | 1 | — | — |
| 8 | LOCAL-UHS-066 | Oncology and Palliative Care Nursing | mcq_target | 141 | 30 | 16 | 1 (1) | 1 | 480 | 800 |
| 8 | LOCAL-UHS-067 | Oncology and Palliative Care Nursing Clinical | practical | 147 | — | 0 | 1 (1) | 1 | — | — |
| 8 | LOCAL-UHS-068 | English Proficiency Course 6 | no_outline | — | — | 0 | 1 (1) | 1 | — | — |
| 8 | LOCAL-UHS-069 | Arabic Language Course | no_outline | — | — | 0 | 2 (2) | 2 | — | — |
| 8 | LOCAL-UHS-070 | Capstone Project | no_outline | — | — | 0 | 3 (3) | 3 | — | — |
| 8 | LOCAL-UHS-PERLS-8 | PERLS 8 | no_outline | — | — | 0 | 2 (2) | 2 | — | — |
| 8 | LOCAL-UHS-COMPASS-8 | COMPASS 8 | no_outline | — | — | 0 | 1 (1) | 1 | — | — |

## Per-course detail (MCQ-target courses)

### S1 LOCAL-UHS-001 — Arts and Humanities

COMPASS heading “BEHAVIOURAL SCIENCES (ARTS & HUMANITIES)”, PDF p. 24; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction to Behavioral Sciences and its importance | 24 | 2/0 | 0 | 30 | 50 |
| Unit II | Life Cycle | 24 | 4/1 | 0 | 30 | 50 |
| Unit III | Biological and Psychological basis of Behavior | 24 | 7/2 | 0 | 30 | 50 |
| Unit IV | Social and Anthropological basis of Behavior | 24 | 7/1 | 0 | 30 | 50 |
| Unit V | Illness and healthcare professional relationship | 24 | 10/2 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Interpretation, context and evidence (4725) | published | 1 | 0 | 29 | 49 |

### S1 LOCAL-UHS-002 — Natural Sciences

COMPASS heading “NATURAL SCIENCES (BIOPHYSICS)”, PDF p. 26; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Essentials of thermodynamics | 26 | 5/1 | 0 | 30 | 50 |
| Unit II | Molecular Transport in living cells | 26 | 3/0.5 | 0 | 30 | 50 |
| Unit III | Methods of studying macromolecules | 26 | 3/1 | 0 | 30 | 50 |
| Unit IV | Interactions of molecules in 3-D space-determining | 26 | 3/0.5 | 0 | 30 | 50 |
| Unit V | Biomolecular Structure | 26 | 5/0.5 | 0 | 30 | 50 |
| Unit VI | Biophysical processes | 26 | 3/1 | 0 | 30 | 50 |
| Unit VII | Physics of ion channels. | 26 | 5/0.5 | 0 | 30 | 50 |
| Unit VIII | Order and disorder in biological systems | 26 | 3/1 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Experimental design and uncertainty (4726) | published | 1 | 0 | 29 | 49 |

### S1 LOCAL-UHS-003 — Functional English

COMPASS heading “FUNCTIONAL ENGLISH”, PDF p. 30; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Foundations of Functional English | 30 | 15/3 | 0 | 30 | 50 |
| Unit II | Comprehension and Analysis | 30 | 15/3 | 0 | 30 | 50 |
| Unit III | Effective Communication | 30 | 15/3 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Reading a claim and its evidence (4533) | published | 1 | 0 | 29 | 49 |
| 2. Sentence structure and agreement (4534) | published | 1 | 0 | 29 | 49 |
| 3. Vocabulary in context and precise communication (4535) | published | 1 | 0 | 29 | 49 |
| 4. Reading workshop: inference, evidence and restrained summaries (5177) | published | 2 | 0 | 28 | 48 |

### S1 LOCAL-UHS-004 — Ideology and Constitution of Pakistan

COMPASS heading “IDEOLOGY AND CONSTITUTION OF PAKISTAN”, PDF p. 38; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction to the Ideology of Pakistan | 38 | 5/1 | 0 | 30 | 50 |
| Unit II | Two-Nation Theory | 38 | 5/1 | 0 | 30 | 50 |
| Unit III | Introduction to the Constitution of Pakistan | 38 | 5/1 | 0 | 30 | 50 |
| Unit IV | Constitution and State Structure | 38 | 5/1 | 0 | 30 | 50 |
| Unit V | Fundamental Rights, Principles of Policy and | 38 | 5/1 | 0 | 30 | 50 |
| Unit VI | Constitutional Amendments | 38 | —/— (not parsed) | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Community needs and stakeholder participation (4536) | published | 1 | 0 | 29 | 49 |
| 2. Rights, responsibilities and public reasoning (4537) | published | 1 | 0 | 29 | 49 |

### S1 LOCAL-UHS-005 — Quantitative Reasoning I

COMPASS heading “QUANTATIVE REASONING (I)”, PDF p. 34; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Numerical Literacy | 34 | 15/3 | 0 | 30 | 50 |
| Unit II | Fundamental Mathematical Concepts | 34 | 15/3 | 0 | 30 | 50 |
| Unit III | Fundamental Statistical Concepts | 34 | 15/3 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Ratios, percentages and units (4538) | published | 1 | 0 | 29 | 49 |
| 2. Equations, inequalities and domains (4539) | published | 2 | 0 | 28 | 48 |
| 3. Functions, quadratics and graphs (4540) | published | 2 | 0 | 28 | 48 |
| 4. Functions workshop: domain, composition and reverse operations (5178) | published | 2 | 0 | 28 | 48 |
| 5. Logic workshop: conditional claims and counterexamples (5179) | published | 2 | 0 | 28 | 48 |

### S1 LOCAL-UHS-006 — Basic Anatomy

COMPASS heading “BASIC ANATOMY”, PDF p. 61; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | General Anatomy: Planes, axes, general body organization & | 61 | 5/1 | 0 | 30 | 50 |
| Unit II | Gross Anatomy of Digestive system: Oral Cavity, pharynx, | 61 | 5/1 | 0 | 30 | 50 |
| Unit III | Gross Anatomy of Urinary system: Kidney, ureter, bladder, | 61 | 3/1 | 0 | 30 | 50 |
| Unit IV | Gross Anatomy of cardiovascular & lymphatic system | 61 | 5/1 | 0 | 30 | 50 |
| Unit V | Gross Anatomy of respiratory system: Nose, paranasal | 61 | 3/1 | 0 | 30 | 50 |
| Unit VI | Gross Anatomy of reproductive system : Male: Testis, | 61 | 5/1 | 0 | 30 | 50 |
| Unit VII | Gross Anatomy of endocrine system: Pituitary, thyroid, | 61 | 4/1 | 0 | 30 | 50 |
| Unit VIII | Gross Anatomy of Nervous system & sensory organs | 61 | 5/1 | 0 | 30 | 50 |
| Unit IX | Histology of cells, tissues, epithelium & connective tissue 5 | 61 | —/— (not parsed) | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Anatomical position, planes and directional terms (4385) | published | 6 | 0 | 24 | 44 |
| 2. Tissues, organs and protective membranes (4541) | published | 1 | 0 | 29 | 49 |
| 3. Tracing circulation and respiratory anatomy (4542) | published | 1 | 0 | 29 | 49 |

### S1 LOCAL-UHS-007 — Fundamental of Nursing I

COMPASS heading “FUNDAMENTAL OF NURSING-I”, PDF p. 72; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | History of Nursing | 72 | 2/0 | 0 | 30 | 50 |
| Unit II | Role of nurse in health care | 72 | 1/1 | 0 | 30 | 50 |
| Unit III | Goals of nursing and related concepts | 72 | 2/1 | 0 | 30 | 50 |
| Unit IV | Communication | 72 | 3/1 | 0 | 30 | 50 |
| Unit V | Nursing skills | 73 | 6/1 | 0 | 30 | 50 |
| Unit VI | Skin management | 73 | 3/1 | 0 | 30 | 50 |
| Unit VII | Concept of safety: risk management | 73 | 2/0 | 0 | 30 | 50 |
| Unit VIII | Concept of Teaching Learning | 73 | 2/0 | 0 | 30 | 50 |
| Unit IX | Oxygenation: Respiratory Function & Cardiovascular | 73 | 5/1 | 0 | 30 | 50 |
| Unit X | Activity and Exercise Pattern | 74 | 2/0 | 0 | 30 | 50 |
| Unit XI | Process of Hospitalization | 74 | 2/0 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Professional nursing roles and accountability (4386) | published | 1 | 0 | 29 | 49 |
| 2. Therapeutic communication and factual documentation (4387) | published | 1 | 5 | 29 | 49 |
| 3. Human needs and prioritizing safety (4543) | published | 1 | 0 | 29 | 49 |
| 4. Nursing case workshop: observation, escalation and closed-loop communication (5180) | review_required | 0 | 2 | 30 | 50 |

### S2 LOCAL-UHS-010 — Social Sciences

COMPASS heading “MEDICAL SOCIOLOGY (SOCIAL SCIENCES)”, PDF p. 28; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Evolution of Health and Healing | 28 | —/— (not parsed) | 0 | 30 | 50 |
| Unit II | Body, Mind, Illness, and Environment | 28 | 5/1 | 0 | 30 | 50 |
| Unit III | Theories, Research, and Debates of Medical Sociology | 28 | —/— (not parsed) | 0 | 30 | 50 |
| Unit IV | Social, Environmental, and Occupational Factors in | 28 | 5/1 | 0 | 30 | 50 |
| Unit V | The meaning of Health and Illness from the Patient’s | 28 | —/— (not parsed) | 0 | 30 | 50 |
| Unit VI | Historical Transformation of health Professions and | 28 | 5/1 | 0 | 30 | 50 |
| Unit VII | Social and Cultural Factors Surrounding the Creation | 28 | —/— (not parsed) | 0 | 30 | 50 |
| Unit VIII | Disparities in Health, Access to Healthcare, and the | 28 | 8/2 | 0 | 30 | 50 |
| Unit IX | Organizational and ethical issues in medicine including | 29 | 7/1 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Social research, institutions and perspective (4729) | published | 1 | 0 | 29 | 49 |

### S2 LOCAL-UHS-011 — Expository Writing

COMPASS heading “EXPOSITORY WRITING”, PDF p. 32; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction to Expository Writing | 32 | 5/1 | 0 | 30 | 50 |
| Unit II | The Writing Process | 32 | 5/1 | 0 | 30 | 50 |
| Unit III | Essay Organization and Structure | 32 | 5/1 | 0 | 30 | 50 |
| Unit IV | Different Types of Expository Writing | 32 | 10/2 | 0 | 30 | 50 |
| Unit V | Writing for Specific Purposes and Audiences | 32 | 10/2 | 0 | 30 | 50 |
| Unit VI | Ethical Considerations | 33 | 10/2 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Paragraph unity and development (4544) | published | 1 | 0 | 29 | 49 |
| 2. Paraphrasing, citation and source evaluation (4545) | published | 1 | 0 | 29 | 49 |
| 3. Argument, counterargument and revision (4546) | published | 1 | 0 | 29 | 49 |
| 4. Reading workshop: inference, evidence and restrained summaries (5181) | published | 2 | 0 | 28 | 48 |

### S2 LOCAL-UHS-012 — Quantitative Reasoning II

COMPASS heading “QUANTATIVE REASONING (II)”, PDF p. 36; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Logic, Logical and Critical Reasoning | 36 | 15/3 | 0 | 30 | 50 |
| Unit II | Mathematical Modelling and Analyses | 36 | 15/3 | 0 | 30 | 50 |
| Unit III | Statistical Modeling and Analyses | 36 | 15/3 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Describing data and sampling (4547) | published | 1 | 0 | 29 | 49 |
| 2. Probability and conditional probability (4548) | published | 1 | 0 | 29 | 49 |
| 3. Random variables and expectation (4549) | published | 1 | 0 | 29 | 49 |
| 4. Inference, uncertainty and correlation (4550) | published | 1 | 0 | 29 | 49 |
| 5. Evidence workshop: denominators, absolute change and relative change (5182) | published | 7 | 0 | 23 | 43 |

### S2 LOCAL-UHS-013 — Islamic Studies

COMPASS heading “ISLAMIC STUDIES”, PDF p. 40; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction to Islam | 40 | 5/1 | 0 | 30 | 50 |
| Unit II | Sirah of the Holy Prophet (Peace Be Upon Him) as Uswa- | 40 | 5/1 | 0 | 30 | 50 |
| Unit III | Islamic History and Civilization | 40 | 5/1 | 0 | 30 | 50 |
| Unit IV | Islamic Jurisprudence (Fiqh) | 40 | 5/1 | 0 | 30 | 50 |
| Unit V | Family and Society in Islam | 40 | 5/1 | 0 | 30 | 50 |
| Unit VI | Islam and the Modern World | 40 | 5/1 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Islamic Studies: belief, practice and ethical reasoning (4730) | published | 1 | 0 | 29 | 49 |
| 2. Ethical conduct, trust and accountability (4731) | published | 1 | 0 | 29 | 49 |

### S2 LOCAL-UHS-014 — Basic Biochemistry

COMPASS heading “BASIC BIOCHEMISTRY”, PDF p. 62; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction | 62 | 5/1 | 0 | 30 | 50 |
| Unit II | Carbohydrate metabolism | 62 | 5/1 | 0 | 30 | 50 |
| Unit III | Dietary lipid metabolism | 62 | 5/1 | 0 | 30 | 50 |
| Unit IV | Proteins | 62 | 5/1 | 0 | 30 | 50 |
| Unit V | Protein Metabolism | 62 | 5/1 | 0 | 30 | 50 |
| Unit VI | Vitamins, nutrition, obesity and diabetes mellitus | 62 | 4/1 | 0 | 30 | 50 |
| Unit VII | Enzymes | 62 | —/— (not parsed) | 0 | 30 | 50 |
| Unit VIII | Fibrous proteins | 62 | 4/1 | 0 | 30 | 50 |
| Unit IX | Cell | 62 | 5/1 | 0 | 30 | 50 |
| Unit X | DNA and RNA | 63 | 7/1 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Enzymes and metabolic pathways (4551) | published | 6 | 0 | 24 | 44 |
| 2. Fuel metabolism and acid-base foundations (4552) | published | 1 | 0 | 29 | 49 |

### S2 LOCAL-UHS-015 — Basic Physiology

COMPASS heading “BASIC PHYSIOLOGY”, PDF p. 64; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Digestion and absorption of macromolecules | 64 | 5/1 | 0 | 30 | 50 |
| Unit II | Hormones (introduction, classification, mechanism of | 64 | 9/2 | 0 | 30 | 50 |
| Unit III | Blood (composition, characteristics, functions, | 64 | 9/2 | 0 | 30 | 50 |
| Unit IV | Respiration (structure and functions of lungs, transport | 64 | 6/1 | 0 | 30 | 50 |
| Unit V | Specialized tissue: muscle | 64 | 6/1 | 0 | 30 | 50 |
| Unit VI | Specialized tissue: kidney structure and functions, acid | 64 | 5/1 | 0 | 30 | 50 |
| Unit VII | Specialized tissue: liver (structure and functions) | 64 | 5/1 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Homeostasis and feedback (4388) | published | 6 | 0 | 24 | 44 |
| 2. Membrane transport and fluid compartments (4553) | published | 1 | 0 | 29 | 49 |
| 3. Perfusion, ventilation and kidney regulation (4554) | published | 1 | 0 | 29 | 49 |

### S2 LOCAL-UHS-016 — Fundamental of Nursing II

COMPASS heading “FUNDAMENTAL OF NURSING-II”, PDF p. 76; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Nursing Process | 76 | 6/1 | 0 | 30 | 50 |
| Unit II | Concept of Value Belief | 77 | 2/0 | 0 | 30 | 50 |
| Unit III | Self-Concept and Self Perception | 77 | 2/0 | 0 | 30 | 50 |
| Unit IV | Concept of Pain (Different Therapies) | 77 | 2/1 | 0 | 30 | 50 |
| Unit V | Concept of Nutrition and Dietary | 77 | 2/1 | 0 | 30 | 50 |
| Unit VI | Concept of Elimination | 78 | 2/1 | 0 | 30 | 50 |
| Unit VII | Concept of Sleep | 78 | 2/1 | 0 | 30 | 50 |
| Unit VIII | Human Reponses to Illness | 78 | 2/0 | 0 | 30 | 50 |
| Unit IX | Concept of Sexuality | 78 | 2/0 | 0 | 30 | 50 |
| Unit X | Concept of Loss & Grieving and Death and Dying | 78 | 2/0 | 0 | 30 | 50 |
| Unit XI | Concept of Stress & Coping | 79 | —/— (not parsed) | 0 | 30 | 50 |
| Unit XII | Oral Medication | 79 | 2/0 | 0 | 30 | 50 |
| Unit XIII | Parenteral Medication | 79 | 2/0 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Assessment, planning and evaluation (4389) | published | 1 | 0 | 29 | 49 |
| 2. Mobility, skin integrity and individualized care (4555) | published | 1 | 0 | 29 | 49 |
| 3. Nursing case workshop: observation, escalation and closed-loop communication (5183) | review_required | 0 | 2 | 30 | 50 |

### S3 LOCAL-UHS-019 — General Pathology / Pathophysiology I

COMPASS heading “GENERAL PATHOLOGY”, PDF p. 49; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Cellular response to stress and toxic insults | 49 | 5/1.5 | 0 | 30 | 50 |
| Unit II | Inflammation and Repair | 49 | 8/2 | 0 | 30 | 50 |
| Unit III | Hemodynamic Disorders, Thromboembolic Disease, and | 49 | 5/1 | 0 | 30 | 50 |
| Unit IV | Diseases of the Immune System | 49 | 5/1 | 0 | 30 | 50 |
| Unit V | Neoplasia | 49 | 8/2 | 0 | 30 | 50 |
| Unit VI | Infectious Diseases | 49 | —/— (not parsed) | 0 | 30 | 50 |
| Unit VII | Environmental and Nutritional Diseases | 49 | 5/0.5 | 0 | 30 | 50 |
| Unit VIII | Miscellaneous topics | 49 | 5/0.5 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Cell injury, inflammation and repair (4556) | published | 1 | 0 | 29 | 49 |
| 2. Edema and disrupted fluid movement (4557) | published | 1 | 0 | 29 | 49 |

### S3 LOCAL-UHS-020 — ICT (Computer Sciences)

COMPASS heading “TECHNOLOGIES (ICT)”, PDF p. 42; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction to Information  a n d Communication | 42 | 5/1 | 0 | 30 | 50 |
| Unit II | Basic ICT Productivity Tools | 42 | 10/2 | 0 | 30 | 50 |
| Unit III | ICT in Education | 42 | —/— (not parsed) | 0 | 30 | 50 |
| Unit IV | ICT in Health and Well-being | 42 | 5/1 | 0 | 30 | 50 |
| Unit V | ICT in Personal Finance and Shopping | 43 | —/— (not parsed) | 0 | 30 | 50 |
| Unit VI | Digital Citizenship and Online Etiquette | 43 | 5/1 | 0 | 30 | 50 |
| Unit VII | Ethical Considerations in Use of ICT Platforms | 43 | 5/1 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Computer systems, storage and file organization (4558) | published | 1 | 0 | 29 | 49 |
| 2. Spreadsheets, formulas and responsible data handling (4559) | published | 1 | 0 | 29 | 49 |
| 3. Search, citations and online collaboration (4560) | published | 1 | 0 | 29 | 49 |

### S3 LOCAL-UHS-021 — Civics and Community Engagement

COMPASS heading “CIVICS AND COMMUNITY ENGAGEMENT”, PDF p. 46; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Civics and Citizenship | 46 | —/— (not parsed) | 0 | 30 | 50 |
| Unit II | State, Government and Civil Society | 46 | 5/1 | 0 | 30 | 50 |
| Unit III | Rights and Responsibilities | 46 | 5/1 | 0 | 30 | 50 |
| Unit IV | Community Engagement | 46 | 5/1 | 0 | 30 | 50 |
| Unit V | Advocacy and Activism | 46 | 5/1 | 0 | 30 | 50 |
| Unit VI | Digital Citizenship and Technology | 46 | 5/1 | 0 | 30 | 50 |
| Unit VII | Diversity, Inclusion and Social Justice | 46 | 5/1 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Community needs and stakeholder participation (4561) | published | 1 | 0 | 29 | 49 |
| 2. Rights, responsibilities and public reasoning (4562) | published | 1 | 0 | 29 | 49 |

### S3 LOCAL-UHS-022 — Entrepreneurship

COMPASS heading “ENTERPRENUERSHIP”, PDF p. 44; printed course MCQ total —.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction to Entrepreneurship | 44 | 5/1 | 0 | 30 | 50 |
| Unit II | Entrepreneurial Skills | 44 | 5/1 | 0 | 30 | 50 |
| Unit III | Opportunity Recognition and Idea Generation | 44 | —/— (not parsed) | 0 | 30 | 50 |
| Unit IV | Marketing and Sales | 44 | 5/1 | 0 | 30 | 50 |
| Unit V | Financial Literacy | 44 | 5/1 | 0 | 30 | 50 |
| Unit VI | Team Building for Startups | 44 | 5/1 | 0 | 30 | 50 |
| Unit VII | Regulatory Requirements to Establish Enterprises in | 44 | 5/1 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Customer problems and testing assumptions (4563) | published | 1 | 0 | 29 | 49 |
| 2. Costs, contribution and break-even (4564) | published | 1 | 0 | 29 | 49 |
| 3. Responsible launch and feedback (4565) | published | 1 | 0 | 29 | 49 |

### S3 LOCAL-UHS-023 — Adult Health Nursing I

COMPASS heading “ADULT HEALTH NURSING-I”, PDF p. 81; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Gastrointestinal Tract | 81 | —/— (not parsed) | 0 | 30 | 50 |
| Unit II | Fluid, Electrolyte, and Acid Base Balance & | 82 | —/— (not parsed) | 0 | 30 | 50 |
| Unit III | Genitourinary Tract Disorders | 82 | —/— (not parsed) | 0 | 30 | 50 |
| Unit IV | Reproductive Disorders | 82 | —/— (not parsed) | 0 | 30 | 50 |
| Unit V | Hematology Disorders | 83 | 4/0 | 0 | 30 | 50 |
| Unit VI | Immunological Disorders | 83 | —/— (not parsed) | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Perioperative continuity and recovery assessment (4566) | published | 1 | 0 | 29 | 49 |
| 2. Gastrointestinal losses and intake-output reasoning (4567) | published | 1 | 0 | 29 | 49 |

### S3 LOCAL-UHS-025 — Health Assessment I

COMPASS heading “HEALTH ASSESSMENT-I”, PDF p. 85; printed course MCQ total 15.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction to Health Assessment Concepts | 85 | 1/0 | 0 | 30 | 50 |
| Unit II | Interviewing Skills and Health History | 85 | 2/1 | 0 | 30 | 50 |
| Unit III | Introduction to Physical Examination (PE) and the | 85 | 3/1 | 0 | 30 | 50 |
| Unit IV | Assessment of the Skin, Head & Neck | 85 | 3/0 | 0 | 30 | 50 |
| Unit V | Assessment of Nose, Mouth & Pharynx | 86 | 2/0 | 0 | 30 | 50 |
| Unit VI | Assessment of the Abdomen, Anus & Rectum | 86 | 2/1 | 0 | 30 | 50 |
| Unit VII | Assessment of the Breast, Axilla & Genitalia | 86 | 2/0 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. A structured history with patient priorities (4568) | published | 1 | 0 | 29 | 49 |
| 2. Measurement quality and vital-sign trends (4569) | published | 1 | 5 | 29 | 49 |
| 3. Nursing case workshop: observation, escalation and closed-loop communication (5184) | review_required | 0 | 2 | 30 | 50 |

### S3 LOCAL-UHS-027 — Pharmacology I

COMPASS heading “PHARMACOLOGY-I”, PDF p. 88; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction to Pharmacology | 88 | 6/1 | 0 | 30 | 50 |
| Unit II | Drugs used to prevent and treat infection | 88 | 6/2 | 0 | 30 | 50 |
| Unit III | Drugs Affecting the Gastrointestinal System | 88 | 6/1 | 0 | 30 | 50 |
| Unit IV | Drugs Affecting Hematology System | 89 | 6/1 | 0 | 30 | 50 |
| Unit V | Anti-Neoplastic-Drugs | 89 | 6/1 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Pharmacokinetics and pharmacodynamics (4570) | published | 1 | 0 | 29 | 49 |
| 2. Medicine verification and reconciliation (4571) | published | 1 | 5 | 29 | 49 |

### S3 LOCAL-UHS-028 — Microbiology

COMPASS heading “MICROBIOLOGY”, PDF p. 65; printed course MCQ total 15.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction to Microbiology | 65 | 2/0 | 0 | 30 | 50 |
| Unit II | Control of Microorganisms | 65 | 3/1 | 0 | 30 | 50 |
| Unit III | Defense Mechanisms of the body | 65 | 3/1 | 0 | 30 | 50 |
| Unit IV | Human and Microbial Interaction | 65 | 4/1 | 0 | 30 | 50 |
| Unit V | Microbiology in Every Day Life | 66 | 3/0 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Microbes, colonization and infection (4572) | published | 1 | 0 | 29 | 49 |
| 2. Interrupting transmission in care (4573) | published | 1 | 5 | 29 | 49 |

### S4 LOCAL-UHS-031 — Special Pathology / Pathophysiology II

COMPASS heading “SPECIAL PATHOLOGY/ PATHOPHYSIOLOGY II”, PDF p. 51; printed course MCQ total 45.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Genetic Disorders | 51 | 8/1 | 0 | 30 | 50 |
| Unit II | Endocrine & Metabolic Disorders | 51 | 10/2 | 0 | 30 | 50 |
| Unit III | Disorders of Neurological system | 51 | 10/2 | 0 | 30 | 50 |
| Unit IV | Disorder of Special Senses (Eye & ear) | 51 | 4/1 | 0 | 30 | 50 |
| Unit V | Disorder of Cardiovascular system | 51 | 8/2 | 0 | 30 | 50 |
| Unit VI | Alteration in Musculoskeletal support and movement | 52 | 5/1 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Obstruction, restriction and impaired gas exchange (4574) | published | 1 | 0 | 29 | 49 |
| 2. Diabetes, vascular injury and chronic kidney disease (4575) | published | 1 | 0 | 29 | 49 |

### S4 LOCAL-UHS-032 — Adult Health Nursing II

COMPASS heading “ADULT HEALTH NURSING-II”, PDF p. 90; printed course MCQ total 60.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Orthopedic Nursing | 90 | 8/1 | 0 | 30 | 50 |
| Unit II | Endocrine Nursing | 90 | 12/2 | 0 | 30 | 50 |
| Unit III | Neurological Nursing | 90 | 12/3 | 0 | 30 | 50 |
| Unit IV | Cardiovascular Disorders | 90 | 10/2 | 0 | 30 | 50 |
| Unit V | Pulmonary Nursing | 91 | 10/2 | 0 | 30 | 50 |
| Unit VI | Eye and ENT Nursing | 91 | 4/1 | 0 | 30 | 50 |
| Unit VII | Burns | 91 | 4/1 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Neurological change and time-sensitive reporting (4576) | published | 1 | 0 | 29 | 49 |
| 2. Endocrine and musculoskeletal self-management support (4577) | published | 1 | 0 | 29 | 49 |

### S4 LOCAL-UHS-034 — Health Assessment II

COMPASS heading “HEALTH ASSESSMENT II”, PDF p. 95; printed course MCQ total 15.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Assessment of the Peripheral Vascular and Musculoskeletal | 95 | 2/0 | 0 | 30 | 50 |
| Unit II | Assessment of the Mental Status and Sensory Neuro System | 95 | 2/0 | 0 | 30 | 50 |
| Unit III | Assessment of Cardio Vascular System | 95 | 2/1 | 0 | 30 | 50 |
| Unit IV | Assessment of Thorax and Lungs | 95 | 2/1 | 0 | 30 | 50 |
| Unit V | Assessment of the Eyes, & Ears | 96 | 4/0 | 0 | 30 | 50 |
| Unit VI | Assessment of an Elderly Client | 96 | 1/0 | 0 | 30 | 50 |
| Unit VII | Assessment of Pediatric Client | 96 | 2/1 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Focused cardiovascular and respiratory assessment (4578) | published | 1 | 0 | 29 | 49 |
| 2. Neurological and musculoskeletal function in context (4579) | published | 1 | 0 | 29 | 49 |

### S4 LOCAL-UHS-036 — Pharmacology II

COMPASS heading “PHARMACOLOGY II”, PDF p. 98; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Drugs used in Endocrine Disorders | 98 | 4/1 | 0 | 30 | 50 |
| Unit II | Drugs used for Nervous System Disorders | 98 | 5/1 | 0 | 30 | 50 |
| Unit III | Drugs used for Autonomic Nervous System Disorders | 98 | 4/1 | 0 | 30 | 50 |
| Unit IV | Drugs Affecting Parasympathetic Nervous System | 98 | 4/1 | 0 | 30 | 50 |
| Unit V | Drugs Affecting the Cardio-Vascular System | 98 | —/— (not parsed) | 0 | 30 | 50 |
| Unit VI | Drugs Affecting the Respiratory System | 99 | 4/1 | 0 | 30 | 50 |
| Unit VII | Drugs used in Ophthalmic/ENT Disorders | 99 | 4/0 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Medicine classes and monitoring hypotheses (4580) | published | 1 | 0 | 29 | 49 |
| 2. Polypharmacy, interactions and adverse-event reporting (4581) | published | 1 | 0 | 29 | 49 |

### S4 LOCAL-UHS-037 — Developmental Psychology

COMPASS heading “DEVELOPMENTAL PSYCHOLOGY”, PDF p. 53; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction to Psychology | 53 | 1/0 | 0 | 30 | 50 |
| Unit II | Theories of Personality Development | 53 | 4/1 | 0 | 30 | 50 |
| Unit III | Infancy (0-2 years) | 53 | 4/1 | 0 | 30 | 50 |
| Unit IV | Pre-School Child (2-6 years) | 53 | 4/1 | 0 | 30 | 50 |
| Unit V | School Child (6-12 years) | 53 | 2/1 | 0 | 30 | 50 |
| Unit VI | Adolescence (age 12-19) | 53 | 3/1 | 0 | 30 | 50 |
| Unit VII | Adulthood (age 19-60) | 54 | 2/0 | 0 | 30 | 50 |
| Unit VIII | Old Age (60 and beyond) | 54 | 2/0 | 0 | 30 | 50 |
| Unit IX | Learning | 54 | 1/1 | 0 | 30 | 50 |
| Unit X | Intelligence | 54 | 2/0 | 0 | 30 | 50 |
| Unit XI | Emotions | 54 | 2/0 | 0 | 30 | 50 |
| Unit XII | Memory | 54 | 1/0 | 0 | 30 | 50 |
| Unit XIII | Motivation | 54 | 1/0 | 0 | 30 | 50 |
| Unit XIV | Stress | 54 | 1/0 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Developmental domains and individual variation (4582) | published | 1 | 0 | 29 | 49 |
| 2. Coping, attachment and lifespan communication (4583) | published | 1 | 0 | 29 | 49 |

### S5 LOCAL-UHS-040 — Pediatric Health Nursing I

COMPASS heading “PEDIATRIC HEALTH NURSING-I”, PDF p. 100; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Perspective of Pediatric nursing. | 100 | 2/0 | 0 | 30 | 50 |
| Unit II | Growth and development in children and Nursing | 100 | 3/0.5 | 0 | 30 | 50 |
| Unit III | Pharmacological Care aspects while dealing with | 100 | 3/0.5 | 0 | 30 | 50 |
| Unit IV | Communication/Therapeutic Play while caring for | 101 | 2/0.5 | 0 | 30 | 50 |
| Unit V | Health promotion of the new born and family from | 101 | 3/1 | 0 | 30 | 50 |
| Unit VI | Nursing Care Aspects for High-Risk newborn | 101 | 4/1 | 0 | 30 | 50 |
| Unit VII | Care of child & family during hospitalization | 102 | 3/0 | 0 | 30 | 50 |
| Unit VIII | Common Health problems in Pakistani children and | 102 | 3/1 | 0 | 30 | 50 |
| Unit IX | Congenital defects of heart and Cardio-vascular | 102 | 4/1 | 0 | 30 | 50 |
| Unit X | Paediatric Oncology | 102 | 3/0.5 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Growth charts and child-centered assessment (4584) | published | 1 | 0 | 29 | 49 |
| 2. Young-infant observation and family teaching (4585) | published | 1 | 0 | 29 | 49 |

### S5 LOCAL-UHS-042 — Community Health Nursing I

COMPASS heading “COMMUNITY HEALTH NURSING-I”, PDF p. 105; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction to Community Health Nursing | 105 | 3/1 | 0 | 30 | 50 |
| Unit II | Primary Health Care (PHC) | 105 | 5/1 | 0 | 30 | 50 |
| Unit III | Pakistan Health Care System | 105 | 3/0.5 | 0 | 30 | 50 |
| Unit IV | International Health Organizations and Nursing | 105 | 3/0.5 | 0 | 30 | 50 |
| Unit V | Environment and community health | 105 | 10/2 | 0 | 30 | 50 |
| Unit V | Health Education | 106 | 3/0.5 | 0 | 30 | 50 |
| Unit VI | Introduction to Home Visiting | 106 | 3/0.5 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Community assessment and prevention (4743) | published | 1 | 0 | 29 | 49 |
| 2. Nursing audit workshop: process measures and responsible interpretation (5185) | review_required | 0 | 2 | 30 | 50 |

### S5 LOCAL-UHS-044 — Reproductive Health

COMPASS heading “REPRODUCTIVE HEALTH”, PDF p. 108; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction to reproductive health | 108 | 3/0 | 0 | 30 | 50 |
| Unit II | Immunization | 108 | 5/1 | 0 | 30 | 50 |
| Unit III | FAMILY CENTERED CARE | 108 | 2/1 | 0 | 30 | 50 |
| Unit IV | Safe motherhood | 109 | 5/1 | 0 | 30 | 50 |
| Unit V | Natal care | 109 | 3/1 | 0 | 30 | 50 |
| Unit VI | Postnatal Care | 109 | 5/1 | 0 | 30 | 50 |
| Unit VII | Family Planning | 109 | 4/1 | 0 | 30 | 50 |
| Unit VIII | Adolescent reproductive and sexual health | 109 | 3/0 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Respectful reproductive care and continuity (4745) | published | 1 | 0 | 29 | 49 |

### S5 LOCAL-UHS-046 — Teaching / Learning: Principles / Practices

COMPASS heading “TEACHING/LEARNING: PRINCIPLES AND PRACTICES”, PDF p. 55; printed course MCQ total 45.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Reflective Writing and Critical Thinking | 55 | 5/1 | 0 | 30 | 50 |
| Unit II | Stages in Learning, Physical Environment and Well | 55 | 5/1 | 0 | 30 | 50 |
| Unit III | Learning Cycle, Models and Learning Styles | 55 | 6/1 | 0 | 30 | 50 |
| Unit IV | Learning Theories and Characteristics of Adult | 55 | 7/1 | 0 | 30 | 50 |
| Unit V | health education/health promotion | 55 | 7/2 | 0 | 30 | 50 |
| Unit VI | Needs Assessment | 55 | 5/1 | 0 | 30 | 50 |
| Unit VII | writing Objectives | 55 | 5/1 | 0 | 30 | 50 |
| Unit VIII | Lesson Planning | 56 | 5/1 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Teach-back and measurable learning (4747) | published | 1 | 0 | 29 | 49 |

### S5 LOCAL-UHS-047 — Nursing Ethics

COMPASS heading “NURSING ETHICS”, PDF p. 112; printed course MCQ total 15.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction to Nursing Ethics | 112 | 1/0 | 0 | 30 | 50 |
| Unit II | Value Set | 112 | 1/0.5 | 0 | 30 | 50 |
| Unit III | Ethical Principles and Theories | 112 | —/— (not parsed) | 0 | 30 | 50 |
| Unit IV | Confidentiality and Informed consent | 112 | —/— (not parsed) | 0 | 30 | 50 |
| Unit V | Bills of Rights | 112 | —/— (not parsed) | 0 | 30 | 50 |
| Unit VI | Code of Ethics | 113 | —/— (not parsed) | 0 | 30 | 50 |
| Unit VII | Professional Autonomy and Ethics | 113 | 2/0.5 | 0 | 30 | 50 |
| Unit VIII | Ethical Dilemma in Professional Practice | 113 | 3/0 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Consent, confidentiality and professional boundaries (4748) | published | 1 | 5 | 29 | 49 |
| 2. Nursing case workshop: observation, escalation and closed-loop communication (5186) | review_required | 0 | 2 | 30 | 50 |

### S6 LOCAL-UHS-049 — Pediatric Health Nursing II

COMPASS heading “PEDIATRIC HEALTH NURSING-II”, PDF p. 114; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Gastro Intestinal (GI) dysfunctions in Children | 114 | —/— (not parsed) | 0 | 30 | 50 |
| Unit II | Genito-urinary (GU) dysfunctions in Children | 114 | 3/1 | 0 | 30 | 50 |
| Unit III | Fluid and Electrolyte imbalance in Children with various | 114 | 2/0.5 | 0 | 30 | 50 |
| Unit IV | Respiratory dysfunction in Children | 115 | 3/0.5 | 0 | 30 | 50 |
| Unit V | Musculo-skeletal dysfunctions in Children | 115 | 3/0.5 | 0 | 30 | 50 |
| Unit VI | Neuro-muscular dysfunctions in Children | 115 | 4/0.5 | 0 | 30 | 50 |
| Unit VII | Cognitive/Sensory dysfunctions and Rehabilitation | 115 | 2/0.5 | 0 | 30 | 50 |
| Unit VIII | Cerebral dysfunction in children | 115 | 3/0.5 | 0 | 30 | 50 |
| Unit IX | Hematological dysfunctions in Children | 116 | 3/0.5 | 0 | 30 | 50 |
| Unit 10 | Endocrine dysfunctions in Pediatric Clients | 116 | 3/0.5 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Childhood chronic illness and shared routines (4586) | published | 1 | 0 | 29 | 49 |
| 2. Pediatric respiratory and hydration concerns (4587) | published | 1 | 0 | 29 | 49 |

### S6 LOCAL-UHS-051 — Mental Health Nursing

COMPASS heading “MENTAL HEALTH NURSING”, PDF p. 118; printed course MCQ total 45.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Mental Health & Mental Illness | 118 | 3/0 | 0 | 30 | 50 |
| Unit II | Tools of Psychiatric Nursing | 118 | 3/1 | 0 | 30 | 50 |
| Unit III | Factors Affecting Mental Health and Mental Illness | 118 | 3/0 | 0 | 30 | 50 |
| Unit IV | Bio-Psychosocial Interventions | 118 | 4/0 | 0 | 30 | 50 |
| Unit V | Psycho-Pharmacodynamic | 119 | 3/1 | 0 | 30 | 50 |
| Unit VI | Personality Disorders | 119 | 4/1 | 0 | 30 | 50 |
| Unit VII | Anxiety and dysfunctional anxiety responses | 119 | 4/1 | 0 | 30 | 50 |
| Unit VIII | Altered mood states | 119 | 3/1 | 0 | 30 | 50 |
| Unit IX | Deliberate self-harm and suicidal behavior | 119 | 3/1 | 0 | 30 | 50 |
| Unit X | Altered thoughts and perceptions | 119 | 3/1 | 0 | 30 | 50 |
| Unit XI | Substance abuse and dealing with aggressive clients | 120 | 2/1 | 0 | 30 | 50 |
| Unit XII | Childhood Mental Disorders | 120 | 3/1 | 0 | 30 | 50 |
| Unit XIII | Geriatric Mental Health problems | 120 | 3/0 | 0 | 30 | 50 |
| Unit XIV | Community Mental Health Nursing | 120 | 2/0 | 0 | 30 | 50 |
| Unit XV | Rehabilitation and Recovery | 120 | 2/0 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Therapeutic communication and structured observation (4751) | published | 1 | 0 | 29 | 49 |

### S6 LOCAL-UHS-053 — Epidemiology

COMPASS heading “EPIDEMIOLOGY”, PDF p. 57; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction of Epidemiology | 57 | 3/0 | 0 | 30 | 50 |
| Unit II | Concept of Health & Disease | 57 | 3/1 | 0 | 30 | 50 |
| Unit III | Epidemiological Models | 57 | 3/1 | 0 | 30 | 50 |
| Unit IV | Concepts of prevention | 57 | 4/0.5 | 0 | 30 | 50 |
| Unit V | Basic Measurement | 57 | 4/0.5 | 0 | 30 | 50 |
| Unit VI | Epidemiological transition in disease pattern | 57 | 3/1 | 0 | 30 | 50 |
| Unit VII | Epidemiological Methods | 57 | 3/1 | 0 | 30 | 50 |
| Unit IX | Surveillance and notification | 58 | 2/0.5 | 0 | 30 | 50 |
| Unit 9 | Screening | 58 | 2/0.5 | 0 | 30 | 50 |
| Unit 10 | Data management & presentation | 58 | 3/0 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Incidence, prevalence and study design (4753) | published | 6 | 0 | 24 | 44 |
| 2. Evidence workshop: denominators, absolute change and relative change (5187) | published | 2 | 0 | 28 | 48 |
| 3. Nursing audit workshop: process measures and responsible interpretation (5188) | review_required | 0 | 2 | 30 | 50 |

### S6 LOCAL-UHS-054 — Nursing Theories & Models

COMPASS heading “NURSING THEORIES AND MODELS”, PDF p. 122; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | An introduction to nursing theories | 122 | 5/1 | 0 | 30 | 50 |
| Unit II | Theory development | 122 | 3/1 | 0 | 30 | 50 |
| Unit III | Relationship between theory and the science and | 122 | 2/1 | 0 | 30 | 50 |
| Unit IV | Need / problem-oriented theory | 122 | 5/1 | 0 | 30 | 50 |
| Unit V | Interaction oriented theory | 122 | 5/1 | 0 | 30 | 50 |
| Unit VI | System oriented Theory | 122 | 5/0.5 | 0 | 30 | 50 |
| Unit VII | Energy Field Theories | 123 | 3/0.5 | 0 | 30 | 50 |
| Unit VIII | conceptual models in Nursing | 123 | 2/0 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Use a model to organize a care plan (4754) | published | 1 | 0 | 29 | 49 |

### S6 LOCAL-UHS-055 — Leadership / Management in Nursing

COMPASS heading “LEADERSHIP AND MANAGEMENT IN NURSING”, PDF p. 124; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Management /Organizational Theories, Structure and | 124 | 2/1 | 0 | 30 | 50 |
| Unit II | Management Functions and Their Application to Nursing | 124 | 2/1 | 0 | 30 | 50 |
| Unit III | Leadership Theories and Styles | 125 | 2/1 | 0 | 30 | 50 |
| Unit IV | Power and Politics Nursing | 125 | 1/0 | 0 | 30 | 50 |
| Unit V | Change Management | 125 | 2/0 | 0 | 30 | 50 |
| Unit VI | Problem Solving and Decision Making | 125 | 2/1 | 0 | 30 | 50 |
| Unit VII | Communication in Management | 125 | 2/1 | 0 | 30 | 50 |
| Unit VIII | Negotiation and Collaboration | 126 | 2/0 | 0 | 30 | 50 |
| Unit IX | Resource Management Financial Management | 126 | 2/0 | 0 | 30 | 50 |
| Unit X | Human Resource Management | 126 | 2/0 | 0 | 30 | 50 |
| Unit XI | Work Load Management | 126 | 2/0 | 0 | 30 | 50 |
| Unit XII | Motivational Theories, Performance Appraisal and | 126 | 2/1 | 0 | 30 | 50 |
| Unit XIII | Quality Management System | 127 | 2/0 | 0 | 30 | 50 |
| Unit XIV | Accreditation for Institutions | 127 | 3/0 | 0 | 30 | 50 |
| Unit XV | Hospital Management System (HMS) | 127 | 2/0 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Delegation, escalation and handover (4755) | published | 1 | 0 | 29 | 49 |
| 2. Nursing audit workshop: process measures and responsible interpretation (5189) | review_required | 0 | 2 | 30 | 50 |

### S6 LOCAL-UHS-056 — Applied Nutrition

COMPASS heading “APPLIED NUTRITION”, PDF p. 59; printed course MCQ total 15.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Maternal Nutrition | 59 | 2/0.5 | 0 | 30 | 50 |
| Unit II | Nutritional Considerations in infancy and preschool years | 59 | 2/0 | 0 | 30 | 50 |
| Unit III | Weight management | 59 | 3/0.5 | 0 | 30 | 50 |
| Unit IV | Enteral and Prenatal Nutrition. | 59 | 2/0 | 0 | 30 | 50 |
| Unit V | Nutritional considerations in the prevention and | 60 | 2/0.5 | 0 | 30 | 50 |
| Unit VI | Nutritional considerations in the prevention and | 60 | 2/0.5 | 0 | 30 | 50 |
| Unit VII | Nutritional considerations in the prevention and | 60 | 1/0.5 | 0 | 30 | 50 |
| Unit VIII | Nutritional considerations in the prevention and | 60 | 1/0.5 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Nutrition assessment and person-centered support (4756) | published | 6 | 0 | 24 | 44 |

### S7 LOCAL-UHS-058 — Nursing Research

COMPASS heading “NURSING RESEARCH”, PDF p. 129; printed course MCQ total 45.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Introduction to Research | 129 | —/— (not parsed) | 0 | 30 | 50 |
| Unit II | Ethics in research | 129 | —/— (not parsed) | 0 | 30 | 50 |
| Unit III | Selecting and identifying the research problems and | 129 | —/— (not parsed) | 0 | 30 | 50 |
| Unit IV | Formulating the hypothesis | 130 | 3/1 | 0 | 30 | 50 |
| Unit V | Literature review | 130 | 2/1 | 0 | 30 | 50 |
| Unit VI | Theories and conceptual models in Research | 130 | 2/0 | 0 | 30 | 50 |
| Unit VII | Research Methodology | 130 | —/— (not parsed) | 0 | 30 | 50 |
| Unit VIII | Methods of Data Collection | 131 | —/— (not parsed) | 0 | 30 | 50 |
| Unit IX | Analysis of Data and Application of Biostatics in | 131 | 5/0 | 0 | 30 | 50 |
| Unit X | Quantitative Research Design | 131 | —/— (not parsed) | 0 | 30 | 50 |
| Unit XI | Qualitative Research Designs | 132 | 4/1 | 0 | 30 | 50 |
| Unit XII | Proposal Writing | 132 | 3/1 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Research questions, bias and participant protection (4758) | published | 6 | 0 | 24 | 44 |
| 2. Evidence workshop: denominators, absolute change and relative change (5190) | published | 2 | 0 | 28 | 48 |
| 3. Nursing audit workshop: process measures and responsible interpretation (5191) | review_required | 0 | 2 | 30 | 50 |

### S7 LOCAL-UHS-059 — Critical Nursing Care

COMPASS heading “CRITICAL NURSING CARE”, PDF p. 133; printed course MCQ total 60.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Conceptual foundations in critical care nursing | 133 | 20/4 | 0 | 30 | 50 |
| Unit II | Tools of critical Care | 133 | 15/4 | 0 | 30 | 50 |
| Unit III | Emergency Nursing | 133 | 25/4 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Recognize deterioration and communicate urgency (4759) | published | 1 | 0 | 29 | 49 |

### S7 LOCAL-UHS-061 — Diagnostic Procedures

COMPASS heading “DIAGNOSTIC PROCEDURES”, PDF p. 67; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Laboratory Investigations - Acid Base Balance | 67 | 3/1 | 0 | 30 | 50 |
| Unit II | Laboratory Investigations - Fluid and Electrolytes and Renal | 67 | 3/1 | 0 | 30 | 50 |
| Unit III | Laboratory Investigations - Coagulation function | 67 | 4/1 | 0 | 30 | 50 |
| Unit IV | Laboratory Investigations- Cardiopulmonary Function | 68 | 3/1 | 0 | 30 | 50 |
| Unit V | Laboratory Investigations – Complete Blood Count | 68 | 2/0 | 0 | 30 | 50 |
| Unit VI | Overview - Chest radiography | 68 | 5/1 | 0 | 30 | 50 |
| Unit VII | Electro Cardio Graph (ECG) Interpretation | 69 | 6/1 | 0 | 30 | 50 |
| Unit VIII | Ultrasound | 70 | 2/0 | 0 | 30 | 50 |
| Unit IX | CT Scan and MRI | 70 | 2/0 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Specimen identity and diagnostic uncertainty (4761) | published | 1 | 0 | 29 | 49 |

### S8 LOCAL-UHS-064 — Community Health Nursing II

COMPASS heading “COMMUNITY HEALTH NURSING-II”, PDF p. 136; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Review health transition and global health | 136 | —/— (not parsed) | 0 | 30 | 50 |
| Unit II | Tropical and Communicable Diseases and role of a | 136 | —/— (not parsed) | 0 | 30 | 50 |
| Unit III | Disorders spread by ingestion of contaminated food | 136 | —/— (not parsed) | 0 | 30 | 50 |
| Unit IV | Disorders spread by insects and animal vector | 136 | —/— (not parsed) | 0 | 30 | 50 |
| Unit V | Diversity in Community Health Nurse role | 137 | —/— (not parsed) | 0 | 30 | 50 |
| Unit VI | Community as partner | 137 | —/— (not parsed) | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Evaluate a community intervention (4765) | published | 1 | 0 | 29 | 49 |

### S8 LOCAL-UHS-066 — Oncology and Palliative Care Nursing

COMPASS heading “ONCOLOGY AND PALLIATIVE CARE NURSING”, PDF p. 141; printed course MCQ total 30.

| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |
|---|---|---:|---|---:|---:|---:|
| Unit I | Cancer Biology | 141 | 2/0 | 0 | 30 | 50 |
| Unit II | Cancer Treatment Planning | 141 | 2/0 | 0 | 30 | 50 |
| Unit III | Surgery in Cancer Treatment | 141 | 2/1 | 0 | 30 | 50 |
| Unit IV | Radiotherapy in Cancer Treatment | 142 | 2/1 | 0 | 30 | 50 |
| Unit V | Antineoplastic Agents in Cancer Treatment | 142 | 2/0 | 0 | 30 | 50 |
| Unit VI | Safe Handling of Hazardous Drugs | 143 | 2/0 | 0 | 30 | 50 |
| Unit VII | Nursing Management of Tissue Integrity and Nutrition in | 143 | 2/1 | 0 | 30 | 50 |
| Unit VIII | Nursing Management of Pain, Fatigue and Weakness in | 143 | 2/1 | 0 | 30 | 50 |
| Unit IX | Nursing Management of Anemia, | 144 | 2/1 | 0 | 30 | 50 |
| Unit X | Nursing Management of Extravasation and Peripheral | 144 | 2/0 | 0 | 30 | 50 |
| Unit XI | Self-esteem and Body Image Concerns in Cancer Patient | 144 | —/— (not parsed) | 0 | 30 | 50 |
| Unit XII | Effective Communication | 145 | —/— (not parsed) | 0 | 30 | 50 |
| Unit XIII | Patient Education and Supportive Care | 145 | —/— (not parsed) | 0 | 30 | 50 |
| Unit XIV | Palliative Care | 145 | 2/1 | 0 | 30 | 50 |
| Unit XV | Death and Dying | 146 | 2/0 | 0 | 30 | 50 |
| Unit XVI | Grief and Bereavement | 146 | 2/0 | 0 | 30 | 50 |

| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |
|---|---|---:|---:|---:|---:|
| 1. Palliative goals and symptom assessment (4767) | published | 1 | 0 | 29 | 49 |

## Courses without an MCQ target

- S1 LOCAL-UHS-008 Fundamental of Nursing I Lab — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S1 LOCAL-UHS-009 Clinical Training — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S1 LOCAL-UHS-PERLS-1 PERLS 1 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 2.
- S1 LOCAL-UHS-COMPASS-1 COMPASS 1 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 1.
- S2 LOCAL-UHS-017 Fundamental of Nursing II Clinical — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S2 LOCAL-UHS-018 Clinical Training — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S2 LOCAL-UHS-PERLS-2 PERLS 2 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 2.
- S2 LOCAL-UHS-COMPASS-2 COMPASS 2 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 1.
- S3 LOCAL-UHS-024 Adult Health Nursing I Clinical — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S3 LOCAL-UHS-026 Health Assessment I Lab — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S3 LOCAL-UHS-029 English Proficiency Course 1 — No MCQ unit outline located in the COMPASS text layer; confirm before authoring. Published MCQs today: 1.
- S3 LOCAL-UHS-030 Clinical Training — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S3 LOCAL-UHS-PERLS-3 PERLS 3 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 2.
- S3 LOCAL-UHS-COMPASS-3 COMPASS 3 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 1.
- S4 LOCAL-UHS-033 Adult Health Nursing II Clinical — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S4 LOCAL-UHS-035 Health Assessment II Lab — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S4 LOCAL-UHS-038 English Proficiency Course 2 — No MCQ unit outline located in the COMPASS text layer; confirm before authoring. Published MCQs today: 1.
- S4 LOCAL-UHS-039 Clinical Training — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S4 LOCAL-UHS-PERLS-4 PERLS 4 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 2.
- S4 LOCAL-UHS-COMPASS-4 COMPASS 4 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 1.
- S5 LOCAL-UHS-041 Pediatric Health Nursing I Clinical — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S5 LOCAL-UHS-043 Community Health Nursing I Clinical — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S5 LOCAL-UHS-045 Reproductive Health Clinical — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S5 LOCAL-UHS-048 English Proficiency Course 3 — No MCQ unit outline located in the COMPASS text layer; confirm before authoring. Published MCQs today: 1.
- S5 LOCAL-UHS-PERLS-5 PERLS 5 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 2.
- S5 LOCAL-UHS-COMPASS-5 COMPASS 5 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 1.
- S6 LOCAL-UHS-050 Pediatric Health Nursing II Clinical — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S6 LOCAL-UHS-052 Mental Health Nursing Clinical — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S6 LOCAL-UHS-057 English Proficiency Course 4 — No MCQ unit outline located in the COMPASS text layer; confirm before authoring. Published MCQs today: 1.
- S6 LOCAL-UHS-PERLS-6 PERLS 6 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 2.
- S6 LOCAL-UHS-COMPASS-6 COMPASS 6 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 1.
- S7 LOCAL-UHS-060 Critical Nursing Care Clinical — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S7 LOCAL-UHS-062 English Proficiency Course 5 — No MCQ unit outline located in the COMPASS text layer; confirm before authoring. Published MCQs today: 1.
- S7 LOCAL-UHS-063 Internship / Field Experience — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 2.
- S7 LOCAL-UHS-PERLS-7 PERLS 7 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 2.
- S7 LOCAL-UHS-COMPASS-7 COMPASS 7 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 1.
- S8 LOCAL-UHS-065 Community Health Nursing II Clinical — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S8 LOCAL-UHS-067 Oncology and Palliative Care Nursing Clinical — Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target. Published MCQs today: 1.
- S8 LOCAL-UHS-068 English Proficiency Course 6 — No MCQ unit outline located in the COMPASS text layer; confirm before authoring. Published MCQs today: 1.
- S8 LOCAL-UHS-069 Arabic Language Course — No MCQ unit outline located in the COMPASS text layer; confirm before authoring. Published MCQs today: 2.
- S8 LOCAL-UHS-070 Capstone Project — No MCQ unit outline located in the COMPASS text layer; confirm before authoring. Published MCQs today: 3.
- S8 LOCAL-UHS-PERLS-8 PERLS 8 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 2.
- S8 LOCAL-UHS-COMPASS-8 COMPASS 8 — App-defined PERLS/COMPASS module; no printed theory unit outline was located. Published MCQs today: 1.
