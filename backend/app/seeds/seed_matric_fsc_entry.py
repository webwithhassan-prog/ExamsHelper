from sqlalchemy.orm import Session
from app.models import Subject, ProgramTrack

def seed_matric_fsc_entry(db: Session):
    print("[Seed 4/5] Seeding Matric, FSc, MDCAT, ECAT, and Licensing Subjects...")

    # Define track subjects
    # Track 1: FSc Pre-Medical
    fsc_med_subjects = [
        # Class 11 (Level 1)
        (1, 1, "FSC-BIO1", "Biology Part-I (Class 11)", 4, 6, True, "Cell biology, biological molecules, enzymes, kingdom animalia and bioenergetics.", "Dna"),
        (1, 1, "FSC-PHY1", "Physics Part-I (Class 11)", 4, 6, True, "Measurements, vectors, motion & force, circular motion, work & energy, oscillations.", "Zap"),
        (1, 1, "FSC-CHM1", "Chemistry Part-I (Class 11)", 4, 6, True, "Basic concepts, gases, liquids, solids, atomic structure, and chemical equilibrium.", "FlaskConical"),
        (1, 1, "FSC-ENG1", "English Part-I (Class 11)", 2, 4, False, "Short stories, one-act plays, grammar rules, letter writing, and comprehension.", "BookOpen"),

        # Class 12 (Level 2)
        (1, 2, "FSC-BIO2", "Biology Part-II (Class 12)", 4, 6, True, "Respiration, reproduction, development, genetics, biotechnology, and evolution.", "Dna"),
        (1, 2, "FSC-PHY2", "Physics Part-II (Class 12)", 4, 6, True, "Electrostatics, current electricity, electromagnetism, electronics, and nuclear physics.", "Zap"),
        (1, 2, "FSC-CHM2", "Chemistry Part-II (Class 12)", 4, 6, True, "Periodic classification, s/p/d block elements, hydrocarbons, aldehydes, ketones, and biomolecules.", "FlaskConical")
    ]

    # Track 2: FSc Pre-Engineering & ICS
    fsc_eng_subjects = [
        (2, 1, "FSC-MTH1", "Mathematics Part-I (Class 11)", 4, 6, True, "Number systems, matrices, quadratic equations, permutations, sequences, and trigonometry.", "Calculator"),
        (2, 1, "ICS-CS1", "Computer Science Part-I (Class 11)", 4, 5, True, "Basics of IT, data communication, networks, computer architecture, and MS Office.", "Cpu"),
        (2, 2, "FSC-MTH2", "Mathematics Part-II (Class 12)", 4, 6, True, "Functions & limits, differentiation, integration, analytical geometry, and conic sections.", "Calculator"),
        (2, 2, "ICS-CS2", "Computer Science Part-II (Class 12)", 4, 6, True, "C programming language syntax, control structures, loops, functions, and arrays.", "Code")
    ]

    # Track 3: Matric Science
    matric_subjects = [
        (3, 1, "MAT-9BIO", "Biology Class 9", 3, 5, True, "Introduction to biology, solving a biological problem, biodiversity, and cells.", "Dna"),
        (3, 1, "MAT-9PHY", "Physics Class 9", 3, 5, True, "Physical quantities, kinematics, dynamics, turning effect of forces, and gravitation.", "Zap"),
        (3, 1, "MAT-9MTH", "Mathematics Class 9", 3, 6, True, "Matrices, real numbers, logarithms, algebraic formulas, and factorization.", "Calculator"),
        (3, 2, "MAT-10BIO", "Biology Class 10", 3, 5, True, "Gaseous exchange, homeostasis, coordination & control, support and movement.", "Dna"),
        (3, 2, "MAT-10PHY", "Physics Class 10", 3, 5, True, "Simple harmonic motion, sound, geometrical optics, electrostatics, and basic electronics.", "Zap"),
        (3, 2, "MAT-10MTH", "Mathematics Class 10", 3, 6, True, "Quadratic equations, theory of quadratic equations, variations, and geometry.", "Calculator")
    ]

    # Track 4: MDCAT National Medical Entry Test
    mdcat_subjects = [
        (4, 1, "MDCAT-BIO", "MDCAT Biology (PMDC Syllabus)", 5, 8, True, "Cellular biology, enzymes, human physiology, genetics, variation, and evolution.", "Dna"),
        (4, 1, "MDCAT-CHM", "MDCAT Chemistry (Organic & Physical)", 4, 7, True, "Stoichiometry, thermochemistry, reaction kinetics, and organic reaction mechanisms.", "FlaskConical"),
        (4, 1, "MDCAT-PHY", "MDCAT Physics (Conceptual & Numericals)", 4, 7, True, "Circular motion, thermodynamic cycles, capacitance, alternating current, and photons.", "Zap"),
        (4, 1, "MDCAT-LOG", "MDCAT Logical Reasoning & English", 2, 5, True, "Critical thinking, syllogisms, cause-effect, vocabulary, and grammar error correction.", "HelpCircle")
    ]

    # Track 5: ECAT & NUST NET
    ecat_subjects = [
        (5, 1, "ECAT-MTH", "ECAT & NET Advanced Mathematics", 5, 8, True, "Calculus shortcuts, analytical geometry tricks, conic sections, and vector spaces.", "Calculator"),
        (5, 1, "ECAT-PHY", "ECAT & NET Conceptual Physics", 4, 7, True, "Projectile motion, rotational dynamics, electromagnetism, and wave optics.", "Zap"),
        (5, 1, "ECAT-CHM-CS", "ECAT Chemistry / Computer Science", 4, 6, True, "Inorganic/organic chemistry & C++ / Python algorithms for computing aspirants.", "Cpu")
    ]

    # Track 8: Licensing & PPSC
    licensing_subjects = [
        (8, 1, "PNC-LIC", "Pakistan Nursing Council (PNC) Licensure Bank", 4, 8, True, "Comprehensive nursing practice, safety, triage, pharmacology, and patient care.", "Award"),
        (8, 1, "PPSC-CS", "PPSC Computer Science Lecturer Exam", 4, 8, True, "Past 10 years PPSC/FPSC CS questions in OS, DBMS, DLD, Networks, and AI.", "CheckSquare")
    ]

    all_tracks_subjects = (
        fsc_med_subjects + fsc_eng_subjects + matric_subjects +
        mdcat_subjects + ecat_subjects + licensing_subjects
    )

    for track_id, lvl, code, name, ch, units, high_demand, desc, icon in all_tracks_subjects:
        existing = db.query(Subject).filter(Subject.track_id == track_id, Subject.code == code).first()
        if not existing:
            sub = Subject(
                track_id=track_id,
                level_number=lvl,
                code=code,
                name=name,
                credit_hours=ch,
                total_units=units,
                is_high_demand=high_demand,
                description=desc,
                icon=icon
            )
            db.add(sub)

    db.commit()
    print("[OK] Matric, FSc, MDCAT, ECAT, and Licensing Subjects seeded successfully.")

