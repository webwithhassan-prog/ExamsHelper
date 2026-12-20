"""Validate a partial content exchange pack without touching the database.

Usage: python validate_study_pack.py MANIFEST LESSON [LESSON ...]
Structural validity does not establish factual accuracy or publication approval.

A manifest with "bank_profile": "bsn-mcq-bank-v1" also gets the BSN MCQ-bank
checks (see bsn_bank_checks): official-unit and live-lesson mapping against the
course's unit catalog (docs/bsn-mcq-bank/inventory.json by default), a separate
explanation for every option, difficulty and cognitive-level labels, per-unit
count targets and a minimum share of application/analysis items.
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

BSN_PROFILE = 'bsn-mcq-bank-v1'
BSN_DIFFICULTIES = ('Easy', 'Medium', 'Hard')
COGNITIVE_LEVELS = ('recall', 'application', 'analysis')
HIGHER_ORDER = ('application', 'analysis')
MAX_LONGEST_KEY_SHARE = 0.35  # chance is about 25%
DEFAULT_INVENTORY = Path(__file__).resolve().parents[1] / 'docs' / 'bsn-mcq-bank' / 'inventory.json'
BANNED_OPTIONS = re.compile(r'\b(all|none|both)\s+of\s+the\s+(above|following)\b', re.I)


def normalize_stem(text):
    """Case-, whitespace- and punctuation-insensitive stem fingerprint."""
    return ' '.join(re.sub(r'[^0-9a-z]+', ' ', str(text).casefold()).split())


def key_is_longest(options, key):
    """True when the correct option is strictly longer than every distractor (a guessing cue)."""
    return key in options and all(len(str(options[key]).strip()) > len(str(v).strip()) for k, v in options.items() if k != key)


def load_unit_catalog(path=DEFAULT_INVENTORY):
    """course_code -> {'official_units': {seq: title}, 'live_units': {id: {...}}} from the inventory."""
    inventory = json.loads(Path(path).read_text(encoding='utf-8'))
    return {c['course_code']: {
        'subject_id': c['subject_id'],
        'official_units': {u['sequence']: u['title'] for u in c['official_units']},
        'live_units': {l['unit_id']: {'title': l['title'], 'publication_status': l['publication_status']}
                       for l in c['app_lessons']}} for c in inventory['courses']}


def bsn_bank_checks(manifest, lessons, catalog, require):
    """Extra checks for the BSN MCQ bank; returns a per-unit report."""
    targets = manifest.get('bank_targets') or {}
    lo, hi = targets.get('min_per_unit', 30), targets.get('max_per_unit', 50)
    share = targets.get('min_higher_order_share', 0.4)
    require(manifest.get('curriculum_id') == 'UHS_BSN_COMPASS_2025', 'BSN bank: curriculum must be UHS_BSN_COMPASS_2025')
    course = (catalog or {}).get(manifest.get('course_code'))
    require(course is not None, f"BSN bank: course {manifest.get('course_code')} not in unit catalog")
    course = course or {'official_units': {}, 'live_units': {}}
    seen_official, units, all_levels = set(), [], Counter()
    for lesson in lessons:
        lid = lesson.get('lesson_id')
        official = lesson.get('official_unit') or {}
        seq = official.get('sequence')
        require(seq in course['official_units'], f'{lid}: official unit {seq} is not a unit of this course')
        require(course['official_units'].get(seq) == official.get('title'), f'{lid}: official unit title does not match catalog')
        require(seq not in seen_official, f'{lid}: official unit {seq} mapped twice')
        seen_official.add(seq)
        live = lesson.get('live_unit_id')
        if live is None:
            require('missing_live_lesson' in lesson.get('unresolved_items', []), f'{lid}: no live lesson and no missing_live_lesson flag')
        else:
            row = course['live_units'].get(live)
            require(row is not None, f'{lid}: live unit {live} does not belong to this course')
            require(bool(row) and row['publication_status'] == 'published', f'{lid}: live unit {live} is not published')
            require(lesson.get('live_unit_fit') in ('full', 'partial'), f'{lid}: live_unit_fit must be full or partial')
        mcqs = lesson.get('mcqs', [])
        require(lo <= len(mcqs) <= hi, f'{lid}: {len(mcqs)} MCQs, target is {lo}-{hi} per unit')
        levels, keys, diffs = Counter(), Counter(), Counter()
        for q in mcqs:
            qid = q.get('id')
            require(q.get('difficulty') in BSN_DIFFICULTIES, f'{qid}: difficulty must be Easy, Medium or Hard')
            require(q.get('cognitive_level') in COGNITIVE_LEVELS, f'{qid}: cognitive_level must be recall, application or analysis')
            ex = q.get('option_explanations') or {}
            require(isinstance(ex, dict) and all(isinstance(ex.get(k), str) and ex[k].strip() for k in 'ABCD'),
                    f'{qid}: needs a separate explanation for each option A-D')
            require(not any(BANNED_OPTIONS.search(str(q.get('option_' + k, ''))) for k in 'abcd'),
                    f'{qid}: all/none/both-of-the-above options are not allowed')
            levels[q.get('cognitive_level')] += 1
            keys[q.get('correct_option')] += 1
            diffs[q.get('difficulty')] += 1
        longest = sum(key_is_longest({k: q.get('option_' + k.lower(), '') for k in 'ABCD'}, q.get('correct_option')) for q in mcqs)
        require(not mcqs or longest / len(mcqs) <= MAX_LONGEST_KEY_SHARE,
                f'{lid}: correct option is the longest in {longest}/{len(mcqs)} items, limit {MAX_LONGEST_KEY_SHARE:.0%}')
        higher = sum(levels[x] for x in HIGHER_ORDER)
        require(not mcqs or higher / len(mcqs) >= share, f'{lid}: application/analysis share {higher}/{len(mcqs)} below {share:.0%}')
        all_levels.update(levels)
        units.append(dict(lesson_id=lid, official_unit=seq, live_unit_id=live, mcqs=len(mcqs),
                          cognitive_levels=dict(levels), difficulty=dict(diffs), answer_keys=dict(keys), longest_key_items=longest))
    total = sum(all_levels.values())
    higher = sum(all_levels[x] for x in HIGHER_ORDER)
    require(not total or higher / total >= share, f'course application/analysis share {higher}/{total} below {share:.0%}')
    return dict(profile=BSN_PROFILE, targets=dict(min_per_unit=lo, max_per_unit=hi, min_higher_order_share=share),
                units=units, cognitive_levels=dict(all_levels),
                official_units_covered=sorted(seen_official),
                official_units_missing=sorted(set(course['official_units']) - seen_official))


def validate(manifest, lessons, unit_catalog=None):
    errors = []
    def require(condition, message):
        if not condition:
            errors.append(message)
    identity = ('curriculum_id', 'course_code')
    require(manifest.get('schema_version') == 'prepvault-content-v1', 'Unsupported manifest schema')
    outcomes = {o['id']: o for o in manifest['outcomes']}
    require(len(outcomes) == len(manifest['outcomes']), 'Duplicate outcome IDs')
    planned = {x['id'] for x in manifest['planned_lessons']}
    require(len(planned) == len(manifest['planned_lessons']), 'Duplicate planned lesson IDs')
    lesson_ids, assessment_ids, delivered = set(), set(), {}
    unit_numbers, stems = set(), set()
    for lesson in lessons:
        lid = lesson['lesson_id']
        require(lid not in lesson_ids, f'Duplicate lesson {lid}')
        lesson_ids.add(lid)
        require(isinstance(lesson.get('unit_number'), int) and lesson['unit_number'] > 0, f'{lid}: invalid unit number')
        require(lesson.get('unit_number') not in unit_numbers, f'{lid}: duplicate unit number')
        unit_numbers.add(lesson.get('unit_number'))
        require(lid in planned, f'Unplanned lesson {lid}')
        require(lesson.get('schema_version') == 'prepvault-content-v1', f'{lid}: unsupported schema')
        require(all(lesson.get(k) == manifest.get(k) for k in identity), f'{lid}: curriculum/course mismatch')
        require(lesson.get('publication_status') == 'review_required', f'{lid}: must remain a draft')
        for field in ('title', 'notes_markdown', 'practice_markdown', 'cheat_sheet_markdown'):
            require(isinstance(lesson.get(field), str) and bool(lesson[field].strip()), f'{lid}: missing {field}')
        source_ids = {x['id'] for x in manifest['sources'] + lesson['sources']}
        require(bool(lesson['outcome_ids']), f'{lid}: no outcomes')
        for oid in lesson['outcome_ids']:
            require(oid in outcomes and lid in outcomes[oid]['lesson_ids'], f'{lid}: incorrect outcome {oid}')
        for item in lesson['mcqs'] + lesson['exercises']:
            aid = item['id']
            require(aid not in assessment_ids, f'Duplicate assessment {aid}')
            assessment_ids.add(aid)
            delivered[aid] = item
            require(bool(item['outcome_ids']) and set(item['outcome_ids']) <= set(lesson['outcome_ids']), f'{aid}: invalid outcomes')
        for q in lesson['mcqs']:
            require(q.get('correct_option') in ('A', 'B', 'C', 'D'), f"{q['id']}: invalid answer key")
            for field in ('stem', 'option_a', 'option_b', 'option_c', 'option_d', 'explanation'):
                require(isinstance(q.get(field), str) and bool(q[field].strip()), f"{q['id']}: missing {field}")
            require(bool(q['source_ids']) and set(q['source_ids']) <= source_ids, f"{q['id']}: unresolved sources")
            options = [str(q.get('option_' + k, '')).strip().casefold() for k in 'abcd']
            require(len(set(options)) == 4, f"{q['id']}: duplicate options")
            # The loose fingerprint drops symbols and non-Latin text, so only the English BSN bank uses it.
            stem = (normalize_stem(q.get('stem', '')) if manifest.get('bank_profile') == BSN_PROFILE
                    else str(q.get('stem', '')).strip().casefold())
            require(stem not in stems, f"{q['id']}: duplicate question stem")
            stems.add(stem)
            require(q.get('difficulty') in ('Easy', 'Medium', 'Moderate', 'Hard', 'Difficult'), f"{q['id']}: invalid difficulty")
        for e in lesson['exercises']:
            require(bool(e.get('prompt', '').strip()) and bool(e.get('solution_markdown', '').strip()), f"{e['id']}: missing prompt/solution")
            require(bool(e.get('rubric')), f"{e['id']}: missing rubric")
            for r in e.get('rubric', []):
                require(bool(r.get('criterion', '').strip()) and isinstance(r.get('marks'), (int, float)) and r['marks'] > 0, f"{e['id']}: invalid rubric")
        for card in lesson['flashcards']:
            require(bool(card.get('q', '').strip()) and bool(card.get('a', '').strip()), f'{lid}: empty flashcard')
    for oid, outcome in outcomes.items():
        for aid in outcome['assessment_ids']:
            if aid in delivered:
                require(oid in delivered[aid]['outcome_ids'], f'{oid}: incorrect assessment link {aid}')
            elif any(aid.startswith(lid + '-') for lid in lesson_ids):
                errors.append(f'{oid}: missing delivered assessment {aid}')
    for aid, item in delivered.items():
        for oid in item['outcome_ids']:
            require(oid in outcomes and aid in outcomes[oid]['assessment_ids'], f'{aid}: missing reverse mapping for {oid}')
    bank = None
    if manifest.get('bank_profile') == BSN_PROFILE:
        if unit_catalog is None and DEFAULT_INVENTORY.exists():
            unit_catalog = load_unit_catalog()
        bank = bsn_bank_checks(manifest, lessons, unit_catalog, require)
    elif manifest.get('bank_profile') is not None:
        errors.append(f"Unknown bank_profile {manifest.get('bank_profile')}")
    result = {
        'structurally_valid': not errors,
        'publication_approved': False,
        'errors': errors,
        'lessons_received': sorted(lesson_ids),
        'lessons_missing': sorted(planned - lesson_ids),
        'mcqs': sum(len(x['mcqs']) for x in lessons),
        'exercises': sum(len(x['exercises']) for x in lessons),
        'flashcards': sum(len(x['flashcards']) for x in lessons),
    }
    if bank is not None:
        result['bank_report'] = bank
    return result


if __name__ == '__main__':
    try:
        if len(sys.argv) < 3:
            raise ValueError('Supply a manifest and at least one lesson filename')
        documents = [json.loads(Path(p).read_text(encoding='utf-8-sig')) for p in sys.argv[1:]]
        result = validate(documents[0], documents[1:])
    except (ValueError, KeyError, TypeError, OSError) as exc:
        result = {'structurally_valid': False, 'publication_approved': False, 'errors': [str(exc)]}
    print(json.dumps(result, indent=2))
    sys.exit(0 if result['structurally_valid'] else 1)
