"""Assemble reviewed BSN unit drafts into a prepvault-content-v1 exchange pack.

Usage, from backend/:
    python scripts/bsn_mcq_bank/assemble_pack.py ../docs/content-intake/<date>/bsn-<course-code>

The course folder must contain:
  course_config.json      course identity, official units, live-lesson mapping
  drafts/unit-NN.json      worker output (bsn-unit-draft-v1), never edited by hand
  review/decisions.json    advisor decisions: {item_id: {"action": "accept"|"revise"|"reject",
                           "reason": str, "set": {"stem": str, "options.B": str,
                           "option_explanations.B": str, "correct_option": "C", ...}}}
Unlisted items count as accepted only if review/decisions.json lists their unit in
"reviewed_units"; otherwise assembly stops. Writes pack/ (manifest, lessons,
bundle.json), pack/validation.json and review/near_duplicates.json. Every item
stays publication_status review_required. No database is opened.
"""
import copy
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from validate_study_pack import validate, load_unit_catalog, normalize_stem  # noqa: E402


def load(p):
    return json.loads(Path(p).read_text(encoding='utf-8-sig'))


def dump(p, data):
    Path(p).parent.mkdir(parents=True, exist_ok=True)
    Path(p).write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')


def apply_set(item, changes):
    item = copy.deepcopy(item)
    for path, value in changes.items():
        head, _, tail = path.partition('.')
        if tail:
            item[head][tail] = value
        else:
            item[head] = value
    return item


def combined_explanation(q):
    key = q['correct_option']
    order = [key] + [k for k in 'ABCD' if k != key]
    parts = [f"{k} ({'correct' if k == key else 'incorrect'}): {q['option_explanations'][k].strip()}" for k in order]
    return ' '.join(parts)


def near_duplicates(items, threshold=0.6):
    words = {q['id']: set(normalize_stem(q['stem']).split()) - {'a', 'an', 'the', 'of', 'to', 'is', 'which', 'what', 'in', 'for', 'and', 'nurse', 'patient', 'student'} for q in items}
    ids, pairs = list(words), []
    for i, a in enumerate(ids):
        for b in ids[i + 1:]:
            union = words[a] | words[b]
            if union:
                score = len(words[a] & words[b]) / len(union)
                if score >= threshold:
                    pairs.append(dict(a=a, b=b, jaccard=round(score, 2)))
    return pairs


def assemble(folder):
    folder = Path(folder)
    cfg = load(folder / 'course_config.json')
    decisions = load(folder / 'review' / 'decisions.json')
    reviewed_units = set(decisions.get('reviewed_units', []))
    items_dec = decisions.get('items', {})
    sources, lessons, outcomes, planned = {}, [], [], []
    rejected, revised, all_items = [], [], []
    for unit in cfg['units']:
        seq = unit['sequence']
        draft = load(folder / 'drafts' / f'unit-{seq:02}.json')
        if draft['official_unit']['sequence'] != seq or draft['official_unit']['title'] != unit['title']:
            raise ValueError(f'unit-{seq:02}: draft official_unit does not match course_config')
        if seq not in reviewed_units:
            raise ValueError(f'unit-{seq:02}: not marked reviewed in review/decisions.json')
        for ref in draft['references']:
            prior = sources.get(ref['id'])
            if prior and prior['url'] != ref['url']:
                raise ValueError(f"reference {ref['id']} has conflicting URLs across units")
            sources.setdefault(ref['id'], dict(id=ref['id'], url=ref['url'], title=ref['title'],
                                               locator=ref.get('locator', ''), role='syllabus' if ref['id'] == 'S3' else 'teaching_reference',
                                               checked_on=cfg['sources_checked_on'].get(ref['id'])))
        lid, oid = f'L{seq:02}', f'O{seq:02}'
        mcqs = []
        for item in draft['items']:
            dec = items_dec.get(item['id'], {'action': 'accept'})
            if dec['action'] == 'reject':
                rejected.append(dict(id=item['id'], unit=seq, reason=dec['reason'], stem=item['stem']))
                continue
            if dec['action'] == 'revise':
                item = apply_set(item, dec.get('set', {}))
                revised.append(dict(id=item['id'], unit=seq, reason=dec['reason'], fields=sorted(dec.get('set', {}))))
            elif dec['action'] != 'accept':
                raise ValueError(f"{item['id']}: unknown action {dec['action']}")
            q = dict(id=item['id'], outcome_ids=[oid], stem=item['stem'],
                     option_a=item['options']['A'], option_b=item['options']['B'],
                     option_c=item['options']['C'], option_d=item['options']['D'],
                     correct_option=item['correct_option'], option_explanations=item['option_explanations'],
                     difficulty=item['difficulty'], cognitive_level=item['cognitive_level'],
                     objective=item['objective'], official_unit_sequence=seq, topic=item['topic'],
                     review_flags=item.get('review_flags', []) + dec.get('add_flags', []),
                     provenance='original_practice', source_ids=item['reference_ids'])
            q['explanation'] = combined_explanation(q)
            mcqs.append(q)
            all_items.append(q)
        unresolved = ['educator_review_required']
        if unit.get('live_unit_id') is None:
            unresolved.append('missing_live_lesson')
        flagged = [q['id'] for q in mcqs if q['review_flags']]
        if flagged:
            unresolved.append(f"items_with_review_flags: {', '.join(flagged)}")
        label = unit['printed_label']
        live_note = (f"Live app lesson {unit['live_unit_id']} (“{unit['live_unit_title']}”, {unit['live_unit_fit']} fit) holds the teaching notes."
                     if unit.get('live_unit_id') else 'No live app lesson covers this unit yet; these items cannot be published until one exists.')
        lessons.append(dict(
            schema_version='prepvault-content-v1', curriculum_id=cfg['curriculum_id'], course_code=cfg['course_code'],
            lesson_id=lid, unit_number=seq, title=f"{label}: {unit['title']}",
            official_unit=dict(sequence=seq, printed_label=label, title=unit['title'], page=unit['page']),
            live_unit_id=unit.get('live_unit_id'), **({'live_unit_fit': unit['live_unit_fit']} if unit.get('live_unit_id') else {}),
            outcome_ids=[oid], prerequisites=[], objectives=sorted({q['objective'] for q in mcqs})[:12],
            notes_markdown=(f"# {label}: {unit['title']}\n\nReview-only MCQ bank for COMPASS 2025 {cfg['course_name']} {label} "
                            f"(PDF p. {unit['page']}). {live_note}"),
            practice_markdown=f"{len(mcqs)} original practice MCQs awaiting nursing-educator review. Not past-paper questions.",
            cheat_sheet_markdown='Printed topics covered: ' + '; '.join(sorted({q['topic'] for q in mcqs})),
            flashcards=[], exercises=[], mcqs=mcqs, sources=[],
            quality_checks=dict(advisor_reviewed=True, educator_approved=False),
            unresolved_items=unresolved, publication_status='review_required'))
        outcomes.append(dict(id=oid, official_code=None, description=f"Authored practice objective for COMPASS {label}: {unit['title']} (not an official outcome code).",
                             source_id='S3', locator=f"PDF p. {unit['page']}", lesson_ids=[lid], assessment_ids=[q['id'] for q in mcqs]))
        planned.append(dict(id=lid, title=f"{label}: {unit['title']}", filename=f"{cfg['course_code']}__{lid}.json"))
    if 'S3' not in sources:
        raise ValueError('S3 (COMPASS syllabus) must be cited')
    manifest = dict(
        schema_version='prepvault-content-v1', curriculum_id=cfg['curriculum_id'], course_code=cfg['course_code'],
        course_name=cfg['course_name'], bank_profile='bsn-mcq-bank-v1', bank_targets=cfg['bank_targets'],
        batch=cfg['batch'], material_status='draft_requires_review', sources=sorted(sources.values(), key=lambda s: s['id']),
        outcomes=outcomes, planned_lessons=planned,
        unresolved_requirements=['Nursing-educator review and approval of every item', 'Live lessons for units without one',
                                 'Printed MCQ allocations are curriculum figures, not a verified batch blueprint'],
        coverage_audit=dict(official_units=len(cfg['units']), items=len(all_items), rejected=len(rejected), revised=len(revised)),
        continuation=dict(next_ids={f"unit-{u['sequence']:02}": None for u in cfg['units']}))
    catalog = load_unit_catalog()
    report = validate(manifest, lessons, catalog)
    pack = folder / 'pack'
    dump(pack / 'manifest.json', manifest)
    for l in lessons:
        dump(pack / f"{cfg['course_code']}__{l['lesson_id']}.json", l)
    dump(pack / 'bundle.json', dict(manifest=manifest, lessons=lessons))
    dump(pack / 'validation.json', report)
    dump(folder / 'review' / 'rejected.json', rejected)
    dump(folder / 'review' / 'revised.json', revised)
    dump(folder / 'review' / 'near_duplicates.json', near_duplicates(all_items))
    return report, rejected, revised


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    report, rejected, revised = assemble(sys.argv[1])
    summary = {k: report[k] for k in ('structurally_valid', 'errors', 'mcqs')}
    summary['per_unit'] = {u['lesson_id']: u['mcqs'] for u in report.get('bank_report', {}).get('units', [])}
    summary['rejected'] = len(rejected)
    summary['revised'] = len(revised)
    print(json.dumps(summary, indent=1))
    sys.exit(0 if report['structurally_valid'] else 1)
