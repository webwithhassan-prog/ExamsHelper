"""Editorial staging of batch 7; does not execute submitted code or write DB rows."""
import sys as _sys; _sys.path[:0] = [str(__import__("pathlib").Path(__file__).resolve().parents[2]), str(__import__("pathlib").Path(__file__).resolve().parent)]
import copy
import hashlib
import json
import re
from pathlib import Path
from app.database import SessionLocal
from app.models import Subject, StudyUnit, MCQQuestion

BASE = Path(__file__).resolve().parents[3] / 'docs/content-intake/2026-12-02'
SOURCE = Path('C:/Users/hp/.codex/attachments/db450de1-5703-4302-8e51-f6ba3d3dcee8/Pasted text.txt')


def main():
    raw = SOURCE.read_bytes()
    original = json.loads(re.search(r'```json\s*(.*?)```',raw.decode('utf-8-sig'),re.S).group(1))
    draft = copy.deepcopy(original)
    rows = {int(r['id'].split('Q')[-1]):r for r in draft['items']}
    changes = []
    def edit(n,k,v):
        old = rows[n][k]
        if old != v:
            changes.append(dict(id=rows[n]['id'],field=k,before=old,after=v))
            rows[n][k] = v
    def entry(n,k,i,v):
        values = rows[n][k].copy(); values[i] = v; edit(n,k,values)

    edit(146,'foundation_to_review','Vestibular folds lie above the true vocal folds and chiefly protect the airway. True folds normally generate voiced speech; vestibular folds can participate in some specialized or abnormal phonation.')
    entry(147,'option_explanations',3,'The median cricothyroid ligament lies between the thyroid and cricoid cartilages. This anatomical landmark does not establish an avascular or universally safe procedural entry point.')
    edit(149,'stem','At a typical lung root, how do the pulmonary veins and main bronchus relate to the other major hilar structures?')
    entry(149,'options',2,'The superior pulmonary vein is generally anterior, the inferior pulmonary vein is lowest, and bronchial structures are posterior; pulmonary artery relationships differ between sides')
    entry(149,'option_explanations',2,'Do not combine anterior and inferior into one position for every vein. The superior pulmonary vein is generally anterior and the inferior vein is lowest. The right pulmonary artery lies anterior to the bronchus, while the left pulmonary artery lies superior to it.')
    edit(149,'foundation_to_review','Distinguish the anterior superior pulmonary vein from the low inferior pulmonary vein. Right pulmonary artery: anterior to bronchus; left pulmonary artery: superior to bronchus. Hilum and root are related but not identical terms.')
    edit(151,'stem','Where does the main intercostal neurovascular bundle lie, and what is its usual superior-to-inferior order?')
    entry(151,'options',0,'In the costal groove along the inferior border of the rib above, between internal and innermost intercostal muscles; vein, artery, nerve')
    entry(151,'option_explanations',0,'The main bundle follows the inferior rib margin in VAN order. Collateral branches and anatomical variation mean that the upper border of the next rib is not a guaranteed vessel-free corridor.')
    edit(151,'foundation_to_review','Main bundle: inferior rib groove, vein-artery-nerve from superior to inferior. This is anatomical identification, not a standalone instruction for thoracic puncture.')
    entry(152,'options',3,'Caval opening at about T8 (IVC, central tendon); esophageal hiatus at about T10 (esophagus and vagal trunks); aortic hiatus at about T12 (aorta and thoracic duct)')
    entry(152,'option_explanations',3,'T8, T10 and T12 are conventional approximate levels for caval, esophageal and aortic passage respectively. The azygos vein may pass through the aortic hiatus or another route, so it should not be presented as invariant.')
    edit(152,'foundation_to_review','Approximate diaphragm levels: caval T8, esophageal T10, aortic T12. Position and accessory transmitted structures vary.')
    entry(154,'option_explanations',0,'The tunica vaginalis is a serous covering derived from the processus vaginalis; it does not completely cover the posterior testicular attachment. The deeper tunica albuginea is a fibrous capsule with inward septa. Lobule counts vary.')
    entry(162,'options',0,'Supported by fibrous suspensory ligaments; branching lactiferous ducts convey milk toward nipple openings; most lymph drains toward axillary nodes')
    entry(162,'option_explanations',0,'Suspensory connective tissue supports the breast, and branching ducts carry milk toward the nipple. Duct number and pattern vary; fixed expanded lactiferous sinuses are not consistently supported by ultrasound anatomy. Axillary nodes receive most drainage, with additional routes including parasternal nodes.')
    edit(162,'foundation_to_review','Breast anatomy: suspensory connective tissue, branching glandular ducts and regional lymphatic drainage. Avoid presenting fixed duct counts or sac-like lactiferous sinuses as universal findings.')
    entry(163,'option_explanations',3,'Portal vessels convey hypothalamic signals to the glandular anterior pituitary. Hypothalamic axons descend to the posterior pituitary, where terminals release ADH and oxytocin; resident pituicytes support them. Pituicytes do not descend from hypothalamic nuclei as axons do.')
    edit(165,'stem','Thyroid follicles contain extracellular colloid associated with thyroid-hormone storage. Which description correctly identifies the follicles and the two endocrine cell populations?')
    entry(170,'option_explanations',2,'Spermatogonia divide mitotically and give rise to primary spermatocytes, which enter meiosis. Sertoli cells are somatic support cells, not sperm precursors; the tunica albuginea is connective tissue.')
    for n in (151,162): rows[n]['quality_flags'].append('clinical_claim_revised')
    checked = [
        ('B7-S17','22-2-the-lungs','22.2 The Lungs',[148,149,150]),
        ('B7-S18','17-3-the-pituitary-gland-and-hypothalamus','17.3 Pituitary and Hypothalamus',[163]),
        ('B7-S19','17-6-the-adrenal-glands','17.6 The Adrenal Glands',[166,167]),
    ]
    for sid,slug,title,numbers in checked:
        url = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/' + slug
        draft['sources'].append(dict(source_id=sid,url=url,title=title,locator=title,verification_status='verified',verified_on='2026-12-02',scope_note='Publisher page accessed; not exhaustive claim verification or independent academic approval.'))
        for n in numbers:
            rows[n]['source_url']=url;rows[n]['source_locator']=title;rows[n]['source_ids'].append(sid)
    for sid,url,title,n in [
        ('B7-S20','https://pmc.ncbi.nlm.nih.gov/articles/PMC1571528/','Ramsay et al.: Anatomy of the lactating human breast redefined with ultrasound imaging',162),
        ('B7-S21','https://www.brit-thoracic.org.uk/clinical-resources/clinical-statements/pleural-procedures/','BTS Clinical Statement on Pleural Procedures',151)]:
        draft['sources'].append(dict(source_id=sid,url=url,title=title,locator=None,verification_status='unverified',verified_on=None,scope_note='Search excerpt inspected; full-text verification pending. Supports removal of an overclaim, not clinical approval.'))
        rows[n]['source_ids'].append(sid)
    for row in rows.values():row['quality_flags'].extend(['lesson_depth_gap','independent_academic_review_pending'])
    draft['checkpoint']['blocked_items']=[dict(id=r['id'],reasons=r['quality_flags']) for r in rows.values()]
    prior=[json.loads((BASE/f'bsn-anatomy-batch-{n:03}/review-draft.json').read_text(encoding='utf-8')) for n in range(1,7)]
    items=draft['items'];allq=[q for d in prior for q in d['items']]+items
    norm=lambda s:' '.join(s.casefold().split())
    assert draft['format']=='prepvault-bsn-editorial-review-v1' and draft['curriculum_id']==prior[0]['curriculum_id']
    assert len(items)==draft['batch']['actual_item_count']==25
    assert [q['id'] for q in items]==[f'LOCAL-UHS-006__Q{n:06}' for n in range(146,171)]
    assert draft['batch']['previous_last_id']==prior[-1]['items'][-1]['id']
    assert draft['batch']['next_id']==draft['checkpoint']['next_item_id']=='LOCAL-UHS-006__Q000171'
    assert len({q['id'] for q in allq})==len({norm(q['stem']) for q in allq})==170
    sources={s['source_id'] for s in draft['sources']}
    for q in items:
        assert q['course_code']=='LOCAL-UHS-006'
        assert len(q['options'])==len(set(q['options']))==len(q['option_explanations'])==4
        assert all(q['option_explanations']) and q['correct_option'] in ('A','B','C','D')
        assert set(q['source_ids'])<=sources
        assert q['publication_status']=='review_required' and q['independent_review_completed'] is False
    with SessionLocal() as db:
        subject=db.query(Subject).filter_by(curriculum_id=draft['curriculum_id'],code='LOCAL-UHS-006').one()
        lessons={u.title for u in db.query(StudyUnit).filter_by(subject_id=subject.id)}
        existing={norm(stem) for stem, in db.query(MCQQuestion.stem)}
        assert all(q['lesson_title'] is None or q['lesson_title'] in lessons for q in items)
        duplicates=[q['id'] for q in items if norm(q['stem']) in existing]
    audit=dict(date='2026-12-02',submission_sha256=hashlib.sha256(raw).hexdigest(),item_count=25,edited_items=len({c['id'] for c in changes}),changes=changes,mapped_count=sum(q['lesson_title'] is not None for q in items),combined_count=170,combined_missing_mapping_count=sum(q['lesson_title'] is None for q in allq),exact_existing_stem_duplicates=duplicates,global_semantic_deduplication_verified=False,database_writes=0)
    out=BASE/'bsn-anatomy-batch-007';out.mkdir(exist_ok=True)
    (out/'submission.txt').write_bytes(raw)
    for name,data in [('submitted.json',original),('review-draft.json',draft),('audit.json',audit)]:
        (out/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({k:v for k,v in audit.items() if k!='changes'}))

if __name__=='__main__':main()
