"""Official-source refresh of December 2026, kept separate from the versioned schemes.

Each entry is one finding for one curriculum version:
- confirmed_change: an official document changes a rule, date or name the app shows;
- confirmed_unchanged: re-checked on the official page, nothing changed;
- unconfirmed: no official document found; the value stays unknown (None), never guessed.

Nothing here renames, remaps or removes existing subjects. Product changes that would
alter student-linked records are listed under `owner_decision` instead of being applied.
Evidence hashes: docs/sources/2026-12/evidence-2026-12.json.
"""
CHECKED = '2026-12-19'
EVIDENCE = 'docs/sources/2026-12/evidence-2026-12.json'
STATUSES = ('confirmed_change', 'confirmed_unchanged', 'unconfirmed')

PMDC_PATTERN = 'https://pmdc.pk/Documents/Others/Public%20Notice%20Regarding%20Opening%20of%20Online%20Registration%20Portal%20for%20MDCAT-2026.pdf'
PMDC_PRESS = 'https://pmdc.pk/Documents/press/press%20release%2016%20sep%20Health%20Minister%20Press%20Conference%20MDCAT%202026.pdf'
PMDC_REGS = 'https://pmdc.pk/Documents/law/PM&DC%20(ADMISSIONS,%20CURRICULUM%20AND%20CONDUCT)%20POLICY%20AND%20REGULATIONS%202026.pdf'
PMDC_REDUCTION = 'https://pmdc.pk/Documents/Others/Notification%20regarding%20timeline%20Extension%20&%20Reduction%20of%20MDAT%20passing%20Percentage%20for%20Session%202025-26..pdf'
UHS_SEM3 = 'https://datesheets.uhs.edu.pk/uploads/datesheets/146/datesheet_2026_11_13_14_37_50.pdf'
UHS_ANNUAL = 'https://datesheets.uhs.edu.pk/uploads/datesheets/140/datesheet_2026_11_12_16_47_49.pdf'
UHS_NEWS = 'https://www.uhs.edu.pk/newsletter.php'
FBISE_50 = 'https://www.fbise.edu.pk/notifications/Notification_of_50_percent_Pattern_2026.pdf'
FBISE_REV = 'https://www.fbise.edu.pk/Syllabus/Scheme%20of%20Studies%20updated%20revised%20version-I_newone.pdf'
FBISE_REV_NOTICE = 'https://www.fbise.edu.pk/notifications/revised%20scheme%20of%20studies%202024%20new.pdf'
FBISE_OLD = 'https://www.fbise.edu.pk/notifications/Notification%20of%20Old%20Curriculum%20Discontinued%207.pdf'
FBISE_CBT = 'https://www.fbise.edu.pk/notifications/cbt_testing_2027.pdf'
ECAT_ABOUT = 'https://ecat.uet.edu.pk/General/Ecat'
NUST_WEIGHTS = 'https://nust.edu.pk/admissions/undergraduates/subjects-included-in-net-with-weightings/'
NUST_DATES = 'https://nust.edu.pk/admissions/undergraduates/dates-to-remember/'
NUST_MERIT = 'https://nust.edu.pk/admissions/undergraduates/merit-criteria-for-admission-on-net-basis/'


def item(id, status, summary, source_url, locator, owner_decision=None, **values):
    return dict(id=id, status=status, summary=summary, source_url=source_url,
                source_locator=locator, checked_at=CHECKED, evidence=EVIDENCE,
                owner_decision=owner_decision, values=values)


MDCAT = [
    item('mdcat-2026-held-20-sep', 'confirmed_change',
         'MDCAT 2026 was held on 20 September 2026, not on the August date in the earlier notices.',
         PMDC_PRESS, 'Press release 16 Sep 2026, para 2; PM&DC clarification image, para 1',
         test_date='2026-09-20'),
    item('mdcat-2026-pattern', 'confirmed_unchanged',
         '180 MCQs, paper-based, English, no negative marking; 81/45/36/9/9; difficulty 15/70/15.',
         PMDC_PATTERN, "Section 'Pattern of MDCAT-2026'",
         total_questions=180, negative_marking=False, duration_minutes=None),
    item('admission-regulations-2026', 'confirmed_change',
         'PM&DC Admissions, Curriculum and Conduct Regulations 2026 govern admissions from session 2026-27: '
         'HSSC at least 60%, Biology and Chemistry mandatory; public-college merit MDCAT 50%, HSSC 40%, SSC 10%.',
         PMDC_REGS, 'Regulation 1(3) p.1; Regulations 5 and 6(3) pp.3-4',
         merit_weights={'mdcat': 50, 'hssc': 40, 'ssc': 10}, hssc_minimum_percent=60),
    item('mdcat-pass-percentage-2026-27', 'unconfirmed',
         'No numeric MDCAT passing percentage was found for session 2026-27. The 8 Apr 2026 notification '
         'allowed 52% MBBS / 47% BDS only for vacant 2025-26 seats.',
         PMDC_REDUCTION, 'Notification 1108 of 8 Apr 2026, para 3; Regulations 2026 regulation 5(a)',
         pass_percent_mbbs=None, pass_percent_bds=None),
    item('mdcat-duration', 'unconfirmed', 'No PM&DC document checked states the paper duration.',
         PMDC_PATTERN, "Section 'Pattern of MDCAT-2026'", duration_minutes=None),
    item('mdcat-2027', 'unconfirmed',
         'No MDCAT 2027 date, syllabus or pattern notice on pmdc.pk as of the check date. '
         'No 2027 curriculum version is created and no 2025-syllabus equivalence is assumed for 2027.',
         'https://pmdc.pk/home/PublicAnnouncement', 'Public announcements list, last updated 07/12/2026'),
]

UHS = [
    item('uhs-bsn-mcq-blueprint', 'unconfirmed',
         'No official UHS notice with a BSN MCQ paper structure (question count, duration, negative marking, '
         'pass mark) was found. The November 2025 newsletter remains general policy only.',
         UHS_NEWS, 'Newsletters Dec 2025 - Oct 2026; nursing date sheets on datesheets.uhs.edu.pk',
         question_count=None, duration_minutes=None, negative_marking=None, pass_mark=None),
    item('uhs-bsn-semester-exams-2024-25', 'confirmed_change',
         'UHS holds Final Term semester examinations for BS Nursing session 2024-25 (3rd semester, 7-16 Dec 2026). '
         'The nine theory papers match the COMPASS 2025 semester-3 placements in this app.',
         UHS_SEM3, 'UHS/CE-26/DS-3151 dated 12-11-2026, page 1 table',
         batch='2024-25', semester=3, exam_window=['2026-12-07', '2026-12-16']),
    item('uhs-bsn-annual-scheme-still-examined', 'confirmed_change',
         'Older professional (annual) B.Sc. Nursing 4-year exams continue: 2nd/3rd Prof for detained students and '
         'Final Prof 2026 from 30 Apr to 12 Jul 2027. That scheme is not modelled in this app.',
         UHS_ANNUAL, 'UHS/CE-26/3149 dated 11-11-2026',
         owner_decision='Decide whether to add a separate, source-linked version for annual-scheme BSN students; '
                        'COMPASS content must not be presented as their syllabus.'),
]

FBISE_COMMON = [
    item('fbise-50pc-mcq-pattern', 'confirmed_change',
         'Mathematics, Biology, Chemistry, Physics and Computer Science papers become 50% MCQ and 50% descriptive. '
         'Part I: 2nd Annual 2026 (fresh) and all of 1st Annual 2027. Part II: 1st Annual 2028 '
         '(1st Annual 2027 for students who took Part I under the new pattern in 2nd Annual 2026).',
         FBISE_50, 'No.1-10/FBISE/RES/242 dated 07 Aug 2026, para 1(i)-(iv)',
         mcq_share_percent=50,
         subjects=['Mathematics', 'Biology', 'Chemistry', 'Physics', 'Computer Science'],
         part_1_from='1st Annual 2027 (all candidates)', part_2_from='1st Annual 2028',
         owner_decision='MCQ practice settings for these subjects should reflect the 50/50 split; per-paper MCQ '
                        'counts must be transcribed from each subject ToS before any timed mock is offered.'),
    item('fbise-scheme-revised-version-1', 'confirmed_change',
         'Inclusive Scheme of Studies 2024 (Revised Version-I) issued; group subjects unchanged; '
         "'Computer Science & Entrepreneurship' is renamed 'Computer Science' (Grade 9-12).",
         FBISE_REV, 'Notes item viii, PDF p.62; HSSC groups p.35',
         owner_decision="Existing subject names containing 'Computer Science & Entrepreneurship' are left unchanged "
                        'to avoid renaming student-linked records; approve an in-place display rename or a new version.'),
    item('fbise-old-scheme-ends', 'confirmed_change',
         '2nd Annual Examination 2027 is the last under Curriculum/Scheme 2006; from 1st Annual 2028 only the 2024 scheme.',
         FBISE_OLD, 'No.0-5/FBISE/RES/CC/248 dated 10 Aug 2026'),
    item('fbise-cbt-for-mcq', 'unconfirmed',
         'FBISE is surveying labs for computer-based testing of the MCQ portion from 1st Annual 2027; not decided.',
         FBISE_CBT, 'No. FBISE/CE(T.A)/2026/335 dated 13 Oct 2026, para 1'),
]
FBISE_SSC = FBISE_COMMON + [
    item('fbise-ssc-bilingual-papers', 'confirmed_change',
         'SSC Mathematics, Physics, Chemistry and Biology/Computer Science papers are set bilingually '
         '(Urdu and English) from 1st Annual Examination 2027.',
         FBISE_REV_NOTICE, 'No. 1-1/FBISE/RES/2026/370 dated 16 Nov 2026, para 2'),
]

ECAT = [
    item('ecat-pattern', 'confirmed_unchanged',
         '100 minutes; English 10 questions, 30 per selected subject; +4 per correct answer; '
         'no negative marking and no passing threshold.',
         ECAT_ABOUT, "About ECAT, 'Standard of the Test and Subjects to be tested'",
         total_questions=100, duration_minutes=100, negative_marking=False, passing_threshold=None),
    item('ecat-2027-cycle', 'unconfirmed',
         'UET pages still describe the Fall 2026 cycle; no ECAT 2027 dates or changes are published.',
         ECAT_ABOUT, 'About ECAT; admission.uet.edu.pk/faqs'),
]

NET = [
    item('net-engineering-weights', 'confirmed_unchanged',
         'NET-Engineering weights unchanged: Mathematics 50%, Physics 30%, English 20%.',
         NUST_WEIGHTS, 'NET-Engineering row'),
    item('net-2027-schedule', 'confirmed_change',
         'NET-2027 schedule is published as tentative: four series from Oct 2026 to Jul 2027; '
         'Series 2 registration 13 Dec 2026 - 17 Jan 2027, CBNET Islamabad from 23 Jan 2027.',
         NUST_DATES, "'Schedule of NUST Entry Test - 2027 (Tentative)'", tentative=True),
    item('net-merit', 'confirmed_change', 'Merit: NET 75%, SSC 10%, HSSC Part-I/equivalent 15%.',
         NUST_MERIT, 'General Merit Generation Criteria'),
    item('net-paper-size', 'unconfirmed',
         'Question count, duration and negative marking are not stated on the NUST pages checked.',
         NUST_WEIGHTS, 'Subjects included in NET with weightings',
         total_questions=None, duration_minutes=None, negative_marking=None),
]

UPDATES = {
    'PMDC_MDCAT_2026': MDCAT,
    'PMDC_MDCAT_2025': [item('mdcat-2025-superseded', 'confirmed_unchanged',
        'Retained for students linked to MDCAT 2025; the 2025 syllabus also applies to MDCAT 2026.',
        'https://pmdc.pk/Documents/Others/Public%20Notice%20Regarding%20MDCAT-2026%20Date%20Announcement.pdf',
        'Public notice dated 19 May 2026')],
    'UHS_BSN_COMPASS_2025': UHS,
    'FBISE_HSSC_MEDICAL_2024': FBISE_COMMON,
    'FBISE_HSSC_ENGINEERING_2024': FBISE_COMMON,
    'FBISE_HSSC_CS_2024': FBISE_COMMON,
    'FBISE_SSC_SCIENCE_2024': FBISE_SSC,
    'NUST_NET_ENGINEERING_2026_11': NET,
    'PU_BSCS_SNAPSHOT_2026_11': [item('pu-scheme-page', 'confirmed_unchanged',
        'All course codes on the PU BSCS scheme page are already in this version; no new codes.',
        'https://pu.edu.pk/home/bos2_pro/267/160', 'Semester 1-8 course table',
        owner_decision=None)],
    'FAST_BSCS_TENTATIVE_2026_11': [item('fast-plan-page', 'confirmed_unchanged',
        'Tentative study plan unchanged: all codes present, 134 credit hours.',
        'https://www.nu.edu.pk/Program/BS(CS)', "'Tentative Study Plan' table")],
    'LOCAL_PNC_FOUNDATIONS_2026': [item('pnmc-blueprint', 'unconfirmed',
        'Not re-checked in this refresh; the licensure exam blueprint remains unverified.',
        'https://pnmc.gov.pk/nursing-curriculum/', 'Nursing curriculum page')],
}
for _suffix in ('ENGINEERING', 'COMPUTING', 'STATISTICS', 'MEDICAL', 'MATH_STATS_CS'):
    UPDATES[f'UET_ECAT_{_suffix}_2026'] = ECAT


def updates_for(version):
    return UPDATES.get(version, [])


def summary(version):
    rows = updates_for(version)
    return {status: sum(r['status'] == status for r in rows) for status in STATUSES}
