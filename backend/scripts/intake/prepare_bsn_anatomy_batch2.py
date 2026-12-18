"""Editorial staging only: no writes to application tables."""
import sys as _sys; _sys.path[:0] = [str(__import__("pathlib").Path(__file__).resolve().parents[2]), str(__import__("pathlib").Path(__file__).resolve().parent)]
import copy
import hashlib
import json
import re
from collections import Counter
from pathlib import Path
from app.database import SessionLocal
from app.models import Subject, StudyUnit, MCQQuestion

ROOT = Path(__file__).resolve().parents[3]
BASE = ROOT / 'docs/content-intake/2026-12-02'
SOURCE = Path('C:/Users/hp/.codex/attachments/a3fdb437-445c-4f8a-b661-a22e5c565587/Pasted text.txt')


def main():
    raw = SOURCE.read_bytes()
    original = json.loads(re.search(r'```json\s*(.*?)```', raw.decode('utf-8-sig'), re.S).group(1))
    draft = copy.deepcopy(original)
    rows = {int(r['id'].split('Q')[-1]): r for r in draft['items']}
    changes = []

    def edit(n, field, value):
        old = rows[n][field]
        if old != value:
            changes.append(dict(id=rows[n]['id'], field=field, before=old, after=value))
            rows[n][field] = value

    def feedback(n, index, value):
        values = rows[n]['option_explanations'].copy()
        values[index] = value
        edit(n, 'option_explanations', values)

    edit(24, 'stem', rows[24]['stem'].replace('Intervertebral discs and the menisci', 'The outer annulus fibrosus of intervertebral discs and the menisci'))
    feedback(24, 0, 'Fibrocartilage reinforces the annulus fibrosus of intervertebral discs and the knee menisci against combined tensile and compressive loading. The central nucleus pulposus is distinct from the fibrous outer annulus.')
    feedback(31, 0, 'The thoracic esophagus has an adventitial connective-tissue covering. The jejunum has a serosal covering of visceral peritoneum with mesothelium, allowing adjacent surfaces to move with reduced friction. Intraperitoneal organs do not occupy the potential space between the peritoneal layers.')
    feedback(33, 3, 'The jejunum precedes the ileum. Bile and pancreatic secretions enter the duodenum, where they support further digestion; enzymatic digestion has already begun upstream.')
    edit(36, 'stem', 'An instructor contrasts organs largely covered by visceral peritoneum and attached by peritoneal folds with organs lying behind the parietal peritoneum. Which group consists primarily of retroperitoneal structures?')
    feedback(36, 1, 'The spleen, stomach and sigmoid colon are intraperitoneal. The liver is largely covered by visceral peritoneum, with exceptions including its bare area. These organs do not lie inside the peritoneal potential space.')
    feedback(39, 0, 'Both kidneys are retroperitoneal. The liver contributes to the right kidney lying lower than the left. Rib relations differ between sides, so they should not be described as identical.')
    edit(39, 'foundation_to_review', 'Kidneys lie retroperitoneally against the posterior abdominal wall; the right is normally lower than the left because of the liver.')
    edit(40, 'stem', 'Considering the fibrous renal capsule, perirenal fat and renal fascia, which sequence orders these three coverings from deep to superficial?')
    feedback(40, 0, 'This reverses the order of the three specified coverings. Renal fascia lies outside perirenal fat; additional pararenal fat may lie beyond the fascia.')
    edit(43, 'objective', 'Relate the oblique intramural course of the ureter through the bladder wall to resistance to urine reflux.')
    edit(43, 'foundation_to_review', 'The ureter passes obliquely through the bladder wall. Compression of this intramural segment helps resist backward urine flow; it is not a discrete cartilaginous flap valve.')
    feedback(43, 3, 'Gravity alone cannot prevent reflux in different body positions. The oblique intramural ureter contributes to the antireflux mechanism.')
    options = rows[45]['options'].copy()
    options[2] = 'The female urethra is short (about 3 to 4 cm), carries urine and opens anterior to the vaginal orifice; the male urethra is longer (about 18 to 20 cm) and carries urine and semen at different times'
    edit(45, 'options', options)
    feedback(45, 0, 'This reverses the typical lengths: the female urethra is much shorter than the male urethra.')
    feedback(45, 2, 'The female urethra opens in the vestibule anterior to the vaginal orifice. The longer male urethra carries urine and semen at different times. OpenStax describes four regions: preprostatic, prostatic, membranous and spongy; some teaching schemes group it into three principal regions.')
    edit(45, 'foundation_to_review', 'Compare approximate lengths, outlet positions and functions. Regional counts depend on whether the short preprostatic segment is listed separately; the cited OpenStax chapter uses four regions.')

    checked = [
        ('B2-S12', '25-3-gross-anatomy-of-the-kidney', '25.3 Gross Anatomy of the Kidney', [39,40,41]),
        ('B2-S13', '25-2-gross-anatomy-of-urine-transport', '25.2 Gross Anatomy of Urine Transport', [43,44,45]),
        ('B2-S14', '23-5-the-small-and-large-intestines', '23.5 The Small and Large Intestines', [33,34,35]),
    ]
    for sid, slug, title, numbers in checked:
        url = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/' + slug
        draft['sources'].append(dict(source_id=sid, url=url, title=title, locator=title, verification_status='verified', verified_on='2026-12-02', scope_note='Page opened in editorial pass. Source access does not independently approve all explanations or official curriculum alignment.'))
        for n in numbers:
            rows[n]['source_url'] = url
            rows[n]['source_locator'] = title
            rows[n]['source_ids'].append(sid)
    rows[42]['quality_flags'].append('source_conflict_requires_resolution')
    # OpenStax 25.3 text lists artery before vein, conflicting with the submitted V-A-P order.
    # Do not silently reverse the accepted answer or mark this item source-verified.
    for row in rows.values():
        row['quality_flags'].extend(['lesson_depth_gap', 'independent_academic_review_pending'])
    draft['checkpoint']['blocked_items'] = [dict(id=r['id'], reasons=r['quality_flags']) for r in rows.values()]

    prior = json.loads((BASE/'bsn-anatomy-batch-001/review-draft.json').read_text(encoding='utf-8'))
    items = draft['items']
    assert draft['format'] == prior['format']
    assert draft['curriculum_id'] == prior['curriculum_id']
    assert len(items) == draft['batch']['actual_item_count'] == 25
    assert [r['id'] for r in items] == [f'LOCAL-UHS-006__Q{n:06}' for n in range(21,46)]
    assert draft['batch']['previous_last_id'] == prior['items'][-1]['id']
    assert draft['batch']['next_id'] == draft['checkpoint']['next_item_id'] == 'LOCAL-UHS-006__Q000046'
    sources = {s['source_id'] for s in draft['sources']}
    normalize = lambda s: ' '.join(s.casefold().split())
    combined = prior['items'] + items
    assert len({r['id'] for r in combined}) == 45
    assert len({normalize(r['stem']) for r in combined}) == 45
    for row in items:
        assert row['course_code'] == 'LOCAL-UHS-006'
        assert len(row['options']) == len(set(row['options'])) == 4
        assert len(row['option_explanations']) == 4 and all(row['option_explanations'])
        assert row['correct_option'] in 'ABCD'
        assert set(row['source_ids']) <= sources
        assert row['publication_status'] == 'review_required'
        assert row['independent_review_completed'] is False
    with SessionLocal() as db:
        subject = db.query(Subject).filter_by(curriculum_id=draft['curriculum_id'], code='LOCAL-UHS-006').one()
        lessons = {u.title: u.id for u in db.query(StudyUnit).filter_by(subject_id=subject.id)}
        existing = {normalize(stem): ident for ident, stem in db.query(MCQQuestion.id, MCQQuestion.stem)}
        duplicates = [dict(id=r['id'], existing_id=existing[normalize(r['stem'])]) for r in items if normalize(r['stem']) in existing]
        for row in items:
            assert row['lesson_title'] is None or row['lesson_title'] in lessons
    audit = dict(date='2026-12-02', submission_sha256=hashlib.sha256(raw).hexdigest(), item_count=25,
                 edited_items=len({c['id'] for c in changes}), changes=changes,
                 answer_distribution=dict(Counter(r['correct_option'] for r in items)),
                 mapped_count=sum(r['lesson_title'] is not None for r in items),
                 exact_existing_stem_duplicates=duplicates, combined_count=45, database_writes=0,
                 global_semantic_deduplication_verified=False,
                 source_conflicts=[dict(id=rows[42]['id'], detail='OpenStax 25.3 prose lists artery-vein-pelvis; submitted answer uses vein-artery-pelvis. Requires authoritative corroboration before publication; original key retained.')])
    out = BASE/'bsn-anatomy-batch-002'
    out.mkdir(parents=True, exist_ok=True)
    (out/'submission.txt').write_bytes(raw)
    for name, data in [('submitted.json', original), ('review-draft.json', draft), ('audit.json', audit)]:
        (out/name).write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(json.dumps({k:v for k,v in audit.items() if k != 'changes'}))


if __name__ == '__main__':
    main()
