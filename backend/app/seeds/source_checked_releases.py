"""Publish source-checked content releases into existing published courses.

Owner decision, 20 December 2026: nursing lessons and MCQs may be published before a
nursing educator has reviewed them when every item was checked against a source that
was actually opened. Students see the review label from app.models.REVIEW_LABELS.
Medicine doses and emergency care stay hidden until a qualified nurse checks them.

Release files: app/content_releases/*.json (format "source-checked-release-v1").
Rows are matched by release_key, so a repeat run updates text in place and keeps row
IDs and student history. An item that is later held or removed is hidden, not deleted.
"""
import json
import re
from pathlib import Path
from app.models import Subject, StudyUnit, MCQQuestion
from app.services.entitlements import FREE_UNITS_PER_COURSE

RELEASES = Path(__file__).resolve().parents[1] / 'content_releases'
FORMAT = 'source-checked-release-v1'
STATUS = 'source_checked'
DOSE = re.compile(r'\b\d+(\.\d+)?\s*(mg|mcg|µg|g|ml|mL|iu|units?|meq|mmol|drops?|gtts?|tablets?|puffs?|l/min|litres?|liters?)\b'
                  r'|\b(dos(e|es|age|ing)|overdos\w*|infusion rate|drip rate|flow rate)\b', re.I)
EMERGENCY = re.compile(r'\b(emergenc\w*|cpr|resuscitat\w*|cardiac arrest|chest compression\w*|defibrillat\w*|chok(e|es|ing)|'
                       r'anaphyla\w*|shock|unconscious|unresponsive|collapse[sd]?|haemorrhag\w*|hemorrhag\w*|cyanos\w*|'
                       r'bluish|breathless\w*|seizure\w*|poison\w*|stroke|not breathing|stops? breathing)\b', re.I)


def item_text(item):
    return ' '.join([item['stem'], *(item['options'][k] for k in 'ABCD'), *(item['option_explanations'][k] for k in 'ABCD')])


def risk_terms(text):
    return sorted({m.group(0).lower() for pattern in (DOSE, EMERGENCY) for m in pattern.finditer(text)})


def opened(release, source_id):
    source = release['sources'].get(source_id) or {}
    return bool(source.get('url') and source.get('opened_on'))


def hold_reason(record, text, release):
    """Why a lesson or question must stay hidden, or None when it may be published."""
    if record.get('hold'):
        return record['hold']
    if record.get('open_flags'):
        return 'open fact-check flag'
    checks = record.get('checks') or []
    if not checks:
        return 'not checked against a source'
    if not all(opened(release, c.get('source_id')) and c.get('locator') for c in checks):
        return 'cited source was not opened or has no locator'
    if risk_terms(text) and not record.get('risk_cleared'):
        return 'possible dose or emergency content: ' + ', '.join(risk_terms(text))
    return None


def explanation(item):
    key = item['correct_option']
    order = [key] + [k for k in 'ABCD' if k != key]
    strip = re.compile(r'^\s*(correct|incorrect|wrong)\s*[.:]\s*', re.I)
    return '\n'.join(f"{k} ({'correct' if k == key else 'incorrect'}): {strip.sub('', item['option_explanations'][k]).strip()}" for k in order)


def put(row, **values):
    for name, value in values.items():
        if getattr(row, name) != value:
            setattr(row, name, value)


def apply_release(db, release):
    if release.get('format') != FORMAT:
        raise ValueError('Unknown release format')
    prefix = f"{release['curriculum_id']}:{release['course_code']}:"
    subject = db.query(Subject).filter_by(curriculum_id=release['curriculum_id'], code=release['course_code'],
                                          publication_status='published').first()
    if not subject:
        raise ValueError(f'{prefix} no published course')
    result = dict(course=release['course_code'], lessons_published=0, mcqs_published=0, held={})
    units = {u.release_key: u for u in db.query(StudyUnit).filter(StudyUnit.release_key.startswith(prefix, autoescape=True))}
    questions = {q.release_key: q for q in db.query(MCQQuestion).filter(MCQQuestion.release_key.startswith(prefix, autoescape=True))}
    stems = {' '.join(q.stem.split()).casefold() for q in db.query(MCQQuestion).filter_by(subject_id=subject.id, publication_status='published')
             if q.release_key not in questions}
    # Lesson numbers follow the printed syllabus; older lessons move after them and keep their IDs.
    reserved = max([release.get('unit_count', 0), *(s['sequence'] for s in release['units'])])
    older = [u for u in db.query(StudyUnit).filter_by(subject_id=subject.id).order_by(StudyUnit.unit_number, StudyUnit.id) if u.release_key not in units]
    clashes = [u for u in older if u.unit_number <= reserved]
    for number, unit in enumerate(clashes, max([reserved, *(u.unit_number for u in older)]) + 1):
        unit.unit_number = number
    live = set()
    for spec in release['units']:
        unit_key = f"{prefix}unit-{spec['sequence']:02}"
        lesson = spec['lesson']
        body = '\n'.join(lesson[k] for k in ('notes_markdown', 'practice_markdown', 'cheat_sheet_markdown')) + json.dumps(lesson['flashcards'], ensure_ascii=False)
        held = hold_reason(lesson, body, release)
        if held:
            result['held'][unit_key] = held
            continue
        unit = units.get(unit_key)
        if not unit:
            unit = StudyUnit(subject_id=subject.id, unit_number=spec['sequence'], release_key=unit_key)
            db.add(unit)
        cited = list(dict.fromkeys(c['source_id'] for c in lesson['checks']))
        links = '\n'.join(f"- [{release['sources'][s]['title']}]({release['sources'][s]['url']})"
                          + (f" — {release['sources'][s]['licence']}" if release['sources'][s].get('licence') else '') for s in cited)
        put(unit, unit_number=spec['sequence'], is_free_preview=spec['sequence'] <= FREE_UNITS_PER_COURSE, title=spec['title'], notes_markdown=f"{lesson['notes_markdown']}\n\n## Sources\n{links}",
            past_papers_markdown=f"# Original practice — not a past paper\n\n{lesson['practice_markdown']}",
            cheat_sheet_markdown=lesson['cheat_sheet_markdown'], viva_flashcards_json=json.dumps(lesson['flashcards'], ensure_ascii=False),
            source_url=release['sources'][release['syllabus_source']]['url'], publication_status='published', review_status=STATUS,
            quality_note='Checked against opened sources; nursing educator review pending.', is_high_yield=False,
            estimated_read_time=lesson.get('read_time', '10–15 min'), exam_frequency_tag='Original study material')
        db.flush()
        live.add(unit_key)
        result['lessons_published'] += 1
        for item in spec['mcqs']:
            key = prefix + item['id']
            held = hold_reason(item, item_text(item), release)
            stem = ' '.join(item['stem'].split()).casefold()
            if not held and stem in stems:
                held = 'same question already published in this course'
            if held:
                result['held'][key] = held
                continue
            stems.add(stem)
            row = questions.get(key)
            if not row:
                row = MCQQuestion(subject_id=subject.id, release_key=key)
                db.add(row)
            put(row, unit_id=unit.id, stem=item['stem'], **{f'option_{k.lower()}': item['options'][k] for k in 'ABCD'},
                correct_option=item['correct_option'], explanation=explanation(item), difficulty=item['difficulty'],
                source_url=release['sources'][item['checks'][0]['source_id']]['url'], past_paper_ref='Original practice — not a past paper',
                publication_status='published', review_status=STATUS, is_high_yield=False,
                quality_note='Checked against opened sources; nursing educator review pending.')
            live.add(key)
            result['mcqs_published'] += 1
    for key, row in {**units, **questions}.items():
        if key not in live:
            put(row, publication_status='review_required', quality_note='Hidden by the current content release.')
    db.flush()
    subject.total_units = db.query(StudyUnit).filter_by(subject_id=subject.id, publication_status='published').count()
    return result


def seed_source_checked_releases(db, folder=RELEASES):
    return [apply_release(db, json.loads(path.read_text(encoding='utf-8'))) for path in sorted(Path(folder).glob('*.json'))]
