"""Preserve and review the supplied first anatomy batch; never writes to the DB."""
import copy
import hashlib
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SOURCE = Path('C:/Users/hp/.codex/attachments/56d6b952-c4aa-4a13-b8c5-f4e8c784351b/Pasted text.txt')
OUT = ROOT / 'docs/content-intake/2026-12-02/bsn-anatomy-batch-001'


def main():
    raw = SOURCE.read_bytes()
    submitted = json.loads(re.search(r'```json\s*(.*?)```', raw.decode('utf-8-sig'), re.S).group(1))
    draft = copy.deepcopy(submitted)
    items = draft['items']
    changes = []

    def edit(n, field, value):
        row = items[n - 1]
        if row[field] != value:
            changes.append(dict(id=row['id'], field=field, before=row[field], after=value))
            row[field] = value

    def feedback(n, index, value):
        values = items[n - 1]['option_explanations'].copy()
        values[index] = value
        edit(n, 'option_explanations', values)

    feedback(1, 0, 'Palms facing medially toward the thighs do not match the palms-forward orientation of standard anatomical position.')
    edit(2, 'stem', items[1]['stem'].replace('thoracic cross-sectional diagram', 'thoracic anatomical section'))
    feedback(2, 1, 'A parasagittal plane divides the body into unequal right and left portions, rather than anterior and posterior portions.')
    feedback(6, 0, 'The pleural space lies in the thorax, within the ventral body cavity. It is the potential space between visceral and parietal pleura; the adjacent right lung is at risk. Entry from behind does not make it part of the dorsal cavity.')
    feedback(6, 1, 'The vertebral canal houses the spinal cord and associated structures, including meninges and nerve roots. It is distinct from the pleural space.')
    edit(8, 'stem', 'Why do the type I alveolar cells forming most of the gas-exchange surface and the endothelial cells lining pulmonary capillaries have a simple squamous shape rather than forming a stratified lining?')
    feedback(8, 2, 'A single layer of flattened cells shortens the diffusion path. Type I alveolar cells and capillary endothelial cells contribute to the thin gas-exchange barrier; alveoli also contain type II cells.')
    feedback(9, 0, items[8]['option_explanations'][0].replace('laryngopharynx', 'pharynx'))
    feedback(10, 1, 'Reticular fibers form a fine branching collagen network supporting cells within soft organs such as the spleen and liver.')
    edit(11, 'stem', items[10]['stem'].replace('lining of the nasal cavity', 'lining of the respiratory region of the nasal cavity'))
    feedback(11, 1, 'The specified respiratory region has a mucous membrane. The nasal vestibule has skin, but it is not the region asked about. Lung surfaces have serous pleura.')
    edit(12, 'objective', 'Identify the epicardium as the visceral serous pericardium and identify its surface epithelium.')
    edit(12, 'stem', 'The epicardium is the outermost layer of the heart wall. Which pairing correctly identifies its relationship to the serous pericardium and its surface epithelium?')
    options = items[11]['options'].copy()
    options[2] = 'Epicardium is the visceral layer of serous pericardium; surfaced by simple squamous mesothelium'
    edit(12, 'options', options)
    feedback(13, 1, 'Pulmonary arteries carry blood from the right ventricle toward lung capillaries. Arteries are classified by flow away from the heart, rather than oxygen content.')
    feedback(14, 1, 'Normal forward flow proceeds from each atrium into its corresponding ventricle; this option reverses that sequence.')
    edit(15, 'stem', 'On a heart model, a student identifies an atrioventricular valve whose chordae tendineae attach to papillary muscles in the left ventricle. Which chamber boundary does this valve guard?')
    feedback(15, 0, 'The tricuspid valve guards the right atrium-to-right ventricle opening, rather than the left-sided opening described.')
    edit(15, 'foundation_to_review', 'Atrioventricular valves attach to chordae tendineae and papillary muscles. Semilunar valves do not have those attachments.')
    options = items[15]['options'].copy()
    options[3] = 'Left lung has two lobes (superior and inferior); its anterior border has a cardiac notch'
    edit(16, 'options', options)
    feedback(16, 3, 'The left lung normally has superior and inferior lobes. The cardiac notch interrupts its anterior border to accommodate the heart; this differs from the broader cardiac impression on the mediastinal surface.')
    feedback(18, 1, 'Separate right and left pleural sacs flank the mediastinum. Each pleural cavity is the potential space between parietal and visceral layers, which are continuous at the lung root.')

    draft['sources'].append(dict(source_id='S11', url='https://anatomy.ttuhscep.edu/schemes/lungs_ans.html', title='Texas Tech University Health Sciences Center: Dissector Answers - Lungs and Mediastina', locator='Cardiac notch', verification_status='unverified', verified_on=None, scope_note='Search excerpt supports anterior-border location; full-page verification remains pending.'))
    items[15]['source_ids'].append('S11')
    for source in draft['sources']:
        if source['source_id'] not in ('S8', 'S10'):
            source['verification_status'] = 'unverified'
            source['verified_on'] = None
        else:
            source['scope_note'] += ' Editorial pass opened this page on 2026-12-02; this does not independently approve every item claim.'
    for n in [6, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 20]:
        items[n-1]['quality_flags'].append('lesson_depth_gap')
    for n in [1, 2, 3, 4, 5, 13, 14]:
        items[n-1]['quality_flags'].append('concept_overlap_review_required')
    for row in items:
        row['quality_flags'].append('independent_academic_review_pending')
    draft['checkpoint']['blocked_items'] = [dict(id=r['id'], reasons=r['quality_flags']) for r in items]

    assert draft['format'] == 'prepvault-bsn-editorial-review-v1'
    assert len(items) == draft['batch']['actual_item_count'] == 20
    assert [r['id'] for r in items] == [f'LOCAL-UHS-006__Q{n:06}' for n in range(1,21)]
    sources = {s['source_id'] for s in draft['sources']}
    for row in items:
        assert row['course_code'] == 'LOCAL-UHS-006'
        assert len(row['options']) == len(set(row['options'])) == 4
        assert len(row['option_explanations']) == 4 and all(row['option_explanations'])
        assert row['correct_option'] in 'ABCD'
        assert set(row['source_ids']) <= sources
        assert row['publication_status'] == 'review_required'
        assert row['independent_review_completed'] is False
    normalize = lambda s: ' '.join(s.casefold().split())
    assert len({normalize(r['stem']) for r in items}) == 20

    from app.database import SessionLocal
    from app.models import Subject, StudyUnit, MCQQuestion
    with SessionLocal() as db:
        subject = db.query(Subject).filter_by(curriculum_id=draft['curriculum_id'], code='LOCAL-UHS-006').one()
        lessons = {u.title: u.id for u in db.query(StudyUnit).filter_by(subject_id=subject.id)}
        existing = {normalize(stem): ident for ident, stem in db.query(MCQQuestion.id, MCQQuestion.stem)}
        duplicates = [dict(id=r['id'], existing_id=existing[normalize(r['stem'])]) for r in items if normalize(r['stem']) in existing]
        mappings = {r['id']: lessons.get(r['lesson_title']) for r in items}
        for row in items:
            assert row['lesson_title'] is None or row['lesson_title'] in lessons

    audit = dict(date='2026-12-02', submission_sha256=hashlib.sha256(raw).hexdigest(), item_count=20,
                 edited_items=len({c['id'] for c in changes}), changes=changes,
                 answer_distribution=dict(Counter(r['correct_option'] for r in items)),
                 difficulty_distribution=dict(Counter(r['difficulty'] for r in items)),
                 cognitive_distribution=dict(Counter(r['cognitive_level'] for r in items)),
                 exact_existing_stem_duplicates=duplicates, lesson_ids=mappings,
                 global_semantic_deduplication_verified=False, database_writes=0,
                 note='Source claims narrowed and review flags added. No answer keys changed. Difficulty is uncalibrated.')
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT/'submission.txt').write_bytes(raw)
    for name, data in [('submitted.json', submitted), ('review-draft.json', draft), ('audit.json', audit)]:
        (OUT/name).write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(json.dumps({k:v for k,v in audit.items() if k not in ('changes','lesson_ids')}, ensure_ascii=True))


if __name__ == '__main__':
    main()
