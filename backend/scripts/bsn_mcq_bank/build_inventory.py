"""Build the BSN MCQ-bank inventory (read-only DB + extracted COMPASS outlines).

Usage, from backend/:
    python scripts/bsn_mcq_bank/build_inventory.py [DB_PATH]

DB_PATH defaults to ../../backend/prepvault.db of the main checkout and is opened
with SQLite `mode=ro`; nothing is written to it. Writes
docs/bsn-mcq-bank/inventory.json and docs/bsn-mcq-bank/INVENTORY.md.

Two unit views are reported because they differ:
- official units: the printed COMPASS 2025 course outline (extract_compass_units.py);
- app lessons: the StudyUnit rows that currently exist for each course.
Published question counts come from mcq_questions with publication_status
'published' on a published unit. A count is not academic approval.
"""
import json
import sqlite3
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
DOCS = ROOT / 'docs' / 'bsn-mcq-bank'
DEFAULT_DB = Path('D:/Exam_helper/backend/prepvault.db')
CURRICULUM = 'UHS_BSN_COMPASS_2025'
TARGET_MIN, TARGET_MAX = 30, 50

# App course code -> printed COMPASS heading (None = no MCQ unit outline in the PDF).
HEADINGS = {
    'LOCAL-UHS-001': 'BEHAVIOURAL SCIENCES (ARTS & HUMANITIES)', 'LOCAL-UHS-002': 'NATURAL SCIENCES (BIOPHYSICS)',
    'LOCAL-UHS-003': 'FUNCTIONAL ENGLISH', 'LOCAL-UHS-004': 'IDEOLOGY AND CONSTITUTION OF PAKISTAN',
    'LOCAL-UHS-005': 'QUANTATIVE REASONING (I)', 'LOCAL-UHS-006': 'BASIC ANATOMY',
    'LOCAL-UHS-007': 'FUNDAMENTAL OF NURSING-I', 'LOCAL-UHS-008': 'FUNDAMENTAL OF NURSING-I LAB',
    'LOCAL-UHS-010': 'MEDICAL SOCIOLOGY (SOCIAL SCIENCES)', 'LOCAL-UHS-011': 'EXPOSITORY WRITING',
    'LOCAL-UHS-012': 'QUANTATIVE REASONING (II)', 'LOCAL-UHS-013': 'ISLAMIC STUDIES',
    'LOCAL-UHS-014': 'BASIC BIOCHEMISTRY', 'LOCAL-UHS-015': 'BASIC PHYSIOLOGY',
    'LOCAL-UHS-016': 'FUNDAMENTAL OF NURSING-II', 'LOCAL-UHS-017': 'FUNDAMENTAL OF NURSING -II CLINICAL',
    'LOCAL-UHS-019': 'GENERAL PATHOLOGY', 'LOCAL-UHS-020': 'TECHNOLOGIES (ICT)',
    'LOCAL-UHS-021': 'CIVICS AND COMMUNITY ENGAGEMENT', 'LOCAL-UHS-022': 'ENTERPRENUERSHIP',
    'LOCAL-UHS-023': 'ADULT HEALTH NURSING-I', 'LOCAL-UHS-024': 'ADULT HEALTH NURSING-I CLINICAL',
    'LOCAL-UHS-025': 'HEALTH ASSESSMENT-I', 'LOCAL-UHS-026': 'HEALTH ASSESSMENT LAB-I',
    'LOCAL-UHS-027': 'PHARMACOLOGY-I', 'LOCAL-UHS-028': 'MICROBIOLOGY',
    'LOCAL-UHS-031': 'SPECIAL PATHOLOGY/ PATHOPHYSIOLOGY II', 'LOCAL-UHS-032': 'ADULT HEALTH NURSING-II',
    'LOCAL-UHS-033': 'ADULT HEALTH NURSING-II CLINICAL', 'LOCAL-UHS-034': 'HEALTH ASSESSMENT II',
    'LOCAL-UHS-035': 'HEALTH ASSESSMENT II-Lab', 'LOCAL-UHS-036': 'PHARMACOLOGY II',
    'LOCAL-UHS-037': 'DEVELOPMENTAL PSYCHOLOGY', 'LOCAL-UHS-040': 'PEDIATRIC HEALTH NURSING-I',
    'LOCAL-UHS-041': 'PEDIATRIC HEALTH NURSING-I CLINICAL', 'LOCAL-UHS-042': 'COMMUNITY HEALTH NURSING-I',
    'LOCAL-UHS-043': 'COMMUNITY HEALTH NURSING-I CLINICAL', 'LOCAL-UHS-044': 'REPRODUCTIVE HEALTH',
    'LOCAL-UHS-045': 'REPRODUCTIVE HEALTH CLINICAL', 'LOCAL-UHS-046': 'TEACHING/LEARNING: PRINCIPLES AND PRACTICES',
    'LOCAL-UHS-047': 'NURSING ETHICS', 'LOCAL-UHS-049': 'PEDIATRIC HEALTH NURSING-II',
    'LOCAL-UHS-050': 'PEDIATRIC HEALTH NURSING-II CLINICAL', 'LOCAL-UHS-051': 'MENTAL HEALTH NURSING',
    'LOCAL-UHS-052': 'MENTAL HEALTH NURSING CLINICAL', 'LOCAL-UHS-053': 'EPIDEMIOLOGY',
    'LOCAL-UHS-054': 'NURSING THEORIES AND MODELS', 'LOCAL-UHS-055': 'LEADERSHIP AND MANAGEMENT IN NURSING',
    'LOCAL-UHS-056': 'APPLIED NUTRITION', 'LOCAL-UHS-058': 'NURSING RESEARCH',
    'LOCAL-UHS-059': 'CRITICAL NURSING CARE', 'LOCAL-UHS-060': 'CRITICAL NURSING CARE CLINICAL',
    'LOCAL-UHS-061': 'DIAGNOSTIC PROCEDURES', 'LOCAL-UHS-063': 'INTERNSHIP',
    'LOCAL-UHS-064': 'COMMUNITY HEALTH NURSING-II', 'LOCAL-UHS-065': 'COMMUNITY HEALTH NURSING-II CLINICAL',
    'LOCAL-UHS-066': 'ONCOLOGY AND PALLIATIVE CARE NURSING',
    'LOCAL-UHS-067': 'ONCOLOGY AND PALLIATIVE CARE NURSING CLINICAL',
}
PRACTICAL_WORDS = ('clinical', 'lab', 'internship', 'clinical training')


def classify(name, official):
    low = name.lower()
    if any(low.endswith(w) or w == low for w in PRACTICAL_WORDS) or 'internship' in low:
        return 'practical', 'Clinical/lab/internship course: assessed by supervised practice; no MCQ bank target.'
    if official and official['units']:
        return 'mcq_target', 'Theory course with a printed COMPASS unit outline.'
    if name.startswith(('PERLS', 'COMPASS')):
        return 'no_outline', 'App-defined PERLS/COMPASS module; no printed theory unit outline was located.'
    if 'English Proficiency' in name or 'Capstone' in name or 'Arabic' in name:
        return 'no_outline', 'No MCQ unit outline located in the COMPASS text layer; confirm before authoring.'
    return 'no_outline', 'No printed unit outline matched.'


def build(db_path):
    official = json.loads((DOCS / 'compass_official_units.json').read_text(encoding='utf-8'))
    by_heading = {c['heading']: c for c in official['courses']}
    con = sqlite3.connect(f'file:{Path(db_path).as_posix()}?mode=ro', uri=True)
    con.row_factory = sqlite3.Row
    subjects = con.execute(
        "select id, level_number, code, name, credit_hours from subjects "
        "where curriculum_id=? and track_id=6 and publication_status='published' "
        "order by level_number, id", (CURRICULUM,)).fetchall()
    courses = []
    for s in subjects:
        lessons = []
        for u in con.execute(
                "select u.id, u.unit_number, u.title, u.publication_status, "
                "(select count(*) from mcq_questions q where q.unit_id=u.id and q.subject_id=u.subject_id "
                " and q.publication_status='published' and q.correct_option in ('A','B','C','D')) published_mcqs, "
                "(select count(*) from mcq_questions q where q.unit_id=u.id and q.subject_id=u.subject_id "
                " and q.publication_status!='published') draft_mcqs "
                "from study_units u where u.subject_id=? order by u.unit_number", (s['id'],)):
            pub = u['published_mcqs'] if u['publication_status'] == 'published' else 0
            lessons.append(dict(unit_id=u['id'], unit_number=u['unit_number'], title=u['title'],
                                publication_status=u['publication_status'], published_mcqs=pub,
                                draft_mcqs=u['draft_mcqs'], gap_to_30=max(0, TARGET_MIN - pub),
                                gap_to_50=max(0, TARGET_MAX - pub)))
        heading = HEADINGS.get(s['code'])
        off = by_heading.get(heading) if heading else None
        kind, note = classify(s['name'], off)
        units = []
        if off and kind == 'mcq_target':
            for u in off['units']:
                units.append(dict(sequence=u['sequence'], printed_label=u['printed_label'], title=u['title'],
                                  page=u['page'], printed_mcq=u['printed_mcq'], printed_seq=u['printed_seq'],
                                  allocation_parse=u['allocation_parse'], mapped_published_mcqs=0,
                                  gap_to_30=TARGET_MIN, gap_to_50=TARGET_MAX))
        published = sum(l['published_mcqs'] for l in lessons)
        courses.append(dict(
            subject_id=s['id'], semester=s['level_number'], course_code=s['code'], name=s['name'],
            credit_hours=s['credit_hours'], classification=kind, classification_note=note,
            compass_heading=heading if off else None, compass_page=off['page'] if off else None,
            printed_total_mcq=off['printed_total_mcq'] if off else None,
            official_units=units, app_lessons=lessons, published_mcqs=published,
            official_gap_to_30=len(units) * TARGET_MIN, official_gap_to_50=len(units) * TARGET_MAX))
    con.close()
    target = [c for c in courses if c['classification'] == 'mcq_target']
    totals = dict(
        courses=len(courses), mcq_target_courses=len(target),
        practical_courses=sum(c['classification'] == 'practical' for c in courses),
        no_outline_courses=sum(c['classification'] == 'no_outline' for c in courses),
        official_units=sum(len(c['official_units']) for c in target),
        app_lessons=sum(len(c['app_lessons']) for c in courses),
        published_mcqs_all_courses=sum(c['published_mcqs'] for c in courses),
        published_mcqs_target_courses=sum(c['published_mcqs'] for c in target),
        official_gap_to_30=sum(c['official_gap_to_30'] for c in target),
        official_gap_to_50=sum(c['official_gap_to_50'] for c in target),
        app_lesson_gap_to_30=sum(l['gap_to_30'] for c in target for l in c['app_lessons'] if l['publication_status'] == 'published'),
        app_lesson_gap_to_50=sum(l['gap_to_50'] for c in target for l in c['app_lessons'] if l['publication_status'] == 'published'),
    )
    return dict(curriculum_id=CURRICULUM, generated_on=str(date.today()), targets=dict(min_per_unit=TARGET_MIN, max_per_unit=TARGET_MAX),
                sources=dict(database='prepvault.db (read-only, mode=ro)', compass=official['source_url'],
                             compass_extract='docs/bsn-mcq-bank/compass_official_units.json'),
                caution=('Published counts are not academic approval. Printed MCQ/SEQ allocations are parsed from the '
                         'COMPASS text layer and must be checked on the cited page; they are paper-allocation figures '
                         'printed in the curriculum, not a verified batch exam blueprint. Existing published questions '
                         'are mapped to app lessons, not to official units, so official-unit gaps assume 0 mapped items.'),
                totals=totals, courses=courses)


def fmt(x):
    return '—' if x is None else (str(int(x)) if float(x).is_integer() else str(x))


def markdown(inv):
    t = inv['totals']
    out = ['# BSN MCQ bank inventory — UHS COMPASS 2025', '',
           f"Generated {inv['generated_on']} by `backend/scripts/bsn_mcq_bank/build_inventory.py` from the read-only app database "
           f"and the [COMPASS 2025 curriculum PDF]({inv['sources']['compass']}) (unit outlines extracted to `compass_official_units.json`).", '',
           f"> {inv['caution']}", '', '## Totals', '',
           '| Measure | Count |', '|---|---:|',
           f"| Courses in app (`{inv['curriculum_id']}`) | {t['courses']} |",
           f"| Theory courses with a printed unit outline (MCQ target) | {t['mcq_target_courses']} |",
           f"| Clinical / lab / internship courses (no MCQ target) | {t['practical_courses']} |",
           f"| Courses with no outline located (PERLS, COMPASS modules, English Proficiency, Capstone, Arabic, Clinical Training) | {t['no_outline_courses']} |",
           f"| Official COMPASS units in MCQ-target courses | {t['official_units']} |",
           f"| App lessons (all courses) | {t['app_lessons']} |",
           f"| Published MCQs, all 86 courses | {t['published_mcqs_all_courses']} |",
           f"| Published MCQs in MCQ-target courses | {t['published_mcqs_target_courses']} |",
           f"| **Gap to 30 per official unit** | **{t['official_gap_to_30']}** |",
           f"| **Gap to 50 per official unit** | **{t['official_gap_to_50']}** |",
           f"| Gap to 30 per published app lesson (MCQ-target courses) | {t['app_lesson_gap_to_30']} |",
           f"| Gap to 50 per published app lesson (MCQ-target courses) | {t['app_lesson_gap_to_50']} |", '',
           '**Key finding:** the official outline has far more units than the app has lessons (e.g. Fundamental of Nursing I: 11 printed units, 3 published app lessons). '
           'Mapping new items only to existing app lessons would force unrelated topics into the wrong lesson, so the bank maps every item to an official unit and to a live lesson only where one genuinely covers it. '
           'Items for units with no live lesson stay unpublishable until a lesson exists (see PIPELINE.md).', '',
           '## Course summary', '',
           '| Sem | Code | Course | Class | COMPASS p. | Printed MCQs | Official units | App lessons (pub) | Published MCQs | Gap→30 | Gap→50 |',
           '|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|']
    for c in inv['courses']:
        pub_lessons = sum(l['publication_status'] == 'published' for l in c['app_lessons'])
        gap30 = c['official_gap_to_30'] if c['classification'] == 'mcq_target' else '—'
        gap50 = c['official_gap_to_50'] if c['classification'] == 'mcq_target' else '—'
        out.append(f"| {c['semester']} | {c['course_code']} | {c['name']} | {c['classification']} | {fmt(c['compass_page'])} | "
                   f"{fmt(c['printed_total_mcq'])} | {len(c['official_units'])} | {len(c['app_lessons'])} ({pub_lessons}) | "
                   f"{c['published_mcqs']} | {gap30} | {gap50} |")
    out += ['', '## Per-course detail (MCQ-target courses)', '']
    for c in inv['courses']:
        if c['classification'] != 'mcq_target':
            continue
        out += [f"### S{c['semester']} {c['course_code']} — {c['name']}", '',
                f"COMPASS heading “{c['compass_heading']}”, PDF p. {c['compass_page']}; printed course MCQ total {fmt(c['printed_total_mcq'])}.", '',
                '| Official unit | Title (first printed line) | p. | Printed MCQ/SEQ | Mapped published | Gap→30 | Gap→50 |',
                '|---|---|---:|---|---:|---:|---:|']
        for u in c['official_units']:
            alloc = f"{fmt(u['printed_mcq'])}/{fmt(u['printed_seq'])}" + ('' if u['allocation_parse'] != 'not_found' else ' (not parsed)')
            out.append(f"| {u['printed_label']} | {u['title']} | {u['page']} | {alloc} | {u['mapped_published_mcqs']} | {u['gap_to_30']} | {u['gap_to_50']} |")
        out += ['', '| App lesson (unit id) | Status | Published MCQs | Drafts | Gap→30 | Gap→50 |', '|---|---|---:|---:|---:|---:|']
        for l in c['app_lessons']:
            out.append(f"| {l['unit_number']}. {l['title']} ({l['unit_id']}) | {l['publication_status']} | {l['published_mcqs']} | {l['draft_mcqs']} | {l['gap_to_30']} | {l['gap_to_50']} |")
        out.append('')
    out += ['## Courses without an MCQ target', '']
    for c in inv['courses']:
        if c['classification'] != 'mcq_target':
            out.append(f"- S{c['semester']} {c['course_code']} {c['name']} — {c['classification_note']} Published MCQs today: {c['published_mcqs']}.")
    return '\n'.join(out) + '\n'


if __name__ == '__main__':
    inv = build(sys.argv[1] if len(sys.argv) > 1 else DEFAULT_DB)
    (DOCS / 'inventory.json').write_text(json.dumps(inv, indent=1, ensure_ascii=False), encoding='utf-8')
    (DOCS / 'INVENTORY.md').write_text(markdown(inv), encoding='utf-8')
    print(json.dumps(inv['totals'], indent=1))
