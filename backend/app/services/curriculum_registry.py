"""Versioned source snapshots. Codes prefixed LOCAL are internal, not official codes.

These are scheme transcriptions, not claims of university endorsement. Admission
batch applicability must be confirmed against the student's college notification.
"""
CHECKED = "2026-11-15"
PU_URL = "https://pu.edu.pk/home/bos2_pro/267/160"
FAST_URL = "https://www.nu.edu.pk/Program/BS(CS)"
UHS_URL = "https://www.uhs.edu.pk/downloads/compasscurriculumv113062025.pdf"


def rows(value):
    result = []
    for line in value.strip().splitlines():
        sem, code, key, name, credits = line.split("|")
        result.append(dict(semester=int(sem), code=code, key=key, name=name,
                           credits=float(credits)))
    return result


CURRICULA = {
    "PU_BSCS_SNAPSHOT_2026_11": {
        "track_id": 7, "name": "Punjab University BSCS — published scheme snapshot",
        "source_url": PU_URL, "version": "Published scheme, checked 15 Nov 2026",
        "batch_note": "Affiliated-college scheme. Confirm admission-batch applicability with your college. Later-semester major slots are not named in this source.",
        "courses": rows("""
1|GENG-101|english|Functional English|3
1|GE-167|discrete|Discrete Structures|3
1|GE-169|physics|Applied Physics|3
1|MS-251|statistics|Probability & Statistics|3
1|GE-160A|ict|Applications of Information and Communication Technologies|3
1|MD-001|math-deficiency-1|Math Deficiency I (where required)|3
2|CC-112|programming-c|Programming Fundamentals|3
2|MD-002|math-deficiency-2|Math Deficiency II (where required)|3
2|CC-112L|programming-c-lab|Programming Fundamentals Lab|1
2|CC-110|digital-logic|Digital Logic Design|2
2|CC-110L|digital-logic-lab|Digital Logic Design Lab|1
2|MS-252|linear-algebra|Linear Algebra|3
2|GENG-201|writing|Expository Writing|3
2|GISL-101|islamic|Islamic Studies|2
3|GPST-201|pakistan|Pakistan Studies|2
3|CC-211|oop|Object Oriented Programming|3
3|CC-211-L|oop-lab|Object Oriented Programming Lab|1
3|CC-215|databases|Database Systems|3
3|CC-215-L|databases-lab|Database Systems Lab|1
3|CC-210N|assembly|Computer Organization & Assembly Language|3
3|GE-162|calculus|Calculus & Analytical Geometry|3
3|GE-192|management|Introduction to Management|2
3|HQ-003N|quran-1|Fehm-e-Quran I (Fall 2025 onward)|1
4|CC-212|software-engineering|Software Engineering|3
4|CC-213|data-structures|Data Structures|3
4|CC-213L|data-structures-lab|Data Structures Lab|1
4|CC-214|networks|Computer Networks|3
4|CC-312|security|Information Security|3
4|DC-220|advanced-databases|Advanced Database Management Systems|3
4|HQ-004N|quran-2|Fehm-e-Quran II (Fall 2025 onward)|1
5|CC-310|ai|Artificial Intelligence|2
5|CC-310L|ai-lab|Artificial Intelligence Lab|1
5|CC-313|algorithms|Analysis of Algorithms|3
5|DC-320|automata|Theory of Automata and Formal Languages|3
5|DC-321|hci|Human Computer Interaction|2
5|DC-321L|hci-lab|Human Computer Interaction Lab|1
5|DC-322|architecture|Computer Architecture|2
5|DC-322L|architecture-lab|Computer Architecture Lab|1
5|EC-330|web|Web Technologies|2
5|EC-330L|web-lab|Web Technologies Lab|1
5|HQ-005|quran-3|Tarjuma-e-Quran|0
6|LOCAL-PU-6-I1|elective|Interdisciplinary slot 1 — college selection required|3
6|LOCAL-PU-6-I2|elective|Interdisciplinary slot 2 — college selection required|3
6|LOCAL-PU-6-M1|elective|Major slot 1 — college selection required|3
6|LOCAL-PU-6-M2|elective|Major slot 2 — college selection required|3
6|LOCAL-PU-6-M3|elective|Major slot 3 — college selection required|3
6|HQ-006|quran-4|Tarjuma-e-Quran|1
7|LOCAL-PU-7-INT|internship|Fieldwork / Internship|3
7|LOCAL-PU-7-M1|elective|Major slot 1 — college selection required|3
7|LOCAL-PU-7-M2|elective|Major slot 2 — college selection required|3
7|LOCAL-PU-7-M3|elective|Major slot 3 — college selection required|3
7|LOCAL-PU-7-M4|elective|Major slot 4 — college selection required|3
7|HQ-007|quran-5|Tarjuma-e-Quran|0
8|LOCAL-PU-8-CAP|capstone|Capstone Project|3
8|LOCAL-PU-8-M1|elective|Major slot 1 — college selection required|3
8|LOCAL-PU-8-M2|elective|Major slot 2 — college selection required|3
8|LOCAL-PU-8-M3|elective|Major slot 3 — college selection required|3
8|LOCAL-PU-8-M4|elective|Major slot 4 — college selection required|3
8|HQ-008|quran-6|Tarjuma-e-Quran|1
"""),
    },
    "FAST_BSCS_TENTATIVE_2026_11": {
        "track_id": 7, "name": "FAST-NUCES BSCS — tentative published plan",
        "source_url": FAST_URL, "version": "Tentative plan, checked 15 Nov 2026",
        "batch_note": "Tentative plan, not a guarantee for every campus or intake. Internship can be registered after semester 3 through semester 8; listed in semester 8 here as in the source. Electives require campus confirmation.",
        "courses": rows("""
1|SS1019|seerah|Understanding of Sirat-Un-Nabi PBUH (non-credit)|0
1|MT1003|calculus|Calculus and Analytical Geometry|3
1|CL1000|ict-lab|Introduction to Information and Communication Technology|1
1|CS1002|programming|Programming Fundamentals|4
1|SS1012|english|Functional English|3
1|SS1013|constitution|Ideology and Constitution of Pakistan|2
1|SS1007|islamic|Islamic Studies / Ethics|2
2|SS1015|pakistan|Pakistan Studies|2
2|MTxxxx-I|reasoning-1|Qualitative Reasoning I (source wording)|3
2|NSxxxx|elective|Natural Science Elective|3
2|CS1004|oop|Object Oriented Programming|4
2|SS1014|writing|Expository Writing|3
2|SS1021|quran-1|Understanding of Holy Quran I|1
2|SS1022|quran-2|Understanding of Holy Quran II|1
3|MTxxxx-II|reasoning-2|Qualitative Reasoning II (source wording)|3
3|EE1005|digital-logic|Digital Logic Design|4
3|CS2001|data-structures|Data Structures|4
3|MG4011|entrepreneurship|Entrepreneurship|3
3|AHX21|elective|Arts and Humanities Elective I|2
3|SSX31|elective|Social Science Elective I|3
4|MT1004|linear-algebra|Linear Algebra|3
4|EE2003|assembly|Computer Organization and Assembly Language|4
4|CS2006|operating-systems|Operating Systems|4
4|CS3004|software-design|Software Design and Analysis|3
4|CS3005|automata|Theory of Automata|3
4|SS2043|civics|Civics and Community Engagement|2
5|CSX01|elective|CS Elective I|3
5|CS3001|networks|Computer Networks|4
5|CS2009|algorithms|Design and Analysis of Algorithms|3
5|LOCAL-FAST-IDS1|elective|Interdisciplinary Elective I|3
5|AI2002|ai|Artificial Intelligence|4
6|CSX02|elective|CS Elective II|3
6|CSX03|elective|CS Elective III|3
6|CS2005|databases|Database Systems|4
6|CS3009|software-engineering|Software Engineering|3
6|CS3002|security|Information Security|3
7|CSX04|elective|CS Elective IV|3
7|CSX05|elective|CS Elective V|3
7|LOCAL-FAST-IDS2|elective|Interdisciplinary Elective II|3
7|CS4091|capstone-1|Final Year Project I|3
7|CS4075|cloud|Cloud Computing|3
8|LOCAL-FAST-CS6|elective|CS Elective VI|3
8|CSX07|elective|CS Elective VII|3
8|CSX08|elective|CS Elective VIII|3
8|CS4092|capstone-2|Final Year Project II|3
8|LOCAL-FAST-CERT|certification|Professional Certification|3
8|CS2019|internship|Computing Internship (semester flexible)|1
"""),
    },
    "UHS_BSN_COMPASS_2025": {
        "track_id": 6, "name": "UHS BS Nursing — COMPASS 2025",
        "source_url": UHS_URL, "version": "COMPASS 2025, scheme pp. 19–22",
        "batch_note": "For colleges implementing COMPASS 2025. The source scheme has no course codes; LOCAL codes are app identifiers. Clinical work requires supervised institutional assessment. COMPASS 7 credit total is transcribed as printed (0.5); confirm the inconsistent split with UHS.",
        "courses": [],
    },
}

# Titles and semester placement from the scheme, not legacy PNC/other university data.
UHS_ROWS = """
1|arts|Arts and Humanities|2
1|natural-science|Natural Sciences|3
1|english|Functional English|3
1|constitution|Ideology and Constitution of Pakistan|2
1|reasoning-1|Quantitative Reasoning I|3
1|anatomy|Basic Anatomy|3
1|nursing-fundamentals-1|Fundamental of Nursing I|2
1|nursing-fundamentals-1-lab|Fundamental of Nursing I Lab|2
1|clinical-1|Clinical Training|6
2|social-science|Social Sciences|2
2|writing|Expository Writing|3
2|reasoning-2|Quantitative Reasoning II|3
2|islamic|Islamic Studies|2
2|biochemistry|Basic Biochemistry|3
2|physiology|Basic Physiology|3
2|nursing-fundamentals-2|Fundamental of Nursing II|2
2|nursing-fundamentals-2-clinical|Fundamental of Nursing II Clinical|3
2|clinical-2|Clinical Training|3
3|pathophysiology-1|General Pathology / Pathophysiology I|3
3|ict|ICT (Computer Sciences)|3
3|civics|Civics and Community Engagement|2
3|entrepreneurship|Entrepreneurship|2
3|adult-health-1|Adult Health Nursing I|2
3|adult-health-1-clinical|Adult Health Nursing I Clinical|2
3|health-assessment-1|Health Assessment I|1
3|health-assessment-1-lab|Health Assessment I Lab|1
3|pharmacology-1|Pharmacology I|2
3|microbiology|Microbiology|1
3|epc-1|English Proficiency Course 1|2
3|clinical-3|Clinical Training|4
4|pathophysiology-2|Special Pathology / Pathophysiology II|3
4|adult-health-2|Adult Health Nursing II|4
4|adult-health-2-clinical|Adult Health Nursing II Clinical|4
4|health-assessment-2|Health Assessment II|1
4|health-assessment-2-lab|Health Assessment II Lab|1
4|pharmacology-2|Pharmacology II|2
4|developmental-psychology|Developmental Psychology|2
4|epc-2|English Proficiency Course 2|2
4|clinical-4|Clinical Training|2
5|pediatric-1|Pediatric Health Nursing I|2
5|pediatric-1-clinical|Pediatric Health Nursing I Clinical|2
5|community-health-1|Community Health Nursing I|2
5|community-health-1-clinical|Community Health Nursing I Clinical|1
5|reproductive-health|Reproductive Health|2
5|reproductive-health-clinical|Reproductive Health Clinical|3
5|teaching|Teaching / Learning: Principles / Practices|3
5|nursing-ethics|Nursing Ethics|1
5|epc-3|English Proficiency Course 3|2
6|pediatric-2|Pediatric Health Nursing II|2
6|pediatric-2-clinical|Pediatric Health Nursing II Clinical|2
6|mental-health|Mental Health Nursing|3
6|mental-health-clinical|Mental Health Nursing Clinical|3
6|epidemiology|Epidemiology|2
6|nursing-theories|Nursing Theories & Models|2
6|nursing-leadership|Leadership / Management in Nursing|3
6|nutrition|Applied Nutrition|1
6|epc-4|English Proficiency Course 4|2
7|nursing-research|Nursing Research|3
7|critical-care|Critical Nursing Care|4
7|critical-care-clinical|Critical Nursing Care Clinical|4
7|diagnostics|Diagnostic Procedures|2
7|epc-5|English Proficiency Course 5|2
7|internship|Internship / Field Experience|3
8|community-health-2|Community Health Nursing II|2
8|community-health-2-clinical|Community Health Nursing II Clinical|3
8|oncology-palliative|Oncology and Palliative Care Nursing|2
8|oncology-palliative-clinical|Oncology and Palliative Care Nursing Clinical|2
8|epc-6|English Proficiency Course 6|2
8|arabic|Arabic Language Course|3
8|capstone|Capstone Project|3
"""
for index, line in enumerate(UHS_ROWS.strip().splitlines(), 1):
    sem, key, name, credits = line.split("|")
    CURRICULA["UHS_BSN_COMPASS_2025"]["courses"].append(dict(
        semester=int(sem), code=f"LOCAL-UHS-{index:03}", key=key, name=name, credits=float(credits)))
for sem in range(1, 9):
    for module in ("PERLS", "COMPASS"):
        CURRICULA["UHS_BSN_COMPASS_2025"]["courses"].append(dict(
            semester=sem, code=f"LOCAL-UHS-{module}-{sem}", key=f"{module.lower()}-{sem}",
            name=f"{module} {sem}", credits=0.5 if module == "COMPASS" and sem == 7 else 1))

ALIASES = {"PU_LAHORE": "PU_BSCS_SNAPSHOT_2026_11", "FAST_NUCES": "FAST_BSCS_TENTATIVE_2026_11",
           "UHS_COMPASS": "UHS_BSN_COMPASS_2025", "UHS_AFFILIATED": "UHS_BSN_COMPASS_2025"}
DEFAULTS = {6: "UHS_BSN_COMPASS_2025", 7: "PU_BSCS_SNAPSHOT_2026_11"}

# An editorial foundation collection, explicitly NOT a verified licensure blueprint.
# PNMC's curriculum page distinguishes BSN, Post-RN, CNA and midwifery pathways.
# A current pathway-specific exam notice is required before adding exam weighting.
CURRICULA['LOCAL_PNC_FOUNDATIONS_2026'] = dict(
    track_id=8, name='PNC nursing foundations — supplementary study',
    checked_at='2026-11-28',
    version='Editorial supplement, 28 Nov 2026; exam blueprint unverified',
    source_url='https://pnmc.gov.pk/nursing-curriculum/',
    batch_note='Original foundation practice for nursing learners. This is not an official PNMC licensure syllabus, a registration requirement, or a complete exam pack. Confirm the qualification and examination notice for your pathway. Clinical cases remain subject to qualified review.',
    courses=rows('''
1|LOCAL-PNC-SCIENCE|pnc-foundation-science|Biological foundations — supplementary|0
1|LOCAL-PNC-EVIDENCE|pnc-foundation-evidence|Evidence and quantitative reasoning — supplementary|0
1|LOCAL-PNC-COMMS|pnc-foundation-communication|Reading and professional communication — supplementary|0
1|LOCAL-PNC-SAFETY|pnc-foundation-safety|Patient safety cases — review pending|0
'''))
DEFAULTS[8] = 'LOCAL_PNC_FOUNDATIONS_2026'

# Entry-test tracks are kept distinct: NET Engineering does not test Chemistry/CS.
CURRICULA["NUST_NET_ENGINEERING_2026_11"] = {
    "track_id": 5, "name": "NUST NET Engineering", "version": "Weighting page checked 15 Nov 2026",
    "source_url": "https://nust.edu.pk/admissions/undergraduates/subjects-included-in-net-with-weightings/",
    "batch_note": "NET Engineering only: Mathematics 50%, Physics 30%, English 20%. Not an ECAT or FAST admission-test scheme. Credit hours do not apply.",
    "courses": rows("""
1|LOCAL-NET-MATH|net-math|Mathematics (50%)|0
1|LOCAL-NET-PHYS|net-physics|Physics (30%)|0
1|LOCAL-NET-ENG|net-english|English (20%)|0
""")}
DEFAULTS[5] = "NUST_NET_ENGINEERING_2026_11"

FBISE_URL = "https://mail.fbise.edu.pk/Syllabus/Scheme-of-Studies.pdf"
for version, track, title, electives in [
    ("FBISE_HSSC_MEDICAL_2024", 1, "FBISE HSSC Medical Group", ["Physics", "Chemistry", "Biology"]),
    ("FBISE_HSSC_ENGINEERING_2024", 2, "FBISE HSSC Engineering Group", ["Physics", "Chemistry", "Mathematics"]),
    ("FBISE_HSSC_CS_2024", 2, "FBISE HSSC General Science / Computer Science", ["Physics (elective option)", "Mathematics (elective option)", "Economics (elective option)", "Computer Science & Entrepreneurship (elective option)", "Statistics (elective option)"]),
    ("FBISE_SSC_SCIENCE_2024", 3, "FBISE SSC Science", ["Mathematics", "Physics", "Chemistry", "Biology (choose Biology or Computer Science)", "Computer Science & Entrepreneurship (choose Biology or Computer Science)"]),
]:
    subjects = []
    for part in (1, 2):
        names = ["Urdu (approved alternative where eligible)", "English", "Translation of Holy Quran / Ethics",
                 "Islamiat / Religious Education" if part == 1 else "Pakistan Studies"] + electives
        for n, name in enumerate(names, 1):
            semantic = next((key for label, key in [
                ("Urdu", "urdu"), ("English", "english"), ("Translation", "quran"),
                ("Islamiat", "islamic"), ("Pakistan", "pakistan"), ("Mathematics", "math"),
                ("Physics", "physics"), ("Chemistry", "chemistry"), ("Biology", "biology"),
                ("Computer", "computer-science"), ("Economics", "economics"), ("Statistics", "statistics")
            ] if name.startswith(label)), None)
            stage = "ssc" if track == 3 else "hssc"
            subjects.append(dict(semester=part, code=f"LOCAL-FBISE-{track}-{part}-{n}",
                                 key=f"{stage}-{part}-{semantic}", name=f"{name} — Part {part}", credits=0))
    CURRICULA[version] = dict(track_id=track, name=title, version="Inclusive Scheme of Studies 2024",
        source_url=FBISE_URL,
        batch_note="FBISE only. Part I implemented from academic session 2025, Part II from 2026; previous-scheme students remain on their original scheme. Credit hours do not apply. General Science/CS students select three electives from the listed group; regional-language requirements apply where relevant. Subject-level frameworks and practical assessments still need mapping.", courses=subjects)
    DEFAULTS.setdefault(track, version)

CURRICULA["PMDC_MDCAT_2025"] = dict(
    track_id=4, name="PMDC MDCAT 2025 subject structure", version="MDCAT 2025 — confirm year-specific notice",
    source_url="https://pmdc.pk/Documents/Others/Public%20Notice%20Regarding%20MDCAT-2025.pdf",
    batch_note="Separate subject sections; 2025 pattern: 180 questions, no negative marking. Biology 81, Chemistry 45, Physics 36, English 9, Logical Reasoning 9. This source is not a verified question bank or a complete topic-by-topic syllabus.",
    courses=rows("""
1|LOCAL-MDCAT-BIO|mdcat-biology|Biology|0
1|LOCAL-MDCAT-CHEM|mdcat-chemistry|Chemistry|0
1|LOCAL-MDCAT-PHYS|mdcat-physics|Physics|0
1|LOCAL-MDCAT-ENG|mdcat-english|English|0
1|LOCAL-MDCAT-LOGIC|mdcat-logic|Logical Reasoning|0
"""))
DEFAULTS[4] = "PMDC_MDCAT_2025"

# PMDC's 19 May 2026 notice explicitly carries the 2025 syllabus into 2026.
# Preserve the older version and its student-history IDs.
CURRICULA['PMDC_MDCAT_2026'] = {
    **CURRICULA['PMDC_MDCAT_2025'],
    'name': 'PMDC MDCAT 2026 — 2025 syllabus retained',
    'version': 'MDCAT 2026; syllabus applicability checked 2026-11-16',
    'source_url': 'https://pmdc.pk/Documents/Others/Public%20Notice%20Regarding%20MDCAT-2026%20Date%20Announcement.pdf',
    'batch_note': 'PMDC notice dated 19 May 2026 explicitly applies the 2025 syllabus to MDCAT 2026. Original revision material remains partial; no 2027 syllabus equivalence is assumed.',
    'courses': [dict(course) for course in CURRICULA['PMDC_MDCAT_2025']['courses']],
}
DEFAULTS[4] = 'PMDC_MDCAT_2026'

# Each allowed combination is its own version; never show all ECAT electives as required.
for suffix, combination in [
    ("ENGINEERING", ["math", "physics", "chemistry"]),
    ("COMPUTING", ["math", "physics", "computer-science"]),
    ("STATISTICS", ["math", "physics", "statistics"]),
    ("MEDICAL", ["biology", "physics", "chemistry"]),
    ("MATH_STATS_CS", ["math", "statistics", "computer-science"]),
]:
    titles = {"math": "Mathematics", "computer-science": "Computer Science"}
    CURRICULA[f"UET_ECAT_{suffix}_2026"] = dict(
        track_id=5, name="UET ECAT — " + ", ".join(titles.get(k, k.title()) for k in combination),
        version="UET Fall 2026 published FAQ", source_url="https://admission.uet.edu.pk/faqs",
        batch_note="100 questions in 100 minutes: English 10; each selected science subject 30. Correct +4, incorrect/blank 0 in the cited 2026 FAQ. Choose the combination matching your eligibility; appearing does not confer admission eligibility. DAE options are restricted by UET. Verify the notice for your test year.",
        courses=[dict(semester=1, code=f"LOCAL-ECAT-{suffix}-{key.upper()}", key=f"ecat-{key}",
                      name=f"{titles.get(key, key.title())} ({10 if key == 'english' else 30} questions)", credits=0)
                 for key in ["english"] + combination])

# December 2026 official-source refresh: findings are attached, never merged into the schemes above.
from app.services.official_updates import updates_for, summary as update_summary
for _key, _curriculum in CURRICULA.items():
    _curriculum["source_updates"] = updates_for(_key)


def presets():
    return {track: [dict(id=key, name=c["name"], authority=c["name"],
                        description=c["batch_note"], badge=c["version"], source_url=c["source_url"],
                        checked_at=c.get('checked_at', CHECKED), default_for_track=DEFAULTS.get(c["track_id"]) == key,
                        source_update_summary=update_summary(key))
                    for key, c in CURRICULA.items() if c["track_id"] == number]
            for track, number in (("BSN", 6), ("BSCS", 7), ("TRACK_1", 1), ("TRACK_2", 2), ("TRACK_3", 3), ("TRACK_4", 4), ("TRACK_5", 5), ("TRACK_8", 8))}
