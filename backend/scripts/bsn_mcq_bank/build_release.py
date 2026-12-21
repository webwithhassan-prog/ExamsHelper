"""Check source evidence for a course and build its student release file.

Usage (from backend/):
  python scripts/bsn_mcq_bank/build_release.py COURSE_FOLDER SOURCE_TEXT_FOLDER UNIT [UNIT ...]          check only
  python scripts/bsn_mcq_bank/build_release.py COURSE_FOLDER SOURCE_TEXT_FOLDER UNIT [UNIT ...] --write  also write the release

Reads pack/ and COURSE_FOLDER/release/unit-NN.json:
  {"sources": {"W1": {"title", "url", "opened_on", "licence"}},
   "lesson": {"title", "notes_markdown", "practice_markdown", "cheat_sheet_markdown", "flashcards": [{"q","a"}],
              "read_time", "checks": [CHECK]},
   "mcqs": {"ITEM_ID": {"checks": [CHECK], "set": {"stem" | "options.A" | "option_explanations.A" | "correct_option": text},
                        "hold": "reason", "risk_cleared": "reason"}},
   "new_mcqs": [{"id", "stem", "options", "correct_option", "option_explanations", "difficulty", "checks"}]}   (optional extra items)
  CHECK = {"source_id", "locator", "evidence"}
A course written straight from sources has no pack/: every item goes in "new_mcqs", "mcqs" is left out, and
course_config.json gives the outline as "syllabus": {"title", "url"}.
"evidence" is a short exact passage. It must be found in SOURCE_TEXT_FOLDER/<source_id>.txt, the saved text of the
opened source, so a citation cannot be made up. Evidence stays in the repo's review files and is not shown to students.
"""
import argparse
import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(BACKEND))
from app.seeds.source_checked_releases import FORMAT, hold_reason, item_text  # noqa: E402
from validate_study_pack import MAX_LONGEST_KEY_SHARE, key_is_longest  # noqa: E402

MIN_NOTES_WORDS, MIN_FLASHCARDS = 600, 10
MAX_SAME_KEY_SHARE = 0.4
REQUIRED_HEADINGS = ['What you will learn', 'Key words', 'Common mistakes', 'Quick summary', 'Roman Urdu']


def plain(text):
    text = unicodedata.normalize('NFKC', text)
    text = text.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"').replace('–', '-').replace('—', '-')
    return ' '.join(text.split()).casefold()


def load(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))


def check_evidence(label, checks, sources, texts, folder, errors):
    for check in checks or []:
        source_id, evidence = check.get('source_id'), plain(check.get('evidence') or '')
        if source_id not in sources:
            errors.append(f'{label}: unknown source {source_id}')
            continue
        if source_id not in texts:
            path = Path(folder) / f'{source_id}.txt'
            texts[source_id] = plain(path.read_text(encoding='utf-8')) if path.is_file() else ''
        words = len(evidence.split())
        if not check.get('locator'):
            errors.append(f'{label}: no locator')
        if not 4 <= words <= 40:
            errors.append(f'{label}: evidence must be 4-40 words, has {words}')
        elif evidence not in texts[source_id]:
            errors.append(f'{label}: evidence not found in {source_id}.txt')


def build_unit(course, folder, number, texts):
    config = load(course / 'course_config.json')
    pack_path = course / 'pack' / f"{config['course_code']}__L{number:02}.json"
    pack = load(pack_path) if pack_path.is_file() else {'mcqs': []}
    work = load(course / 'release' / f'unit-{number:02}.json')
    work.setdefault('mcqs', {})
    sources, lesson, errors = work['sources'], work['lesson'], []
    for source_id, source in sources.items():
        if not all(source.get(k) for k in ('title', 'url', 'opened_on', 'licence')):
            errors.append(f'{source_id}: title, url, opened_on and licence are required')
    if not lesson.get('checks'):
        errors.append('lesson: no checks')
    check_evidence('lesson', lesson.get('checks'), sources, texts, folder, errors)
    notes = lesson['notes_markdown']
    if len(notes.split()) < MIN_NOTES_WORDS:
        errors.append(f'lesson: {len(notes.split())} words, needs {MIN_NOTES_WORDS}')
    errors += [f'lesson: missing section "{h}"' for h in REQUIRED_HEADINGS if not re.search(rf'^##+ .*{re.escape(h)}', notes, re.M | re.I)]
    if len(lesson['flashcards']) < MIN_FLASHCARDS:
        errors.append(f'lesson: needs {MIN_FLASHCARDS} flashcards')
    unknown = set(work['mcqs']) - {q['id'] for q in pack['mcqs']}
    errors += [f'{i}: not in the pack' for i in sorted(unknown)]
    items = []
    for q in pack['mcqs']:
        extra = work['mcqs'].get(q['id'])
        if not extra:
            errors.append(f"{q['id']}: no entry")
            continue
        item = dict(id=q['id'], stem=q['stem'], options={k: q['option_' + k.lower()] for k in 'ABCD'}, correct_option=q['correct_option'],
                    option_explanations=dict(q['option_explanations']), difficulty=q['difficulty'], checks=extra.get('checks') or [])
        for path, value in (extra.get('set') or {}).items():
            target, _, letter = path.partition('.')
            if target in ('options', 'option_explanations') and letter in tuple('ABCD'):
                item[target][letter] = value
            elif path in ('stem', 'correct_option'):
                item[path] = value
            else:
                errors.append(f"{q['id']}: cannot set {path}")
        if len({plain(v) for v in item['options'].values()}) < 4 or item['correct_option'] not in item['options']:
            errors.append(f"{q['id']}: options must differ and include the correct answer")
        for name in ('hold', 'risk_cleared'):
            if extra.get(name):
                item[name] = extra[name]
        if q.get('review_flags') and not extra.get('flags_resolved'):
            item['open_flags'] = q['review_flags']
        check_evidence(q['id'], item['checks'], sources, texts, folder, errors)
        items.append(item)
    for item in work.get('new_mcqs', []):
        if item['id'] in {q['id'] for q in items} or item['id'] in {q['id'] for q in pack['mcqs']}:
            errors.append(f"{item['id']}: ID already used")
        if set(item['options']) != set('ABCD') or set(item['option_explanations']) != set('ABCD') or item['correct_option'] not in item['options'] \
                or len({plain(v) for v in item['options'].values()}) < 4:
            errors.append(f"{item['id']}: needs four different options with explanations")
        check_evidence(item['id'], item.get('checks'), sources, texts, folder, errors)
        items.append(dict(item))
    if len({q['id'] for q in items}) < len(items):
        errors.append('an item ID is used twice')
    stems = [plain(q['stem']) for q in items]
    errors += [f"{q['id']}: same question as an earlier item" for n, q in enumerate(items) if stems[n] in stems[:n]]
    letters = Counter(q['correct_option'] for q in items)
    if items and max(letters.values()) > MAX_SAME_KEY_SHARE * len(items):
        errors.append(f'correct answers are not spread out: {dict(sorted(letters.items()))}')
    longest = [q['id'] for q in items if key_is_longest(q['options'], q['correct_option'])]
    if len(longest) > MAX_LONGEST_KEY_SHARE * len(items):
        errors.append(f'correct answer is the longest option in {len(longest)} of {len(items)} items')
    unit = dict(sequence=number, title=lesson['title'],
                lesson={k: v for k, v in lesson.items() if k != 'title'}, mcqs=items)
    return unit, sources, errors


def strip_evidence(unit):
    for record in [unit['lesson'], *unit['mcqs']]:
        record['checks'] = [{k: c[k] for k in ('source_id', 'locator')} for c in record['checks']]
    return unit


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('course', type=Path)
    parser.add_argument('source_texts', type=Path)
    parser.add_argument('units', type=int, nargs='+')
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    config = load(args.course / 'course_config.json')
    syllabus = config.get('syllabus') or next(s for s in load(args.course / 'drafts' / 'unit-01.json')['references'] if s['id'] == 'S3')
    release = dict(format=FORMAT, curriculum_id=config['curriculum_id'], course_code=config['course_code'], unit_count=len(config['units']), syllabus_source='S3',
                   sources={'S3': dict(title=syllabus['title'], url=syllabus['url'], opened_on=config['sources_checked_on']['S3'])}, units=[])
    texts, failed = {}, False
    for number in args.units:
        unit, sources, errors = build_unit(args.course, args.source_texts, number, texts)
        for source_id, source in sources.items():
            if release['sources'].setdefault(source_id, source) != source:
                errors.append(f'{source_id}: described differently in another unit')
        probe = {**release}
        lesson = unit['lesson']
        body = '\n'.join(lesson[k] for k in ('notes_markdown', 'practice_markdown', 'cheat_sheet_markdown')) + json.dumps(lesson['flashcards'], ensure_ascii=False)
        held = {q['id']: r for q in unit['mcqs'] if (r := hold_reason(q, item_text(q), probe))}
        lesson_hold = hold_reason(lesson, body, probe)
        print(json.dumps(dict(unit=number, ok=not errors, errors=errors, lesson_held=lesson_hold, publishable=0 if lesson_hold else len(unit['mcqs']) - len(held), held=held),
                         ensure_ascii=False, indent=1))
        failed |= bool(errors)
        release['units'].append(strip_evidence(unit))
    if args.write and not failed:
        path = BACKEND / 'app' / 'content_releases' / f"{config['curriculum_id']}__{config['course_code']}.json"
        path.write_text(json.dumps(release, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
        print(f'wrote {path.name}')
    return int(failed)


if __name__ == '__main__':
    raise SystemExit(main())
