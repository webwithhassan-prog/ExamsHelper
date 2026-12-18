from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from app.models import User, Subject, Chapter, MCQ, Payment, Enrollment
from app.security import get_password_hash

def seed_database(db: Session):
    # Check if already seeded
    if db.query(Subject).first():
        return

    print("Seeding PrepVault PK database with realistic BSN and BS CS academic content...")

    # 1. Create Admin & Test Students
    admin_user = User(
        phone_number="03000000000",
        full_name="Prof. Dr. Tariq Mahmood (Chief Academic Director)",
        hashed_password=get_password_hash("admin123"),
        track="BSCS",
        semester=1,
        role="admin",
        active_session_token=None,
        device_fingerprint=None,
        device_switch_count=0,
        is_active=True
    )
    db.add(admin_user)

    student_bsn = User(
        phone_number="03011112233",
        full_name="Ayesha Fatima (UHS Lahore BSN)",
        hashed_password=get_password_hash("student123"),
        track="BSN",
        semester=1,
        role="student",
        active_session_token=None,
        device_fingerprint="fp-device-ayesha-laptop",
        device_switch_count=0,
        is_active=True
    )
    db.add(student_bsn)

    student_bscs = User(
        phone_number="03022223344",
        full_name="Hamza Ali Khan (FAST-NUCES CS)",
        hashed_password=get_password_hash("student123"),
        track="BSCS",
        semester=1,
        role="student",
        active_session_token=None,
        device_fingerprint="fp-device-hamza-macbook",
        device_switch_count=1,
        is_active=True
    )
    db.add(student_bscs)

    student_unpaid = User(
        phone_number="03033334455",
        full_name="Zainab Bibi (Dow DUHS Nursing)",
        hashed_password=get_password_hash("student123"),
        track="BSN",
        semester=1,
        role="student",
        active_session_token=None,
        device_fingerprint="fp-device-zainab-phone",
        device_switch_count=2,
        is_active=True
    )
    db.add(student_unpaid)
    db.flush()

    # Enrollments: Ayesha & Hamza have active 180-day access
    now = datetime.now(timezone.utc)
    enrollment_bsn = Enrollment(
        user_id=student_bsn.id,
        track="BSN",
        starts_at=now,
        expires_at=now + timedelta(days=180),
        is_active=True
    )
    enrollment_bscs = Enrollment(
        user_id=student_bscs.id,
        track="BSCS",
        starts_at=now,
        expires_at=now + timedelta(days=180),
        is_active=True
    )
    db.add_all([enrollment_bsn, enrollment_bscs])

    # Sample Payments for Admin Verification Table
    sample_payment1 = Payment(
        user_id=student_bsn.id,
        track="BSN",
        amount_pkr=799,
        payment_method="JazzCash",
        sender_mobile="03011112233",
        transaction_tid="JC8892104938",
        status="approved",
        submitted_at=now - timedelta(days=2),
        verified_at=now - timedelta(days=2),
        admin_notes="Verified via JazzCash Business Portal TID lookup."
    )
    sample_payment2 = Payment(
        user_id=student_unpaid.id,
        track="BSN",
        amount_pkr=799,
        payment_method="Easypaisa",
        sender_mobile="03033334455",
        transaction_tid="EP9921448201",
        status="pending",
        submitted_at=now - timedelta(hours=3),
        admin_notes=None
    )
    sample_payment3 = Payment(
        user_id=student_bscs.id,
        track="BSCS",
        amount_pkr=799,
        payment_method="Raast",
        sender_mobile="03022223344",
        transaction_tid="RAAST-PK-4921948",
        status="approved",
        submitted_at=now - timedelta(days=1),
        verified_at=now - timedelta(days=1),
        admin_notes="Bank Alfalah Raast transfer confirmed."
    )
    db.add_all([sample_payment1, sample_payment2, sample_payment3])
    db.flush()

    # -------------------------------------------------------------
    # BSN SUBJECT 1: Anatomy & Physiology I
    # -------------------------------------------------------------
    anat = Subject(
        track="BSN",
        name="Anatomy & Physiology I",
        code="ANAT-101",
        semester=1,
        description="Core anatomical organization, cellular biology, musculoskeletal structure, and cardiovascular physiology for BS Nursing.",
        icon="HeartPulse",
        is_free_preview=True
    )
    db.add(anat)
    db.flush()

    anat_ch1 = Chapter(
        subject_id=anat.id,
        chapter_number=1,
        title="Cell Structure, Organelles & Epithelial Tissues",
        estimated_read_time="30 mins",
        exam_frequency="Repeated 6x in UHS & Dow Annuals",
        is_high_yield=True,
        is_free_preview=True,
        notes_content="""# Chapter 1: Cellular Anatomy, Organelles & Epithelial Histology

> **Exam Focus**: UHS, KMU, and Dow frequently ask 7-mark Short Essay Questions (SEQs) on **Mitochondria ATP generation**, **Cell Membrane Fluid Mosaic Model**, and **Epithelial Classification with Locations**.

---

### 1. The Eukaryotic Cell Architecture
The human body contains over 200 distinct cell types, all derived from the fertilized ovum. Every cell consists of three foundational architectural zones:
1. **Plasma Membrane (Plasmalemma)**: A dynamic lipid bilayer (approx. 7.5 nm thick) maintaining intracellular homeostasis.
2. **Cytoplasm**: Cytosol fluid containing electrolytes ($K^+$, $Mg^{2+}$, phosphates) and cellular organelles.
3. **Nucleus**: The informational command center containing double-membrane nuclear envelope, chromatin fibers (heterochromatin and euchromatin), and the nucleolus (site of rRNA assembly).

#### Organelle Breakdown & Clinical Pearls
* **Mitochondria**: Double-membrane organelle. The inner membrane folds into *cristae* containing Electron Transport Chain (ETC) complexes and ATP Synthase.
  * *Clinical Correlation*: Mitochondrial cytopathies primarily affect tissues with highest metabolic demand: cardiac myocytes and central neurons.
* **Rough Endoplasmic Reticulum (RER)**: Studded with 80S ribosomes; specializes in synthesizing secretory proteins (e.g., insulin, immunoglobulins).
* **Smooth Endoplasmic Reticulum (SER)**: Devoid of ribosomes; responsible for lipid and steroid synthesis, glycogenolysis, and $Ca^{2+}$ sequestration in myocytes (as *sarcoplasmic reticulum*).
* **Lysosomes**: Contain over 50 acid hydrolases (optimal pH 4.8). Function in autophagy and heterophagy.
  * *Clinical Correlation*: Tay-Sachs Disease results from deficiency of Hexosaminidase A, leading to GM2 ganglioside accumulation.

---

### 2. Histological Classification of Epithelial Tissues
Epithelia are avascular sheets of cohesive cells that rest on an underlying proteinaceous **basal lamina** (collagen IV, laminin, and perlecan).

| Classification | Structural Features | High-Yield Anatomical Locations | Exam Frequency |
| :--- | :--- | :--- | :--- |
| **Simple Squamous** | Single layer of flattened cells; minimal diffusion barrier | Alveolar sacs (Type I pneumocytes), Endothelium of blood vessels, Bowman's capsule parietal layer | High Yield (Repeated 5x) |
| **Simple Cuboidal** | Single layer of cube-shaped cells with central round nuclei | Renal distal & proximal tubules, Thyroid follicular cells, Surface of ovary | Medium Yield |
| **Simple Columnar** | Tall cylindrical cells; apical microvilli or cilia; goblet cells | Gastrointestinal tract lining (Stomach to Rectum), Fallopian tubes | High Yield |
| **Pseudostratified Ciliated Columnar** | All cells contact basement membrane, but nuclei lie at different heights | Respiratory tract: Nasal cavity, Trachea, Bronchi | High Yield (Top Viva Question) |
| **Stratified Squamous Non-Keratinized** | Multilayered cells; nucleated surface cells resisting abrasion | Oral cavity, Esophagus, Vagina, Anal canal | Medium Yield |
| **Transitional Epithelium (Urothelium)** | Dome-shaped surface 'umbrella cells'; distensible barrier | Renal calyces, Ureters, Urinary bladder, Proximal urethra | High Yield (Repeated 4x) |
""",
        past_papers_content="""# Solved 5-Year Past Papers (UHS / KMU / DUHS)

### [Question 1] UHS Annual Examination — 7 Marks
**Q: Classify epithelial tissue with suitable histological diagrams. Mention two distinct anatomical locations and functional significance for Simple Squamous and Transitional Epithelium.**

#### Model Answer & Marking Scheme:
* **Epithelial Classification (2.5 Marks)**:
  1. *Covering/Lining Epithelia*: Simple (Squamous, Cuboidal, Columnar, Pseudostratified) and Stratified (Squamous keratinized/non-keratinized, Cuboidal, Columnar, Transitional).
  2. *Glandular Epithelia*: Exocrine (Merocrine, Apocrine, Holocrine) vs. Endocrine.

* **Simple Squamous Epithelium (2 Marks)**:
  - **Locations**:
    1. Pulmonary alveolar walls (Blood-air barrier).
    2. Endothelial lining of capillary beds and endocardium.
  - **Functional Significance**: Ultra-thin cross-sectional profile (0.2 µm) provides minimal diffusion distance for rapid passive gas exchange ($O_2 / CO_2$) and fluid filtration.

* **Transitional Epithelium (Urothelium) (2.5 Marks)**:
  - **Locations**:
    1. Urinary bladder wall.
    2. Ureter lumen lining.
  - **Functional Significance**: Unique umbrella cells equipped with uroplakin plaques can flatten under hydrostatic pressure, permitting considerable distension without tearing or allowing hypertonic urine to permeate back into interstitial capillaries.

---

### [Question 2] KMU Peshawar Midterm — 5 Marks
**Q: Draw a labeled schematic of the Cell Membrane Fluid Mosaic Model (Singer & Nicolson) and explain the active transport of Sodium and Potassium via $Na^+/K^+$ ATPase pump.**

#### Model Answer:
* **Fluid Mosaic Components**: Phospholipid bilayer (polar hydrophilic heads facing aqueous extracellular/intracellular fluid; nonpolar hydrophobic fatty acid tails sequestered inside), cholesterol molecules interspersed to regulate fluidity, integral trans-membrane proteins, and peripheral proteins.
* **$Na^+/K^+$ ATPase Mechanism**:
  - Primary active transport utilizing ATP hydrolysis.
  - Stoichiometry: Pumps **3 $Na^+$ ions OUT** of the cell and **2 $K^+$ ions IN** per ATP consumed against their electrochemical gradients.
  - **Physiological Importance**: Generates Resting Membrane Potential (-70 to -90 mV in excitable tissues) and maintains cellular osmotic balance to prevent cell swelling.
""",
        viva_content="""# Viva Voce & Rapid Revision Flashcards

### Rapid-Fire Viva Questions (Examiner's Favorites)

* **Q: Why is the cell membrane described as 'fluid'?**
  - **Answer**: The phospholipids and embedded proteins diffuse laterally within the two-dimensional lipid plane; cholesterol prevents packing at low temperatures and stabilizes fluidity at body temperature ($37^\\circ C$).

* **Q: What is the primary difference between Cilia and Microvilli?**
  - **Answer**: Microvilli contain actin microfilament cores and expand surface area for absorption (intestines). Cilia contain a $9+2$ microtubule axoneme with dynein arms and beat actively to propel mucous (respiratory tract).

* **Q: What happens if lysosomal enzymes leak into the cytoplasm?**
  - **Answer**: Individual leaks are neutralized because cytoplasmic pH is neutral (~7.2) whereas lysosomal acid hydrolases require an acidic pH (~4.8). However, massive rupture causes autolysis (cell necrosis).

* **Q: Name the only non-ciliated columnar epithelial tract.**
  - **Answer**: The digestive tract mucosa from the stomach through the rectum.

---

### Viva Examiner Traps (UHS / Dow Examiners)
> **Trap Alert**: When asked where pseudostratified ciliated columnar epithelium is found, never just say "lungs". The exact answer is **conducting airways: Trachea, Main Bronchi, and Nasopharynx**. Alveoli have simple squamous!
"""
    )
    db.add(anat_ch1)

    anat_ch2 = Chapter(
        subject_id=anat.id,
        chapter_number=2,
        title="Cardiovascular System: Cardiac Cycle & Coronary Circulation",
        estimated_read_time="35 mins",
        exam_frequency="Repeated 7x in UHS UHS-BSN Annuals",
        is_high_yield=True,
        is_free_preview=False,
        notes_content="""# Chapter 2: Cardiovascular Anatomy, Cardiac Conduction & Cardiac Cycle

> **High-Yield Exam Focus**: The **Cardiac Cycle phases**, **Wiggers Diagram pressure changes**, and **Conducting System of the Heart** account for up to 15 marks in UHS and Dow annual exams.

---

### 1. Structural Anatomy of the Heart
The human heart is a hollow muscular organ encased inside the fibroserous **pericardium** (fibrous pericardium, parietal serous, and visceral serous/epicardium).
* **Atria**: Thin-walled receiving chambers; right atrium receives deoxygenated blood from Superior & Inferior Vena Cava; left atrium receives 4 pulmonary veins.
* **Ventricles**: High-pressure pumping chambers. Left ventricular myocardium is **3x thicker** than right ventricle to overcome systemic vascular resistance (approx. 120 mmHg vs 25 mmHg).
* **Valvular Apparatus**:
  - Atrioventricular (AV) Valves: Tricuspid (Right), Bicuspid/Mitral (Left) anchored by *chordae tendineae* to papillary muscles.
  - Semilunar Valves: Aortic and Pulmonic valves (3 pocket-like cusps preventing retrograde flow during ventricular diastole).

---

### 2. Intrinsic Cardiac Conduction Pathway
1. **Sinoatrial (SA) Node**: The physiological pacemaker located in the superior posterolateral wall of the right atrium near the SVC orifice. Generates spontaneous rhythmicity (60-100 bpm) via hyperpolarization-activated cyclic nucleotide-gated (HCN) funny channels ($I_f$).
2. **Internodal Pathways**: Anterior (Bachmann), Middle (Wenckebach), Posterior (Thorel).
3. **Atrioventricular (AV) Node**: Located in Koch's triangle; introduces an intrinsic delay of **0.09 to 0.12 seconds** allowing complete atrial emptying into ventricles prior to ventricular systole.
4. **Bundle of His & Purkinje Fibers**: Rapid conduction (1.5-4.0 m/s) through ventricular myocardium ensuring apex-to-base ventricular contraction.

---

### 3. The 7 Phases of the Cardiac Cycle (Duration: 0.8s at 75 bpm)
1. **Atrial Systole** (0.1s): Contributes the final 20-30% of ventricular volume ("atrial kick").
2. **Isovolumetric Contraction** (0.05s): Ventricles contract with all 4 valves closed; pressure rises sharply; first heart sound ($S_1$) produced by AV valve closure.
3. **Rapid Ventricular Ejection**: Aortic and pulmonic valves open; ventricular pressure peaks.
4. **Reduced Ejection**: Ventricular repolarization begins (T-wave on ECG); blood momentum slows.
5. **Isovolumetric Relaxation**: Semilunar valves snap shut, producing second heart sound ($S_2$); ventricular volume remains unchanged at End-Systolic Volume (ESV, ~50 mL).
6. **Rapid Ventricular Filling**: AV valves open; passive influx fills 70% of ventricular volume; third heart sound ($S_3$) occasionally heard in youth.
7. **Diastasis (Reduced Filling)**: Slow filling until the next SA node discharge.
""",
        past_papers_content="""# Solved Past Papers: Cardiovascular Physiology

### [Question 1] UHS Annual — 7 Marks
**Q: Enumerate the sequential events of the Cardiac Cycle with corresponding pressure changes in the Left Ventricle and Aorta. Explain the physiological origin of heart sounds $S_1$ and $S_2$.**

#### Model Solution:
- **Left Ventricle vs Aorta Pressures**:
  * In Diastole: LV pressure drops near 0-4 mmHg; Aortic pressure rests at diastolic nadir ~80 mmHg.
  * In Isovolumetric Contraction: LV pressure rockets from 8 mmHg to 80 mmHg with volume static at End Diastolic Volume (EDV ~120 mL).
  * In Ejection: LV and Aortic pressure peak together at ~120 mmHg.
  * In Isovolumetric Relaxation: LV pressure plummets below 80 mmHg. Aortic valve closes with a dicrotic notch (incisura).

- **Heart Sounds**:
  * **$S_1$ (Lub)**: Closure of Mitral and Tricuspid valves at the beginning of isovolumetric systole. Frequency 25-45 Hz. Best auscultated at apex (5th intercostal space, midclavicular line).
  * **$S_2$ (Dub)**: Closure of Aortic and Pulmonic semilunar valves at the end of ventricular ejection. Higher pitched and crisper. Physiological splitting occurs during inspiration due to delayed pulmonic closure.
""",
        viva_content="""# Viva Voce & OSPE Station Guide

### Clinical OSPE Examination Station: Auscultation of Heart
* **Mitral Area**: 5th left intercostal space, midclavicular line.
* **Tricuspid Area**: 4th or 5th left parasternal border.
* **Pulmonary Area**: 2nd left intercostal space, lateral to sternal edge.
* **Aortic Area**: 2nd right intercostal space, lateral to sternal edge.

### Rapid-Fire Viva Questions
* **Q: Why is the Left Coronary Artery called the 'Widow Maker'?**
  - **Answer**: The Left Anterior Descending (LAD) branch of the LCA supplies 45-55% of the left ventricle including anterior wall and interventricular septum. Sudden occlusion results in massive cardiogenic shock.
* **Q: What is the normal Ejection Fraction (EF)?**
  - **Answer**: $EF = (Stroke Volume / EDV) \\times 100\\%$. Normal range is **55% to 70%**. Below 40% indicates heart failure with reduced ejection fraction (HFrEF).
"""
    )
    db.add(anat_ch2)

    # -------------------------------------------------------------
    # BSN SUBJECT 2: Fundamentals of Nursing I
    # -------------------------------------------------------------
    fon = Subject(
        track="BSN",
        name="Fundamentals of Nursing I",
        code="FON-101",
        semester=1,
        description="Core clinical nursing skills, vital signs interpretation, sterile asepsis, and the Nursing Process (ADPIE) framework.",
        icon="Stethoscope",
        is_free_preview=False
    )
    db.add(fon)
    db.flush()

    fon_ch1 = Chapter(
        subject_id=fon.id,
        chapter_number=1,
        title="Vital Signs: Hemodynamic Monitoring & Clinical Interpretation",
        estimated_read_time="30 mins",
        exam_frequency="Repeated 8x in PNC & UHS Exams",
        is_high_yield=True,
        is_free_preview=False,
        notes_content="""# Chapter 1: Vital Signs Hemodynamic Assessment

> **Pakistan Nursing Council (PNC) & UHS Benchmark**: Vital signs are the primary physiological indicator of patient stability. Mastery of measurement guidelines, normal ranges, and clinical interventions is mandatory for clinical viva and theory papers.

---

### 1. The 5 Cardinal Vital Signs & Adult Reference Ranges
1. **Body Temperature ($T$)**:
   - Oral: $36.5^\\circ C - 37.5^\\circ C$ ($97.7^\\circ F - 99.5^\\circ F$)
   - Rectal / Core: Typically $0.5^\\circ C$ higher than oral. Gold standard in critical care.
   - Axillary: Typically $0.5^\\circ C$ lower than oral.
2. **Pulse / Heart Rate ($HR$)**: Normal: **60 to 100 bpm**.
   - Bradycardia: $< 60$ bpm (athletes, digoxin toxicity, hypothyroidism).
   - Tachycardia: $> 100$ bpm (fever, hypovolemia, pain, thyrotoxicosis).
3. **Respiration Rate ($RR$)**: Normal: **12 to 20 breaths/min**.
   - Tachypnea: $> 20$ breaths/min.
   - Bradypnea: $< 12$ breaths/min (opioid overdose).
   - Cheyne-Stokes: Alternating hyperpnea and apnea seen in severe heart failure or brainstem stroke.
4. **Blood Pressure ($BP$)**:
   - AHA/ACC Classification:
     * Normal: $< 120$ mmHg systolic and $< 80$ mmHg diastolic.
     * Elevated: $120-129$ / $< 80$ mmHg.
     * Stage 1 Hypertension: $130-139$ or $80-89$ mmHg.
     * Stage 2 Hypertension: $\\ge 140$ or $\\ge 90$ mmHg.
     * Hypertensive Crisis: $> 180$ and/or $> 120$ mmHg.
5. **Oxygen Saturation ($SpO_2$)**: Normal: **95% to 100%** on room air. (Target $88-92\\%$ in COPD retaining $CO_2$).

---

### 2. Blood Pressure Measurement Principles & Common Errors
* **Cuff Bladder Size**:
  - Width: Must cover **40% of mid-arm circumference**.
  - Length: Must encircle **80% of upper arm circumference**.
* **Clinical Error Traps**:
  - *Cuff too narrow / small*: Falsely **elevates** BP reading.
  - *Cuff too wide / loose*: Falsely **lowers** BP reading.
  - *Arm positioned below heart level*: Falsely elevated reading due to added hydrostatic column.
  - *Deflation rate too rapid (> 2-3 mmHg/sec)*: Underestimates systolic and overestimates diastolic.
""",
        past_papers_content="""# Solved Past Papers: Vital Signs & Nursing Interventions

### [Question 1] UHS BSN First Professional — 6 Marks
**Q: Describe the complete procedure for measuring Blood Pressure using an aneroid sphygmomanometer. List 4 procedural errors that produce falsely elevated systolic readings.**

#### Model Solution:
* **Step-by-Step Technique**:
  1. Ensure patient has rested seated for 5 minutes, feet flat on floor, no caffeine or nicotine for 30 minutes.
  2. Position bare upper arm at right atrial level (4th intercostal space).
  3. Palpate brachial artery. Apply cuff snuggly 2.5 cm (1 inch) above antecubital fossa.
  4. Estimate systolic pressure by palpation: Inflate cuff while feeling radial pulse; note when pulse vanishes and add 30 mmHg. Deflate and wait 30 seconds.
  5. Position stethoscope bell/diaphragm lightly over brachial artery.
  6. Inflate to predetermined target; deflate slowly at 2-3 mmHg/second.
  7. Identify Korotkoff Phase I (first clear tapping sound = Systolic BP).
  8. Identify Korotkoff Phase V (complete cessation of sounds = Diastolic BP).
* **Errors causing False Elevation**:
  1. Using a cuff whose bladder is too small or narrow.
  2. Arm resting below heart level during auscultation.
  3. Patient actively crossing legs or talking during measurement.
  4. Retesting immediately without allowing venous engorgement to clear (minimum 1-2 min rest).
""",
        viva_content="""# Viva Voce & Clinical OSPE Pearls: Nursing Fundamentals

### Rapid-Fire Viva Questions
* **Q: What is the 'Auscultatory Gap'?**
  - **Answer**: A temporary disappearance of sound occurring between Korotkoff Phase I and II, seen in hypertensive patients. If the cuff is not inflated sufficiently high, systolic BP will be grossly underestimated.
* **Q: What are the 6 Rights of Medication Administration?**
  - **Answer**: Right Patient, Right Drug, Right Dose, Right Route, Right Time, and Right Documentation.
* **Q: Define the 5 phases of the Nursing Process (ADPIE).**
  - **Answer**: Assessment (data collection), Diagnosis (NANDA-I formulation), Planning (SMART goals), Implementation (interventions), Evaluation (outcome review).
"""
    )
    db.add(fon_ch1)

    # -------------------------------------------------------------
    # BSN SUBJECT 3: Microbiology for Nurses
    # -------------------------------------------------------------
    micr = Subject(
        track="BSN",
        name="Microbiology for Nurses",
        code="MICR-101",
        semester=1,
        description="Bacterial cytology, sterilization principles, nosocomial infection surveillance, and antimicrobial stewardship.",
        icon="Microscope",
        is_free_preview=False
    )
    db.add(micr)
    db.flush()

    micr_ch1 = Chapter(
        subject_id=micr.id,
        chapter_number=1,
        title="Bacterial Cell Envelope, Gram Staining & Autoclaving",
        estimated_read_time="25 mins",
        exam_frequency="Repeated 5x in UHS Annuals",
        is_high_yield=True,
        is_free_preview=False,
        notes_content="""# Chapter 1: Bacterial Morphology, Staining & Sterilization

> **Microbiology High-Yield Core**: Gram-positive vs Gram-negative cell walls, endotoxin vs exotoxin, and moist-heat autoclaving parameters.

---

### 1. Gram-Positive vs Gram-Negative Cell Envelope
* **Gram-Positive**:
  - Thick, multilayered **peptidoglycan** meshwork (20-80 nm).
  - Rich in **Teichoic and Lipoteichoic acids** (surface antigens and adhesins).
  - No outer membrane; no periplasmic space; retains Crystal Violet (appears purple).
* **Gram-Negative**:
  - Thin single-layer peptidoglycan (1-3 nm) contained within a prominent periplasmic space.
  - Bilayer **Outer Membrane** containing **Lipopolysaccharide (LPS / Endotoxin)**:
    * Lipid A: Toxic hydrophobic moiety triggering septic shock and DIC.
    * Core polysaccharide and O-antigen repeat.
  - Porin channels conferring intrinsic resistance to large hydrophilic antibiotics (vancomycin).
  - Decolorized by acetone/alcohol and counterstained pink by Safranin.

---

### 2. Autoclaving (Moist Heat Sterilization)
* **Standard Operational Parameters**: **121°C (250°F) at 15 psi (pounds per square inch) steam pressure for 15-20 minutes**.
* **Mechanism of Microbial Kill**: Denaturation and irreversible coagulation of structural proteins and enzymes.
* **Biological Indicator**: Endospores of *Geobacillus stearothermophilus* (formerly *Bacillus stearothermophilus*). If spores fail to germinate on post-autoclave culture, sterilization is validated.
""",
        past_papers_content="""# Solved Past Papers: Medical Microbiology

### [Question 1] UHS Annual — 6 Marks
**Q: Write the detailed steps of Gram Staining with reagents, timing, and microscopic appearances at each step. Why do Gram-negative bacteria appear pink?**

#### Model Solution:
1. **Primary Stain**: Crystal Violet for 60 seconds $\\rightarrow$ All cells stain violet.
2. **Mordant**: Gram's Iodine (potassium iodide) for 60 seconds $\\rightarrow$ Forms insoluble Crystal Violet-Iodine ($CV-I$) complex in peptidoglycan.
3. **Decolorizer**: 95% Ethanol or Acetone for 10-15 seconds $\\rightarrow$ Dehydrates thick Gram+ peptidoglycan trapping $CV-I$. In Gram- cells, alcohol dissolves lipid-rich outer membrane and washes out $CV-I$ leaving cells colorless.
4. **Counterstain**: Safranin (or basic fuchsin) for 60 seconds $\\rightarrow$ Penetrates decolorized Gram- cells turning them pink/red. Gram+ remain purple.
""",
        viva_content="""# Viva Voce Flashcards: Microbiology

* **Q: Can Mycobacteria (e.g. M. tuberculosis) be Gram stained?**
  - **Answer**: No. Their cell wall contains 60% waxy **mycolic acid** which resists aqueous dyes. They require **Ziehl-Neelsen (Acid-Fast) staining**.
* **Q: What is the difference between Endotoxin and Exotoxin?**
  - **Answer**: Exotoxins are heat-labile proteins actively secreted by live Gram+ and Gram- bacteria (e.g. Tetanus, Botulinum, Cholera toxin). Endotoxins are heat-stable LPS components of Gram- outer wall released only upon bacterial lysis.
"""
    )
    db.add(micr_ch1)

    # -------------------------------------------------------------
    # BS CS SUBJECT 1: Digital Logic Design (CS-101)
    # -------------------------------------------------------------
    dld = Subject(
        track="BSCS",
        name="Digital Logic Design",
        code="CS-101",
        semester=1,
        description="Boolean algebra, 1's/2's complement arithmetic, Karnaugh Maps (K-Maps), combinatorial circuits, multiplexers, and sequential flip-flops.",
        icon="Cpu",
        is_free_preview=True
    )
    db.add(dld)
    db.flush()

    dld_ch1 = Chapter(
        subject_id=dld.id,
        chapter_number=1,
        title="Number Systems, 1's & 2's Complements and Binary Arithmetic",
        estimated_read_time="30 mins",
        exam_frequency="Repeated 6x in FAST, NUST & PU",
        is_high_yield=True,
        is_free_preview=True,
        notes_content="""# Chapter 1: Number Systems, 1's/2's Complement & Arithmetic

> **Exam Focus**: 1's and 2's complement subtraction with overflow detection is a guaranteed 8-10 mark question across FAST, NUST, Comsats, and Punjab University semester midterms and finals.

---

### 1. Radix Conversions & Signed Representation
Computers utilize base-2 (binary), base-8 (octal), and base-16 (hexadecimal) systems.

#### 1's and 2's Complement Arithmetic
In an $n$-bit signed system:
* Most Significant Bit (MSB): Sign bit ($0 = \\text{positive}$, $1 = \\text{negative}$).
* **1's Complement**: Invert every bit ($0 \\rightarrow 1, 1 \\rightarrow 0$).
* **2's Complement**: Take 1's complement and add 1 ($2's = 1's + 1$).
  * *Mathematical Range of $n$-bit 2's Complement*: $-2^{n-1} \\text{ to } +2^{n-1} - 1$.
  * For 8 bits: $-128 \\text{ to } +127$. (Notice asymmetry: 2's complement has only a single unique zero: `00000000`).

---

### 2. Subtraction Using 2's Complement
To calculate $M - N$ using $n$-bit 2's complement:
1. Find the 2's complement of the subtrahend ($N$).
2. Add it to the minuend ($M$): $Sum = M + [2's(N)]$.
3. **Carry Rule**:
   - If an end-around carry is generated at the MSB, **discard the carry**. The answer is positive and in true binary.
   - If NO end-around carry is generated, the answer is negative and is in 2's complement form. To find magnitude, take 2's complement of result and prepend negative sign.

#### Overflow Condition ($V$)
Overflow occurs when adding two numbers of the same sign produces a result of opposite sign:
$$V = C_{in} \\oplus C_{out} \\text{ (Carry into MSB XOR Carry out of MSB)}$$
If $V = 1$, arithmetic overflow has occurred!
""",
        past_papers_content="""# Solved Past Papers: FAST-NUCES & NUST

### [Question 1] FAST-NUCES Midterm Exam — 8 Marks
**Q: Perform $(+37)_{10} - (+54)_{10}$ using 8-bit 2's complement arithmetic. Show all binary conversions, the addition step, carry bits, and detect whether arithmetic overflow occurred.**

#### Complete Step-by-Step Solution:
1. **Convert to 8-bit binary**:
   - $(37)_{10} = 32 + 4 + 1 = 00100101_2$
   - $(54)_{10} = 32 + 16 + 4 + 2 = 00110110_2$

2. **Compute 2's Complement of $+54$ (to represent $-54$)**:
   - True binary: `0011 0110`
   - 1's complement: `1100 1001`
   - Add 1:
     ```
       1100 1001
     +         1
     -----------
       1100 1010  (= -54 in 2's complement)
     ```

3. **Add $M + (-N)$**:
   ```
       0010 0101  (+37)
     + 1100 1010  (-54)
     -----------
       1110 1111  (Result)
   ```

4. **Analysis of Result**:
   - End-around carry from MSB: $C_{out} = 0$.
   - Carry into MSB: $C_{in} = 0$.
   - Overflow $V = C_{in} \\oplus C_{out} = 0 \\oplus 0 = 0$ $\\rightarrow$ **No Overflow**.
   - Because MSB is $1$, the result is negative.
   - Magnitude: Take 2's complement of `1110 1111`:
     * Invert bits: `0001 0000`
     * Add 1: `0001 0001` $= 16 + 1 = 17_{10}$.
   - Final Result: **$-17_{10}$** (Confirmed: $37 - 54 = -17$).
""",
        viva_content="""# Viva Voce & DLD Lab Exam Prep

### Technical Viva Questions
* **Q: Why do modern ALUs exclusively use 2's complement instead of 1's complement or signed magnitude?**
  - **Answer**: 2's complement eliminates negative zero (`-0`), provides a continuous number line, and allows addition and subtraction to be performed using identical adder hardware without needing an end-around carry addition step.
* **Q: What is a Gray Code and why is it used in shaft encoders?**
  - **Answer**: A Gray code is an unweighted cyclic code where adjacent numbers differ by only a single bit. This prevents spurious transitional states during mechanical rotations.
"""
    )
    db.add(dld_ch1)

    dld_ch2 = Chapter(
        subject_id=dld.id,
        chapter_number=2,
        title="Karnaugh Maps (K-Maps), Don't Cares & Minimal SOP/POS",
        estimated_read_time="35 mins",
        exam_frequency="Repeated 7x in FAST, NUST, UET & PU",
        is_high_yield=True,
        is_free_preview=False,
        notes_content="""# Chapter 2: Boolean Minimization & Karnaugh Maps (K-Maps)

> **High-Yield Exam Alert**: 4-variable K-Maps with "Don't Care" conditions ($d$) and prime implicant classification form the backbone of university DLD midterms and final exams.

---

### 1. Karnaugh Map Architecture
A K-Map is a graphical depiction of a truth table where adjacent cells differ by a **single Gray-code bit** ($00, 01, 11, 10$).
* $n$-variable map contains $2^n$ cells.
* Group sizes must always be powers of two ($1, 2, 4, 8, 16$).
* Groups can wrap around edges and corners.

#### Prime Implicants vs Essential Prime Implicants
* **Implicant**: Any single minterm or valid grouping of 1s.
* **Prime Implicant (PI)**: A group of minterms that cannot be combined with another group to eliminate an additional literal.
* **Essential Prime Implicant (EPI)**: A Prime Implicant that covers at least one `1` that is **not covered by any other prime implicant**. Every EPI must be included in the minimal sum of products (SOP)!

---

### 2. Don't Care Conditions ($d$)
Unused input states (e.g., states 10 to 15 in BCD code) are designated as Don't Cares ($d$ or $X$).
* Treat $d$ as `1` **only if** doing so enables forming a larger power-of-two group to minimize literals.
* If a $d$ does not help enlarge a group, treat it as `0` and leave it out.
""",
        past_papers_content="""# Solved Past Papers: 4-Variable K-Map

### [Question 1] NUST Semester Final — 10 Marks
**Q: Simplify the Boolean function $F(A,B,C,D) = \\sum m(0, 1, 2, 4, 5, 8, 9, 12, 13) + d(10, 11)$ into minimal Sum of Products (SOP). Identify all Prime Implicants and Essential Prime Implicants.**

#### Model Solution:
1. **Map Coordinates ($AB \\times CD$)**:
   - Row indices ($AB$): `00`, `01`, `11`, `10`
   - Column indices ($CD$): `00`, `01`, `11`, `10`

2. **Plotting Minterms**:
   - $m_0, m_1, m_4, m_5 \\rightarrow$ Octet/Quad candidate.
   - $m_8, m_9, m_{12}, m_{13} \\rightarrow$ Adjacent columns.
   - Grouping $m(0,1,4,5,8,9,12,13)$:
     * This forms an **Octet (8-cell group)** covering columns $CD = 00$ and $CD = 01$ across all four rows!
     * In this 8-cell group, $A$ and $B$ vary across all states ($00,01,11,10$). $D$ varies between $0$ and $1$. $C$ remains constant at $0$.
     * Simplified term: **$C'$**.

3. **Covering Remaining Minterm $m_2$**:
   - $m_2$ is at $(AB=00, CD=10)$.
   - Adjacent minterms: $m_0(00,00)$, and using corner wrap with $m_8(10,00)$ and $d_{10}(10,10)$.
   - Forms a **Quad (4 corners)**: $m(0, 2, 8) + d(10)$.
   - Rows: $AB=00$ and $10 \\rightarrow B'$ remains constant.
   - Cols: $CD=00$ and $10 \\rightarrow D'$ remains constant.
   - Simplified term: **$B' D'$**.

4. **Prime Implicants**: $C'$, $B'D'$.
   - Both cover unique 1s not covered by the other. Both are **Essential Prime Implicants**.
5. **Final Minimal SOP Equation**:
   $$\\mathbf{F = C' + B'D'}$$
""",
        viva_content="""# Viva Voce & Lab Guide: Logic Gates & Universal Logic

* **Q: Why are NAND and NOR gates called Universal Gates?**
  - **Answer**: Any Boolean function (AND, OR, NOT, XOR, XNOR) can be implemented solely using combinations of NAND gates or solely using NOR gates without requiring any other discrete gate types.
* **Q: What is a Static-1 Hazard in combinatorial circuits?**
  - **Answer**: A transient glitch where the output momentarily drops to `0` when it should remain steady at `1`, caused by differing propagation delays along complementary input paths. Resolved by adding redundant consensus terms in K-Maps.
"""
    )
    db.add(dld_ch2)

    # -------------------------------------------------------------
    # BS CS SUBJECT 2: Data Structures & Algorithms (CS-102)
    # -------------------------------------------------------------
    dsa = Subject(
        track="BSCS",
        name="Data Structures & Algorithms",
        code="CS-102",
        semester=1,
        description="Asymptotic analysis (Big-O), arrays, singly & doubly linked lists, stacks, queues, and binary search trees.",
        icon="Binary",
        is_free_preview=False
    )
    db.add(dsa)
    db.flush()

    dsa_ch1 = Chapter(
        subject_id=dsa.id,
        chapter_number=1,
        title="Asymptotic Big-O Analysis, Linked Lists vs Arrays",
        estimated_read_time="30 mins",
        exam_frequency="Repeated 8x in FAST, NUST, ITU & Comsats",
        is_high_yield=True,
        is_free_preview=False,
        notes_content="""# Chapter 1: Asymptotic Complexity & Linked Lists

> **Core DSA Syllabus**: Understanding cache locality vs dynamic allocation, pointer manipulation, and asymptotic runtime bounds.

---

### 1. Asymptotic Notation Hierarchy
* **Big-O ($O$)**: Tight upper bound; describes worst-case asymptotic scaling.
* **Big-Omega ($\\Omega$)**: Tight lower bound; describes best-case performance.
* **Big-Theta ($\\Theta$)**: Exact asymptotically tight bound ($c_1 g(n) \\le f(n) \\le c_2 g(n)$).

| Data Structure | Access | Search | Insertion (Head) | Insertion (Tail with ptr) | Deletion (Given Node) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Array** | $O(1)$ | $O(n)$ ($O(\\log n)$ sorted) | $O(n)$ | $O(1)$ amortized | $O(n)$ |
| **Singly Linked List** | $O(n)$ | $O(n)$ | $O(1)$ | $O(1)$ | $O(n)$ |
| **Doubly Linked List** | $O(n)$ | $O(n)$ | $O(1)$ | $O(1)$ | $O(1)$ (with direct pointer) |

---

### 2. Singly Linked List Inversion Algorithm
Reversing a singly linked list in-place in $O(n)$ time and $O(1)$ auxiliary space:
```cpp
ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* curr = head;
    ListNode* nextNode = nullptr;
    
    while (curr != nullptr) {
        nextNode = curr->next;  // Store next
        curr->next = prev;      // Reverse link
        prev = curr;            // Advance prev
        curr = nextNode;        // Advance curr
    }
    return prev; // New head
}
```
""",
        past_papers_content="""# Solved Past Papers: Linked Lists & Big-O

### [Question 1] FAST-NUCES Final Exam — 8 Marks
**Q: Write an algorithm to detect a cycle in a Singly Linked List using Floyd's Cycle-Finding Algorithm (Tortoise and Hare). Prove its time and space complexity.**

#### Model Solution:
* **Algorithm**:
  1. Initialize two pointers: `slow = head` and `fast = head`.
  2. Advance `slow` by 1 step (`slow = slow->next`) and `fast` by 2 steps (`fast = fast->next->next`).
  3. If `fast == nullptr` or `fast->next == nullptr`, list has no cycle (returns `false`).
  4. If `slow == fast` at any point, a cycle exists (returns `true`).
* **Complexity Proof**:
  - Time Complexity: Let $m$ be the distance before cycle entry and $k$ the cycle length. The fast pointer catches the slow pointer in at most $k$ iterations after slow enters the loop. Total operations $\\le m + k = O(n)$.
  - Space Complexity: Only two pointer references maintained $\\rightarrow O(1)$ space.
""",
        viva_content="""# Viva Voce & Coding Interview Prep

* **Q: Why does iterating through a contiguous array execute much faster than iterating through a linked list of identical size?**
  - **Answer**: **CPU Cache Locality**. Array elements are stored contiguously in physical RAM, triggering hardware prefetching and high L1/L2 cache hit ratios. Linked list nodes reside in fragmented heap memory, causing frequent cache misses.
"""
    )
    db.add(dsa_ch1)

    # -------------------------------------------------------------
    # BS CS SUBJECT 3: Discrete Mathematics (MATH-101)
    # -------------------------------------------------------------
    disc = Subject(
        track="BSCS",
        name="Discrete Mathematics",
        code="MATH-101",
        semester=1,
        description="Propositional and predicate calculus, truth tables, rules of inference, mathematical induction, and relations.",
        icon="Calculator",
        is_free_preview=False
    )
    db.add(disc)
    db.flush()

    disc_ch1 = Chapter(
        subject_id=disc.id,
        chapter_number=1,
        title="Propositional Logic, Equivalence & Mathematical Induction",
        estimated_read_time="30 mins",
        exam_frequency="Repeated 5x in FAST, NUST & PU",
        is_high_yield=True,
        is_free_preview=False,
        notes_content="""# Chapter 1: Propositional Logic & Proof Techniques

> **Exam Focus**: De Morgan's laws, Contrapositive equivalences, and Mathematical Induction proofs.

---

### 1. Conditional Propositions & Equivalences
Given implication $p \\rightarrow q$:
* **Converse**: $q \\rightarrow p$
* **Inverse**: $\\neg p \\rightarrow \\neg q$
* **Contrapositive**: $\\neg q \\rightarrow \\neg p$ (Logically equivalent to $p \\rightarrow q$!).

### 2. Mathematical Induction
To prove statement $P(n)$ holds $\\forall n \\ge 1$:
1. **Basis Step**: Show $P(1)$ is true.
2. **Inductive Hypothesis**: Assume $P(k)$ is true for arbitrary integer $k \\ge 1$.
3. **Inductive Step**: Show that under the hypothesis, $P(k+1)$ must necessarily be true.
""",
        past_papers_content="""# Solved Past Papers: Mathematical Induction

### [Question 1] Punjab University Final — 7 Marks
**Q: Prove by mathematical induction that for all integers $n \\ge 1$:**
$$1 + 2 + 3 + \\dots + n = \\frac{n(n+1)}{2}$$

#### Model Solution:
* **Basis Step ($n=1$)**:
  $LHS = 1$, $RHS = \\frac{1(1+1)}{2} = 1$. Since $LHS = RHS$, $P(1)$ is true.
* **Inductive Hypothesis**:
  Assume $P(k)$ is true: $1 + 2 + \\dots + k = \\frac{k(k+1)}{2}$.
* **Inductive Step ($n=k+1$)**:
  We must prove $1 + 2 + \\dots + k + (k+1) = \\frac{(k+1)(k+2)}{2}$.
  $$\\begin{aligned}
  LHS &= (1 + 2 + \\dots + k) + (k+1) \\\\
  &= \\frac{k(k+1)}{2} + (k+1) \\quad \\text{[by inductive hypothesis]} \\\\
  &= (k+1)\\left[\\frac{k}{2} + 1\\right] = \\frac{(k+1)(k+2)}{2} = RHS.
  \\end{aligned}$$
  By the Principle of Mathematical Induction, $P(n)$ holds $\\forall n \\ge 1$.
""",
        viva_content="""# Viva Voce Flashcards: Discrete Math

* **Q: What is a Tautology vs Contradiction?**
  - **Answer**: A tautology is a compound proposition that is always true regardless of individual truth values (e.g. $p \\lor \\neg p$). A contradiction is always false (e.g. $p \\land \\neg p$).
"""
    )
    db.add(disc_ch1)

    # -------------------------------------------------------------
    # BS CS SUBJECT 4: Expository Writing (ENG-101)
    # -------------------------------------------------------------
    eng = Subject(
        track="BSCS",
        name="Expository Writing & Technical Communication",
        code="ENG-101",
        semester=1,
        description="Technical documentation, academic essays, thesis statements, IEEE/APA referencing, and presentation ethics.",
        icon="FileText",
        is_free_preview=False
    )
    db.add(eng)
    db.flush()

    eng_ch1 = Chapter(
        subject_id=eng.id,
        chapter_number=1,
        title="Technical Report Structure, Thesis Statements & Citation",
        estimated_read_time="20 mins",
        exam_frequency="Repeated 4x in HEC Curriculum Exams",
        is_high_yield=True,
        is_free_preview=False,
        notes_content="""# Chapter 1: Technical Writing & Academic Integrity

> **HEC Core Curriculum**: Academic writing structure, thesis formulation, and avoidance of intellectual piracy (plagiarism).

---

### 1. Anatomy of an Academic Technical Report
1. **Title & Abstract**: Standalone 150-250 word synthesis (Objective, Methodology, Key Findings, Significance).
2. **Introduction**: Problem statement, research context, and explicit **Thesis Statement**.
3. **Literature Review & Methodology**: Peer-reviewed context and reproducible experimental setup.
4. **Results & Discussion**: Data visualization, statistical analysis, and contextual implications.
5. **Conclusion & References**: Summary of contributions and standard IEEE or APA bibliography.
""",
        past_papers_content="""# Solved Past Papers: Expository Writing

### [Question 1] HEC Sample Exam — 5 Marks
**Q: Differentiate between APA and IEEE citation formats with examples for journal articles.**
* **Model Answer**:
  - **IEEE**: Numeric bracketed citation in order of citation appearance: e.g. *[1] A. Khan, "Cloud security algorithms," IEEE Trans. Comput., vol. 12, no. 4, pp. 45-52, 2024.*
  - **APA 7th**: Author-date parenthetical style: e.g. *Khan, A. (2024). Cloud security algorithms. Journal of Computing, 12(4), 45-52.*
""",
        viva_content="""# Viva Voce: Technical Comm

* **Q: What constitutes a strong thesis statement?**
  - **Answer**: It must be concise, specific, non-obvious, and state a debatable proposition supported by concrete evidentiary claims throughout the text.
"""
    )
    db.add(eng_ch1)

    # -------------------------------------------------------------
    # HIGH-YIELD MCQS FOR SIMULATOR
    # -------------------------------------------------------------
    mcqs_data = [
        # BSN Anatomy MCQs
        MCQ(
            subject_id=anat.id,
            chapter_id=anat_ch1.id,
            question="Which type of epithelial tissue lines the pulmonary alveoli to facilitate rapid passive gas diffusion?",
            option_a="Simple cuboidal epithelium",
            option_b="Simple squamous epithelium",
            option_c="Stratified squamous keratinized epithelium",
            option_d="Pseudostratified columnar ciliated epithelium",
            correct_option="B",
            explanation="Simple squamous epithelium consists of an ultra-thin single layer of flattened cells (Type I pneumocytes in alveolar walls), offering minimal resistance to oxygen and carbon dioxide diffusion.",
            exam_source="UHS BSN Annual Exam 2023",
            is_high_yield=True,
            difficulty="Easy"
        ),
        MCQ(
            subject_id=anat.id,
            chapter_id=anat_ch1.id,
            question="The active transport of ions via the primary Na+/K+ ATPase pump expels and imports how many ions per hydrolyzed ATP molecule?",
            option_a="2 Na+ OUT, 3 K+ IN",
            option_b="3 Na+ IN, 2 K+ OUT",
            option_c="3 Na+ OUT, 2 K+ IN",
            option_d="1 Na+ OUT, 1 K+ IN",
            correct_option="C",
            explanation="The electrogenic Na+/K+ ATPase pump exports 3 Na+ ions out of the cell while importing 2 K+ ions inside per ATP molecule consumed, maintaining cellular hyperpolarization.",
            exam_source="Dow University Annual 2022",
            is_high_yield=True,
            difficulty="Medium"
        ),
        MCQ(
            subject_id=anat.id,
            chapter_id=anat_ch2.id,
            question="During which phase of the cardiac cycle do the atrioventricular (AV) valves close, generating the First Heart Sound (S1)?",
            option_a="Isovolumetric relaxation",
            option_b="Rapid ventricular ejection",
            option_c="Atrial systole",
            option_d="Isovolumetric contraction",
            correct_option="D",
            explanation="At the onset of ventricular systole, pressure inside the ventricles exceeds atrial pressure, abruptly snapping the mitral and tricuspid valves shut during isovolumetric contraction (producing S1).",
            exam_source="UHS First Professional 2024",
            is_high_yield=True,
            difficulty="Medium"
        ),
        MCQ(
            subject_id=anat.id,
            chapter_id=anat_ch2.id,
            question="Which component of the intrinsic conduction system introduces an intentional physiological delay (~0.12s) to allow ventricular filling?",
            option_a="Sinoatrial (SA) node",
            option_b="Atrioventricular (AV) node",
            option_c="Bundle of His",
            option_d="Purkinje fibers",
            correct_option="B",
            explanation="The AV node's smaller fiber diameter and fewer gap junctions delay impulse transmission by ~0.12s, allowing the atria to complete mechanical contraction before ventricles depolarize.",
            exam_source="KMU Peshawar Annual 2023",
            is_high_yield=True,
            difficulty="Easy"
        ),
        # BSN Fundamentals of Nursing MCQs
        MCQ(
            subject_id=fon.id,
            chapter_id=fon_ch1.id,
            question="Using a blood pressure cuff that is significantly too narrow or small for an adult patient's arm circumference will cause:",
            option_a="Falsely elevated blood pressure reading",
            option_b="Falsely lowered blood pressure reading",
            option_c="Inability to auscultate Korotkoff sounds",
            option_d="No measurable alteration in pressure",
            correct_option="A",
            explanation="A narrow cuff requires excessive pneumatic inflation pressure to compress the deeper brachial artery, resulting in a falsely high systolic and diastolic BP reading.",
            exam_source="Pakistan Nursing Council Licensure Exam",
            is_high_yield=True,
            difficulty="Medium"
        ),
        MCQ(
            subject_id=fon.id,
            chapter_id=fon_ch1.id,
            question="What is the adult physiological threshold defining clinical tachycardia?",
            option_a="Heart rate > 90 bpm",
            option_b="Heart rate > 100 bpm",
            option_c="Heart rate > 110 bpm",
            option_d="Heart rate > 120 bpm",
            correct_option="B",
            explanation="Standard adult resting tachycardia is defined as a heart rate greater than 100 beats per minute.",
            exam_source="UHS FON-1 Midterm",
            is_high_yield=False,
            difficulty="Easy"
        ),
        # BSN Microbiology MCQs
        MCQ(
            subject_id=micr.id,
            chapter_id=micr_ch1.id,
            question="What are the standard operational parameters for hospital autoclave sterilization using saturated steam?",
            option_a="100°C at 5 psi for 60 minutes",
            option_b="121°C at 15 psi for 15-20 minutes",
            option_c="160°C dry heat for 2 hours",
            option_d="134°C at 50 psi for 2 minutes",
            correct_option="B",
            explanation="Standard autoclaving relies on saturated steam at 121°C (250°F) under 15 psi gauge pressure for 15-20 minutes to destroy all vegetative bacteria and bacterial endospores.",
            exam_source="UHS Microbiology Annual 2023",
            is_high_yield=True,
            difficulty="Easy"
        ),
        # BS CS Digital Logic Design MCQs
        MCQ(
            subject_id=dld.id,
            chapter_id=dld_ch1.id,
            question="What is the 8-bit 2's complement representation of decimal integer -18?",
            option_a="1110 1110",
            option_b="1110 1101",
            option_c="0001 0010",
            option_d="1001 0010",
            correct_option="A",
            explanation="+18 in 8-bit binary is 0001 0010. 1's complement is 1110 1101. Adding 1 gives 1110 1110.",
            exam_source="FAST-NUCES CS-101 Midterm 2023",
            is_high_yield=True,
            difficulty="Medium"
        ),
        MCQ(
            subject_id=dld.id,
            chapter_id=dld_ch1.id,
            question="Arithmetic overflow in signed 2's complement binary addition can be detected by:",
            option_a="Carry out of the MSB = 1",
            option_b="Carry into MSB XOR Carry out of MSB = 1",
            option_c="Both inputs being negative",
            option_d="Result having an LSB of 0",
            correct_option="B",
            explanation="Overflow occurs if and only if the carry into the sign bit (MSB) does not equal the carry out of the sign bit, computed as V = Cin ⊕ Cout.",
            exam_source="NUST CS Departmental Exam 2022",
            is_high_yield=True,
            difficulty="Hard"
        ),
        MCQ(
            subject_id=dld.id,
            chapter_id=dld_ch2.id,
            question="In Karnaugh Map minimization, how must 'Don't Care' conditions (X) be handled?",
            option_a="They must all be treated as 1 and included in the output function",
            option_b="They must always be set to 0 to minimize transistor count",
            option_c="They are treated as 1 only if they help enlarge adjacent power-of-two groups",
            option_d="They are omitted from the map layout",
            correct_option="C",
            explanation="Don't Cares are opportunistic: treat them as 1 if and only if they permit forming larger groups of 2, 4, 8, or 16 cells, thus eliminating more literals.",
            exam_source="Punjab University CS Midterm",
            is_high_yield=True,
            difficulty="Medium"
        ),
        # BS CS DSA MCQs
        MCQ(
            subject_id=dsa.id,
            chapter_id=dsa_ch1.id,
            question="What is the worst-case time complexity of inserting a node at the head of a Singly Linked List?",
            option_a="O(n)",
            option_b="O(1)",
            option_c="O(log n)",
            option_d="O(n log n)",
            correct_option="B",
            explanation="Inserting at head only requires allocating a new node, setting its next pointer to the current head, and updating the head reference — an O(1) constant time operation.",
            exam_source="FAST-NUCES Data Structures Final",
            is_high_yield=True,
            difficulty="Easy"
        ),
        MCQ(
            subject_id=dsa.id,
            chapter_id=dsa_ch1.id,
            question="In Floyd's Cycle-Finding Algorithm for linked lists, what are the movement speeds of slow and fast pointers?",
            option_a="Slow moves 1 step, Fast moves 2 steps",
            option_b="Slow moves 1 step, Fast moves 3 steps",
            option_c="Both move at 2 steps",
            option_d="Fast moves backwards from tail",
            correct_option="A",
            explanation="Floyd's algorithm advances slow by 1 node and fast by 2 nodes per cycle. If a cycle exists, the relative speed difference of 1 guarantees they will meet within O(n) steps.",
            exam_source="ITU Lahore DSA Exam",
            is_high_yield=True,
            difficulty="Medium"
        ),
        # BS CS Discrete Math MCQs
        MCQ(
            subject_id=disc.id,
            chapter_id=disc_ch1.id,
            question="The contrapositive of the conditional statement 'If p, then q' is:",
            option_a="If q, then p",
            option_b="If not p, then not q",
            option_c="If not q, then not p",
            option_d="p and not q",
            correct_option="C",
            explanation="The contrapositive of p → q is ¬q → ¬p. An implication and its contrapositive always share identical truth tables.",
            exam_source="NUST Discrete Math Final",
            is_high_yield=True,
            difficulty="Easy"
        )
    ]
    db.add_all(mcqs_data)
    db.commit()
    print("Database seeding completed successfully!")
