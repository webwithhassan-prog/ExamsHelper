"""
PrepVault PK Multi-University Curriculum Mapping & Textbook Synthesis Service
Provides:
1. University Presets for BSN (UHS COMPASS, PNC/HEC, DOW/KMU) and BS CS (PU, FAST-NUCES, NUST/COMSATS).
2. Dynamic semester reorganizer, course code mapper, and credit hour calculator.
3. Reference textbook citation metadata across all curriculum subjects.
"""

from typing import Dict, List, Any, Optional

UNIVERSITY_PRESETS = {
    "BSN": [
        {
            "id": "UHS_AFFILIATED",
            "name": "UHS Lahore & Affiliated Nursing Colleges",
            "authority": "University of Health Sciences (UHS) & PNC",
            "description": "Official 4-Year / 8-Semester Generic BSN Scheme (135 Cr. Hrs)",
            "badge": "UHS & PNC Official",
            "default_for_track": True
        },
        {
            "id": "UHS_COMPASS",
            "name": "UHS Lahore COMPASS Modular Block System",
            "authority": "University of Health Sciences (UHS Lahore)",
            "description": "COMPASS 8-Semester Integrated Organ-System Curriculum",
            "badge": "COMPASS System",
            "default_for_track": False
        },
        {
            "id": "PNC_HEC_NATIONAL",
            "name": "PNC / HEC National Curriculum",
            "authority": "Pakistan Nursing & Midwifery Council (PNMC) & HEC",
            "description": "Standard National BSN Scheme across Federal & Provincial Colleges",
            "badge": "HEC Standard",
            "default_for_track": False
        },
        {
            "id": "DOW_KMU_CLINICAL",
            "name": "Dow / KMU Clinical Track",
            "authority": "Dow University (DUHS) & KMU Peshawar",
            "description": "Standard Provincial Nursing Curriculum & Bedside Clinical Track",
            "badge": "Clinical Track",
            "default_for_track": False
        },
        {
            "id": "KMU_DOW",
            "name": "KMU Peshawar / DUHS Karachi Affiliated Colleges",
            "authority": "Khyber Medical University & Dow University",
            "description": "Standard Provincial Nursing Curriculum & Bedside Clinical Track",
            "badge": "Clinical Track",
            "default_for_track": False
        }
    ],
    "BSCS": [
        {
            "id": "PU_LAHORE",
            "name": "PU Lahore — Affiliated Colleges & FCIT (HEC Policy 2023)",
            "authority": "University of the Punjab (PU Affiliated Colleges & FCIT)",
            "description": "Official 8-Semester BSCS Scheme (Session 2023–2029 & Beyond)",
            "badge": "PU Official 2023",
            "default_for_track": True
        },
        {
            "id": "PU_LEGACY",
            "name": "PU Lahore — Affiliated Colleges (Legacy Scheme)",
            "authority": "University of the Punjab (PU Affiliated Colleges)",
            "description": "Legacy 8-Semester Scheme (Session 2020–2026)",
            "badge": "PU Legacy",
            "default_for_track": False
        },
        {
            "id": "FAST_NUCES",
            "name": "FAST-NUCES (BSCS OBE Curriculum)",
            "authority": "FAST National University of Computer & Emerging Sciences",
            "description": "Outcome-Based Education (OBE) Standard Computing Scheme",
            "badge": "FAST-NUCES",
            "default_for_track": False
        },
        {
            "id": "NUST_COMSATS",
            "name": "COMSATS / NUST / UET (HEC NCRC Standard)",
            "authority": "National University of Sciences & Technology / COMSATS",
            "description": "Standard HEC National Curriculum Revision Committee (NCRC) Sequence",
            "badge": "HEC NCRC",
            "default_for_track": False
        }
    ]
}

# -----------------------------------------------------------------------------
# Detailed University Custom Mappings (Code, Level, Name, Credits)
# -----------------------------------------------------------------------------
UNIVERSITY_CUSTOM_MAPPINGS = {
    # 1. FAST-NUCES BS Computer Science
    "FAST_NUCES": {
        "CS-101": {"code": "CS1002", "level_number": 1, "name": "Programming Fundamentals (PF)", "credit_hours": 4},
        "CS-102": {"code": "EE1005", "level_number": 2, "name": "Digital Logic Design (DLD)", "credit_hours": 4}, # FAST teaches DLD in Sem 2!
        "DC-121L": {"code": "EE1005", "level_number": 2, "name": "Digital Logic Design (DLD)", "credit_hours": 4},
        "CS-201": {"code": "CS1004", "level_number": 2, "name": "Object Oriented Programming (OOP)", "credit_hours": 4},
        "CS-202": {"code": "CS2001", "level_number": 3, "name": "Data Structures", "credit_hours": 4},
        "CS-301": {"code": "EE2003", "level_number": 3, "name": "Computer Org & Assembly Language (COAL)", "credit_hours": 4},
        "CS-302": {"code": "CS3004", "level_number": 4, "name": "Operating Systems (OS)", "credit_hours": 4},
        "CS-401": {"code": "CS3005", "level_number": 4, "name": "Database Systems (DB)", "credit_hours": 4},
        "CS-402": {"code": "CS3001", "level_number": 5, "name": "Design & Analysis of Algorithms", "credit_hours": 3},
        "CS-501": {"code": "AI2002", "level_number": 5, "name": "Artificial Intelligence (AI)", "credit_hours": 3},
        "CS-502": {"code": "CS3009", "level_number": 6, "name": "Computer Networks", "credit_hours": 4},
        "CS-601": {"code": "SE3001", "level_number": 6, "name": "Software Engineering", "credit_hours": 3},
        "CS-602": {"code": "CS3006", "level_number": 6, "name": "Theory of Automata", "credit_hours": 3},
        "CS-701": {"code": "CS4001", "level_number": 7, "name": "Parallel & Distributed Computing", "credit_hours": 3},
        "CS-702": {"code": "CY2001", "level_number": 7, "name": "Information Security", "credit_hours": 3},
    },

    # 2. Punjab University (PU Lahore) BS Computer Science
    "PU_LAHORE": {
        "CS-101": {"code": "CC-111", "level_number": 1, "name": "Programming Fundamentals", "credit_hours": 4},
        "CS-102": {"code": "CC-110", "level_number": 1, "name": "Digital Logic Design (DLD)", "credit_hours": 4}, # PU teaches DLD in Sem 1!
        "DC-121L": {"code": "CC-110", "level_number": 1, "name": "Digital Logic Design (DLD)", "credit_hours": 4},
        "CS-201": {"code": "CC-121", "level_number": 2, "name": "Object Oriented Programming (OOP)", "credit_hours": 4},
        "CS-202": {"code": "CC-211", "level_number": 3, "name": "Data Structures & Algorithms", "credit_hours": 4},
        "CS-301": {"code": "CC-212", "level_number": 3, "name": "Computer Organization & Assembly", "credit_hours": 4},
        "CS-302": {"code": "CC-221", "level_number": 4, "name": "Operating Systems", "credit_hours": 4},
        "CS-401": {"code": "CC-222", "level_number": 4, "name": "Database Systems", "credit_hours": 4},
        "CS-402": {"code": "CC-311", "level_number": 5, "name": "Design & Analysis of Algorithms", "credit_hours": 3},
        "CS-501": {"code": "CC-322", "level_number": 6, "name": "Artificial Intelligence", "credit_hours": 3},
        "CS-502": {"code": "CC-321", "level_number": 6, "name": "Computer Networks", "credit_hours": 4},
        "CS-601": {"code": "CC-312", "level_number": 5, "name": "Software Engineering", "credit_hours": 3},
        "CS-602": {"code": "CC-313", "level_number": 5, "name": "Theory of Automata", "credit_hours": 3},
    },

    # 3. NUST / COMSATS Standard HEC Sequence
    "NUST_COMSATS": {
        "CS-101": {"code": "CS-110", "level_number": 1, "name": "Fundamentals of Programming", "credit_hours": 4},
        "CS-102": {"code": "CS-112", "level_number": 1, "name": "Digital Logic Design", "credit_hours": 4},
        "CS-201": {"code": "CS-212", "level_number": 2, "name": "Object Oriented Programming", "credit_hours": 4},
        "CS-202": {"code": "CS-220", "level_number": 3, "name": "Data Structures & Algorithms", "credit_hours": 4},
    },

    # 4. UHS COMPASS BSN (Lahore & Allied Health)
    "UHS_COMPASS": {
        "ANAT-101": {"code": "ANAT-1101", "level_number": 1, "name": "Anatomy & Physiology I (UHS Block I)", "credit_hours": 4},
        "AP-102": {"code": "ANAT-1101", "level_number": 1, "name": "Anatomy & Physiology I (UHS Block I)", "credit_hours": 4},
        "FON-101": {"code": "NURS-1102", "level_number": 1, "name": "Fundamentals of Nursing I", "credit_hours": 4},
        "MICR-101": {"code": "MICR-1103", "level_number": 1, "name": "Microbiology & Infection Control", "credit_hours": 3},
        "ANAT-102": {"code": "ANAT-1201", "level_number": 2, "name": "Anatomy & Physiology II (UHS Block II)", "credit_hours": 4},
        "FON-102": {"code": "NURS-1202", "level_number": 2, "name": "Fundamentals of Nursing II", "credit_hours": 4},
        "PHARM-101": {"code": "PHAR-2302", "level_number": 3, "name": "Pharmacology & Therapeutics I", "credit_hours": 3},
        "AHN-101": {"code": "NURS-2301", "level_number": 3, "name": "Adult Health Nursing I (Med-Surg Block)", "credit_hours": 6},
        "AHN-102": {"code": "NURS-2401", "level_number": 4, "name": "Adult Health Nursing II (Surgical Block)", "credit_hours": 6},
        "PHARM-102": {"code": "PHAR-2402", "level_number": 4, "name": "Pharmacology & Therapeutics II", "credit_hours": 3},
    },

    # 5. PNC National Scheme (KMU Peshawar, DUHS Karachi, IUB, SZABMU)
    "PNC_HEC_NATIONAL": {
        "ANAT-101": {"code": "NUR-111", "level_number": 1, "name": "Anatomy & Physiology I", "credit_hours": 3},
        "AP-102": {"code": "NUR-111", "level_number": 1, "name": "Anatomy & Physiology I", "credit_hours": 3},
        "FON-101": {"code": "NUR-112", "level_number": 1, "name": "Fundamentals of Nursing I", "credit_hours": 4},
        "ANAT-102": {"code": "NUR-121", "level_number": 2, "name": "Anatomy & Physiology II", "credit_hours": 3},
        "FON-102": {"code": "NUR-122", "level_number": 2, "name": "Fundamentals of Nursing II", "credit_hours": 4},
    },

    # 6. Dow / KMU Clinical Sequence
    "DOW_KMU_CLINICAL": {
        "ANAT-101": {"code": "DUHS-101", "level_number": 1, "name": "Anatomy & Physiology I (Clinical Focus)", "credit_hours": 4},
        "AP-102": {"code": "DUHS-101", "level_number": 1, "name": "Anatomy & Physiology I (Clinical Focus)", "credit_hours": 4},
        "FON-101": {"code": "DUHS-102", "level_number": 1, "name": "Fundamentals of Nursing & Patient Safety", "credit_hours": 4},
        "AHN-101": {"code": "DUHS-201", "level_number": 3, "name": "Adult Health Nursing I (Ward Practicum)", "credit_hours": 6},
    }
}

# -----------------------------------------------------------------------------
# Authoritative Gold-Standard Reference Textbooks Citation Map
# -----------------------------------------------------------------------------
TEXTBOOK_MAP = {
    # BSN Flagships (Semesters 1 - 8)
    "ANAT-101": "Guyton & Hall Medical Physiology (14th Ed) & Ross & Wilson (14th Ed)",
    "FON-101": "Kozier & Erb's Fundamentals of Nursing (11th Ed) & Potter & Perry (11th Ed)",
    "MICR-101": "Levinson's Review of Medical Microbiology & Immunology (17th Ed)",
    "BIOC-101": "Lippincott Illustrated Reviews: Biochemistry (8th Ed) & Harper's Biochemistry",
    "ENG-101": "Wren & Martin High School English Grammar & Raymond Murphy English Grammar in Use",
    "ICT-101": "Peter Norton's Introduction to Computers (7th Ed) & Healthcare Informatics",
    "ANAT-102": "Guyton & Hall Medical Physiology (14th Ed) & BD Chaurasia Human Anatomy",
    "FON-102": "Kozier & Erb's Fundamentals of Nursing (11th Ed) & Potter & Perry (11th Ed)",
    "PATH-102": "Robbins & Cotran Pathologic Basis of Disease (10th Ed)",
    "NUTR-102": "Krause and Mahan's Food & the Nutrition Care Process (15th Ed)",
    "AHN-201": "Brunner & Suddarth's Textbook of Medical-Surgical Nursing (15th Ed)",
    "PHAR-201": "Lippincott Illustrated Reviews: Pharmacology (8th Ed) & Katzung (16th Ed)",
    "HASS-201": "Bates' Guide to Physical Examination & History Taking (13th Ed)",
    "PATH-201": "Robbins & Cotran Pathologic Basis of Disease (10th Ed)",
    "AHN-202": "Brunner & Suddarth's Textbook of Medical-Surgical Nursing (15th Ed)",
    "PHAR-202": "Lippincott Illustrated Reviews: Pharmacology (8th Ed) & Katzung (16th Ed)",
    "STAT-202": "Daniel's Biostatistics: Basic Concepts and Methodology for the Health Sciences (10th Ed)",
    "PED-301": "Wong's Essentials of Pediatric Nursing (11th Ed) & Marilyn J. Hockenberry",
    "MNCH-301": "Lowdermilk's Maternity & Women's Health Care (12th Ed) & DC Dutta's Obstetrics",
    "CHN-301": "Park's Textbook of Preventive & Social Medicine (26th Ed - Pakistan EPI Edition)",
    "MHN-302": "Sheila L. Videbeck Psychiatric-Mental Health Nursing (8th Ed)",
    "CCN-302": "Urden, Stacy & Lough's Critical Care Nursing: Diagnosis & Management (9th Ed)",
    "EPID-302": "Gordis Epidemiology (6th Ed) & CDC Principles of Epidemiology",
    "RES-401": "Polit & Beck Essentials of Nursing Research: Appraising Evidence (10th Ed)",
    "LEAD-401": "Marquis & Huston Leadership Roles and Management Functions in Nursing (10th Ed)",
    "ONC-401": "The Bethesda Handbook of Clinical Oncology & ONS Guidelines",
    "PRAC-402": "Lippincott Manual of Nursing Practice (11th Ed) & PNC Clinical Protocols",
    "PNC-402": "Saunders Comprehensive Review for NCLEX-RN (9th Ed) & PNC Licensing Blueprint",
    "PNC-LIC": "PNC Licensure Examination Blueprint & Saunders NCLEX-RN (9th Ed)",

    # BS CS Flagships (Semesters 1 - 8)
    "CS-101": "Deitel & Deitel, C++ How to Program (10th Ed) & Tony Gaddis",
    "CS-102": "M. Morris Mano & Michael Ciletti, Digital Design (6th Ed)",
    "MATH-101": "Kenneth H. Rosen, Discrete Mathematics and its Applications (8th Ed)",
    "PHY-101": "Halliday, Resnick & Walker, Fundamentals of Physics (11th Ed)",
    "CS-103": "Peter Norton's Introduction to Computers (7th Ed)",
    "MATH-102": "George B. Thomas, Thomas' Calculus (14th Ed)",
    "CS-201": "Robert Lafore, Object-Oriented Programming in C++ (4th Ed) & Bjarne Stroustrup",
    "MATH-201": "Gilbert Strang, Linear Algebra and Its Applications (5th Ed)",
    "MATH-202": "James Stewart, Multivariable Calculus (9th Ed)",
    "HUM-101": "Trevor Ling, A History of Religion & Dr. K. K. Aziz, The Making of Pakistan",
    "CS-301": "Thomas H. Cormen (CLRS), Introduction to Algorithms (4th Ed) & Mark Allen Weiss",
    "CS-302": "David A. Patterson & John L. Hennessy, Computer Organization and Design (6th Ed)",
    "CS-303": "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems (7th Ed)",
    "GENG-201": "Herta A. Murphy, Effective Business Communication (7th Ed)",
    "STAT-201": "Ronald E. Walpole, Probability & Statistics for Engineers & Scientists (9th Ed)",
    "CS-401": "Abraham Silberschatz, Peter B. Galvin, Operating System Concepts (10th Ed)",
    "CS-402": "Thomas H. Cormen (CLRS), Introduction to Algorithms (4th Ed)",
    "SE-401": "Ian Sommerville, Software Engineering (10th Ed) & Roger S. Pressman",
    "CS-403": "James F. Kurose & Keith W. Ross, Computer Networking: A Top-Down Approach (8th Ed)",
    "CS-404": "Daniel I. A. Cohen, Introduction to Computer Theory (2nd Ed) & Peter Linz",
    "CS-501": "Stuart Russell & Peter Norvig, Artificial Intelligence: A Modern Approach (4th Ed)",
    "CS-502": "Alfred V. Aho, Monica S. Lam, Compilers: Principles, Techniques, and Tools (Dragon Book 2nd Ed)",
    "CS-503": "Jon Duckett, HTML/CSS & JavaScript/jQuery & Martin Fowler Modern Architecture",
    "CS-504": "William Stallings, Cryptography and Network Security: Principles and Practice (8th Ed)",
    "CS-601": "Christopher M. Bishop, Pattern Recognition and Machine Learning & Kevin P. Murphy",
    "CS-602": "George Coulouris, Distributed Systems: Concepts and Design (5th Ed) & Ananth Grama",
    "CS-603": "Bill Phillips & Chris Stewart, Android Programming: The Big Nerd Ranch Guide (4th Ed)",
    "CS-604": "Gene Kim, The DevOps Handbook & AWS Certified Solutions Architect Guide",
    "FYP-701": "IEEE Computer Society Capstone Engineering Standards & ACM Guidelines",
    "CS-701": "Jure Leskovec, Anand Rajaraman, Mining of Massive Datasets & Wes McKinney",
    "CS-702": "Georgia Weidman, Penetration Testing: A Hands-On Introduction & CEH Blueprint",
    "HUM-701": "Michael J. Quinn, Ethics for the Information Age (8th Ed) & PECA Cyber Act 2016",
    "FYP-801": "IEEE Computer Society Capstone Engineering Standards & ACM Guidelines",
    "CS-801": "Ian Goodfellow, Yoshua Bengio, Aaron Courville, Deep Learning (MIT Press)",
    "PPSC-801": "PPSC Assistant Professor / Lecturer Computer Science Handbook & Carvan Guide",
    "PPSC-CS": "PPSC Assistant Professor / Lecturer Computer Science Handbook & Carvan Guide",

    # Matric & FSc (Classes 9, 10, 11, 12)
    "FSC-BIO1": "Punjab Textbook Board (PTB) Biology Part I & National Book Foundation",
    "FSC-PHY1": "Punjab Textbook Board (PTB) Physics Part I & National Book Foundation",
    "FSC-CHM1": "Punjab Textbook Board (PTB) Chemistry Part I & National Book Foundation",
    "FSC-ENG1": "Punjab Textbook Board (PTB) English Book I & III (Plays & Poems)",
    "FSC-BIO2": "Punjab Textbook Board (PTB) Biology Part II & National Book Foundation",
    "FSC-PHY2": "Punjab Textbook Board (PTB) Physics Part II & National Book Foundation",
    "FSC-CHM2": "Punjab Textbook Board (PTB) Chemistry Part II & National Book Foundation",
    "FSC-MTH1": "Punjab Textbook Board (PTB) Mathematics Part I (Class 11)",
    "ICS-CS1": "Punjab Textbook Board (PTB) Computer Science Part I (IT & Hardware)",
    "FSC-MTH2": "Punjab Textbook Board (PTB) Mathematics Part II (Calculus & Vectors)",
    "ICS-CS2": "Punjab Textbook Board (PTB) Computer Science Part II (C Language & Database)",
    "MAT-9BIO": "Punjab Textbook Board (PTB) Biology Class 9",
    "MAT-9PHY": "Punjab Textbook Board (PTB) Physics Class 9",
    "MAT-9MTH": "Punjab Textbook Board (PTB) Mathematics Class 9",
    "MAT-10BIO": "Punjab Textbook Board (PTB) Biology Class 10",
    "MAT-10PHY": "Punjab Textbook Board (PTB) Physics Class 10",
    "MAT-10MTH": "Punjab Textbook Board (PTB) Mathematics Class 10",

    # MDCAT & ECAT Entry Test
    "MDCAT-BIO": "PMDC Official MDCAT National Curriculum & PTB Biology Part I & II",
    "MDCAT-CHM": "PMDC Official MDCAT National Curriculum & PTB Chemistry Part I & II",
    "MDCAT-PHY": "PMDC Official MDCAT National Curriculum & PTB Physics Part I & II",
    "MDCAT-LOG": "PMDC Official MDCAT Logical Reasoning & Analytical Thinking Blueprint",
    "ECAT-MTH": "UET Lahore ECAT Engineering Syllabus & PTB Mathematics Part I & II",
    "ECAT-PHY": "UET Lahore ECAT Conceptual Physics & Halliday Resnick Fundamentals",
    "ECAT-CHM-CS": "UET Lahore ECAT Chemistry & ICS Computer Science Syllabus",
}


def get_reference_textbook_for_subject(code: str, name: str) -> str:
    """Returns the gold-standard reference textbook citation for any subject."""
    if "database" in name.lower():
        return "Coronel & Morris, Database Systems; Elmasri & Navathe, Fundamentals of Database Systems"
    if "programming fundamentals" in name.lower():
        return "Consult the selected curriculum's programming language and textbook list"
    if code in TEXTBOOK_MAP:
        return TEXTBOOK_MAP[code]

    upper_code = code.upper()
    upper_name = name.lower()

    if any(k in upper_name for k in ["nursing", "anat", "physio", "med", "clin", "path", "pharm"]):
        if "pharm" in upper_name:
            return "Lippincott Illustrated Reviews: Pharmacology (8th Ed)"
        if "anat" in upper_name or "physio" in upper_name:
            return "Guyton & Hall Medical Physiology (14th Ed)"
        return "Brunner & Suddarth's Textbook of Medical-Surgical Nursing (15th Ed)"

    if any(k in upper_name for k in ["computer", "data", "algorithm", "logic", "software", "program", "os", "network"]):
        if "algorithm" in upper_name or "data" in upper_name:
            return "Thomas H. Cormen (CLRS), Introduction to Algorithms (4th Ed)"
        if "logic" in upper_name:
            return "M. Morris Mano, Digital Design (6th Ed)"
        return "Abraham Silberschatz, Operating System Concepts (10th Ed)"

    return "Standard HEC & University Recommended Textbook Curriculum"


def get_all_university_presets() -> Dict[str, List[Dict[str, Any]]]:
    """Returns all available university presets grouped by academic track."""
    return UNIVERSITY_PRESETS


def apply_university_preset_mapping(subject_dict, preset_id):
    """Compatibility only. A preset must never rename an unrelated content ID."""
    return dict(subject_dict)
