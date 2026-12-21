"""Which batch follows which syllabus version.

A student picks one of these. Each entry either points to a syllabus version on the site or says plainly
that their syllabus is not here. To support a new batch, add an entry (and, if the syllabus changed, a new
version in curriculum_registry). Never point an old batch at a newer syllabus, and never edit a version that
students already use: their progress is linked to it.

`confirmed` means an official document links this batch to this syllabus. Otherwise the student is asked to check.
"""
from app.services.curriculum_registry import CURRICULA
from app.services.official_updates import UHS_ANNUAL, UHS_SEM3, FBISE_OLD

AVAILABLE, NOT_COVERED = 'available', 'not_covered'


def cohort(id, program, track_id, label, curriculum_id=None, note='', confirmed=False, source_url=None, level_label='Semester', levels=8):
    version = CURRICULA.get(curriculum_id, {})
    return dict(id=id, program=program, track_id=track_id, label=label, curriculum_id=curriculum_id,
                status=AVAILABLE if curriculum_id else NOT_COVERED, confirmed=confirmed, note=note,
                source_url=source_url or version.get('source_url'), level_label=level_label, levels=levels)


COHORTS = [
    cohort('bsn-uhs-semester', 'BSN', 6, 'UHS semester system — session 2024-25 or later', 'UHS_BSN_COMPASS_2025',
           'UHS semester exams for session 2024-25 match this syllabus. For a later session, check the course list with your college.',
           confirmed=True, source_url=UHS_SEM3),
    cohort('bsn-uhs-annual', 'BSN', 6, 'UHS annual system — 1st, 2nd, 3rd or Final Prof', None,
           'UHS still examines the older annual syllabus, but PrepVault does not have it yet.', confirmed=True, source_url=UHS_ANNUAL),
    cohort('bsn-other', 'BSN', 6, 'Another university — KMU, Dow, NUMS or other', None,
           'PrepVault has only the UHS nursing syllabus so far.'),

    cohort('cs-pu-current', 'CS', 7, 'Punjab University — current published scheme', 'PU_BSCS_SNAPSHOT_2026_11',
           'Check the course list with your college, because the scheme page does not name the batches it covers.'),
    cohort('cs-pu-older', 'CS', 7, 'Punjab University — an older scheme', None,
           'PrepVault has only the current Punjab University scheme.'),
    cohort('cs-fast', 'CS', 7, 'FAST-NUCES', 'FAST_BSCS_TENTATIVE_2026_11',
           'This is the tentative plan FAST publishes. Your campus or intake may differ.'),
    cohort('cs-other', 'CS', 7, 'Another university — NUST, COMSATS or other', None,
           'PrepVault has only the Punjab University and FAST computer science schemes so far.'),

    cohort('mdcat-2026', 'MDCAT', 4, 'MDCAT 2026', 'PMDC_MDCAT_2026', 'PMDC kept the 2025 syllabus for MDCAT 2026.', confirmed=True, levels=0),
    cohort('mdcat-2027', 'MDCAT', 4, 'MDCAT 2027', None,
           'PMDC has not published the MDCAT 2027 syllabus yet. Until it does, the 2026 material is here for practice only.', levels=0),
    cohort('net-engineering', 'MDCAT', 5, 'NUST NET Engineering', 'NUST_NET_ENGINEERING_2026_11',
           'Check the NUST page for the year you will sit the test.', levels=0),
    *[cohort('ecat-' + key[len('UET_ECAT_'):-len('_2026')].lower().replace('_', '-'), 'MDCAT', 5, value['name'], key,
             'Based on the UET Fall 2026 notice. Check the notice for your own year.', levels=0)
      for key, value in CURRICULA.items() if key.startswith('UET_ECAT_')],

    *[cohort(id, 'FSC', track, label, version, 'For students on the FBISE 2024 scheme of studies. The paper pattern is changing from 2026 to 2028.',
             level_label='Part', levels=2)
      for id, track, label, version in [
          ('fbise-hssc-medical', 1, 'FBISE HSSC Pre-Medical — 2024 scheme', 'FBISE_HSSC_MEDICAL_2024'),
          ('fbise-hssc-engineering', 2, 'FBISE HSSC Pre-Engineering — 2024 scheme', 'FBISE_HSSC_ENGINEERING_2024'),
          ('fbise-hssc-cs', 2, 'FBISE HSSC Computer Science — 2024 scheme', 'FBISE_HSSC_CS_2024'),
          ('fbise-ssc-science', 3, 'FBISE SSC Science — 2024 scheme', 'FBISE_SSC_SCIENCE_2024')]],
    cohort('fbise-old', 'FSC', 1, 'FBISE old scheme (2006)', None,
           'PrepVault does not have the 2006 scheme. FBISE says its last exam is the 2nd Annual 2027.', confirmed=True, source_url=FBISE_OLD,
           level_label='Part', levels=2),
    cohort('board-other', 'FSC', 1, 'Punjab, Sindh, KPK, Balochistan or another board', None,
           'PrepVault has only the Federal Board (FBISE) syllabus so far.', level_label='Part', levels=2),
]
