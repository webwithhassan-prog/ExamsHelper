"""Stage anatomy batch 3 with a reproducible editorial audit; no DB writes."""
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
SOURCE = Path('C:/Users/hp/.codex/attachments/090d4b76-a676-41bb-b4e8-8481d88fc61b/Pasted text.txt')


def main():
    raw = SOURCE.read_bytes()
    submitted = json.loads(re.search(r'```json\s*(.*?)```', raw.decode('utf-8-sig'), re.S).group(1))
    draft = copy.deepcopy(submitted)
    rows = {int(r['id'].split('Q')[-1]): r for r in draft['items']}
    changes = []

    def edit(n, field, value):
        old = rows[n][field]
        if old != value:
            changes.append(dict(id=rows[n]['id'], field=field, before=old, after=value))
            rows[n][field] = value

    def entry(n, field, index, value):
        values = rows[n][field].copy()
        values[index] = value
        edit(n, field, values)

    entry(47, 'option_explanations', 0, 'The coronary arteries arise near the aortic root, not from the descending thoracic aorta. The coronary sinus empties into the right atrium, not the left.')
    entry(47, 'option_explanations', 1, 'The pulmonary trunk is not the normal origin of the coronary arteries. The coronary sinus opens into the right atrium, not the right ventricle; this does not imply that every cardiac vein drains through the sinus.')
    entry(49, 'options', 2, rows[49]['options'][2] + ' → right atrium')
    entry(49, 'option_explanations', 0, 'The normal route passes through the hepatic portal vein and liver sinusoids before reaching the inferior vena cava; the hepatic artery is not a downstream segment of intestinal venous return.')
    edit(50, 'stem', 'A student compares a medium-sized limb vein with its accompanying artery on histological sections. Which combination is most characteristic of the vein, recognizing that valves are visible only where the section passes through one?')
    entry(50, 'options', 1, 'Thinner tunica media, larger often collapsed lumen, relatively prominent tunica externa, and valves at intervals along the vessel')
    edit(52, 'stem', 'In the usual anatomical drainage pattern, which regions drain through the right lymphatic duct, and where does the thoracic duct join the venous circulation?')
    edit(52, 'foundation_to_review', 'The right lymphatic duct typically serves the right head and neck, right upper limb and right thorax. The thoracic duct serves the remaining regions and usually ends at the left venous angle. Territorial descriptions are not measured percentages of lymph flow; duct anatomy varies.')
    entry(53, 'option_explanations', 1, 'Tonsils and Peyer patches are secondary lymphoid structures associated with mucosa. Capsule arrangements vary; palatine tonsils have a partial capsule.')
    entry(54, 'option_explanations', 3, 'Lymph normally travels from afferent vessels through nodal sinuses to efferent vessels. Valves in collecting lymphatic vessels resist backflow; this should not be read as a claim that all nodal sinuses contain valves. The spleen filters blood.')
    edit(58, 'stem', rows[58]['stem'].replace('to fold over the glottis', 'to help protect the laryngeal inlet'))
    edit(60, 'stem', rows[60]['stem'].replace('Why does an accidentally', 'In typical adult anatomy, why does an accidentally'))
    entry(60, 'option_explanations', 0, 'In adults, the right main bronchus is generally wider, shorter and more vertical, providing a straighter route for aspirated material. Lodgement also depends on posture and object characteristics; this is a tendency, not a rule for every patient.')
    entry(61, 'options', 3, 'Bronchial arteries supplied from the systemic arterial circulation, usually directly or indirectly from the thoracic aorta')
    entry(61, 'option_explanations', 3, 'Bronchial arteries provide systemic nutritive blood to supporting lung tissues and airway walls. Their origins vary, so not every bronchial artery should be described as an identical direct aortic branch.')
    edit(61, 'foundation_to_review', 'Pulmonary circulation primarily supports alveolar gas exchange; bronchial circulation provides systemic nutritive supply to conducting airways and supporting tissues. Connections exist between these vascular systems.')
    edit(63, 'stem', 'Which simplified sequence orders the main sites of sperm production, maturation and transport from the testis to the exterior, omitting intermediate ducts within the testis?')
    entry(63, 'option_explanations', 0, 'Sperm develop in seminiferous tubules before passing to the epididymis for further maturation and storage. The ductus deferens precedes the ejaculatory duct.')
    entry(64, 'option_explanations', 1, 'These structures lie in the pelvis or perineum rather than within the spermatic cord. They do not all occupy the same pelvic-floor compartment.')
    entry(67, 'options', 2, 'Myometrium (middle smooth muscle layer); stratum functionalis of the endometrium (shed during menstruation and regenerated from the deeper stratum basalis)')
    entry(68, 'option_explanations', 0, 'The bladder lies anterior and inferior to the usual uterine position, and the rectum lies posteriorly. Peritoneum reflecting between the posterior uterus and upper vagina and the rectum forms the rectouterine pouch, a dependent pelvic recess; fluid distribution also depends on posture.')
    entry(70, 'option_explanations', 2, 'The vestibule lies between the labia minora and contains separate urethral and vaginal openings, with the urethral opening anterior to the vaginal opening. Greater vestibular gland ducts open near the posterolateral vaginal orifice. The clitoral glans is an anterior landmark, not an opening.')

    checked = [
        ('B3-S13', '20-5-circulatory-pathways', '20.5 Circulatory Pathways', [46,48,49,51]),
        ('B3-S14', '21-1-anatomy-of-the-lymphatic-and-immune-systems', '21.1 Anatomy of the Lymphatic and Immune Systems', [52,53,54]),
        ('B3-S15', '22-1-organs-and-structures-of-the-respiratory-system', '22.1 Organs and Structures of the Respiratory System', list(range(55,61))),
        ('B3-S16', '27-1-anatomy-and-physiology-of-the-testicular-reproductive-system', '27.1 Anatomy and Physiology of the Testicular Reproductive System', list(range(62,66))),
        ('B3-S17', '27-2-anatomy-and-physiology-of-the-ovarian-reproductive-system', '27.2 Anatomy and Physiology of the Ovarian Reproductive System', list(range(66,71))),
    ]
    for sid, slug, title, numbers in checked:
        url = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/' + slug
        draft['sources'].append(dict(source_id=sid, url=url, title=title, locator=title, verification_status='verified', verified_on='2026-12-02', scope_note='Publisher page opened during editorial pass. This records source access, not claim-by-claim academic approval or official curriculum alignment.'))
        for n in numbers:
            rows[n]['source_url'] = url
            rows[n]['source_locator'] = title
            rows[n]['source_ids'].append(sid)
    for row in rows.values():
        row['quality_flags'].extend(['lesson_depth_gap', 'independent_academic_review_pending'])
    draft['checkpoint']['blocked_items'] = [dict(id=r['id'], reasons=r['quality_flags']) for r in rows.values()]
    draft['checkpoint']['remaining_outcomes'].insert(0, 'Units I-VI remain incompletely audited; previous sample questions do not establish complete outcome coverage.')

    prior = [json.loads((BASE/f'bsn-anatomy-batch-{n:03}/review-draft.json').read_text(encoding='utf-8')) for n in (1,2)]
    assert draft['format'] == prior[0]['format'] == 'prepvault-bsn-editorial-review-v1'
    assert draft['curriculum_id'] == prior[0]['curriculum_id']
    assert draft['batch']['actual_item_count'] == len(rows) == 25
    assert draft['batch']['previous_last_id'] == prior[-1]['items'][-1]['id']
    assert draft['batch']['next_id'] == draft['checkpoint']['next_item_id'] == 'LOCAL-UHS-006__Q000071'
    items = draft['items']
    assert [r['id'] for r in items] == [f'LOCAL-UHS-006__Q{n:06}' for n in range(46,71)]
    combined = prior[0]['items'] + prior[1]['items'] + items
    norm = lambda s: ' '.join(s.casefold().split())
    assert len({r['id'] for r in combined}) == len({norm(r['stem']) for r in combined}) == 70
    sources = {s['source_id'] for s in draft['sources']}
    for row in items:
        assert row['course_code'] == 'LOCAL-UHS-006' and row['section'] == 'anatomy'
        assert len(row['options']) == len({norm(x) for x in row['options']}) == 4
        assert len(row['option_explanations']) == 4 and all(row['option_explanations'])
        assert row['correct_option'] in ('A','B','C','D')
        assert set(row['source_ids']) <= sources
        assert row['publication_status'] == 'review_required' and row['independent_review_completed'] is False
    with SessionLocal() as db:
        subject = db.query(Subject).filter_by(curriculum_id=draft['curriculum_id'], code='LOCAL-UHS-006').one()
        units = {u.title: u.id for u in db.query(StudyUnit).filter_by(subject_id=subject.id)}
        existing = {norm(stem): ident for ident,stem in db.query(MCQQuestion.id,MCQQuestion.stem)}
        duplicates = [dict(id=r['id'],existing_id=existing[norm(r['stem'])]) for r in items if norm(r['stem']) in existing]
        for row in items:
            assert row['lesson_title'] is None or row['lesson_title'] in units
    audit = dict(date='2026-12-02', submission_sha256=hashlib.sha256(raw).hexdigest(), item_count=25,
                 edited_items=len({c['id'] for c in changes}), changes=changes,
                 answer_distribution=dict(Counter(r['correct_option'] for r in items)),
                 difficulty_distribution=dict(Counter(r['difficulty'] for r in items)),
                 mapped_count=sum(r['lesson_title'] is not None for r in items),
                 exact_existing_stem_duplicates=duplicates, combined_count=70,
                 combined_missing_mapping_count=sum(r['lesson_title'] is None for r in combined),
                 global_semantic_deduplication_verified=False, database_writes=0,
                 answer_key_letters_changed=False,
                 source_checks_note='Five publisher pages opened. Legacy reproductive chapter URLs returned 404; current testicular/ovarian chapter URLs were found and opened. Official outcomes remain unverified.')
    out = BASE/'bsn-anatomy-batch-003'
    out.mkdir(parents=True, exist_ok=True)
    (out/'submission.txt').write_bytes(raw)
    for name,data in [('submitted.json',submitted),('review-draft.json',draft),('audit.json',audit)]:
        (out/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({k:v for k,v in audit.items() if k!='changes'}))


if __name__ == '__main__':
    main()
