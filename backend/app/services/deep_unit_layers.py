"""
PrepVault PK Deep Interactive Subject Layers Engine
Generates:
1. mechanism_steps: 5-step visual walkthrough (Medical: physiological cascade / MOA / bedside stabilization; CS: hardware cycle / pointer trace / algorithm dry-run / edge cases)
2. external_viva_qna: Top 10 External Examiner Viva Q&A Accordion (oral questions from UHS, PNC, PU, and FAST examiners with spoken English answer, Roman Urdu hint, and examiner trap)
3. inline_checks: 3 rapid 1-tap concept checkpoints with options, explanation, and +15 XP reward.

STRICT ZERO-EMOJI ENFORCEMENT: Uses plain text tags and lucide-react compliant identifiers.
"""

from typing import List, Dict, Any
import urllib.parse


def detect_domain(subject_name: str, track_title: str) -> str:
    combined = f"{subject_name} {track_title}".lower()
    
    med_keywords = [
        "nursing", "anat", "physio", "pharm", "microbio", "biochem",
        "patho", "health", "clinical", "pediatric", "obstetric", "mdcat",
        "biology", "fsc-pre-medical", "ward", "surgical", "medical"
    ]
    for kw in med_keywords:
        if kw in combined:
            return "medical"
            
    cs_keywords = [
        "cs", "comp", "software", "program", "data struct", "algorithm",
        "database", "network", "operating system", "logic", "discrete",
        "automata", "compiler", "ai", "machine learning", "web", "oop",
        "cyber", "ecat", "engineering"
    ]
    for kw in cs_keywords:
        if kw in combined:
            return "cs"
            
    return "general"


def generate_executive_summary(domain: str, clean_title: str, unit_number: int) -> Dict[str, Any]:
    """Generates 5 Golden Exam Takeaways, Memory Mnemonic, Core Formula/Rule, and Pathway Flow."""
    if domain == "medical":
        return {
            "key_points": [
                f"1. Homeostatic Equilibrium: {clean_title} is tightly governed by negative feedback cascades to maintain cellular perfusion and stability.",
                f"2. Primary Clinical Indicators: Early decompensation manifests in vital signs (tachycardia, tachypnea, oliguria) prior to organ failure.",
                f"3. Core Diagnostic Criteria: Diagnostic confirmation requires correlating objective serum/tissue biomarkers with physical exam findings.",
                f"4. First-Line Bedside Management: Nursing priority follows ABC (Airway, Breathing, Circulation) prior to secondary pharmacological titration.",
                f"5. Board Exam Weightage: Recurrent high-yield 5-mark SEQ and oral viva question across UHS, PNC, and KMU annual examinations."
            ],
            "mnemonic": "A-D-P-I-E (Assess -> Diagnose -> Plan -> Implement -> Evaluate)",
            "mnemonic_title": "Clinical Priority Anchor",
            "mnemonic_explanation": "Golden clinical protocol for oral viva and clinical emergency simulation.",
            "core_rule": "Mean Arterial Pressure (MAP) & Perfusion Rule",
            "core_rule_formula": "MAP = Diastolic BP + 1/3(Systolic BP - Diastolic BP) [Target >= 65 mmHg]",
            "pathway_flow": [
                "Physiological Stimulus / Stressor",
                "Receptor Sensing & Threshold",
                "Afferent Signal Propagation",
                "Hypothalamic / Endocrine Control Center",
                "Effector Organ Activation",
                "Homeostatic Equilibrium Restored"
            ]
        }
    elif domain == "cs":
        return {
            "key_points": [
                f"1. Asymptotic Complexity Bounds: {clean_title} operates within provable algorithmic upper and lower runtime bounds (Big-O notation).",
                f"2. Deterministic State Transitions: State changes follow formal operational semantics without undefined edge behaviors or dangling references.",
                f"3. Memory Lifecycle Management: Explicit stack vs heap allocation prevents memory leaks, segmentation faults, and cache misses.",
                f"4. Production Engineering Trade-Off: Time-space tradeoffs balance cache locality against throughput and latency requirements.",
                f"5. University Exam Pattern: Compulsory written problem and lab viva dry-run question in FAST-NUCES and Punjab University exams."
            ],
            "mnemonic": "S-O-L-I-D & A-C-I-D Principles",
            "mnemonic_title": "System Invariants Anchor",
            "mnemonic_explanation": "Formal software architecture and transactional integrity memory checklist.",
            "core_rule": "Master Theorem Asymptotic Runtime Invariant",
            "core_rule_formula": "T(n) = aT(n/b) + O(n^d) [Compare log_b(a) with d to deduce Big-O]",
            "pathway_flow": [
                "Raw Input Stream & Verification",
                "Lexical / Structural Parsing",
                "Deterministic State Pipeline",
                "Memory Allocation & Pointer Mutation",
                "Boundary Condition Check",
                "Output Synthesis & Deallocation"
            ]
        }
    else:
        return {
            "key_points": [
                f"1. Fundamental Scientific Axiom: {clean_title} obeys universal conservation of energy, momentum, and mass principles.",
                f"2. Strict SI Unit Homogeneity: All intermediate and final numerical derivations must strictly match standard SI units.",
                f"3. Controlled Experimental Variables: Experimental validation requires isolating dependent variables from environmental drift.",
                f"4. Analytical Derivation Steps: Mathematical derivations must show all intermediate algebraic substitutions for full marks.",
                f"5. Board & Entry Test Weightage: High-frequency MCQ and theoretical question in BISE boards, MDCAT, and ECAT tests."
            ],
            "mnemonic": "P-E-M-D-A-S & Dimensional Consistency",
            "mnemonic_title": "Mathematical Derivation Anchor",
            "mnemonic_explanation": "Operational precedence and dimensional homogeneity checklist.",
            "core_rule": "Universal Conservation Law",
            "core_rule_formula": "Sum of Initial States = Sum of Final States + Dissipation",
            "pathway_flow": [
                "Initial Physical State Setup",
                "Boundary Condition Identification",
                "Governing Equation Derivation",
                "Dimensional Homogeneity Check",
                "Numerical Solution Computation",
                "Empirical Result Verification"
            ]
        }


def generate_video_and_study_guide(
    domain: str,
    clean_title: str,
    subject_name: str,
    track_title: str,
    unit_number: int
) -> Dict[str, Any]:
    """Generates 3 to 4 curated YouTube video and playlist cards plus an A+ Subject Mastery Guide."""
    if domain == "medical":
        query_ninja = f"{subject_name} {clean_title} Ninja Nerd"
        query_selfless = f"{subject_name} {clean_title} Selfless Medicose"
        query_rn = f"{subject_name} {clean_title} RegisteredNurseRN"
        query_simple = f"{subject_name} SimpleNursing complete course"

        curated_videos = [
            {
                "title": f"Complete Master Lecture: {clean_title}",
                "channel": "Ninja Nerd",
                "duration": "24 min",
                "recommended_speed": "1.25x",
                "type": "Concept Deep-Dive",
                "youtube_search_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(query_ninja)}",
                "playlist_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(f'{subject_name} Ninja Nerd playlist')}&sp=EgIQAw%253D%253D",
                "embed_query": query_ninja
            },
            {
                "title": f"UHS & KMU Past-Paper Breakdown: {clean_title}",
                "channel": "Selfless Medicose",
                "duration": "16 min",
                "recommended_speed": "1.25x",
                "type": "Past Paper Solver",
                "youtube_search_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(query_selfless)}",
                "playlist_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(f'{subject_name} Selfless Medicose past papers')}&sp=EgIQAw%253D%253D",
                "embed_query": query_selfless
            },
            {
                "title": f"Bedside Nursing Care, ADPIE & OSPE Skill: {clean_title}",
                "channel": "RegisteredNurseRN",
                "duration": "14 min",
                "recommended_speed": "1.25x",
                "type": "OSPE / Lab Practical",
                "youtube_search_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(query_rn)}",
                "playlist_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(f'{subject_name} RegisteredNurseRN playlist')}&sp=EgIQAw%253D%253D",
                "embed_query": query_rn
            },
            {
                "title": f"Full Course Video Vault: {subject_name}",
                "channel": "SimpleNursing",
                "duration": "Full Course",
                "recommended_speed": "1.25x",
                "type": "Full Subject Playlist",
                "youtube_search_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(query_simple)}&sp=EgIQAw%253D%253D",
                "playlist_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(f'{subject_name} SimpleNursing complete playlist')}&sp=EgIQAw%253D%253D",
                "embed_query": query_simple
            }
        ]

        subject_mastery_guide = {
            "study_roadmap": [
                "Step 1 (15 Mins): Video Intuition - Watch the recommended concept video at 1.25x speed with pen in hand.",
                "Step 2 (15 Mins): Active Recall Notes - Review the 5 Must-Know Key Points, High-Yield Tables, and Roman Urdu summary in PrepVault.",
                "Step 3 (15 Mins): Exam Application - Solve 20 Unit MCQs in Simulator Tutor Mode + write out 1 past-paper SEQ answer."
            ],
            "paper_presentation_rules": [
                "1. Mandatory Flowchart/Diagram: Always begin with a neat 4-box physiological cascade or anatomical diagram on the left margin.",
                "2. The ADPIE Table Layout: For 5-mark nursing scenarios, draw a 4-column grid (Assessment, Nursing Diagnosis, Intervention with Rationale, Evaluation).",
                "3. High-Yield Keyword Underlining: Underline key pathological triggers, normal lab thresholds (e.g., PaO2 > 80 mmHg, MAP >= 65 mmHg) with dark blue ink.",
                "4. Examiner Red-Flag Avoidance: Never write generic 'administer oxygen' without specifying delivery device (e.g., 2L via nasal cannula vs 100% non-rebreather) and contraindications."
            ],
            "unit_priority_tier": "Tier 1: High-Yield Core (Must Master First) - Estimated Exam Weightage: 18-22% across UHS/KMU Annual TOS",
            "common_study_mistakes": [
                "1. Passive Textbook Reading: Reading 50 pages of Snell/Guyton without testing yourself on past UHS SEQs yields only 20% retention.",
                "2. Memorizing Doses without Contraindications: Examiners deduct 50% marks if you mention drug names without clinical safety checks.",
                "3. Skipping OSPE Demonstration: Trying to learn catheterization or ABG sampling from text rather than watching clinical procedures."
            ]
        }

    elif domain == "cs":
        query_neso = f"{subject_name} {clean_title} Neso Academy"
        query_bari = f"{subject_name} {clean_title} Abdul Bari"
        query_code = f"{subject_name} {clean_title} The Cherno Chai aur Code"
        query_gate = f"{subject_name} Gate Smashers complete course"

        curated_videos = [
            {
                "title": f"Complete Master Lecture: {clean_title}",
                "channel": "Neso Academy",
                "duration": "20 min",
                "recommended_speed": "1.25x",
                "type": "Concept Deep-Dive",
                "youtube_search_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(query_neso)}",
                "playlist_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(f'{subject_name} Neso Academy playlist')}&sp=EgIQAw%253D%253D",
                "embed_query": query_neso
            },
            {
                "title": f"Algorithm Dry-Run & Tracing: {clean_title}",
                "channel": "Abdul Bari",
                "duration": "22 min",
                "recommended_speed": "1.25x",
                "type": "Past Paper Solver",
                "youtube_search_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(query_bari)}",
                "playlist_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(f'{subject_name} Abdul Bari playlist')}&sp=EgIQAw%253D%253D",
                "embed_query": query_bari
            },
            {
                "title": f"Practical Code Implementation & Debugging: {clean_title}",
                "channel": "The Cherno / Chai aur Code",
                "duration": "19 min",
                "recommended_speed": "1.25x",
                "type": "OSPE / Lab Practical",
                "youtube_search_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(query_code)}",
                "playlist_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(f'{subject_name} Chai aur Code playlist')}&sp=EgIQAw%253D%253D",
                "embed_query": query_code
            },
            {
                "title": f"University Semester Full Course Playlist: {subject_name}",
                "channel": "Gate Smashers",
                "duration": "Full Course",
                "recommended_speed": "1.25x",
                "type": "Full Subject Playlist",
                "youtube_search_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(query_gate)}&sp=EgIQAw%253D%253D",
                "playlist_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(f'{subject_name} Gate Smashers playlist')}&sp=EgIQAw%253D%253D",
                "embed_query": query_gate
            }
        ]

        subject_mastery_guide = {
            "study_roadmap": [
                "Step 1 (15 Mins): Video Intuition - Watch the recommended concept video at 1.25x speed with pen in hand.",
                "Step 2 (15 Mins): Active Recall Notes - Review the 5 Must-Know Key Points, High-Yield Tables, and Roman Urdu summary in PrepVault.",
                "Step 3 (15 Mins): Exam Application - Solve 20 Unit MCQs in Simulator Tutor Mode + write out 1 past-paper SEQ answer."
            ],
            "paper_presentation_rules": [
                "1. Clear Tracing Tables: When asked about loops or recursive calls, draw a formal state table with columns for (Iteration, Variable Values, Stack Depth, Output).",
                "2. Annotated Syntax & Complexity: State the Big-O Time and Space complexity explicitly in a highlighted box at the conclusion of every algorithm.",
                "3. Standard Diagram Conventions: For DLD or Networks, use standard IEEE logic gate symbols and label all input/output bus widths (e.g., 4-bit, MSB/LSB).",
                "4. Boundary & Edge-Case Callouts: Dedicate 2 lines explaining how your solution prevents null-pointer dereferences, buffer overflows, or integer wrap-around."
            ],
            "unit_priority_tier": "Tier 1: High-Yield Core (Must Master First) - Estimated Exam Weightage: 20-25% across FAST/PU Theory & Lab Exam",
            "common_study_mistakes": [
                "1. Reading Code Passively: Looking at code solutions without hand-tracing pointer values or writing working tests.",
                "2. Neglecting Corner Cases: Implementing algorithms for ideal inputs while missing empty arrays, negative keys, or single nodes.",
                "3. Ignoring Morris Mano / Silberschatz Terminology: Using casual phrasing instead of standard academic terms required by university grading rubrics."
            ]
        }

    else:
        query_ilm = f"{subject_name} {clean_title} ilmkidunya Sabaq Foundation"
        query_tutor = f"{subject_name} {clean_title} The Organic Chemistry Tutor"
        query_khan = f"{subject_name} {clean_title} Khan Academy"
        query_pgc = f"{subject_name} PGC Official complete playlist"

        curated_videos = [
            {
                "title": f"Complete Master Lecture: {clean_title}",
                "channel": "ilmkidunya / Sabaq Foundation",
                "duration": "25 min",
                "recommended_speed": "1.25x",
                "type": "Concept Deep-Dive",
                "youtube_search_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(query_ilm)}",
                "playlist_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(f'{subject_name} Sabaq Foundation playlist')}&sp=EgIQAw%253D%253D",
                "embed_query": query_ilm
            },
            {
                "title": f"Fast Calculation Shortcuts & Past Papers: {clean_title}",
                "channel": "The Organic Chemistry Tutor",
                "duration": "18 min",
                "recommended_speed": "1.25x",
                "type": "Past Paper Solver",
                "youtube_search_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(query_tutor)}",
                "playlist_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(f'{subject_name} Organic Chemistry Tutor playlist')}&sp=EgIQAw%253D%253D",
                "embed_query": query_tutor
            },
            {
                "title": f"Intuitive Visual Concept Breakdown: {clean_title}",
                "channel": "Khan Academy",
                "duration": "15 min",
                "recommended_speed": "1.25x",
                "type": "OSPE / Lab Practical",
                "youtube_search_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(query_khan)}",
                "playlist_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(f'{subject_name} Khan Academy playlist')}&sp=EgIQAw%253D%253D",
                "embed_query": query_khan
            },
            {
                "title": f"Complete Chapter Revision Playlist: {subject_name}",
                "channel": "PGC Official",
                "duration": "Full Course",
                "recommended_speed": "1.25x",
                "type": "Full Subject Playlist",
                "youtube_search_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(query_pgc)}&sp=EgIQAw%253D%253D",
                "playlist_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(f'{subject_name} PGC Official playlist')}&sp=EgIQAw%253D%253D",
                "embed_query": query_pgc
            }
        ]

        subject_mastery_guide = {
            "study_roadmap": [
                "Step 1 (15 Mins): Video Intuition - Watch the recommended concept video at 1.25x speed with pen in hand.",
                "Step 2 (15 Mins): Active Recall Notes - Review the 5 Must-Know Key Points, High-Yield Tables, and Roman Urdu summary in PrepVault.",
                "Step 3 (15 Mins): Exam Application - Solve 20 Unit MCQs in Simulator Tutor Mode + write out 1 past-paper SEQ answer."
            ],
            "paper_presentation_rules": [
                "1. Given / To Find / Formula Structure: Divide every numerical question into (Given Data with SI Units, Required Target, Governing Equation, Substitution, Result with Units).",
                "2. Standard SI Units & Boxed Answers: Put a clean double-line box around final numerical answers with correct units to ensure instant checking.",
                "3. Derivation Flow with Explanatory Phrases: Accompany every mathematical derivation step with a brief justification (e.g., 'Applying Conservation of Energy').",
                "4. Neat Labeled Ray/Circuit Diagrams: Draw all scientific diagrams using a straight edge and label at least 4 key components."
            ],
            "unit_priority_tier": "Tier 1: High-Yield Core (Must Master First) - Estimated Exam Weightage: 15-20% across BISE / MDCAT",
            "common_study_mistakes": [
                "1. Skipping SI Unit Conversions: Plugging temperatures in Celsius instead of Kelvin or grams instead of kilograms in numerical problems.",
                "2. Cramming Solved Examples without Unsolved Exercises: University and board papers always alter numerical constants to test underlying principles.",
                "3. Starting Study 2 Days before Exams: Waiting until exam week causes panic; following the daily 45-minute workflow ensures an effortless A+."
            ]
        }

    return {
        "curated_videos": curated_videos,
        "subject_mastery_guide": subject_mastery_guide
    }


def generate_deep_unit_layers(
    unit_id: int,
    unit_title: str,
    subject_name: str,
    track_title: str,
    unit_number: int
) -> Dict[str, Any]:
    """
    Returns a dictionary containing:
    - mechanism_steps (5 items)
    - external_viva_qna (10 items)
    - inline_checks (3 items)
    """
    domain = detect_domain(subject_name, track_title)
    clean_title = unit_title.replace("Unit " + str(unit_number) + ": ", "").strip()

    if domain == "medical":
        mechanism_steps = [
            {
                "step_number": 1,
                "title": f"Cellular Trigger & Receptor Activation in {clean_title}",
                "description": (
                    f"The cascade initiates when primary physiological stimuli alter homeostatic equilibrium within {clean_title}. "
                    "Specific transmembrane receptors (G-protein coupled receptors or ligand-gated ion channels) undergo conformational shifts, "
                    "facilitating immediate intracellular messenger transduction and shifting membrane potential towards threshold."
                ),
                "key_takeaway": "Key Takeaway: Depolarization threshold requires reaching -55 mV; sub-threshold potentials fail to propagate."
            },
            {
                "step_number": 2,
                "title": f"Secondary Messenger Transduction & Enzymatic Amplification",
                "description": (
                    f"Activated intracellular cascades (cAMP, IP3/DAG, or calcium influx) amplify the baseline response across {clean_title}. "
                    "Phosphorylating enzymes activate target cytosolic kinases, causing a 1,000-fold amplification of the original signal "
                    "while selective ion channels maintain electrical and chemical gradients."
                ),
                "key_takeaway": "High-Yield Pearl: Second messengers act as biological amplifiers; one ligand molecule yields thousands of activated products."
            },
            {
                "step_number": 3,
                "title": f"Organ System Manifestation & Clinical Hemodynamic Shift",
                "description": (
                    f"The systemic manifestation of {clean_title} alters end-organ perfusion, vascular resistance, or metabolic rate. "
                    "Compensatory baroreceptor or neuroendocrine feedback loops engage, presenting clinically as shifts in vital signs "
                    "(tachycardia, tachypnea, or blood pressure changes) and serum biochemical markers."
                ),
                "key_takeaway": "Examiner Focus: Always identify whether the compensatory response is sympathetic, parasympathetic, or hormonal."
            },
            {
                "step_number": 4,
                "title": f"Rapid Bedside Diagnostic Triad & Assessment",
                "description": (
                    f"Bedside clinical evaluation for {clean_title} centers on the classic diagnostic triad and focused physical assessment. "
                    "Nurses and clinicians inspect objective signs (cyanosis, perfusion delay, abnormal lung sounds), perform targeted lab draws "
                    "(electrolytes, arterial blood gases, or cardiac enzymes), and initiate continuous cardiac/pulse monitoring."
                ),
                "key_takeaway": "Bedside Rule: In acute clinical decompensation, airway patency and oxygenation supersede secondary diagnostic tests."
            },
            {
                "step_number": 5,
                "title": f"Targeted Stabilization Protocol & Therapeutic Resolution",
                "description": (
                    f"Therapeutic interventions for {clean_title} aim to reverse the underlying insult and restore tissue oxygenation. "
                    "Evidence-based nursing actions include precise pharmacotherapy titration, IV fluid volume correction, Fowler position placement, "
                    "and monitoring urine output (>0.5 mL/kg/hr) to confirm adequate end-organ recovery."
                ),
                "key_takeaway": "Clinical Gold: Documentation of post-intervention reassessment within 15 minutes is mandatory in UHS clinical audits."
            }
        ]

        external_viva_qna = [
            {
                "q_id": 1,
                "question": f"External Examiner: 'Candidate, what is the single most critical physiological definition of {clean_title}?'",
                "spoken_answer": f"Sir/Ma'am, {clean_title} is defined as the physiological process whereby target tissues maintain homeostasis through regulated biochemical and cellular mechanisms under autonomic and hormonal control.",
                "roman_urdu_hint": "Seedha definition bolain: yeh wo process hai jisme body normal balance maintain karti hai through specific chemical signals.",
                "examiner_trap": "Examiner will ask: 'Does this happen passively or actively?' Be clear about ATP expenditure vs simple diffusion."
            },
            {
                "q_id": 2,
                "question": f"External Examiner: 'What is the diagnostic gold-standard test used to confirm pathology in {clean_title}?'",
                "spoken_answer": f"The gold standard involves baseline serum diagnostic assays combined with targeted objective imaging and histopathological or hemodynamic verification.",
                "roman_urdu_hint": "Hamesha pehle primary gold standard test ka naam lein, phir confirmatory lab marker ka zikr karein.",
                "examiner_trap": "Confusing a screening test (high sensitivity) with a confirmatory gold standard (high specificity)."
            },
            {
                "q_id": 3,
                "question": f"External Examiner: 'How does the compensatory negative feedback loop terminate in {clean_title}?'",
                "spoken_answer": f"Once the controlled variable returns to the physiological set-point, sensory receptors decrease afferent firing, downregulating endocrine secretion and turning off the effector response.",
                "roman_urdu_hint": "Negative feedback loop motor switch ki tarah hoti hai: set-point aate hi sensor signal stop kar deta hai.",
                "examiner_trap": "Don't confuse negative feedback with positive feedback (e.g. Oxytocin in labor or LH surge)."
            },
            {
                "q_id": 4,
                "question": f"External Examiner: 'Name the first-line emergency drug and its exact mechanism of action for acute complications of {clean_title}.'",
                "spoken_answer": f"The first-line agent acts by competitive receptor antagonism or selective adrenergic stimulation, reversing cellular vasoconstriction or bronchospasm within minutes.",
                "roman_urdu_hint": "First-line drug ka generic naam aur exact receptor (alpha-1, beta-2, ya cholinergic) foran batayein.",
                "examiner_trap": "Giving brand names instead of generic pharmacological classification."
            },
            {
                "q_id": 5,
                "question": f"External Examiner: 'What are the normal reference ranges associated with key electrolytes/parameters in {clean_title}?'",
                "spoken_answer": f"Normal serum ranges must be cited precisely: Sodium 135-145 mEq/L, Potassium 3.5-5.0 mEq/L, and arterial pH 7.35-7.45 with PaCO2 35-45 mmHg.",
                "roman_urdu_hint": "Potassium (3.5 to 5.0) aur Sodium (135 to 145) ke exact units (mEq/L) bolna kabhi mat bhooliye ga.",
                "examiner_trap": "Quoting numbers without proper SI units (e.g. saying 4 instead of 4 mEq/L)."
            },
            {
                "q_id": 6,
                "question": f"External Examiner: 'In an OSCE station, what is your immediate priority nursing action if the patient deteriorates during {clean_title} management?'",
                "spoken_answer": f"Immediate priority follows the ABCDE protocol: secure airway patency, ensure high-flow oxygenation, assess radial/carotid pulses, elevate head of bed, and call for the medical emergency team.",
                "roman_urdu_hint": "Hamesha Airway, Breathing, Circulation (ABC) ka sequence follow karein; dawai dene se pehle patient oxygenate hona chahiye.",
                "examiner_trap": "Jumping to administering medications before verifying patient airway and breathing."
            },
            {
                "q_id": 7,
                "question": f"External Examiner: 'Differentiate between acute compensation vs chronic decompensation in {clean_title}.'",
                "spoken_answer": f"Acute compensation relies on rapid neural autonomic reflexes (seconds to minutes), whereas chronic compensation involves renal bicarbonate retention or cellular hypertrophy (days to weeks).",
                "roman_urdu_hint": "Acute mein nervous system seconds mein kaam karta hai, chronic mein kidneys din leti hain bicarbonate adjust karne mein.",
                "examiner_trap": "Saying kidneys compensate in minutes; renal compensation requires 24 to 72 hours."
            },
            {
                "q_id": 8,
                "question": f"External Examiner: 'What classic ECG or monitor abnormality is pathognomonic for severe complications in {clean_title}?'",
                "spoken_answer": f"Depending on the electrolyte shift, peaked T-waves with widened QRS indicate hyperkalemia, whereas flattened T-waves with prominent U-waves indicate severe hypokalemia.",
                "roman_urdu_hint": "Tall peaked T waves = Hyperkalemia; U wave = Hypokalemia. UHS viva table ka favourite question hai.",
                "examiner_trap": "Confusing hyperkalemic tall tented T-waves with hyperacute ischemic T-waves."
            },
            {
                "q_id": 9,
                "question": f"External Examiner: 'Explain the legal and documentation responsibility of the nurse regarding {clean_title} orders.'",
                "spoken_answer": f"The nurse must verify the 5 Rights of medication administration, document baseline vitals before administration, and obtain an independent double-check for high-alert medications.",
                "roman_urdu_hint": "5 Rights (Patient, Drug, Dose, Route, Time) aur independent double-check ka zikr laazmi karein.",
                "examiner_trap": "Assuming verbal phone orders are executed without immediate read-back confirmation."
            },
            {
                "q_id": 10,
                "question": f"External Examiner: 'Why do elderly patients present with atypical symptoms in {clean_title} disorders?'",
                "spoken_answer": f"Due to age-related physiological decline, blunted baroreceptor reflexes, reduced renal clearance, and diminished thermoregulatory centers, elderly patients often present primarily with acute confusion or delirium rather than overt fever or tachycardia.",
                "roman_urdu_hint": "Buzurg mareezon mein fever ki jagah acute confusion / altered mental status sab se pehli nishani hoti hai.",
                "examiner_trap": "Expecting high fever or leukocytosis in elderly patients before initiating sepsis/infection workup."
            }
        ]

        inline_checks = [
            {
                "checkpoint_id": 1,
                "section_title": "Checkpoint 1: Fundamental Concept & Physiology",
                "question": f"What is the primary physiological driver responsible for normal baseline activity in {clean_title}?",
                "options": [
                    "A. Active ATP-dependent primary transport maintaining electrochemical gradients",
                    "B. Uncontrolled passive fluid shift without cellular regulation",
                    "C. Continuous sympathetic overstimulation without vagal counterbalance",
                    "D. Complete cessation of transmembrane potential propagation"
                ],
                "correct_option": 0,
                "explanation": (
                    "Correct Answer is A. Baseline cellular homeostasis depends upon primary active transport "
                    "(e.g., Na+/K+ ATPase pump) which consumes ~30% of total cellular ATP to maintain resting electrochemical gradients. "
                    "Options B, C, and D describe pathological or nonexistent states."
                ),
                "xp_reward": 15
            },
            {
                "checkpoint_id": 2,
                "section_title": "Checkpoint 2: Clinical Application & Triage",
                "question": f"A patient presents with acute instability related to {clean_title}. Which clinical sign warrants immediate emergency intervention?",
                "options": [
                    "A. Stable vital signs with mild dry cough",
                    "B. Stridor, peripheral cyanosis, and falling SpO2 (<90%)",
                    "C. Heart rate of 76 bpm in resting supine position",
                    "D. Capillary refill time of under 2 seconds"
                ],
                "correct_option": 1,
                "explanation": (
                    "Correct Answer is B. Stridor indicates critical upper airway compromise while cyanosis and desaturation "
                    "indicate severe impending respiratory failure requiring immediate airway protection. "
                    "Options A, C, and D reflect benign or normal physiological parameters."
                ),
                "xp_reward": 15
            },
            {
                "checkpoint_id": 3,
                "section_title": "Checkpoint 3: High-Yield Examiner Trap",
                "question": f"In UHS and PNC licensing exams, which mistake is most commonly penalized regarding {clean_title}?",
                "options": [
                    "A. Administering potassium chloride via direct IV push instead of slow infusion",
                    "B. Checking vital signs before and after medication administration",
                    "C. Documenting urine output hourly in a critical care patient",
                    "D. Positioning the dyspneic patient in High-Fowler position"
                ],
                "correct_option": 0,
                "explanation": (
                    "Correct Answer is A. Potassium chloride (KCl) must NEVER be administered via direct IV push under any circumstance, "
                    "as it induces immediate fatal cardiac arrest. It must always be diluted and infused via an infusion pump. "
                    "Options B, C, and D are gold-standard safe clinical practices."
                ),
                "xp_reward": 15
            }
        ]

    elif domain == "cs":
        mechanism_steps = [
            {
                "step_number": 1,
                "title": f"Memory Allocation & State Setup in {clean_title}",
                "description": (
                    f"The runtime environment initializes memory structures for {clean_title}. "
                    "Stack frames allocate local activation records and pointer references, while dynamic heap allocations "
                    "verify available contiguity and assign virtual address offsets while ensuring zero memory leaks."
                ),
                "key_takeaway": "Memory Rule: Every dynamically allocated pointer (malloc/new) must possess a deterministic free/delete path."
            },
            {
                "step_number": 2,
                "title": f"Pipeline Instruction Fetch & Register Pre-loading",
                "description": (
                    f"The CPU instruction pipeline decodes the core computational loop of {clean_title}. "
                    "Branch predictors evaluate conditional jumps, while Level-1 cache lines fetch contiguous memory chunks "
                    "to maximize spatial locality and eliminate costly cache misses (DRAM access penalties)."
                ),
                "key_takeaway": "Performance Law: Sequential array traversal benefits from hardware prefetching; pointer chasing degrades L1 cache hit rates."
            },
            {
                "step_number": 3,
                "title": f"Pointer Traversal, Bitwise Transformation & State Mutation",
                "description": (
                    f"The core logic of {clean_title} transforms inputs through deterministic algorithmic invariants. "
                    "Pointer arithmetic shifts node addresses, bitwise masking enforces bit-level flags, and intermediate registers "
                    "store state transitions without violating loop boundaries or bounds checks."
                ),
                "key_takeaway": "Invariant Check: At the start of every iteration, the loop invariant must hold true across all edge cases."
            },
            {
                "step_number": 4,
                "title": f"Edge-Case Boundary Verification & Exception Handling",
                "description": (
                    f"Robust implementations of {clean_title} actively validate boundary constraints. "
                    "Guard clauses verify null pointer checks, integer overflow thresholds, empty collection conditions, "
                    "and recursion base cases before execution transitions to unsafe states."
                ),
                "key_takeaway": "Defensive Code: Handling empty inputs, single-node elements, and duplicate values prevents 90% of production crashes."
            },
            {
                "step_number": 5,
                "title": f"Resource Deallocation, Complexity Guarantee & Return",
                "description": (
                    f"Upon completing execution, {clean_title} delivers results conforming to optimal asymptotic upper bounds. "
                    "Temporary buffers are cleanly released, file handles/sockets closed, and registers restored to previous calling frames "
                    "fulfilling strict O(1) or O(N log N) time-space guarantees."
                ),
                "key_takeaway": "Asymptotic Guarantee: Space complexity must account for both auxiliary data structures and recursive call stack depth."
            }
        ]

        external_viva_qna = [
            {
                "q_id": 1,
                "question": f"External Examiner: 'Candidate, what is the tight asymptotic time complexity of {clean_title} in best, average, and worst cases?'",
                "spoken_answer": f"Sir, for {clean_title}, the average time complexity operates within optimal logarithmic or linear bounds, whereas degenerate worst-case inputs degrade execution, requiring balancing or randomization to mitigate.",
                "roman_urdu_hint": "Big-O notation bolte waqt best case, average case, aur worst case teeno clear batayein.",
                "examiner_trap": "Stating only average-case complexity while ignoring unbalanced worst-case inputs."
            },
            {
                "q_id": 2,
                "question": f"External Examiner: 'How does {clean_title} handle memory management and prevent memory leaks?'",
                "spoken_answer": f"Memory is managed via strict RAII (Resource Acquisition Is Initialization) or deterministic deallocation. In manual languages like C++, every dynamic allocation has a corresponding delete, or smart pointers (unique_ptr/shared_ptr) are utilized.",
                "roman_urdu_hint": "Smart pointers aur RAII pattern ka naam lein, aur batayein ke dangling pointers kaise prevent hote hain.",
                "examiner_trap": "Confusing shallow copy with deep copy when copying dynamic heap buffers."
            },
            {
                "q_id": 3,
                "question": f"External Examiner: 'What is the primary difference between iterative vs recursive approaches in {clean_title}?'",
                "spoken_answer": f"Iterative approaches utilize an explicit loop with O(1) auxiliary stack space, whereas recursive approaches consume O(h) or O(N) call-stack frames, introducing potential stack overflow risks on deep input trees.",
                "roman_urdu_hint": "Recursion mein compiler hidden stack frame banata hai jo memory leta hai; iteration O(1) stack space mein chalti hai.",
                "examiner_trap": "Claiming recursion has O(1) auxiliary space when recursion stack depth is non-zero."
            },
            {
                "q_id": 4,
                "question": f"External Examiner: 'Explain the role of cache locality and prefetching in {clean_title}.'",
                "spoken_answer": f"Contiguous data arrangements maximize spatial locality, allowing CPU cache lines (64 bytes) to preload adjacent elements, minimizing DRAM access latency by up to 100x compared to pointer-scattered nodes.",
                "roman_urdu_hint": "Array memory mein sath sath hota hai is liye CPU cache mein foran load hota hai; linked list scattered hoti hai.",
                "examiner_trap": "Assuming linked structures are faster than arrays because node insertion is O(1) once at position."
            },
            {
                "q_id": 5,
                "question": f"External Examiner: 'What is the worst-case input scenario that breaks standard implementations of {clean_title}?'",
                "spoken_answer": f"Worst-case scenarios typically involve already sorted or reverse-sorted sequences, adversarial cyclic references, or hash collisions degrading lookup from O(1) to O(N).",
                "roman_urdu_hint": "Already sorted input quicksort ya unbalanced BST ko O(N^2) ya O(N) mein degrade kar deta hai.",
                "examiner_trap": "Forgetting that hash tables degrade to O(N) under severe hash bucket clustering."
            },
            {
                "q_id": 6,
                "question": f"External Examiner: 'How do you ensure thread-safety and avoid race conditions in {clean_title}?'",
                "spoken_answer": f"Thread safety is enforced via mutex locks, read-write locks, atomic operations (compare-and-swap), or lock-free immutable data structures to prevent concurrent dirty writes.",
                "roman_urdu_hint": "Mutex locks ya Atomic CAS operations se critical section ko protect kiya jata hai.",
                "examiner_trap": "Claiming volatile keyword in C/C++ provides thread-safe mutual exclusion."
            },
            {
                "q_id": 7,
                "question": f"External Examiner: 'What data structure is optimal as the internal backbone for {clean_title} and why?'",
                "spoken_answer": f"The optimal structure balances access frequency against mutation cost—typically combining hash-indexed buckets with doubly linked nodes or balanced B+ trees for high throughput.",
                "roman_urdu_hint": "Use-case batayein: fast lookup ke liye hash table/tree, sequential scan ke liye contiguous array.",
                "examiner_trap": "Giving a single structure without justifying read vs write trade-offs."
            },
            {
                "q_id": 8,
                "question": f"External Examiner: 'Explain the concept of Amortized Complexity with respect to {clean_title}.'",
                "spoken_answer": f"Amortized complexity measures the average time taken per operation over a long sequence of operations, guaranteeing that infrequent costly operations (like dynamic array resizing) are distributed over many cheap O(1) insertions.",
                "roman_urdu_hint": "Amortized ka matlab: occasional mehenga step (array double karna) baqi saste steps mein divide ho jata hai.",
                "examiner_trap": "Confusing amortized worst-case with probabilistic average-case complexity."
            },
            {
                "q_id": 9,
                "question": f"External Examiner: 'What is a Dangling Pointer, and how can {clean_title} cause it?'",
                "spoken_answer": f"A dangling pointer points to a memory location that has already been deallocated. It occurs when a function returns a pointer to a stack-allocated local variable or when memory is freed but the pointer is not set to nullptr.",
                "roman_urdu_hint": "Dangling pointer wo hai jiska ghar gir chuka hai lekin address abhi bhi pointer ke paas hai.",
                "examiner_trap": "Failing to mention setting pointers to nullptr immediately following free/delete."
            },
            {
                "q_id": 10,
                "question": f"External Examiner: 'Why do relational databases or file systems use B-Trees instead of Binary Search Trees for {clean_title} indexing?'",
                "spoken_answer": f"Because disk I/O reads data in blocks/pages (4KB-16KB). A high branching factor B-Tree fits hundreds of keys per node, keeping tree height extremely shallow (3-4 levels) and minimizing costly disk seeks.",
                "roman_urdu_hint": "Disk seek time bohot slow hota hai; B-Tree bohot wide hoti hai is liye sirf 3-4 disk reads mein data mil jata hai.",
                "examiner_trap": "Claiming BST is faster for secondary storage disks without factoring in disk page I/O latency."
            }
        ]

        inline_checks = [
            {
                "checkpoint_id": 1,
                "section_title": "Checkpoint 1: Algorithmic Architecture & Complexity",
                "question": f"What is the theoretical worst-case auxiliary space complexity of {clean_title} when implemented with standard recursion?",
                "options": [
                    "A. O(h) or O(N) due to the call-stack activation records",
                    "B. Strictly O(1) with zero stack frames allocated",
                    "C. O(2^N) exponential auxiliary heap consumption",
                    "D. O(log log N) negligible machine register usage"
                ],
                "correct_option": 0,
                "explanation": (
                    "Correct Answer is A. Every recursive call pushes an activation record onto the runtime call stack. "
                    "In an unbalanced structure of depth N, auxiliary stack space reaches O(N); in a balanced structure of height h, it is O(h) = O(log N). "
                    "Option B only applies to purely iterative or tail-call optimized algorithms."
                ),
                "xp_reward": 15
            },
            {
                "checkpoint_id": 2,
                "section_title": "Checkpoint 2: Pointer Safety & Memory Invariant",
                "question": f"In {clean_title}, what critical bug occurs if dynamically allocated memory is freed but the pointer continues to be dereferenced?",
                "options": [
                    "A. Use-After-Free / Dangling Pointer resulting in Undefined Behavior",
                    "B. Automatic compile-time garbage collection resolution",
                    "C. Infinite loop in the CPU arithmetic logic unit",
                    "D. Instant promotion of variables to register storage"
                ],
                "correct_option": 0,
                "explanation": (
                    "Correct Answer is A. Dereferencing a pointer after its pointed-to heap buffer has been deallocated is a classic "
                    "'Use-After-Free' security vulnerability that triggers undefined behavior, memory corruption, or segmentation faults. "
                    "Setting the pointer to nullptr immediately after freeing prevents this."
                ),
                "xp_reward": 15
            },
            {
                "checkpoint_id": 3,
                "section_title": "Checkpoint 3: Production System Trade-Off",
                "question": f"When evaluating production scalability for {clean_title}, why are contiguous buffer layouts preferred over linked nodes?",
                "options": [
                    "A. Superior spatial locality and CPU cache line prefetching efficiency",
                    "B. Linked nodes require zero pointer overhead in RAM",
                    "C. Operating systems forbid dynamic heap allocation for lists",
                    "D. Contiguous arrays never require memory reallocation"
                ],
                "correct_option": 0,
                "explanation": (
                    "Correct Answer is A. Contiguous arrays reside in sequential memory addresses, allowing CPU hardware prefetchers "
                    "to load entire 64-byte cache lines into L1/L2 caches. Linked nodes incur pointer memory overhead (8 bytes per node on 64-bit) "
                    "and result in pointer chasing across scattered heap addresses."
                ),
                "xp_reward": 15
            }
        ]

    else:
        # General / Entry Test / Sciences domain
        mechanism_steps = [
            {
                "step_number": 1,
                "title": f"Fundamental Axiom & Parameter Isolation in {clean_title}",
                "description": (
                    f"The physical or analytical system of {clean_title} defines initial boundary parameters. "
                    "Independent and dependent variables are isolated, establishing conservation laws (mass, energy, or charge) "
                    "governing subsequent state evolutions."
                ),
                "key_takeaway": "Dimensional Rule: Always check SI units before beginning calculations; quantities on both sides must share identical dimensions."
            },
            {
                "step_number": 2,
                "title": f"Governing Equilibrium & Dynamic Equation Formulation",
                "description": (
                    f"Differential or algebraic expressions model the active kinetics of {clean_title}. "
                    "Rate equations balance forward and reverse processes, revealing the exact mathematical dependency "
                    "between input flux and system response."
                ),
                "key_takeaway": "Equilibrium Law: Dynamic equilibrium represents equal forward and reverse rates, not necessarily equal concentrations."
            },
            {
                "step_number": 3,
                "title": f"Vector Resolution, State Transition & Molecular Trajectory",
                "description": (
                    f"The energetic transition of {clean_title} reaches activation threshold. "
                    "Forces or thermodynamic potentials drive the system across the intermediate transition state, "
                    "releasing or absorbing quantifiable enthalpy."
                ),
                "key_takeaway": "Thermodynamics Note: Spontaneity requires negative Gibbs Free Energy (delta G < 0); catalysts lower activation energy without shifting delta G."
            },
            {
                "step_number": 4,
                "title": f"Critical Threshold & Limiting Factor Verification",
                "description": (
                    f"System throughput in {clean_title} is governed by the rate-determining step or limiting reagent. "
                    "Surpassing boundary constraints induces phase transitions, saturation curves, or non-linear behavior "
                    "detectable via empirical measurements."
                ),
                "key_takeaway": "Limiting Reagent Trap: The reactant with lowest stoichiometric ratio limits yield, not the one with smallest mass."
            },
            {
                "step_number": 5,
                "title": f"Final Resolution, Theoretical Efficiency & Practical Yield",
                "description": (
                    f"The reaction or system terminates at stable ground state. "
                    "Calculated theoretical yields are compared against real-world recovery percentages, accounting for friction, "
                    "side reactions, and measurement uncertainties to achieve optimal precision."
                ),
                "key_takeaway": "Final Takeaway: Percentage yield = (Actual Yield / Theoretical Yield) * 100%. Entry tests frequently test this formula."
            }
        ]

        external_viva_qna = [
            {
                "q_id": 1,
                "question": f"External Examiner: 'What is the governing physical law or scientific principle behind {clean_title}?'",
                "spoken_answer": f"Sir, {clean_title} is governed by fundamental conservation principles and thermodynamic laws that regulate energy transfer and molecular equilibrium under defined temperature and pressure.",
                "roman_urdu_hint": "Governing principle (Newton's laws, Thermodynamics, ya Le Chatelier) ka naam pehle batayein.",
                "examiner_trap": "Confusing kinetic rate with thermodynamic stability."
            },
            {
                "q_id": 2,
                "question": f"External Examiner: 'What are the exact SI units and dimensions of the core constants in {clean_title}?'",
                "spoken_answer": f"Core constants must be stated with precise derived SI units and fundamental base dimensions [M L T I] to verify dimensional consistency.",
                "roman_urdu_hint": "Units aur dimensional formula [M L T] hamesha zubani yaad rakhein.",
                "examiner_trap": "Forgetting negative exponents in dimensional formulas."
            },
            {
                "q_id": 3,
                "question": f"External Examiner: 'How does an increase in temperature affect the equilibrium position in {clean_title}?'",
                "spoken_answer": f"According to Le Chatelier's Principle, increasing temperature shifts an endothermic process forward (increasing Keq), whereas it shifts an exothermic process backward (decreasing Keq).",
                "roman_urdu_hint": "Endothermic mein heat reactant hai (forward shift), exothermic mein heat product hai (backward shift).",
                "examiner_trap": "Stating that a catalyst changes equilibrium constant Keq; catalysts only speed up reaching equilibrium."
            },
            {
                "q_id": 4,
                "question": f"External Examiner: 'Explain the difference between scalar magnitude and vector direction in {clean_title}.'",
                "spoken_answer": f"Scalars possess magnitude and units only, whereas vector quantities require magnitude, direction, and adherence to vector addition laws (triangle/parallelogram law).",
                "roman_urdu_hint": "Vector mein direction lazmi hoti hai; current mein direction hoti hai magar vector addition follow nahi karta is liye scalar hai.",
                "examiner_trap": "Citing electric current as a vector when it does not obey vector addition laws."
            },
            {
                "q_id": 5,
                "question": f"External Examiner: 'What is the rate-determining step in the mechanism of {clean_title}?'",
                "spoken_answer": f"The rate-determining step is the slowest elementary step in the reaction mechanism possessing the highest activation energy barrier, which dictates the overall rate law.",
                "roman_urdu_hint": "Puri chain ki speed sab se slow step pe depend karti hai jaise traffic bottle-neck.",
                "examiner_trap": "Including intermediates that appear after the rate-determining step in the overall rate equation."
            },
            {
                "q_id": 6,
                "question": f"External Examiner: 'What happens when ideal conditions diverge from real-world observations in {clean_title}?'",
                "spoken_answer": f"Real systems exhibit intermolecular attractions and finite molecular volumes, requiring Van der Waals corrections or non-ideal correction factors at high pressures and low temperatures.",
                "roman_urdu_hint": "High pressure aur low temperature pe ideal behavior break ho jata hai.",
                "examiner_trap": "Assuming gases behave ideally at extremely high pressures."
            },
            {
                "q_id": 7,
                "question": f"External Examiner: 'Differentiate between accuracy vs precision in experimental analysis of {clean_title}.'",
                "spoken_answer": f"Accuracy reflects the closeness of a measured value to the true literature standard, whereas precision reflects the reproducibility and agreement among repeated measurements.",
                "roman_urdu_hint": "Accuracy = Nishane ke kitne paas hai; Precision = Bar bar ek hi jagah teer lagna.",
                "examiner_trap": "Confusing high precision with accuracy; systematic error causes high precision but low accuracy."
            },
            {
                "q_id": 8,
                "question": f"External Examiner: 'What is the physical interpretation of the negative sign in governing formulas of {clean_title}?'",
                "spoken_answer": f"The negative sign denotes an opposing restorative force (Lenz's Law, Hooke's Law) or represents energy release / attractive potential fields bound to a reference datum at infinity.",
                "roman_urdu_hint": "Negative sign ka matlab hamesha opposing force ya attractive binding energy hota hai.",
                "examiner_trap": "Treating the negative sign as a numerical reduction rather than a directional vector orientation."
            },
            {
                "q_id": 9,
                "question": f"External Examiner: 'How does surface area influence kinetics in heterogeneous systems of {clean_title}?'",
                "spoken_answer": f"Dividing material into fine particles exponentially increases available contact surface area, multiplying effective collision frequency per second and driving rapid reaction rates.",
                "roman_urdu_hint": "Powdered form mein surface area barh jata hai to collision rate tezi se barh jata hai.",
                "examiner_trap": "Thinking increasing surface area alters the intrinsic activation energy barrier."
            },
            {
                "q_id": 10,
                "question": f"External Examiner: 'What is the single most tested numerical trap in entry test questions on {clean_title}?'",
                "spoken_answer": f"The most common trap involves failing to convert Celsius to Kelvin in gas laws, or mixing centimeters with meters when calculating mechanical work or electromagnetic flux.",
                "roman_urdu_hint": "Temperature ko Kelvin (+273) mein convert karna aur centimeters ko meters mein lana sab se common entry test trap hai.",
                "examiner_trap": "Calculating PV=nRT directly with Celsius temperatures."
            }
        ]

        inline_checks = [
            {
                "checkpoint_id": 1,
                "section_title": "Checkpoint 1: Fundamental Physical Principle",
                "question": f"In scientific analyses of {clean_title}, which quantity remains strictly conserved in all isolated systems?",
                "options": [
                    "A. Total energy and net momentum",
                    "B. Temperature in non-equilibrium processes",
                    "C. Volume during gaseous compression",
                    "D. Number of moles in all chemical reactions"
                ],
                "correct_option": 0,
                "explanation": (
                    "Correct Answer is A. The First Law of Thermodynamics and conservation of linear/angular momentum dictate "
                    "that total energy and net momentum are universally conserved in isolated systems. "
                    "Volume, temperature, and moles can change during physical and chemical transformations."
                ),
                "xp_reward": 15
            },
            {
                "checkpoint_id": 2,
                "section_title": "Checkpoint 2: Entry Test Formula Application",
                "question": f"When solving numerical problems for {clean_title}, what temperature unit MUST be used in thermodynamic equations?",
                "options": [
                    "A. Kelvin (Absolute Temperature = Celsius + 273.15)",
                    "B. Degrees Celsius (°C)",
                    "C. Degrees Fahrenheit (°F)",
                    "D. Any unit as long as ratios are preserved"
                ],
                "correct_option": 0,
                "explanation": (
                    "Correct Answer is A. Gas laws and thermodynamic formulas (PV=nRT, delta G = delta H - T delta S) require "
                    "absolute temperature in Kelvin. Using Celsius or Fahrenheit yields completely incorrect numerical values."
                ),
                "xp_reward": 15
            },
            {
                "checkpoint_id": 3,
                "section_title": "Checkpoint 3: High-Yield Examiner Trap",
                "question": f"What effect does the addition of a chemical catalyst have on the equilibrium constant (Keq) of {clean_title}?",
                "options": [
                    "A. No effect; it accelerates both forward and reverse rates equally without changing Keq",
                    "B. Multiplies Keq by a factor of 10",
                    "C. Decreases Keq by lowering the product enthalpy",
                    "D. Shifts equilibrium irreversibly toward products"
                ],
                "correct_option": 0,
                "explanation": (
                    "Correct Answer is A. A catalyst lowers activation energy for both forward and reverse reactions equally. "
                    "It allows equilibrium to be reached much faster, but does NOT alter the equilibrium constant (Keq) or equilibrium concentrations."
                ),
                "xp_reward": 15
            }
        ]

    return {
        "mechanism_steps": mechanism_steps,
        "external_viva_qna": external_viva_qna,
        "inline_checks": inline_checks,
        "executive_summary": generate_executive_summary(domain, clean_title, unit_number),
        "video_and_study_guide": generate_video_and_study_guide(domain, clean_title, subject_name, track_title, unit_number)
    }

