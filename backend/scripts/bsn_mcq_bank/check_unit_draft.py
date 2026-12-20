"""Structural self-check for one worker unit draft (bsn-unit-draft-v1).

Usage, from backend/:  python scripts/bsn_mcq_bank/check_unit_draft.py DRAFT.json [MIN] [MAX]
Prints a JSON report and exits 1 on any error. Passing this check says nothing
about accuracy; every item still needs advisor review and educator approval.
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from validate_study_pack import normalize_stem, key_is_longest, MAX_LONGEST_KEY_SHARE, BANNED_OPTIONS, COGNITIVE_LEVELS, BSN_DIFFICULTIES  # noqa: E402

ID = re.compile(r'^[A-Z0-9]+-U\d{2}-Q\d{3}$')


def check(draft, lo=30, hi=60):
    errors, warnings = [], []
    req = lambda ok, msg: ok or errors.append(msg)
    req(draft.get('format') == 'bsn-unit-draft-v1', 'format must be bsn-unit-draft-v1')
    refs = {r.get('id') for r in draft.get('references', [])}
    req(all(r.get('title') and r.get('url') for r in draft.get('references', [])), 'every reference needs title and url')
    items = draft.get('items', [])
    req(lo <= len(items) <= hi, f'{len(items)} items; expected {lo}-{hi}')
    ids, stems = set(), {}
    levels, keys, diffs = Counter(), Counter(), Counter()
    for q in items:
        qid = q.get('id', '?')
        req(bool(ID.match(qid)), f'{qid}: bad id format')
        req(qid not in ids, f'{qid}: duplicate id')
        ids.add(qid)
        for f in ('topic', 'objective', 'stem'):
            req(isinstance(q.get(f), str) and q[f].strip(), f'{qid}: missing {f}')
        opts = q.get('options') or {}
        req(sorted(opts) == list('ABCD') and all(str(opts[k]).strip() for k in opts), f'{qid}: needs options A-D')
        req(len({str(v).strip().casefold() for v in opts.values()}) == 4, f'{qid}: duplicate options')
        req(not any(BANNED_OPTIONS.search(str(v)) for v in opts.values()), f'{qid}: all/none/both-of-the-above option')
        req(q.get('correct_option') in tuple('ABCD'), f'{qid}: bad correct_option')
        ex = q.get('option_explanations') or {}
        req(sorted(ex) == list('ABCD') and all(str(ex[k]).strip() for k in ex), f'{qid}: needs explanation for A-D')
        req(q.get('difficulty') in BSN_DIFFICULTIES, f'{qid}: bad difficulty')
        req(q.get('cognitive_level') in COGNITIVE_LEVELS, f'{qid}: bad cognitive_level')
        req(bool(q.get('reference_ids')) and set(q['reference_ids']) <= refs, f'{qid}: unresolved reference_ids')
        stem = normalize_stem(q.get('stem', ''))
        req(stem not in stems, f'{qid}: duplicate stem of {stems.get(stem)}')
        stems[stem] = qid
        lengths = sorted(len(str(v)) for v in opts.values())
        if opts and q.get('correct_option') in opts and len(str(opts[q['correct_option']])) == lengths[-1] and lengths[-1] > 1.6 * lengths[-2]:
            warnings.append(f'{qid}: key is much the longest option (length cue)')
        levels[q.get('cognitive_level')] += 1
        keys[q.get('correct_option')] += 1
        diffs[q.get('difficulty')] += 1
    n = len(items) or 1
    higher = levels['application'] + levels['analysis']
    req(higher / n >= 0.4, f'application/analysis share {higher}/{len(items)} below 40%')
    longest = [q.get('id') for q in items if key_is_longest(q.get('options') or {}, q.get('correct_option'))]
    req(len(longest) / n <= MAX_LONGEST_KEY_SHARE,
        f"correct option is the longest in {len(longest)}/{len(items)} items (limit {MAX_LONGEST_KEY_SHARE:.0%}): {', '.join(map(str, longest))}")
    for k in 'ABCD':
        if not 0.15 <= keys[k] / n <= 0.35:
            warnings.append(f'answer key {k} used {keys[k]}/{len(items)} times (aim 20-30%)')
    return dict(ok=not errors, errors=errors, warnings=warnings, items=len(items),
                cognitive_levels=dict(levels), difficulty=dict(diffs), answer_keys=dict(keys))


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    lo = int(sys.argv[2]) if len(sys.argv) > 2 else 30
    hi = int(sys.argv[3]) if len(sys.argv) > 3 else 60
    try:
        report = check(json.loads(Path(sys.argv[1]).read_text(encoding='utf-8-sig')), lo, hi)
    except (ValueError, OSError) as exc:
        report = dict(ok=False, errors=[f'unreadable JSON: {exc}'])
    print(json.dumps(report, indent=1))
    sys.exit(0 if report['ok'] else 1)
