from sqlalchemy.orm import Session
from app.models import Subject, ProgramTrack

def seed_bsn_8_semesters(db: Session):
    print("[Seed 2/5] Seeding all 8 Semesters of BS Nursing (48 Subjects, 6 per Semester)...")

    # BSN Track ID = 6
    track = db.query(ProgramTrack).filter(ProgramTrack.id == 6).first()
    if not track:
        print("BSN Track not found, skipping...")
        return

    # Exactly 48 subjects: 6 subjects in each semester from Semester 1 to Semester 8
    bsn_subjects = [
        # Semester 1 (6 subjects)
        (1, "ANAT-101", "Anatomy & Physiology I", 3, 6, True, "Cellular histology, musculoskeletal, cardiovascular and respiratory systems.", "HeartPulse"),
        (1, "FON-101", "Fundamentals of Nursing I", 4, 6, True, "Basic nursing concepts, vital signs assessment, sterile asepsis, and ADPIE.", "Stethoscope"),
        (1, "MICR-101", "Microbiology for Nurses", 3, 6, True, "Bacteriology, sterilization, autoclaving, nosocomial infections, and Gram staining.", "Microscope"),
        (1, "BIOC-101", "Biochemistry for Nurses", 2, 6, False, "Metabolic pathways, carbohydrate and lipid metabolism, electrolytes, and acid-base balance.", "Activity"),
        (1, "ENG-101", "English I (Functional English)", 2, 6, False, "Medical terminology, clinical documentation, and healthcare communication.", "BookOpen"),
        (1, "ICT-101", "ICT in Healthcare", 2, 6, False, "Hospital management information systems and electronic medical records.", "Laptop"),

        # Semester 2 (6 subjects)
        (2, "ANAT-102", "Anatomy & Physiology II", 3, 6, True, "Nervous, endocrine, digestive, urinary, and reproductive systems.", "HeartPulse"),
        (2, "FON-102", "Fundamentals of Nursing II", 4, 6, True, "Medication administration, catheterization, wound care, and fluid/electrolyte balance.", "Stethoscope"),
        (2, "PATH-102", "General Pathology", 3, 6, True, "Cell injury, inflammation, tissue repair, hemodynamic disorders, and neoplasia.", "Activity"),
        (2, "NUTR-102", "Applied Nutrition", 2, 6, False, "Nutritional requirements in health and disease, therapeutic diets in hospital settings.", "Apple"),
        (2, "PSYC-102", "Applied Psychology for Nurses", 2, 6, False, "Human behavior, developmental stages, stress coping mechanisms, and clinical psychology.", "Brain"),
        (2, "ETH-102", "Nursing Ethics & Professional Values", 2, 6, False, "Bioethics, Pakistan Nursing Council Code of Conduct, patient autonomy, and legal liabilities.", "Scale"),

        # Semester 3 (6 subjects)
        (3, "AHN-201", "Adult Health Nursing I", 5, 6, True, "Medical-surgical care of respiratory, cardiovascular, and hematologic disorders.", "ShieldPlus"),
        (3, "PHAR-201", "Pharmacology I", 3, 6, True, "Pharmacokinetics, pharmacodynamics, autonomic, and cardiovascular drugs.", "Pill"),
        (3, "HASS-201", "Health Assessment I", 3, 6, True, "Comprehensive head-to-toe physical examination techniques and documentation.", "ClipboardCheck"),
        (3, "PATH-201", "Pathophysiology I", 2, 6, False, "Altered physiological mechanisms underlying systemic human illnesses.", "Activity"),
        (3, "COM-201", "Therapeutic Communication & Counseling", 2, 6, False, "Nurse-patient interpersonal relationships, de-escalation techniques, and grief support.", "MessageSquare"),
        (3, "CHN-201", "Community Health Nursing I (Primary Care)", 3, 6, True, "Primary healthcare Alma-Ata Declaration, environmental sanitation, and maternal health.", "Users"),

        # Semester 4 (6 subjects)
        (4, "AHN-202", "Adult Health Nursing II", 5, 6, True, "Endocrine, gastrointestinal, renal, and neurological medical-surgical nursing.", "ShieldPlus"),
        (4, "PHAR-202", "Pharmacology II", 3, 6, True, "Antibiotics, chemotherapeutics, endocrine medications, and psychotropic drugs.", "Pill"),
        (4, "HASS-202", "Health Assessment II & Clinical Documentation", 3, 6, True, "Advanced clinical assessments, neurological Glasgow Coma Scale, and cranial nerves.", "ClipboardCheck"),
        (4, "PATH-202", "Pathophysiology II", 3, 6, False, "Endocrine, renal, and neurological pathophysiology and multi-organ failure.", "Activity"),
        (4, "STAT-202", "Biostatistics in Healthcare", 3, 6, False, "Health data collection, probability, normal distribution, and hypothesis testing.", "Calculator"),
        (4, "CHN-202", "Community Health Nursing II (Rural & Sanitation)", 3, 6, True, "Epidemiological surveillance, water fluoridation, vector control, and rural dispensaries.", "Home"),

        # Semester 5 (6 subjects)
        (5, "PED-301", "Pediatric Health Nursing", 5, 6, True, "Care of normal and sick neonates, infants, and children with growth milestones.", "Baby"),
        (5, "MNCH-301", "Maternal, Neonatal & Child Health (OBGYN)", 5, 6, True, "Antenatal, intranatal, and postnatal care, high-risk pregnancies, and labor delivery.", "HeartHandshake"),
        (5, "CHN-301", "Community Health Nursing III", 4, 6, True, "National healthcare programs (LHW, EPI, Polio), disaster triage, and school health.", "Users"),
        (5, "MHN-301", "Mental Health Nursing I", 3, 6, True, "Etiology of anxiety, depression, bipolar disorder, and psychopharmacology nursing.", "Brain"),
        (5, "GER-301", "Geriatric Nursing & Elder Care", 3, 6, False, "Age-related physiological changes, dementia/Alzheimer's care, polypharmacy, and fall prevention.", "UserCheck"),
        (5, "TRAU-301", "Emergency Trauma & First Responder Care", 3, 6, True, "ATLS trauma protocols, triage color tags, mass casualty management, and hemorrhage control.", "Flame"),

        # Semester 6 (6 subjects)
        (6, "MHN-302", "Mental Health & Psychiatric Nursing II", 5, 6, True, "Psychiatric disorders, schizophrenia, mood disorders, therapeutic communication.", "Brain"),
        (6, "CCN-302", "Critical Care & Emergency ICU Nursing", 4, 6, True, "Mechanical ventilation, hemodynamics, ABG interpretation, CPR and triage protocols.", "AlertCircle"),
        (6, "EPID-302", "Epidemiology & Public Health", 3, 6, False, "Disease patterns, incidence/prevalence, outbreak investigation, and epidemic control.", "BarChart"),
        (6, "NEO-302", "Neonatal Intensive Care Nursing (NICU)", 3, 6, True, "Premature newborn care, radiant warmers, surfactant replacement, and neonatal resuscitation.", "Baby"),
        (6, "PALL-302", "Palliative Care & Hospice Nursing", 2, 6, False, "End-of-life pain management (WHO analgesic ladder), symptom relief, and family bereavement.", "Heart"),
        (6, "PERI-302", "Perioperative & Surgical Theater Nursing", 3, 6, True, "Surgical scrubbing, sterile theater draping, anesthesia recovery (Aldrete score), and post-op wound care.", "Scissors"),

        # Semester 7 (6 subjects)
        (7, "RES-401", "Nursing Research & Evidence-Based Practice", 3, 6, True, "Research design, sampling techniques, literature review, and clinical ethics.", "FileSearch"),
        (7, "LEAD-401", "Nursing Leadership & Ward Management", 3, 6, True, "Staffing, conflict management, quality assurance, and Pakistan Nursing Council standards.", "Compass"),
        (7, "ONC-401", "Oncology Nursing", 3, 6, False, "Cancer staging, chemotherapy side effect protocols, and palliative hospice care.", "Cross"),
        (7, "INF-401", "Infection Prevention & Quality Control", 2, 6, True, "Central line bundle (CLABSI), catheter-associated UTI (CAUTI) prevention, and hospital hygiene.", "ShieldCheck"),
        (7, "DIS-401", "Disaster Nursing & Mass Casualty Management", 3, 6, True, "START triage, pandemic response, emergency surge capacity, and chemical decontamination.", "AlertTriangle"),
        (7, "PRAC-401", "Specialty Clinical Practicum I", 4, 6, True, "Advanced clinical rotation in intensive coronary care, dialysis units, and burn centers.", "Stethoscope"),

        # Semester 8 (6 subjects)
        (8, "PRAC-402", "Clinical Senior Practicum & Internship", 6, 6, True, "Supervised hospital ward rotations across ICU, CCU, Pediatrics, and Surgical units.", "Award"),
        (8, "PNC-402", "NCLEX-RN & PNC Comprehensive Licensure Prep", 4, 6, True, "Pakistan Nursing Council licensing question bank and full-length exam mock tests.", "CheckSquare"),
        (8, "LAW-402", "Forensic Nursing & Healthcare Law in Pakistan", 2, 6, False, "Medico-legal reporting, evidence collection, sexual assault examination protocols, and testifying.", "Scale"),
        (8, "ECO-402", "Healthcare Economics & Hospital Policy", 2, 6, False, "Sehat Sahulat Card, health insurance, cost-benefit analysis, and WHO health indicators.", "TrendingUp"),
        (8, "MID-402", "Advanced Midwifery & High-Risk Obstetric Care", 4, 6, True, "Partograph interpretation, eclampsia magnesium sulfate management, and vacuum extraction.", "Baby"),
        (8, "EBP-402", "Evidence-Based Practice Capstone Presentation", 3, 6, True, "Clinical thesis defense, quality improvement project, and bedside implementation report.", "GraduationCap")
    ]

    for sem, code, name, ch, units, high_demand, desc, icon in bsn_subjects:
        existing = db.query(Subject).filter(Subject.track_id == 6, Subject.code == code).first()
        if not existing:
            sub = Subject(
                track_id=6,
                level_number=sem,
                code=code,
                name=name,
                credit_hours=ch,
                total_units=units,
                is_high_demand=high_demand,
                description=desc,
                icon=icon
            )
            db.add(sub)
        else:
            # Update semester/name if shifted
            existing.level_number = sem
            existing.name = name
            existing.credit_hours = ch
            existing.total_units = units
            existing.description = desc
            existing.icon = icon

    db.commit()
    print("[OK] All 48 Subjects of BS Nursing seeded successfully (6 per semester).")
