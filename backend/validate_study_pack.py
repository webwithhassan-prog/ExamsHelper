"""Validate a partial content exchange pack without touching the database.

Usage: python validate_study_pack.py MANIFEST LESSON [LESSON ...]
Structural validity does not establish factual accuracy or publication approval.
"""
import json
import sys
from pathlib import Path


def validate(manifest, lessons):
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
            stem = str(q.get('stem', '')).strip().casefold()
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
    return {
        'structurally_valid': not errors,
        'publication_approved': False,
        'errors': errors,
        'lessons_received': sorted(lesson_ids),
        'lessons_missing': sorted(planned - lesson_ids),
        'mcqs': sum(len(x['mcqs']) for x in lessons),
        'exercises': sum(len(x['exercises']) for x in lessons),
        'flashcards': sum(len(x['flashcards']) for x in lessons),
    }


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
