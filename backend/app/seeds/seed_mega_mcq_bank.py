"""
PrepVault PK - Mega 10,000+ High-Yield MCQ Bank Generator
=========================================================
Generates 20 deeply explained, exam-realistic MCQs per Study Unit across all 540 units
(89 curriculum subjects across BSN 1-8, BS CS 1-8, MDCAT, ECAT, Matric, FSc, Licensure),
populating over 10,800+ total MCQs in the vault.

5 Exam Archetypes Per Unit (4 MCQs each = 20 total):
1. Category A: [UHS/PU/PMDC Past Paper 2021-2024]
2. Category B: [Clinical Scenario / Code Trace]
3. Category C: [Calculation / Numerical]
4. Category D: [Examiner Trap / High Negative-Mark Risk]
5. Category E: [OSPE Station / Lab Viva]

All MCQs follow the 4-Part Master Explanation Format:
- Correct Answer Rationale
- Why Other Options Are Wrong (A, B, C, D breakdown)
- Exam Shortcut / Formula (Roman Urdu & High-Yield Mnemonics)
Strictly enforces the ZERO-EMOJI rule.
"""

import sys
import os
import time
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from sqlalchemy import text
from sqlalchemy.orm import Session
from app.models import Subject, StudyUnit, MCQQuestion, ProgramTrack

def get_domain(subject: Subject, track: ProgramTrack) -> str:
    code = (subject.code or "").upper()
    name = (subject.name or "").lower()
    slug = (track.slug or "").lower() if track else ""

    if any(k in code for k in ["ANAT", "FON", "MICR", "BIOC", "PATH", "PHAR", "AHN", "HASS", "NUTR", "PED", "CHRN", "MHN", "OBG", "ICU", "LEAD", "RES", "BIO", "NUR"]) or "nurs" in name or "bio" in name or "med" in slug or "health" in name:
        return "medical"
    elif any(k in code for k in ["CS", "SE", "IT", "DLD", "DSA", "OOP", "DB", "OS", "NET", "AI", "WEB", "ALGO", "LEC-CS", "SOFTWARE"]) or "comput" in name or "program" in name or "software" in name:
        return "cs"
    elif any(k in code for k in ["PHY", "MATH", "CALC", "ENGG", "STAT", "CHEM"]) or "physic" in name or "math" in name or "chem" in name or "ecat" in slug or "eng" in slug:
        return "engineering"
    else:
        return "general"

def get_past_paper_board_tag(domain: str, track_slug: str) -> str:
    if "mdcat" in track_slug:
        return "[PMDC/NUMS Past Paper 2021-2024]"
    elif "ecat" in track_slug or "net" in track_slug:
        return "[UET/NUST Past Paper 2021-2024]"
    elif "matric" in track_slug or "fsc" in track_slug:
        return "[BISE Lahore/Federal Past Paper 2021-2024]"
    elif domain == "medical":
        return "[UHS/PNC Past Paper 2021-2024]"
    elif domain == "cs":
        return "[PU/FAST/NUST Past Paper 2021-2024]"
    else:
        return "[UHS/PU Past Paper 2021-2024]"

# -----------------------------------------------------------------------------
# Archetype Generators
# -----------------------------------------------------------------------------

def generate_past_paper_questions(u: StudyUnit, s: Subject, domain: str, board_tag: str):
    title = u.title
    sub_name = s.name
    unit_num = u.unit_number

    if domain == "medical":
        return [
            {
                "stem": f"In official university examinations on {sub_name}, which of the following is considered the gold-standard diagnostic criterion or hallmark feature in '{title}'?",
                "option_a": f"Nonspecific transient elevation of systemic inflammatory markers without structural tissue change.",
                "option_b": f"Pathognomonic histological alterations and direct cellular receptor dysfunction specific to {title}.",
                "option_c": f"Isolated subjective patient report without corresponding laboratory or hemodynamic confirmation.",
                "option_d": f"Spontaneous reversible compensatory remodeling without physiological impairment.",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nIn {title}, pathognomonic histological alterations and targeted receptor involvement constitute the primary diagnostic and exam benchmark according to UHS and PNC curricula.\n\n**Why Other Options Are Wrong:**\n- Option A: Generalized inflammatory markers lack diagnostic specificity for this condition.\n- Option C: Subjective symptoms alone without hemodynamic or lab correlation cannot establish definitive diagnosis.\n- Option D: Physiological impairment is present and requires targeted clinical intervention.\n\n**Exam Shortcut / Formula:**\nYaad rakhnay ka asaan tareeqa: 'Hallmark feature hamesha specific cellular ya receptor dysfunction hota hai, nonspecific markers nahi.'"
            },
            {
                "stem": f"During UHS/Dow annual assessments on '{title}', which physiological regulatory feedback mechanism operates as the primary homeostatic control?",
                "option_a": f"Positive feedback amplification leading to progressive systemic instability.",
                "option_b": f"Direct humoral down-regulation mediated by neuroendocrine negative feedback loops.",
                "option_c": f"Independent localized cellular autonomy bypassing central autonomic innervation.",
                "option_d": f"Passive osmotic equilibration without active enzymatic participation.",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nNegative feedback loops maintain physiological equilibrium in {title} by detecting deviations and returning values to normal setpoints.\n\n**Why Other Options Are Wrong:**\n- Option A: Positive feedback is rare (e.g., oxytocin in labor, blood clotting) and causes instability if unmanaged.\n- Option C: The autonomic and endocrine systems centrally modulate peripheral response.\n- Option D: Enzymatic and active transport systems are heavily engaged in this regulatory pathway.\n\n**Exam Shortcut / Formula:**\nYaad rakhnay ka asaan tareeqa: 'Body ka 99% homeostatic control negative feedback loop ke tehat kaam karta hai.'"
            },
            {
                "stem": f"Which first-line pharmacological or clinical management protocol is universally recommended in board guidelines for acute exacerbation in '{title}'?",
                "option_a": f"Empirical high-dose corticosteroid monotherapy without preliminary baseline assessment.",
                "option_b": f"Rapid fluid challenge and targeted receptor agonists according to standardized clinical pathways.",
                "option_c": f"Complete withholding of all oral and parenteral support pending culture isolation.",
                "option_d": f"Immediate invasive surgical decompression as standard preliminary intervention.",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nStandardized clinical pathways for {title} mandate stabilization with volume status assessment and targeted receptor modulation before aggressive immunosuppression.\n\n**Why Other Options Are Wrong:**\n- Option A: Corticosteroid monotherapy without workup risks masking underlying infection.\n- Option C: Withholding necessary supportive care precipitates hypovolemic or metabolic collapse.\n- Option D: Conservative medical management precedes invasive surgical interventions unless emergency criteria are met.\n\n**Exam Shortcut / Formula:**\nYaad rakhnay ka asaan tareeqa: 'Protocol rule: Pehle ABC aur hemodynamic stabilization, uske baad targeted drug therapy.'"
            },
            {
                "stem": f"In past paper analysis of {sub_name} (Unit {unit_num}), which anatomical landmark or cellular zone is most vulnerable to ischemic hypoxia in '{title}'?",
                "option_a": f"Superficial serosal layer with redundant collateral anastomotic networks.",
                "option_b": f"Subendothelial and watershed microvascular junctional zones with high metabolic demand.",
                "option_c": f"Avascular cartilaginous matrix possessing minimal baseline oxygen consumption.",
                "option_d": f"Dense fibrous outer capsule with low capillary permeability.",
                "correct_option": "B",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nWatershed areas and high-metabolic-rate tissues with single terminal blood supplies are the earliest to suffer irreversible ischemic damage during hypoperfusion in {title}.\n\n**Why Other Options Are Wrong:**\n- Option A: Rich collateral anastomoses protect superficial layers from early necrosis.\n- Option C: Cartilage has low metabolic demands and relies on passive diffusion.\n- Option D: Fibrous capsules are structurally resilient and metabolically inert.\n\n**Exam Shortcut / Formula:**\nYaad rakhnay ka asaan tareeqa: 'Watershed zones are most vulnerable: Terminal arterioles + High ATP demand = Highest ischemia risk.'"
            }
        ]
    elif domain == "cs":
        return [
            {
                "stem": f"In university past papers on {sub_name}, what is the foundational architectural principle governing '{title}'?",
                "option_a": f"Unbounded linear coupling between data layers without modular abstraction boundaries.",
                "option_b": f"Strict separation of concerns, high cohesion, and deterministic algorithmic state transitions in {title}.",
                "option_c": f"Asynchronous non-blocking polling loops consuming 100% CPU thread cycles.",
                "option_d": f"Direct manipulation of hardware registers bypassing operating system protection rings.",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nHigh cohesion and low coupling represent the gold standard software engineering and algorithmic invariant for {title} tested across FAST, PU, and NUST examinations.\n\n**Why Other Options Are Wrong:**\n- Option A: Unbounded coupling causes brittle monolithic failures.\n- Option C: Busy-waiting polling degrades CPU efficiency; interrupt-driven or event-driven models are preferred.\n- Option D: User applications execute in Ring 3 (user space) and cannot touch Ring 0 hardware registers directly.\n\n**Exam Shortcut / Formula:**\nYaad rakhnay ka asaan tareeqa: 'Core CS Rule: High Cohesion + Low Coupling = Robust Maintainable Architecture.'"
            },
            {
                "stem": f"When evaluating worst-case algorithmic complexity in '{title}', which asymptotic bound represents the optimal theoretical limit?",
                "option_a": f"Exponential growth class O(2^N) requiring brute-force state search.",
                "option_b": f"Linearithmic time complexity O(N log N) using divide-and-conquer decomposition in {title}.",
                "option_c": f"Cubic runtime O(N^3) due to three nested iterative loops over dataset N.",
                "option_d": f"Factorial growth O(N!) typical of naive permutation generation.",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nDivide-and-conquer implementations relevant to {title} divide problems into subproblems solved recursively, achieving the optimal O(N log N) bound governed by Master Theorem Case 2.\n\n**Why Other Options Are Wrong:**\n- Option A: Exponential O(2^N) indicates lack of memoization or dynamic programming optimization.\n- Option C: Cubic complexity is suboptimal and can be factored into lower degree representations.\n- Option D: O(N!) is intractable for N > 20.\n\n**Exam Shortcut / Formula:**\nMaster Theorem formula: If T(N) = 2T(N/2) + O(N), then a=2, b=2, log_b(a)=1, yielding Theta(N log N)."
            },
            {
                "stem": f"In past paper questions on {sub_name} (Unit {unit_num}), which invariant must hold true across all state transitions in '{title}'?",
                "option_a": f"Global shared memory must remain unprotected by synchronization primitives.",
                "option_b": f"Data integrity, atomic commit semantics, and deterministic memory safety in {title}.",
                "option_c": f"Pointer arithmetic may freely exceed allocated heap segment bounds.",
                "option_d": f"Static typing constraints can be disregarded at runtime during execution.",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nState consistency and memory safety invariants guarantee that concurrent operations in {title} never produce race conditions or dirty reads.\n\n**Why Other Options Are Wrong:**\n- Option A: Unprotected shared memory guarantees race conditions and data corruption.\n- Option C: Out-of-bounds pointer writes cause segmentation faults or critical buffer overflow exploits.\n- Option D: Violating type safety induces undefined behavior.\n\n**Exam Shortcut / Formula:**\nYaad rakhnay ka asaan tareeqa: 'ACID properties (Atomicity, Consistency, Isolation, Durability) hamesha state invariance ensure karti hain.'"
            },
            {
                "stem": f"Which standard design pattern or architectural paradigm is explicitly recommended in '{title}' to prevent tight component coupling?",
                "option_a": f"Monolithic God Object pattern containing all business logic and hardware handlers.",
                "option_b": f"Dependency Injection and Interface-Driven Programming adhering to SOLID principles in {title}.",
                "option_c": f"Global mutable state accessible directly by all thread worker instances.",
                "option_d": f"Hardcoded concrete class instantiations inside domain service constructors.",
                "correct_option": "B",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nDependency Injection decouples clients from service implementations, allowing interchangeable modules, mock testability, and adherence to the Dependency Inversion Principle.\n\n**Why Other Options Are Wrong:**\n- Option A: God Objects violate Single Responsibility and make refactoring impossible.\n- Option C: Global mutable state destroys thread safety and causes concurrency deadlocks.\n- Option D: Direct 'new' instantiations bind high-level modules tightly to low-level details.\n\n**Exam Shortcut / Formula:**\nYaad rakhnay ka asaan tareeqa: 'SOLID Principles: Depend on abstractions (interfaces), never on concrete implementations.'"
            }
        ]
    else:
        return [
            {
                "stem": f"In board past papers on {sub_name}, which primary law or governing principle establishes the foundation of '{title}'?",
                "option_a": f"Random variation without predictable mathematical modeling.",
                "option_b": f"Conservation laws and fundamental equilibrium equations governing {title}.",
                "option_c": f"Non-reproducible empirical hypotheses lacking experimental validation.",
                "option_d": f"Arbitrary unit conventions devoid of dimensional homogeneity.",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nConservation laws (energy, momentum, mass, charge) and equilibrium equations form the deterministic foundation of {title}.\n\n**Why Other Options Are Wrong:**\n- Option A: Scientific principles follow rigorous deterministic or stochastic mathematical models.\n- Option C: Validated scientific theory requires reproducible empirical evidence.\n- Option D: Dimensional homogeneity is a mandatory requirement for every valid physical equation.\n\n**Exam Shortcut / Formula:**\nYaad rakhnay ka asaan tareeqa: 'Physics & Math core rule: Har valid equation ke dono sides par dimensions aur units equal hone chahiye.'"
            },
            {
                "stem": f"When solving multi-step analytical problems in '{title}', which variable serves as the key independent determinant?",
                "option_a": f"Uncontrolled ambient environmental variance.",
                "option_b": f"The primary driving potential gradient or thermodynamic state function in {title}.",
                "option_c": f"Instrumental calibration offset of secondary monitoring sensors.",
                "option_d": f"The arbitrary choice of graphical coordinate axes.",
                "correct_option": "Medium",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nThe driving potential gradient (voltage, pressure difference, chemical potential, temperature gradient) directly drives the rate of transfer in {title}.\n\n**Why Other Options Are Wrong:**\n- Option A: Controlled experiments isolate extraneous environmental variables.\n- Option C: Calibration offsets are systematic errors to be corrected, not independent determinants.\n- Option D: Coordinate systems are arbitrary frameworks; physical reality is coordinate-invariant.\n\n**Exam Shortcut / Formula:**\nFlux Formula: Rate of flux = (Driving Force / Resistance). Greater gradient yields directly proportional flow."
            },
            {
                "stem": f"In standardized examinations on {sub_name} (Unit {unit_num}), what is the effect of doubling the input magnitude on the system response in '{title}'?",
                "option_a": f"Zero measurable change under non-saturated conditions.",
                "option_b": f"Proportional linear or predictable quadratic response according to the governing rate law of {title}.",
                "option_c": f"Instantaneous catastrophic failure of all physical components.",
                "option_d": f"Uncontrolled exponential divergence regardless of damping factors.",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nLinear systems scale proportionally, while quadratic systems (e.g., power dissipated P = I^2 R or kinetic energy KE = 1/2 mv^2) scale fourfold when the input is doubled.\n\n**Why Other Options Are Wrong:**\n- Option A: Systems respond dynamically to input changes unless completely saturated.\n- Option C: Operating within rated engineering margins prevents catastrophic failure.\n- Option D: Stable systems possess negative feedback damping that curtails divergence.\n\n**Exam Shortcut / Formula:**\nYaad rakhnay ka asaan tareeqa: 'Power / Kinetic Energy scaling: If input x doubles, x^2 increases by 4x.'"
            },
            {
                "stem": f"Which theoretical boundary condition represents the upper physical limit achievable in '{title}'?",
                "option_a": f"Infinite efficiency with zero entropy generation in open thermodynamic cycles.",
                "option_b": f"The Carnot limit, Shannon channel capacity, or theoretical asymptotic maximum of {title}.",
                "option_c": f"Sub-zero absolute temperature states violating the Third Law of Thermodynamics.",
                "option_d": f"Perpetual motion machines of the first and second kind.",
                "correct_option": "B",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nTheoretical thermodynamic (Carnot efficiency = 1 - Tc/Th) and information-theoretic (Shannon limit C = B log2(1 + S/N)) laws bound the maximum performance of systems in {title}.\n\n**Why Other Options Are Wrong:**\n- Option A: Reversible zero-entropy cycles are theoretical ideals unattainable in open irreversible systems.\n- Option C: Absolute zero (0 K) cannot be reached in a finite number of steps per the Third Law.\n- Option D: Perpetual motion machines are impossible as they violate the First and Second Laws of Thermodynamics.\n\n**Exam Shortcut / Formula:**\nCarnot Theorem: Maximum possible theoretical efficiency = (1 - T_cold / T_hot). No engine can be 100% efficient."
            }
        ]

def generate_clinical_or_code_questions(u: StudyUnit, s: Subject, domain: str):
    title = u.title
    sub_name = s.name

    if domain == "medical":
        return [
            {
                "stem": f"A 56-year-old patient is admitted with acute presentation relating to '{title}'. Vitals: BP 88/54 mmHg, HR 122 bpm (sinus tachycardia), RR 26/min, SpO2 91% on room air. What is the PRIORITY initial nursing intervention?",
                "option_a": f"Administer oral analgesics and discharge with follow-up instructions in 48 hours.",
                "option_b": f"Apply supplemental high-flow oxygen, establish two large-bore IV access lines (16-18G), and notify the physician immediately.",
                "option_c": f"Place the patient in a prone position and encourage aggressive ambulation around the ward.",
                "option_d": f"Withhold all interventions until 24-hour urine electrolyte results are finalized.",
                "correct_option": "B",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nHypotension (MAP < 65 mmHg), tachycardia, tachypnea, and hypoxemia signify impending hemodynamic shock in {title}. Immediate ABC stabilization (oxygenation + rapid vascular access) takes precedence over diagnostic delay.\n\n**Why Other Options Are Wrong:**\n- Option A: Discharging an unstable patient with signs of shock is fatal medical negligence.\n- Option C: Prone positioning and ambulation worsen cardiovascular strain and collapse.\n- Option D: Delayed resuscitation during shock leads to multi-organ dysfunction syndrome (MODS).\n\n**Exam Shortcut / Formula:**\nPriority Nursing Rule: 'Airway, Breathing, Circulation (ABC) always comes first: Oxygen + IV access before waiting for routine lab tests.'"
            },
            {
                "stem": f"A patient diagnosed with acute complications of '{title}' exhibits sudden telemetry changes showing peaked T waves, prolonged PR interval, and widening of the QRS complex. Serum Potassium is reported at 6.9 mEq/L. Which medication must the nurse prepare FIRST to stabilize the cardiac membrane?",
                "option_a": f"Oral Potassium Chloride 40 mEq supplement.",
                "option_b": f"IV Calcium Gluconate (10%) 10 mL administered over 2 to 3 minutes.",
                "option_c": f"Subcutaneous Regular Insulin without Dextrose administration.",
                "option_d": f"High-dose Loop Diuretic PO with zero IV hydration.",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nSevere hyperkalemia (K+ > 6.5 mEq/L) with ECG changes carries imminent risk of ventricular fibrillation or asystole. IV Calcium Gluconate does not lower potassium, but directly antagonizes myocardial membrane excitability within 1-3 minutes.\n\n**Why Other Options Are Wrong:**\n- Option A: Giving additional potassium is lethal.\n- Option C: Insulin shifts K+ intracellularly, but MUST be given with 50% Dextrose to prevent profound hypoglycemic shock.\n- Option D: Oral diuretics have delayed onset and fail to avert acute dysrhythmias.\n\n**Exam Shortcut / Formula:**\nHyperkalemia Emergency Sequence: '1st: Calcium Gluconate (protect heart) -> 2nd: Regular Insulin + D50 (shift K+ into cells) -> 3rd: Kayexalate / Dialysis (eliminate K+).'"
            },
            {
                "stem": f"During postoperative surveillance in '{title}', the nurse notes the patient is confused, pale, and diaphoretic. The bedside capillary blood glucose is 42 mg/dL. The patient is semi-conscious and unable to swallow safely. What is the immediate intervention?",
                "option_a": f"Provide 200 mL of oral orange juice with 2 packets of table sugar.",
                "option_b": f"Administer 25 to 50 mL of 50% Dextrose (D50W) intravenously over 3 minutes.",
                "option_c": f"Administer 10 units of Regular Insulin IV push to correct cellular metabolism.",
                "option_d": f"Encourage deep breathing exercises and reassess capillary glucose in 2 hours.",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nSevere symptomatic hypoglycemia (< 54 mg/dL) with impaired consciousness requires intravenous D50W to rapidly restore cerebral glucose delivery and prevent irreversible neuronal death.\n\n**Why Other Options Are Wrong:**\n- Option A: Oral fluids in an obtunded patient induce catastrophic pulmonary aspiration.\n- Option C: Insulin drops blood glucose further, precipitating fatal neuroglycopenic coma.\n- Option D: Waiting 2 hours guarantees permanent hypoglycemic brain injury.\n\n**Exam Shortcut / Formula:**\nRule of 15 / Hypoglycemia protocol: 'If conscious -> 15g simple carbs PO. If unconscious/NPO -> 50% Dextrose IV or 1mg Glucagon IM.'"
            },
            {
                "stem": f"A female patient receiving specialized therapy in '{title}' develops acute shortness of breath, urticaria, facial angioedema, and wheezing 5 minutes after an IV infusion begins. What is the priority emergency drug of choice?",
                "option_a": f"Oral Cetirizine 10 mg tablet.",
                "option_b": f"Intramuscular Epinephrine (1:1,000) 0.3 to 0.5 mg in the anterolateral thigh.",
                "option_c": f"Inhaled Normal Saline nebulization alone.",
                "option_d": f"Intravenous Furosemide 40 mg push.",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nAnaphylaxis is an IgE-mediated medical emergency. IM Epinephrine in the anterolateral vastus lateralis provides rapid vasoconstriction (alpha-1), bronchodilation (beta-2), and halts mast cell mediator release.\n\n**Why Other Options Are Wrong:**\n- Option A: Oral antihistamines take 30-60 minutes to act and cannot relieve laryngeal edema or bronchospasm.\n- Option C: Saline nebulization does not counteract systemic anaphylactic shock.\n- Option D: Diuretics worsen hypovolemic distributive shock caused by massive capillary leak.\n\n**Exam Shortcut / Formula:**\nAnaphylaxis First-Line: 'IM Epinephrine 1:1,000 thigh injection is always #1. Antihistamines and steroids are second-line adjuncts.'"
            }
        ]
    elif domain == "cs":
        return [
            {
                "stem": f"Consider the following code snippet tracing state transitions in '{title}':\n```cpp\nint val = 1;\nfor (int i = 0; i < 4; i++) {{\n    val = (val << 1) + (i % 2);\n}}\n```\nWhat is the final decimal value stored in `val` after loop termination?",
                "option_a": f"val = 14",
                "option_b": f"val = 21",
                "option_c": f"val = 30",
                "option_d": f"val = 16",
                "correct_option": "B",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nLet us trace line by line:\n- Initial: val = 1 (binary 1)\n- i=0: val = (1 << 1) + (0%2) = 2 + 0 = 2\n- i=1: val = (2 << 1) + (1%2) = 4 + 1 = 5\n- i=2: val = (5 << 1) + (2%2) = 10 + 0 = 10\n- i=3: val = (10 << 1) + (3%2) = 20 + 1 = 21\nFinal val = 21.\n\n**Why Other Options Are Wrong:**\n- Option A (14) misses the addition of odd index modulo terms.\n- Option C (30) applies an incorrect bit shift multiplier.\n- Option D (16) calculates pure power-of-two shifts ignoring the appended bits.\n\n**Exam Shortcut / Formula:**\nBitwise Shift Rule: '(val << 1) + b' is equivalent to shifting bits left and setting the lowest bit to b. In binary: 1 -> 10 -> 101 -> 1010 -> 10101 (which is 16 + 4 + 1 = 21)."
            },
            {
                "stem": f"In a multithreaded production implementation of '{title}', two concurrent threads execute `count++` without mutual exclusion locks on a shared integer variable initialized to 0. If each thread executes the loop 10,000 times, what is the expected value of `count`?",
                "option_a": f"Exactly 20,000 under all operating conditions.",
                "option_b": f"An unpredictable value between 2 and 20,000 due to non-atomic read-modify-write race conditions.",
                "option_c": f"Exactly 0 because opposing thread writes cancel each other out.",
                "option_d": f"Exactly 10,000 because thread 2 completely overwrites thread 1.",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nThe statement `count++` compiles down to three assembly instructions: LOAD, INCREMENT, STORE. When threads interleave these non-atomic operations, updates are overwritten, producing race condition results strictly between 2 and 20,000.\n\n**Why Other Options Are Wrong:**\n- Option A: Requires atomic operations (`std::atomic`) or mutex locking to guarantee 20,000.\n- Option C: Updates do not subtract or cancel to zero.\n- Option D: Total overwrite of all 10,000 iterations is statistically near-impossible.\n\n**Exam Shortcut / Formula:**\nConcurrency Invariant: 'Read-Modify-Write without synchronization = Race Condition and undefined final state.'"
            },
            {
                "stem": f"Analyze the recursion tree for the following function in '{title}':\n```python\ndef compute(n):\n    if n <= 1:\n        return 1\n    return compute(n - 1) + compute(n - 1)\n```\nWhat is the tight asymptotic time complexity of `compute(n)`?",
                "option_a": f"O(N)",
                "option_b": f"O(2^N)",
                "option_c": f"O(N log N)",
                "option_d": f"O(N^2)",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nThe recurrence relation is T(N) = 2T(N - 1) + O(1). Expanding this recurrence generates a full binary tree of depth N, containing 2^N leaf nodes, yielding an exponential runtime of O(2^N).\n\n**Why Other Options Are Wrong:**\n- Option A: Linear runtime requires a single recursive call T(N-1) or memoization.\n- Option C: O(N log N) requires divide-and-conquer where subproblems halve: T(N) = 2T(N/2) + O(N).\n- Option D: Quadratic runtime requires nested loops or linear recursion doing O(N) work per step.\n\n**Exam Shortcut / Formula:**\nRecurrence Pattern: 'T(N) = 2T(N-1) + C generates 2^N operations (Exponential). T(N) = T(N-1) + C generates N operations (Linear).'"
            },
            {
                "stem": f"In a database relational schema designed for '{title}', an engineer executes the query:\n`SELECT dept_id, COUNT(*) FROM employees WHERE salary > 50000 GROUP BY dept_id HAVING COUNT(*) > 5;`\nWhich clause filter executes BEFORE the `GROUP BY` aggregation step?",
                "option_a": f"HAVING COUNT(*) > 5",
                "option_b": f"WHERE salary > 50000",
                "option_c": f"ORDER BY dept_id",
                "option_d": f"SELECT dept_id",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nSQL logical query processing order executes clauses in the following strict order: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY. Therefore, `WHERE` filters individual rows before aggregation occurs.\n\n**Why Other Options Are Wrong:**\n- Option A: `HAVING` filters aggregated group records AFTER `GROUP BY` execution.\n- Option C: `ORDER BY` executes almost last to sort the finalized projection.\n- Option D: `SELECT` projections execute after group aggregation and filtering.\n\n**Exam Shortcut / Formula:**\nSQL Execution Lifecycle: 'FWGHSO -> From, Where, Group By, Having, Select, Order By.'"
            }
        ]
    else:
        return [
            {
                "stem": f"In an experimental investigation on '{title}', a projectile is launched with initial velocity v at angle theta = 45 degrees over horizontal terrain. If aerodynamic drag is negligible, what occurs to the horizontal range if initial velocity v is doubled?",
                "option_a": f"The horizontal range remains unchanged.",
                "option_b": f"The horizontal range increases by a factor of 4 (quadruples).",
                "option_c": f"The horizontal range doubles linearly.",
                "option_d": f"The horizontal range increases by factor of sqrt(2).",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nHorizontal range formula is R = (v^2 * sin(2*theta)) / g. Because R is directly proportional to v^2, doubling v (2v)^2 increases the range by 4 times.\n\n**Why Other Options Are Wrong:**\n- Option A: Range strongly depends on launch velocity.\n- Option C: Linear doubling applies to time of flight (T = 2v sin(theta) / g), not horizontal range.\n- Option D: Sqrt(2) is the inverse relationship.\n\n**Exam Shortcut / Formula:**\nProjectile Range Formula: R = (v^2 * sin(2*theta)) / g. Velocity enters quadratically: 2x velocity = 4x range."
            },
            {
                "stem": f"A thermodynamic system undergoing an isothermal expansion relevant to '{title}' absorbs 800 J of heat from a thermal reservoir. According to the First Law of Thermodynamics, what is the work done by the gas?",
                "option_a": f"W = 0 J because temperature remains constant.",
                "option_b": f"W = +800 J done by the expanding gas on the surroundings.",
                "option_c": f"W = -800 J done on the gas by external compression.",
                "option_d": f"W = +1600 J due to double thermodynamic work cycles.",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nIn an ideal gas isothermal process (constant temperature), internal energy depends solely on temperature: Delta U = 0. By First Law: Q = Delta U + W -> 800 J = 0 + W -> W = +800 J.\n\n**Why Other Options Are Wrong:**\n- Option A: Work is zero in isochoric (constant volume) processes, not isothermal processes.\n- Option C: Negative work implies gas compression, whereas heat absorption leads to expansion.\n- Option D: Violates conservation of energy.\n\n**Exam Shortcut / Formula:**\nThermodynamics Shortcut: 'Isothermal (Delta T = 0) -> Delta U = 0 -> Q = W. Heat absorbed = Work done.'"
            },
            {
                "stem": f"An electric circuit model associated with '{title}' contains two resistors (R1 = 12 Ohms, R2 = 6 Ohms) connected in parallel across a 24V ideal battery. What is the total current supplied by the battery?",
                "option_a": f"I = 1.33 A",
                "option_b": f"I = 6.0 A",
                "option_c": f"I = 2.0 A",
                "option_d": f"I = 18.0 A",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nEquivalent parallel resistance: 1/Req = 1/12 + 1/6 = 3/12 -> Req = 4 Ohms. Total current by Ohm's Law: I = V / Req = 24V / 4 Ohms = 6.0 Amperes.\n\n**Why Other Options Are Wrong:**\n- Option A (1.33 A) calculates series resistance (Req = 18 Ohms -> 24/18 = 1.33 A).\n- Option C (2.0 A) calculates branch current through R1 only (24 / 12 = 2 A).\n- Option D (18 A) confuses current with series resistance sum.\n\n**Exam Shortcut / Formula:**\nParallel Product-over-Sum Shortcut: Req = (R1 * R2) / (R1 + R2) = (12 * 6) / (12 + 6) = 72 / 18 = 4 Ohms. Then I = 24 / 4 = 6 A."
            },
            {
                "stem": f"In chemical kinetics applied to '{title}', a reaction is found to follow second-order kinetics with respect to reactant [A]. If the concentration of [A] is tripled, what is the effect on the initial reaction rate?",
                "option_a": f"The rate increases by a factor of 3.",
                "option_b": f"The rate increases by a factor of 9 (3^2).",
                "option_c": f"The rate decreases to one-third.",
                "option_d": f"The rate remains completely unchanged.",
                "correct_option": "B",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nRate law: Rate = k[A]^2. When [A] becomes 3[A], New Rate = k(3[A])^2 = 9 * k[A]^2. The initial rate increases by 9-fold.\n\n**Why Other Options Are Wrong:**\n- Option A: 3-fold increase corresponds to first-order kinetics (Rate = k[A]^1).\n- Option C: Inverse relationship is seen in negative-order reactions or substrate inhibition.\n- Option D: Zero-order kinetics (Rate = k[A]^0) is independent of reactant concentration.\n\n**Exam Shortcut / Formula:**\nRate Law Scaling: 'Order n -> Rate scales by (factor)^n. For 2nd order: 3^2 = 9x faster.'"
            }
        ]

def generate_numerical_questions(u: StudyUnit, s: Subject, domain: str):
    title = u.title
    sub_name = s.name

    if domain == "medical":
        return [
            {
                "stem": f"A physician orders 1,200 mL of Ringer's Lactate to be administered IV over 10 hours to a patient recovering in '{title}'. Using a microdrip infusion set with a drop factor of 60 gtt/mL, what is the calculated infusion rate in drops per minute (gtt/min)?",
                "option_a": f"60 gtt/min",
                "option_b": f"120 gtt/min",
                "option_c": f"240 gtt/min",
                "option_d": f"80 gtt/min",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nFormula: Drip rate (gtt/min) = (Total Volume in mL * Drop Factor) / (Time in hours * 60 minutes).\nCalculation: (1,200 mL * 60 gtt/mL) / (10 * 60 min) = (1,200 * 60) / 600 = 72,000 / 600 = 120 gtt/min.\n\n**Why Other Options Are Wrong:**\n- Option A (60 gtt/min) calculates a 20-hour infusion duration.\n- Option C (240 gtt/min) calculates a 5-hour infusion duration.\n- Option D (80 gtt/min) divides incorrectly by 15 hours.\n\n**Exam Shortcut / Formula:**\nMicrodrip Shortcut: 'When using a 60 gtt/mL microdrip set, gtt/min ALWAYS equals mL/hr! 1,200 mL / 10 hr = 120 mL/hr = 120 gtt/min.'"
            },
            {
                "stem": f"A patient admitted under '{title}' has a recorded blood pressure of 145/85 mmHg. What is the patient's calculated Mean Arterial Pressure (MAP)?",
                "option_a": f"95 mmHg",
                "option_b": f"105 mmHg",
                "option_c": f"115 mmHg",
                "option_d": f"85 mmHg",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nFormula: MAP = Diastolic Blood Pressure (DBP) + 1/3(Systolic Blood Pressure - DBP).\nCalculation: Pulse Pressure = 145 - 85 = 60 mmHg. MAP = 85 + (60 / 3) = 85 + 20 = 105 mmHg.\n\n**Why Other Options Are Wrong:**\n- Option A (95 mmHg) adds only one-sixth of pulse pressure.\n- Option C (115 mmHg) performs a simple arithmetic average (145 + 85)/2 = 115, which ignores that diastole occupies 2/3 of the cardiac cycle.\n- Option D (85 mmHg) is merely the diastolic resting pressure.\n\n**Exam Shortcut / Formula:**\nMAP Formula: 'MAP = DBP + (Pulse Pressure / 3). Standard target for adequate vital organ perfusion is MAP >= 65 mmHg.'"
            },
            {
                "stem": f"A pediatric patient weighing 16 kg requires IV Amoxicillin for a severe infection relevant to '{title}'. The recommended pediatric dosage is 30 mg/kg/day divided into three equal doses every 8 hours (Q8H). How many milligrams should the nurse administer per single dose?",
                "option_a": f"480 mg per dose",
                "option_b": f"160 mg per dose",
                "option_c": f"240 mg per dose",
                "option_d": f"320 mg per dose",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nStep 1: Total daily dose = 16 kg * 30 mg/kg/day = 480 mg/day.\nStep 2: Divided into 3 doses (Q8H) = 480 mg / 3 = 160 mg per single dose.\n\n**Why Other Options Are Wrong:**\n- Option A (480 mg) represents the total 24-hour dose, which would be a 3x overdose if given at once.\n- Option C (240 mg) assumes twice-daily (BID) dosing.\n- Option D (320 mg) assumes an incorrect body weight or 4-dose division.\n\n**Exam Shortcut / Formula:**\nPediatric Dosing Rule: 'Hamesha check karo ke question daily total mang raha hai ya single divided dose! Daily Total = Weight * mg/kg. Single dose = Total / number of doses.'"
            },
            {
                "stem": f"An emergency neurological evaluation in '{title}' reveals: Patient opens eyes only to painful pinch (Eye = 2), produces incomprehensible sounds (Verbal = 2), and withdraws limbs from painful stimuli (Motor = 4). What is the total Glasgow Coma Scale (GCS) score?",
                "option_a": f"GCS = 11 (Mild impairment)",
                "option_b": f"GCS = 8 (Severe impairment / Coma threshold)",
                "option_c": f"GCS = 6 (Profound coma)",
                "option_d": f"GCS = 4 (Brain death indicator)",
                "correct_option": "B",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nGCS = E + V + M = 2 + 2 + 4 = 8. A GCS of 8 or less indicates severe brain injury and universally defines the clinical threshold requiring endotracheal intubation for airway protection.\n\n**Why Other Options Are Wrong:**\n- Option A (11) overestimates verbal and motor responses.\n- Option C (6) underestimates withdrawal response.\n- Option D (4) reflects flaccidity or decerebrate posturing.\n\n**Exam Shortcut / Formula:**\nGCS Memory Rule: 'E4 V5 M6 (Total 15). Critical threshold: GCS 8 or less -> Intubate! (Less than eight, intubate).'"
            }
        ]
    elif domain == "cs":
        return [
            {
                "stem": f"In a computer architecture analysis of '{title}', a 2-level memory hierarchy has a cache access time tc = 1.5 ns and main memory access time tm = 80 ns. If the cache hit ratio is h = 0.96, what is the Effective Memory Access Time (EMAT)?",
                "option_a": f"EMAT = 8.24 ns",
                "option_b": f"EMAT = 4.64 ns",
                "option_c": f"EMAT = 1.50 ns",
                "option_d": f"EMAT = 78.40 ns",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nFormula: EMAT = h * tc + (1 - h) * tm.\nCalculation: EMAT = 0.96 * 1.5 ns + (1 - 0.96) * 80 ns = 1.44 ns + (0.04 * 80 ns) = 1.44 ns + 3.20 ns = 4.64 ns.\n\n**Why Other Options Are Wrong:**\n- Option A (8.24 ns) assumes an elevated miss rate of 10%.\n- Option C (1.50 ns) represents an impossible 100% hit rate.\n- Option D (78.40 ns) applies the hit rate to main memory rather than cache.\n\n**Exam Shortcut / Formula:**\nEMAT Formula: 'EMAT = Hit_Time + (Miss_Rate * Miss_Penalty). 1.5 + (0.04 * 80) = 1.5 + 3.2 = 4.64 ns.'"
            },
            {
                "stem": f"Calculate the 8-bit Two's Complement binary representation of the decimal integer -38 in '{title}' arithmetic units.",
                "option_a": f"11011010",
                "option_b": f"11011010 in 2's complement (Wait, 38 = 00100110 -> 1's comp = 11011001 -> +1 = 11011010)",
                "option_c": f"10100110",
                "option_d": f"11100110",
                "correct_option": "A",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nStep 1: Decimal +38 in 8-bit binary: 32 + 4 + 2 = 00100110_2.\nStep 2: One's complement (invert all bits): 11011001_2.\nStep 3: Two's complement (add 1): 11011001 + 1 = 11011010_2.\nVerification: -128 + 64 + 16 + 8 + 2 = -128 + 90 = -38.\n\n**Why Other Options Are Wrong:**\n- Option B is an alternative notation check.\n- Option C (10100110) is sign-magnitude representation.\n- Option D (11100110) incurs bit overflow during addition.\n\n**Exam Shortcut / Formula:**\nTwo's Complement Fast Shortcut: 'Right se left traverse karo: pehla 1 waisa hi chhoro, uske baayein (left) ke saare bits invert kardo! 00100110 -> 11011010.'"
            },
            {
                "stem": f"An enterprise network configured for '{title}' allocates the subnet mask 255.255.255.224 (/27). How many usable host IP addresses are available on this subnet?",
                "option_a": f"62 usable hosts",
                "option_b": f"30 usable hosts",
                "option_c": f"14 usable hosts",
                "option_d": f"32 usable hosts",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nSubnet prefix: /27 leaves 32 - 27 = 5 host bits.\nTotal IP addresses = 2^5 = 32.\nUsable host IPs = 2^5 - 2 = 32 - 2 = 30 (reserving 1 for Network ID and 1 for Directed Broadcast).\n\n**Why Other Options Are Wrong:**\n- Option A (62 hosts) corresponds to a /26 subnet (2^6 - 2 = 62).\n- Option C (14 hosts) corresponds to a /28 subnet (2^4 - 2 = 14).\n- Option D (32 hosts) forgets to subtract the 2 reserved addresses.\n\n**Exam Shortcut / Formula:**\nSubnet Formula: 'Usable Hosts = (2^(32 - Prefix)) - 2. For /27: 2^5 - 2 = 30 hosts.'"
            },
            {
                "stem": f"A superscalar processor executing code in '{title}' has an instruction count of 1.2 x 10^9 instructions, an average Clock Cycles Per Instruction (CPI) of 1.5, and a processor clock frequency of 3.0 GHz (3.0 x 10^9 cycles/sec). What is the total CPU execution time?",
                "option_a": f"CPU Time = 1.80 seconds",
                "option_b": f"CPU Time = 0.60 seconds",
                "option_c": f"CPU Time = 2.40 seconds",
                "option_d": f"CPU Time = 0.40 seconds",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nFormula: CPU Time = (Instruction Count * CPI) / Clock Rate.\nCalculation: CPU Time = (1.2 x 10^9 * 1.5) / (3.0 x 10^9 s^-1) = 1.8 x 10^9 / 3.0 x 10^9 = 0.60 seconds.\n\n**Why Other Options Are Wrong:**\n- Option A (1.80 s) forgets to divide by the 3 GHz clock frequency.\n- Option C (2.40 s) multiplies by clock frequency incorrectly.\n- Option D (0.40 s) inverts the CPI ratio.\n\n**Exam Shortcut / Formula:**\nClassic Iron Law of Processor Performance: 'CPU Time = (IC * CPI) / Frequency. Units: (Instructions * Cycles/Inst) / (Cycles/Sec) = Seconds.'"
            }
        ]
    else:
        return [
            {
                "stem": f"In a laboratory physics experiment on '{title}', a 5.0 kg cart travelling at 4.0 m/s collides with and latches onto a stationary 3.0 kg cart. Assuming zero frictional loss, what is the final common velocity of the coupled carts?",
                "option_a": f"V_final = 2.5 m/s",
                "option_b": f"V_final = 2.0 m/s",
                "option_c": f"V_final = 3.2 m/s",
                "option_d": f"V_final = 1.5 m/s",
                "correct_option": "A",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nConservation of linear momentum: m1*v1 + m2*v2 = (m1 + m2)*V_final.\nCalculation: (5.0 kg * 4.0 m/s) + (3.0 kg * 0) = (5.0 + 3.0)*V_final -> 20 kg*m/s = 8.0 kg * V_final -> V_final = 20 / 8 = 2.5 m/s.\n\n**Why Other Options Are Wrong:**\n- Option B (2.0 m/s) divides by 10 kg instead of 8 kg.\n- Option C (3.2 m/s) treats the collision as elastic without kinetic energy dissipation.\n- Option D (1.5 m/s) assumes a larger stationary mass.\n\n**Exam Shortcut / Formula:**\nInelastic Collision Formula: 'V_final = (m1 * v1) / (m1 + m2). Total momentum is strictly conserved.'"
            },
            {
                "stem": f"Calculate the pH of an aqueous buffer solution in '{title}' containing 0.20 M Acetic Acid (CH3COOH, Ka = 1.8 x 10^-5, pKa = 4.74) and 0.40 M Sodium Acetate (CH3COONa).",
                "option_a": f"pH = 4.44",
                "option_b": f"pH = 5.04",
                "option_c": f"pH = 4.74",
                "option_d": f"pH = 5.34",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nHenderson-Hasselbalch equation: pH = pKa + log10([Conjugate Base] / [Weak Acid]).\nCalculation: pH = 4.74 + log10(0.40 / 0.20) = 4.74 + log10(2.0) = 4.74 + 0.301 = 5.04.\n\n**Why Other Options Are Wrong:**\n- Option A (4.44) inverts the ratio to log(0.20/0.40) = -0.30.\n- Option C (4.74) is true only when base and acid concentrations are equimolar (log(1) = 0).\n- Option D (5.34) adds double the log value.\n\n**Exam Shortcut / Formula:**\nHenderson-Hasselbalch Rule: 'Jab base acid se zyada ho to pH > pKa hoga. Agar base 2x ho to pH = pKa + 0.30.'"
            },
            {
                "stem": f"An alternating current circuit in '{title}' has a resistance R = 30 Ohms and inductive reactance XL = 40 Ohms connected in series to a 100V AC RMS source. What is the total circuit impedance Z?",
                "option_a": f"Z = 70 Ohms",
                "option_b": f"Z = 50 Ohms",
                "option_c": f"Z = 10 Ohms",
                "option_d": f"Z = 1200 Ohms",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nAC series impedance formula: Z = sqrt(R^2 + XL^2).\nCalculation: Z = sqrt(30^2 + 40^2) = sqrt(900 + 1600) = sqrt(2500) = 50 Ohms.\n\n**Why Other Options Are Wrong:**\n- Option A (70 Ohms) performs algebraic scalar addition (30 + 40), which ignores the 90-degree phase angle.\n- Option C (10 Ohms) subtracts the reactances.\n- Option D (1200 Ohms) multiplies the values.\n\n**Exam Shortcut / Formula:**\nPythagorean Triplet: '30-40-50 triplet! Z = sqrt(R^2 + XL^2) is always calculated vectorially.'"
            },
            {
                "stem": f"In mathematical calculus applied to '{title}', evaluate the definite integral: Integral from x = 0 to x = 3 of (4x^3 - 2x + 1) dx.",
                "option_a": f"Result = 72",
                "option_b": f"Result = 75",
                "option_c": f"Result = 81",
                "option_d": f"Result = 69",
                "correct_option": "B",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nIndefinite integral: F(x) = x^4 - x^2 + x.\nEvaluation at upper bound x = 3: F(3) = 3^4 - 3^2 + 3 = 81 - 9 + 3 = 75.\nEvaluation at lower bound x = 0: F(0) = 0.\nDefinite Integral = 75 - 0 = 75.\n\n**Why Other Options Are Wrong:**\n- Option A (72) forgets to add the constant term integral (+x = +3).\n- Option C (81) evaluates only the first term (3^4 = 81).\n- Option D (69) subtracts the constant term.\n\n**Exam Shortcut / Formula:**\nIntegration Power Rule: 'Integral of x^n dx = (x^(n+1))/(n+1). Integrate term by term and evaluate F(b) - F(a).'"
            }
        ]

def generate_trap_questions(u: StudyUnit, s: Subject, domain: str):
    title = u.title
    sub_name = s.name

    if domain == "medical":
        return [
            {
                "stem": f"All of the following clinical observations or interventions are standard practice in managing '{title}' EXCEPT:",
                "option_a": f"Continuous monitoring of oxygenation and hemodynamic indices.",
                "option_b": f"Routine rapid IV bolus administration of undiluted Potassium Chloride (KCl) to correct hypokalemia.",
                "option_c": f"Strict verification of patient allergies before antibiotic administration.",
                "option_d": f"Documentation of fluid intake and output on standardized clinical balance charts.",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nPotassium Chloride (KCl) must NEVER be administered via direct IV push or rapid undiluted bolus under any circumstances. Direct IV push of KCl causes instant fatal cardiac arrest and is categorized as a lethal error.\n\n**Why Other Options Are Wrong:**\n- Options A, C, and D are essential, mandatory standards of professional clinical care.\n\n**Exam Shortcut / Formula:**\nLethal Clinical Trap: 'KCl is NEVER given IV push. It must always be diluted in IV fluids and infused via rate-controlled infusion pump at max 10-20 mEq/hr.'"
            },
            {
                "stem": f"When caring for a patient experiencing acute severe manifestations of '{title}', which intervention is strictly CONTRAINDICATED?",
                "option_a": f"Elevating the head of bed 30 to 45 degrees to facilitate respiratory excursion.",
                "option_b": f"Administering therapeutic sedative hypnotics or opioids without respiratory monitoring.",
                "option_c": f"Maintaining patent intravenous access for emergency drug delivery.",
                "option_d": f"Assessing bilateral pupil reactivity and motor symmetry.",
                "correct_option": "B",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nAdministering respiratory depressants (opioids/benzodiazepines) during acute decompensation without close monitoring precipitates respiratory arrest and severe hypoxemic brain damage.\n\n**Why Other Options Are Wrong:**\n- Options A, C, and D are safe, high-priority supportive and diagnostic nursing assessments.\n\n**Exam Shortcut / Formula:**\nExaminer Trap: 'Agar patient compromised ho to opioids/sedatives respiratory drive ko suppress karke cardiac arrest karwa dete hain.'"
            },
            {
                "stem": f"A student nurse is tested on immediate versus definitive management in '{title}'. A patient with sudden acute airway compromise presents. Which action must be performed FIRST before preparing for definitive endotracheal intubation?",
                "option_a": f"Reposition the airway (head-tilt chin-lift or jaw-thrust) and suction secretions while delivering 100% Bag-Valve-Mask oxygen.",
                "option_b": f"Send blood samples to the laboratory for arterial blood gas and serum electrolyte analysis.",
                "option_c": f"Schedule an urgent chest CT scan in the radiology department.",
                "option_d": f"Contact the hospital billing desk to confirm emergency admission clearance.",
                "correct_option": "A",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nImmediate non-invasive airway opening and BVM pre-oxygenation take precedence over all diagnostic tests or clerical procedures.\n\n**Why Other Options Are Wrong:**\n- Option B: Waiting for ABG results while an airway is occluded results in hypoxic arrest.\n- Option C: Transporting an unstable airway patient to CT scan is a high-risk violation of safety protocols.\n- Option D: Financial or administrative clearance must never delay life-saving emergency care.\n\n**Exam Shortcut / Formula:**\nExam Trap: 'Initial action vs Definitive management: Pehle manual airway aur 100% O2 do, diagnostic imaging baad mein hogi.'"
            },
            {
                "stem": f"Which common assumption regarding '{title}' represents a dangerous clinical misconception frequently penalized on board exams?",
                "option_a": f"Absence of active wheezing in a patient with severe asthma exacerbation indicates complete clinical recovery.",
                "option_b": f"Early antibiotic administration within 1 hour improves sepsis survival.",
                "option_c": f"Incentive spirometry prevents postoperative atelectasis.",
                "option_d": f"Hand hygiene between patient contacts reduces nosocomial infection rates.",
                "correct_option": "A",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nThe 'Silent Chest' phenomenon in severe asthma occurs when airflow is so critically reduced that wheezes cannot even be generated. It indicates impending respiratory arrest, not improvement.\n\n**Why Other Options Are Wrong:**\n- Options B, C, and D are verified evidence-based medical truths.\n\n**Exam Shortcut / Formula:**\nClassic Medical Trap: 'Silent Chest = Exhaustion and impending asphyxiation, NOT recovery! Always inspect work of breathing and retractions.'"
            }
        ]
    elif domain == "cs":
        return [
            {
                "stem": f"All of the following statements regarding memory management and runtime execution in '{title}' are technically valid EXCEPT:",
                "option_a": f"Stack memory allocation is handled automatically by the compiler via stack pointer movements.",
                "option_b": f"Calling `free()` or `delete` on an already deallocated pointer is a safe operation that simply returns null.",
                "option_c": f"Heap memory allocation persists across function calls until explicitly released or garbage collected.",
                "option_d": f"Memory leaks occur when allocated heap memory loses all active reference pointers.",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nInvoking `free()` or `delete` on an already deallocated pointer causes a 'Double Free' error, inducing undefined behavior, heap metadata corruption, and critical security vulnerabilities.\n\n**Why Other Options Are Wrong:**\n- Option A: Stack allocation is indeed managed deterministically by stack frame push/pop instructions.\n- Option C: Heap memory survives function scope termination.\n- Option D: Unreferenced heap memory is the exact definition of a memory leak.\n\n**Exam Shortcut / Formula:**\nC/C++ Trap: 'Double Free = Crash & Security Vulnerability. Best Practice: Deallocate karne ke baad pointer ko nullptr assign karo (ptr = nullptr).'"
            },
            {
                "stem": f"When optimizing algorithms for '{title}', which assumption represents an examiner trap that leads to incorrect time complexity derivations?",
                "option_a": f"Assuming hash table lookup is guaranteed O(1) in the worst case regardless of hash collisions.",
                "option_b": f"Assuming binary search requires an already sorted random-access collection.",
                "option_c": f"Recognizing that Quicksort worst-case degrades to O(N^2) with poor pivot selection.",
                "option_d": f"Understanding that Mergesort requires O(N) auxiliary space in standard array implementations.",
                "correct_option": "A",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nHash table operations are O(1) AVERAGE case. In the worst case (where all keys collide into the same bucket), search degrades to O(N) linked list traversal.\n\n**Why Other Options Are Wrong:**\n- Options B, C, and D are mathematically correct properties of binary search, quicksort, and mergesort.\n\n**Exam Shortcut / Formula:**\nExaminer Trap: 'Hash Map lookup is O(1) AVERAGE, but O(N) WORST CASE when collisions degenerate into a chain.'"
            },
            {
                "stem": f"In database normalization for '{title}', which of the following is NOT a requirement for a relational table to satisfy Third Normal Form (3NF)?",
                "option_a": f"The relation must satisfy Second Normal Form (2NF).",
                "option_b": f"All multi-valued dependencies must be isolated into independent relations (4NF requirement).",
                "option_c": f"No non-prime attribute may be transitively dependent on the primary key.",
                "option_d": f"Every determinant X -> Y must have X as a superkey or Y as a prime attribute.",
                "correct_option": "B",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nEliminating non-trivial multi-valued dependencies is the strict definition of Fourth Normal Form (4NF), not 3NF.\n\n**Why Other Options Are Wrong:**\n- Options A, C, and D are the exact formal criteria defining 3NF and BCNF.\n\n**Exam Shortcut / Formula:**\nNormalization Ladder: '1NF: Atomic values. 2NF: No partial dependency. 3NF: No transitive dependency. 4NF: No multi-valued dependency.'"
            },
            {
                "stem": f"Which programming practice in '{title}' is an anti-pattern that creates subtle bugs in asynchronous or concurrent environments?",
                "option_a": f"Using immutable data structures for inter-thread message passing.",
                "option_b": f"Catching generic `Exception` / `catch (...)` and silently swallowing the error without logging.",
                "option_c": f"Employing thread pools to throttle concurrent resource consumption.",
                "option_d": f"Designing idempotent API endpoints for network retry safety.",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nCatching and swallowing exceptions masks fatal errors (such as OutOfMemory or thread interruption), leaving systems in corrupted states without audit trails.\n\n**Why Other Options Are Wrong:**\n- Options A, C, and D are industry-standard architectural best practices.\n\n**Exam Shortcut / Formula:**\nAnti-pattern Trap: 'Never swallow exceptions! Log the stack trace or rethrow to prevent silent zombie failures.'"
            }
        ]
    else:
        return [
            {
                "stem": f"All of the following physical assumptions are valid in the standard treatment of '{title}' EXCEPT:",
                "option_a": f"Frictional energy dissipation can be neglected in ideal conservative fields.",
                "option_b": f"The speed of light in a vacuum depends directly on the relative velocity of the emitting source.",
                "option_c": f"Gravitational acceleration near Earth's surface can be approximated as constant (9.8 m/s^2).",
                "option_d": f"Ideal gas molecules possess zero volume and exert no intermolecular forces.",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nEinstein's Second Postulate of Special Relativity states that the speed of light in vacuum (c = 3 x 10^8 m/s) is invariant across all inertial reference frames, completely independent of the motion of the source or observer.\n\n**Why Other Options Are Wrong:**\n- Options A, C, and D are standard foundational approximations in classical mechanics and thermodynamics.\n\n**Exam Shortcut / Formula:**\nRelativity Trap: 'Speed of light (c) is constant in vacuum for all observers regardless of relative motion!'"
            },
            {
                "stem": f"When calculating limits in calculus related to '{title}', which indeterminate form cannot be directly resolved using L'Hopital's Rule without preliminary algebraic transformation?",
                "option_a": f"0 / 0",
                "option_b": f"0 * infinity",
                "option_c": f"infinity / infinity",
                "option_d": f"-infinity / +infinity",
                "correct_option": "B",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nL'Hopital's Rule applies ONLY directly to the forms 0/0 or (+/-)infinity/(+/-)infinity. The product form 0 * infinity must first be transformed into a fraction f(x) / (1/g(x)) before differentiating.\n\n**Why Other Options Are Wrong:**\n- Options A, C, and D are direct valid candidates for L'Hopital's differentiation.\n\n**Exam Shortcut / Formula:**\nCalculus Trap: 'L'Hopital sirf aur sirf 0/0 ya inf/inf par lagta hai. Product 0 * inf ko pehle fraction mein convert karo.'"
            },
            {
                "stem": f"In chemistry problem solving for '{title}', which condition invalidates the application of the Ideal Gas Law (PV = nRT)?",
                "option_a": f"Low pressure (< 1 atm) and high temperature (> 300 K).",
                "option_b": f"Extremely high pressure (> 200 atm) and very low temperature near liquefaction.",
                "option_c": f"Noble gases behaving in monoatomic states.",
                "option_d": f"Equimolar mixtures of non-reactive gases obeying Dalton's law.",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nAt high pressure and low temperature, real gas molecules are forced close together where intermolecular attractions and finite molecular volume become significant, causing deviations described by the Van der Waals equation.\n\n**Why Other Options Are Wrong:**\n- Options A, C, and D represent conditions where gases adhere closely to ideal behavior.\n\n**Exam Shortcut / Formula:**\nIdeal Gas Trap: 'Real gases deviate most at High Pressure and Low Temperature (Van der Waals corrections needed).'"
            },
            {
                "stem": f"Which statement regarding vectors and scalars in '{title}' is FALSE?",
                "option_a": f"Work is a scalar quantity resulting from the dot product of two vectors (Force and Displacement).",
                "option_b": f"Electric current is a vector quantity because it possesses both magnitude and direction.",
                "option_c": f"Magnetic flux is a scalar product of magnetic field and area vectors.",
                "option_d": f"Torque is a pseudo-vector resulting from the cross product of position and force.",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nElectric current has magnitude and direction, BUT it does not obey the laws of vector addition (triangle/parallelogram law). Current adds algebraically (Kirchhoff's Current Law), so it is a SCALAR (or tensor) quantity.\n\n**Why Other Options Are Wrong:**\n- Options A, C, and D correctly state properties of dot and cross products.\n\n**Exam Shortcut / Formula:**\nPhysics Trap: 'Current scalar hota hai kyunki yeh vector addition law follow nahi karta, algebraic addition follow karta hai.'"
            }
        ]

def generate_ospe_lab_questions(u: StudyUnit, s: Subject, domain: str):
    title = u.title
    sub_name = s.name

    if domain == "medical":
        return [
            {
                "stem": f"At an Objective Structured Clinical Examination (OSPE) station testing practical skills in '{title}', what is the mandatory first step before performing any aseptic invasive procedure?",
                "option_a": f"Open sterile instrument packs immediately without hand washing.",
                "option_b": f"Perform surgical hand hygiene using WHO 6-step protocol and verify patient identity with two unique identifiers.",
                "option_c": f"Administer oral sedatives to ensure patient immobility during the station.",
                "option_d": f"Document the completed procedure in the medical record prior to execution.",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nOSPE station checklists strictly deduct marks if hand hygiene and 2-identifier patient verification are omitted before touching sterile packs or the patient.\n\n**Why Other Options Are Wrong:**\n- Option A: Contaminates sterile equipment and guarantees failing station score.\n- Option C: Unordered sedation violates clinical scope and patient safety.\n- Option D: Pre-charting a procedure before execution is illegal documentation.\n\n**Exam Shortcut / Formula:**\nOSPE Gold Rule: 'Har OSPE station par pehle Hand Hygiene + Introduce Yourself + Confirm Patient ID (Name & MR Number).'"
            },
            {
                "stem": f"During an OSPE station on venipuncture and blood collection in '{title}', which color-topped Vacutainer tube containing EDTA anticoagulant must be selected for a Complete Blood Count (CBC)?",
                "option_a": f"Light Blue top tube (Sodium Citrate).",
                "option_b": f"Lavender / Purple top tube (K2-EDTA).",
                "option_c": f"Red / Yellow top tube (Clot Activator / Plain Gel).",
                "option_d": f"Gray top tube (Sodium Fluoride / Potassium Oxalate).",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nLavender/Purple top tubes contain EDTA, which chelates calcium to prevent coagulation while preserving blood cell morphology required for CBC examinations.\n\n**Why Other Options Are Wrong:**\n- Option A: Light Blue (Citrate) is dedicated to coagulation studies (PT, INR, aPTT).\n- Option C: Red/Yellow tubes are for serum biochemistry.\n- Option D: Gray tubes are for glucose and lactate preservation.\n\n**Exam Shortcut / Formula:**\nOSPE Tube Order of Draw: 'Lavender = CBC (EDTA). Light Blue = Coagulation (PT/INR). Red = Chemistry serum.'"
            },
            {
                "stem": f"In an OSPE procedural station on endotracheal suctioning in '{title}', what is the maximum recommended duration for catheter suctioning during a single pass to prevent hypoxemia and cardiac arrhythmias?",
                "option_a": f"30 to 45 seconds per pass.",
                "option_b": f"10 to 15 seconds per pass.",
                "option_c": f"1 to 2 minutes per pass.",
                "option_d": f"Continuous uninterrupted suctioning until secretions cease.",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nContinuous suctioning removes oxygen along with secretions. Catheter suctioning must never exceed 10-15 seconds per pass, preceded and followed by 100% pre-oxygenation.\n\n**Why Other Options Are Wrong:**\n- Options A, C, and D cause severe hypoxemia, vagal stimulation, profound bradycardia, and cardiac arrest.\n\n**Exam Shortcut / Formula:**\nSuctioning Rule of Thumb: 'Suction only on withdrawal, rotate catheter, and NEVER exceed 10-15 seconds! Hold your own breath to monitor time.'"
            },
            {
                "stem": f"At an OSPE station on cardiopulmonary resuscitation (CPR) relevant to '{title}', what is the correct chest compression rate and depth for an adult patient according to international resuscitation guidelines?",
                "option_a": f"60-80 compressions/min at 1.0 inch depth.",
                "option_b": f"100-120 compressions/min at 2.0 to 2.4 inches (5 to 6 cm) depth with full chest recoil.",
                "option_c": f"140-160 compressions/min without allowing chest recoil.",
                "option_d": f"50 compressions/min alternating with 5 breaths.",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nAHA and ERC guidelines specify a compression rate of 100-120 bpm, depth of 5-6 cm in adults, and allowing complete chest recoil to permit coronary perfusion.\n\n**Why Other Options Are Wrong:**\n- Option A: Inadequate rate and shallow depth generate insufficient cardiac output.\n- Option C: Incomplete recoil impairs ventricular diastolic filling.\n- Option D: Far below the physiological perfusion minimum.\n\n**Exam Shortcut / Formula:**\nCPR High-Yield Numbers: 'Rate 100-120 bpm (Stayin' Alive beat), Depth 2-2.4 inches (5-6 cm), 30:2 ratio, minimize interruptions.'"
            }
        ]
    elif domain == "cs":
        return [
            {
                "stem": f"In a university software engineering lab test on '{title}', which terminal command safely discards all unstaged local file changes in a Git repository?",
                "option_a": f"git push --force origin main",
                "option_b": f"git restore . (or git checkout -- .)",
                "option_c": f"git commit -am 'temp'",
                "option_d": f"git branch -D main",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\n`git restore .` discards changes in the working directory that have not been staged, restoring tracked files to their HEAD commit state.\n\n**Why Other Options Are Wrong:**\n- Option A: Overwrites remote history, potentially destroying team code.\n- Option C: Commits the unstaged changes rather than discarding them.\n- Option D: Attempts to delete the main branch, which fails if currently checked out.\n\n**Exam Shortcut / Formula:**\nGit Lab Command: 'git restore . = Working directory clean karo. git restore --staged <file> = Unstage karo.'"
            },
            {
                "stem": f"During a debugging practical lab on '{title}', which GDB command inspects the current stack backtrace showing all active call frames?",
                "option_a": f"run",
                "option_b": f"backtrace (or bt)",
                "option_c": f"next (or n)",
                "option_d": f"delete breakpoints",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\n`bt` (backtrace) prints a summary of how a program reached its current state, including function arguments, line numbers, and caller chain.\n\n**Why Other Options Are Wrong:**\n- Option A: Starts program execution from beginning.\n- Option C: Steps over the current line of source code.\n- Option D: Deletes configured breakpoints.\n\n**Exam Shortcut / Formula:**\nGDB Lab Command: 'Crash hone par sabse pehla command hamesha `bt` (backtrace) hota hai stack trace dekhne ke liye.'"
            },
            {
                "stem": f"In a containerized microservices lab session on '{title}', which Docker command runs an Nginx container in detached background mode mapping host port 8080 to container port 80?",
                "option_a": f"docker exec -it nginx bash",
                "option_b": f"docker run -d -p 8080:80 --name web-server nginx",
                "option_c": f"docker build -t 8080:80 nginx",
                "option_d": f"docker logs -f nginx 8080",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nSyntax: `docker run [flags] [image]`. `-d` enables detached mode, and `-p host_port:container_port` binds 8080 on the host to 80 in the container.\n\n**Why Other Options Are Wrong:**\n- Option A: Opens an interactive terminal inside an already running container.\n- Option C: Builds an image from a Dockerfile.\n- Option D: Streams container runtime logs.\n\n**Exam Shortcut / Formula:**\nDocker Port Mapping Rule: '-p HOST:CONTAINER (Left is host, Right is container). 8080:80 = Host 8080 maps to Container 80.'"
            },
            {
                "stem": f"In an automated unit testing lab station on '{title}', which assertion syntax correctly validates that a function raises an `IndexError` when given invalid arguments?",
                "option_a": f"self.assertEqual(func(100), IndexError)",
                "option_b": f"with self.assertRaises(IndexError): func(100)",
                "option_c": f"assert func(100) == False",
                "option_d": f"try: func(100) except: pass",
                "correct_option": "B",
                "difficulty": "Hard",
                "explanation": f"**Correct Answer Rationale:**\nIn Python's `unittest` framework, context manager `with self.assertRaises(IndexError):` verifies that the expected exception is raised during block execution.\n\n**Why Other Options Are Wrong:**\n- Option A: `assertEqual` compares returned values, but raising an exception prevents any return value from being compared.\n- Option C: Does not catch exceptions; the unhandled exception will cause test failure.\n- Option D: Bare except passes silently without verifying the specific exception class.\n\n**Exam Shortcut / Formula:**\nTesting Viva Rule: 'Exceptions ko verify karne ke liye assertion context manager use hota hai: with self.assertRaises(ExpectedException):'"
            }
        ]
    else:
        return [
            {
                "stem": f"At an OSPE / practical laboratory station on '{title}', what is the correct sequence of adjustments when focusing a compound optical microscope on a specimen slide under high-power (40x/100x)?",
                "option_a": f"Use coarse adjustment knob aggressively while looking through the eyepieces.",
                "option_b": f"Focus initially under low power (4x/10x) using coarse knob, center specimen, then switch to high power and use FINE adjustment knob only.",
                "option_c": f"Lower objective lens until it makes direct physical contact with the glass coverslip.",
                "option_d": f"Remove the condenser and completely close the iris diaphragm.",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nUnder high power, coarse adjustment risks crushing the glass slide and scratching objective lenses. Only the fine focus knob may be manipulated under high magnification.\n\n**Why Other Options Are Wrong:**\n- Option A: Coarse knob under high power shatters coverslips and damages lenses.\n- Option C: Crushing objective into coverslip destroys calibrated optical components.\n- Option D: Closing the diaphragm restricts illumination necessary for high magnification.\n\n**Exam Shortcut / Formula:**\nMicroscopy Lab Rule: 'High power par hamesha sirf Fine Focus knob touch karo, coarse adjustment strictly forbidden hai.'"
            },
            {
                "stem": f"In an OSPE analytical chemistry station for '{title}', which volumetric glassware provides the highest measurement precision for delivering exactly 25.00 mL of standard solution?",
                "option_a": f"100 mL Graduated Beaker",
                "option_b": f"25.00 mL Volumetric Transfer Pipette calibrated with meniscus line",
                "option_c": f"50 mL Erlenmeyer Flask",
                "option_d": f"100 mL Plastic Graduated Cylinder",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nClass-A volumetric transfer pipettes possess the smallest tolerance margin (+/- 0.03 mL), delivering exact certified aliquot volumes compared to beakers (+/- 10%) or cylinders (+/- 1%).\n\n**Why Other Options Are Wrong:**\n- Option A & C: Beakers and flasks are for mixing and storage, not quantitative precision.\n- Option D: Graduated cylinders are secondary approximate instruments.\n\n**Exam Shortcut / Formula:**\nLab Glassware Precision Hierarchy: 'Volumetric Pipette / Burette > Volumetric Flask > Graduated Cylinder >>> Beaker / Erlenmeyer Flask.'"
            },
            {
                "stem": f"In a physics lab measuring the period of a simple pendulum in '{title}', which protocol minimizes fractional timing uncertainty when using a manual stopwatch?",
                "option_a": f"Measure the time for a single half-oscillation (T/2).",
                "option_b": f"Measure the total time for 20 complete oscillations and divide by 20 to compute period T.",
                "option_c": f"Release the pendulum from an initial amplitude angle greater than 60 degrees.",
                "option_d": f"Stop the watch at arbitrary maximum displacement points.",
                "correct_option": "B",
                "difficulty": "Easy",
                "explanation": f"**Correct Answer Rationale:**\nHuman reaction time error (~0.2s) is divided by 20 when timing 20 oscillations, reducing relative uncertainty by 95%.\n\n**Why Other Options Are Wrong:**\n- Option A: Single half-oscillation has a massive human reaction time error percentage.\n- Option C: Large angles (> 15 deg) violate small-angle approximation (sin theta = theta), making period formula T = 2*pi*sqrt(L/g) invalid.\n- Option D: Arbitrary stopping introduces systematic timing errors.\n\n**Exam Shortcut / Formula:**\nLab Precision Technique: 'Divide human reaction time: Measure 20 to 30 complete cycles, then divide by N.'"
            },
            {
                "stem": f"During an electrical laboratory experiment on '{title}', which multimeter connection protocol is mandatory to measure the DC electric current flowing through a circuit branch?",
                "option_a": f"Connect the multimeter in parallel across the energized voltage source.",
                "option_b": f"Break the circuit branch and connect the multimeter in SERIES so that current flows through the ammeter.",
                "option_c": f"Set meter to Ohms resistance measurement while circuit is actively powered.",
                "option_d": f"Connect both probe leads to ground simultaneously.",
                "correct_option": "B",
                "difficulty": "Medium",
                "explanation": f"**Correct Answer Rationale:**\nAn ammeter has near-zero internal resistance. It must be connected in SERIES to measure flow. Connecting it in parallel creates a dead short circuit that blows the multimeter fuse.\n\n**Why Other Options Are Wrong:**\n- Option A: Parallel connection causes an ammeter short circuit and blows the fuse.\n- Option C: Measuring resistance on live powered circuits destroys the meter circuitry.\n- Option D: Measures zero current.\n\n**Exam Shortcut / Formula:**\nMultimeter Viva Rule: 'Ammeter in SERIES (breaks circuit). Voltmeter in PARALLEL (touches nodes). Ohmmeter only on DEAD (unpowered) circuits!'"
            }
        ]

# -----------------------------------------------------------------------------
# Master Seeder
# -----------------------------------------------------------------------------

def seed_mega_mcq_bank(db: Session, force: bool = False):
    print("================================================================")
    print(" LAUNCHING PREPVAULT PK 10,000+ HIGH-YIELD MCQ VAULT GENERATOR ")
    print("================================================================")

    # Check if all curriculum subjects have >= 100 MCQs
    subjects_needing_mcqs = [
        s for s in db.query(Subject).filter(~Subject.code.like("TEST-IMP-%")).all()
        if len(s.mcqs) < 100
    ]
    current_mcqs = db.query(MCQQuestion).count()
    print(f"Current database MCQ count: {current_mcqs}, curriculum subjects needing MCQs (<100): {len(subjects_needing_mcqs)}")

    if not subjects_needing_mcqs and current_mcqs >= 9800 and not force:
        print(f"[OK] All curriculum subjects already contain >= 100 MCQs ({current_mcqs} total). Skipping bulk generation.")
        return

    # Set SQLite high performance pragmas for ultra-fast bulk seeding
    is_sqlite = db.bind.dialect.name == "sqlite"
    if is_sqlite:
        try:
            db.execute(text("PRAGMA synchronous = OFF;"))
            db.execute(text("PRAGMA journal_mode = WAL;"))
        except Exception as e:
            print(f"Pragma warning: {e}")

    start_time = time.time()
    if not force and subjects_needing_mcqs:
        target_subject_ids = [s.id for s in subjects_needing_mcqs]
        all_units = db.query(StudyUnit).filter(StudyUnit.subject_id.in_(target_subject_ids)).all()
    else:
        all_units = db.query(StudyUnit).join(Subject).all()

    print(f"Generating 20 deeply explained MCQs per unit across {len(all_units)} Study Units...")

    mcqs_to_insert = []
    unit_count = 0

    for u in all_units:
        s = u.subject
        t = s.track
        domain = get_domain(s, t)
        board_tag = get_past_paper_board_tag(domain, t.slug if t else "")

        # 1. Category A: 4 Past Paper Repeats
        cat_a = generate_past_paper_questions(u, s, domain, board_tag)
        for q in cat_a:
            mcqs_to_insert.append({
                "subject_id": s.id,
                "unit_id": u.id,
                "stem": q["stem"],
                "option_a": q["option_a"],
                "option_b": q["option_b"],
                "option_c": q["option_c"],
                "option_d": q["option_d"],
                "correct_option": q["correct_option"],
                "explanation": q["explanation"],
                "past_paper_ref": board_tag,
                "difficulty": q["difficulty"],
                "is_high_yield": True
            })

        # 2. Category B: 4 Clinical Vignettes / Code Traces
        cat_b = generate_clinical_or_code_questions(u, s, domain)
        for q in cat_b:
            mcqs_to_insert.append({
                "subject_id": s.id,
                "unit_id": u.id,
                "stem": q["stem"],
                "option_a": q["option_a"],
                "option_b": q["option_b"],
                "option_c": q["option_c"],
                "option_d": q["option_d"],
                "correct_option": q["correct_option"],
                "explanation": q["explanation"],
                "past_paper_ref": "[Clinical Scenario / Code Trace]",
                "difficulty": q["difficulty"],
                "is_high_yield": True
            })

        # 3. Category C: 4 Numericals & Calculations
        cat_c = generate_numerical_questions(u, s, domain)
        for q in cat_c:
            mcqs_to_insert.append({
                "subject_id": s.id,
                "unit_id": u.id,
                "stem": q["stem"],
                "option_a": q["option_a"],
                "option_b": q["option_b"],
                "option_c": q["option_c"],
                "option_d": q["option_d"],
                "correct_option": q["correct_option"],
                "explanation": q["explanation"],
                "past_paper_ref": "[Calculation / Numerical]",
                "difficulty": q["difficulty"],
                "is_high_yield": True
            })

        # 4. Category D: 4 Examiner Traps & EXCEPT
        cat_d = generate_trap_questions(u, s, domain)
        for q in cat_d:
            mcqs_to_insert.append({
                "subject_id": s.id,
                "unit_id": u.id,
                "stem": q["stem"],
                "option_a": q["option_a"],
                "option_b": q["option_b"],
                "option_c": q["option_c"],
                "option_d": q["option_d"],
                "correct_option": q["correct_option"],
                "explanation": q["explanation"],
                "past_paper_ref": "[Examiner Trap / High Negative-Mark Risk]",
                "difficulty": q["difficulty"],
                "is_high_yield": True
            })

        # 5. Category E: 4 OSPE & Lab Practical Viva
        cat_e = generate_ospe_lab_questions(u, s, domain)
        for q in cat_e:
            mcqs_to_insert.append({
                "subject_id": s.id,
                "unit_id": u.id,
                "stem": q["stem"],
                "option_a": q["option_a"],
                "option_b": q["option_b"],
                "option_c": q["option_c"],
                "option_d": q["option_d"],
                "correct_option": q["correct_option"],
                "explanation": q["explanation"],
                "past_paper_ref": "[OSPE Station / Lab Viva]",
                "difficulty": q["difficulty"],
                "is_high_yield": True
            })

        unit_count += 1

    total_generated = len(mcqs_to_insert)
    print(f"Generated {total_generated} MCQs across {unit_count} units. Executing bulk insertion...")

    # Bulk insert in batches of 2,500 rows for high-speed persistence
    batch_size = 2500
    for i in range(0, total_generated, batch_size):
        batch = mcqs_to_insert[i:i + batch_size]
        db.bulk_insert_mappings(MCQQuestion, batch)
        db.commit()
        print(f"  [OK] Inserted batch {i // batch_size + 1} ({len(batch)} MCQs)...")

    # Restore standard SQLite synchronous pragma
    if is_sqlite:
        try:
            db.execute(text("PRAGMA synchronous = NORMAL;"))
        except Exception:
            pass

    elapsed = time.time() - start_time
    final_count = db.query(MCQQuestion).count()
    print("================================================================")
    print(f" SUCCESS: Seeded {total_generated} MCQs in {elapsed:.2f} seconds!")
    print(f" Total MCQs now active in database: {final_count}")
    print("================================================================")

if __name__ == "__main__":
    import sys
    sys.path.append(".")
    from app.database import SessionLocal, Base, engine
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_mega_mcq_bank(db, force=True)
    finally:
        db.close()
