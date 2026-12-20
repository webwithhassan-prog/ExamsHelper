"""Check (or merge) option rewrites that remove the "longest option is correct" cue.

Usage, from backend/:
    python scripts/bsn_mcq_bank/check_option_fixes.py COURSE_FOLDER UNIT [UNIT ...]
    python scripts/bsn_mcq_bank/check_option_fixes.py COURSE_FOLDER --merge

Rewrites live in COURSE_FOLDER/review/option_fixes/unit-NN.json as
{item_id: {"options.A": "...", "option_explanations.A": "..."}}. Checks compare against
the assembled pack. --merge folds every file into review/decisions.json; run
assemble_pack.py afterwards. Passing says nothing about factual accuracy.
"""
import json
import sys
from pathlib import Path

sys.path[:0] = [str(Path(__file__).resolve().parents[2]), str(Path(__file__).resolve().parent)]
from validate_study_pack import key_is_longest, MAX_LONGEST_KEY_SHARE  # noqa: E402
from assemble_pack import load, dump  # noqa: E402

ALLOWED = {f'{field}.{k}' for field in ('options', 'option_explanations') for k in 'ABCD'}


def check_unit(folder, unit):
    pack = next((folder / 'pack').glob(f'*__L{unit:02}.json'))
    items = {q['id']: q for q in load(pack)['mcqs']}
    fixes = load(folder / 'review' / 'option_fixes' / f'unit-{unit:02}.json')
    errors = [f'{i}: not in this unit' for i in fixes if i not in items]
    longest = []
    for qid, q in items.items():
        changes = fixes.get(qid, {})
        errors += [f'{qid}: field {f} may not be changed' for f in changes if f not in ALLOWED]
        errors += [f'{qid}: {f} is empty' for f, v in changes.items() if not str(v).strip()]
        options = {k: changes.get(f'options.{k}', q['option_' + k.lower()]) for k in 'ABCD'}
        if len({v.strip().casefold() for v in options.values()}) != 4:
            errors.append(f'{qid}: duplicate options')
        if key_is_longest(options, q['correct_option']):
            longest.append(qid)
    if len(longest) / len(items) > MAX_LONGEST_KEY_SHARE:
        errors.append(f'key is longest in {len(longest)}/{len(items)} items')
    return dict(unit=unit, ok=not errors, errors=errors, changed=len(fixes), still_longest=longest)


def merge(folder):
    path = folder / 'review' / 'decisions.json'
    decisions = load(path)
    for file in sorted((folder / 'review' / 'option_fixes').glob('unit-*.json')):
        for qid, changes in load(file).items():
            entry = decisions['items'].setdefault(qid, {'action': 'revise', 'reason': 'Option lengths balanced (length cue).'})
            if entry['action'] == 'reject':
                raise ValueError(f'{qid}: is rejected')
            entry['action'] = 'revise'
            entry.setdefault('reason', 'Option lengths balanced (length cue).')
            entry.setdefault('set', {}).update(changes)
    dump(path, decisions)


if __name__ == '__main__':
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    course = Path(sys.argv[1])
    if sys.argv[2] == '--merge':
        merge(course)
        raise SystemExit(0)
    reports = [check_unit(course, int(u)) for u in sys.argv[2:]]
    print(json.dumps(reports, indent=1))
    sys.exit(0 if all(r['ok'] for r in reports) else 1)
