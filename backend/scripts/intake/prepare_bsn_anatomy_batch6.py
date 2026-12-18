"""Reproducible batch 6 editorial staging; never imports into live tables."""
import sys as _sys; _sys.path[:0] = [str(__import__("pathlib").Path(__file__).resolve().parents[2]), str(__import__("pathlib").Path(__file__).resolve().parent)]
import copy
import hashlib
import json
import re
from collections import Counter
from pathlib import Path
from app.database import SessionLocal
from app.models import Subject, StudyUnit, MCQQuestion

BASE = Path(__file__).resolve().parents[3] / 'docs/content-intake/2026-12-02'
SOURCE = Path('C:/Users/hp/.codex/attachments/ab0937d4-f262-47bf-8b95-687386d98832/Pasted text.txt')


def main():
    raw = SOURCE.read_bytes()
    original = json.loads(re.search(r'```json\s*(.*?)```',raw.decode('utf-8-sig'),re.S).group(1))
    draft = copy.deepcopy(original)
    rows = {int(r['id'].split('Q')[-1]):r for r in draft['items']}
    changes = []

    def edit(n,field,value):
        old = rows[n][field]
        if old != value:
            changes.append(dict(id=rows[n]['id'],field=field,before=old,after=value))
            rows[n][field] = value

    def entry(n,field,index,value):
        values = rows[n][field].copy()
        values[index] = value
        edit(n,field,values)

    edit(127,'stem',rows[127]['stem'].replace('large dietary lipid droplets (chylomicrons)','chylomicrons assembled by intestinal epithelial cells from absorbed dietary lipids'))
    edit(128,'stem','The anal canal is guarded by internal and external sphincters. Which statement correctly contrasts their muscle types and the sensory territories above and below the pectinate line?')
    entry(128,'option_explanations',2,'The sensory territories are reversed. Below the pectinate line, somatic sensation includes sharp pain. The epithelial transition is more nuanced than columnar mucosa changing directly into external skin: nonkeratinized squamous lining occurs before the cutaneous margin.')
    edit(128,'foundation_to_review','Internal anal sphincter: smooth muscle. External anal sphincter: skeletal muscle. The pectinate line is an important sensory and developmental landmark; it is not identical to the transition to keratinized external skin. Venous drainage territories communicate.')
    edit(134,'stem','In typical anatomy, the aorta lies slightly left of midline and the inferior vena cava lies to the right. Which comparison of renal vessel lengths and courses is most accurate?')
    edit(135,'objective','Order the ureteropelvic junction, iliac-vessel crossing and ureterovesical junction along the ureter.')
    edit(135,'stem','Which sequence orders three commonly taught anatomical landmarks along the ureter from the kidney toward the bladder?')
    entry(135,'option_explanations',2,'The ureter begins at the renal pelvis, crosses the iliac vessels near the pelvic brim, and enters the bladder through an intramural segment. These landmarks are often taught as three narrowing sites, but imaging studies challenge the claim that all three are common stone-impaction peaks.')
    edit(135,'foundation_to_review','Ureteral landmark sequence: ureteropelvic junction, iliac-vessel crossing near the pelvic brim, ureterovesical junction. Do not infer stone location from this mnemonic alone.')
    edit(136,'stem','In the conventional description of adult male urethral sphincter anatomy, which statement correctly contrasts the proximal smooth-muscle mechanism with the external striated sphincter?')
    entry(136,'options',3,'The bladder-neck smooth-muscle mechanism is involuntary, whereas the external urethral sphincter is skeletal muscle surrounding the urethra more inferiorly')
    entry(136,'option_explanations',3,'The male bladder-neck smooth-muscle mechanism is under autonomic control; the external striated sphincter has somatic control. This simplified male model should not be imposed on female sphincter anatomy, and continence depends on more than two isolated muscle rings.')
    edit(136,'foundation_to_review','Distinguish involuntary smooth muscle from the external striated urethral sphincter. Sphincter anatomy differs by sex; avoid treating the historical term urogenital diaphragm as a precise universal compartment.')
    edit(137,'stem','The superior sagittal sinus is a valveless, endothelium-lined channel within cranial dura. Which option correctly describes its typical layer relationship and drainage route into the neck?')
    entry(137,'option_explanations',0,'The superior sagittal sinus lies at the attached superior margin of the falx, where dural layers separate. Its typical outflow passes toward the confluence, transverse and sigmoid sinuses, then the internal jugular vein. This description should not be generalized to the layer arrangement of every dural sinus.')
    edit(137,'foundation_to_review','Dural venous sinuses are endothelial-lined channels within cranial dura. For the superior sagittal sinus, recall the typical route via the confluence, transverse and sigmoid sinuses to the internal jugular vein; drainage patterns vary.')
    edit(138,'stem','The cerebral arterial circle (circle of Willis) provides potential collateral routes at the brain base. Which two pairs of arteries supply its anterior and posterior circulations?')
    entry(138,'option_explanations',1,'The internal carotids supply the anterior circulation and the vertebral arteries unite as the basilar artery for posterior circulation. Communicating arteries connect these territories. Anatomical variation and vessel caliber affect collateral capacity, so the ring does not guarantee adequate perfusion after an obstruction.')
    edit(142,'stem',rows[142]['stem'].replace('does the common carotid artery bifurcate','does the common carotid artery typically bifurcate'))
    edit(145,'foundation_to_review','Typical cord: two umbilical arteries carry relatively deoxygenated blood toward the placenta; one umbilical vein returns relatively oxygen-rich blood. After birth, distal umbilical arterial portions form medial umbilical ligaments, while proximal portions remain patent as part of the superior vesical supply. The umbilical vein becomes ligamentum teres hepatis.')

    checked = [
        ('B6-S16','23-3-the-mouth-pharynx-and-esophagus','23.3 Mouth, Pharynx and Esophagus',[121,122,123,124]),
        ('B6-S17','23-5-the-small-and-large-intestines','23.5 Small and Large Intestines',[127,128]),
        ('B6-S18','25-4-microscopic-anatomy-of-the-kidney','25.4 Microscopic Anatomy of the Kidney',[130,132,133]),
        ('B6-S19','20-5-circulatory-pathways','20.5 Circulatory Pathways',[129,134,137,138,139,140,141,142,143]),
        ('B6-S20','28-3-fetal-development','28.3 Fetal Development',[144,145]),
    ]
    for sid,slug,title,numbers in checked:
        url = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/' + slug
        draft['sources'].append(dict(source_id=sid,url=url,title=title,locator=title,verification_status='verified',verified_on='2026-12-02',scope_note='Publisher page accessed in editorial review; this is not exhaustive claim verification or independent approval. Official outcome mapping remains pending.'))
        for n in numbers:
            rows[n]['source_url'] = url
            rows[n]['source_locator'] = title
            rows[n]['source_ids'].append(sid)
    draft['sources'].append(dict(source_id='B6-S21',url='https://pubmed.ncbi.nlm.nih.gov/22984899/',title='Stones lodge at three sites of anatomic narrowing in the ureter: clinical fact or fiction?',locator='Abstract; stone-distribution study',verification_status='unverified',verified_on=None,scope_note='Primary-study search result inspected. Full abstract/article review pending; recorded as a reason to remove the unqualified clinical prediction, not as a verified curricular source.'))
    rows[135]['source_ids'].append('B6-S21')
    rows[135]['quality_flags'].append('stone_location_claim_removed_pending_source_review')
    for row in rows.values():
        row['quality_flags'].extend(['lesson_depth_gap','independent_academic_review_pending'])
    for n,prior_id in [(127,52),(130,41),(135,43),(137,79),(145,13)]:
        rows[n]['quality_flags'].append(f'concept_overlap_with_Q{prior_id:06}_requires_review')
    draft['checkpoint']['blocked_items'] = [dict(id=r['id'],reasons=r['quality_flags']) for r in rows.values()]
    draft['checkpoint']['remaining_outcomes'].insert(0,'Units I-IV remain incompletely audited; sample depth questions do not establish complete outcome coverage.')
    prior = [json.loads((BASE/f'bsn-anatomy-batch-{n:03}/review-draft.json').read_text(encoding='utf-8')) for n in range(1,6)]
    items = draft['items']
    assert draft['format'] == 'prepvault-bsn-editorial-review-v1'
    assert draft['curriculum_id'] == prior[0]['curriculum_id']
    assert len(items) == draft['batch']['actual_item_count'] == 25
    assert [r['id'] for r in items] == [f'LOCAL-UHS-006__Q{n:06}' for n in range(121,146)]
    assert draft['batch']['previous_last_id'] == prior[-1]['items'][-1]['id']
    assert draft['batch']['next_id'] == draft['checkpoint']['next_item_id'] == 'LOCAL-UHS-006__Q000146'
    assert draft['checkpoint']['subject_authored_drafts_total'] == 145
    combined = [r for d in prior for r in d['items']] + items
    norm = lambda s: ' '.join(s.casefold().split())
    assert len({r['id'] for r in combined}) == len({norm(r['stem']) for r in combined}) == 145
    sources = {s['source_id'] for s in draft['sources']}
    for row in items:
        assert row['course_code'] == 'LOCAL-UHS-006' and row['section'] == 'anatomy'
        assert len(row['options']) == len({norm(x) for x in row['options']}) == 4
        assert len(row['option_explanations']) == 4 and all(row['option_explanations'])
        assert row['correct_option'] in ('A','B','C','D')
        assert set(row['source_ids']) <= sources
        assert row['publication_status'] == 'review_required' and row['independent_review_completed'] is False
    with SessionLocal() as db:
        subject = db.query(Subject).filter_by(curriculum_id=draft['curriculum_id'],code='LOCAL-UHS-006').one()
        lessons = {u.title:u.id for u in db.query(StudyUnit).filter_by(subject_id=subject.id)}
        existing = {norm(stem):ident for ident,stem in db.query(MCQQuestion.id,MCQQuestion.stem)}
        duplicates = [dict(id=r['id'],existing_id=existing[norm(r['stem'])]) for r in items if norm(r['stem']) in existing]
        for row in items:
            assert row['lesson_title'] is None or row['lesson_title'] in lessons
    audit = dict(date='2026-12-02',submission_sha256=hashlib.sha256(raw).hexdigest(),item_count=25,
                 edited_items=len({c['id'] for c in changes}),changes=changes,
                 answer_distribution=dict(Counter(r['correct_option'] for r in items)),
                 mapped_count=sum(r['lesson_title'] is not None for r in items),
                 exact_existing_stem_duplicates=duplicates,combined_count=145,
                 combined_missing_mapping_count=sum(r['lesson_title'] is None for r in combined),
                 global_semantic_deduplication_verified=False,database_writes=0,answer_key_letters_changed=False)
    out = BASE/'bsn-anatomy-batch-006'
    out.mkdir(parents=True,exist_ok=True)
    (out/'submission.txt').write_bytes(raw)
    for name,data in [('submitted.json',original),('review-draft.json',draft),('audit.json',audit)]:
        (out/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({k:v for k,v in audit.items() if k!='changes'}))


if __name__ == '__main__':
    main()
