"""Editorial staging of batch 9; does not execute submitted code or write DB rows."""
import sys as _sys; _sys.path[:0] = [str(__import__("pathlib").Path(__file__).resolve().parents[2]), str(__import__("pathlib").Path(__file__).resolve().parent)]
import copy
import hashlib
import json
import re
from pathlib import Path
from app.database import SessionLocal
from app.models import Subject, StudyUnit, MCQQuestion

BASE = Path(__file__).resolve().parents[3] / 'docs/content-intake/2026-12-02'
SOURCE = Path('C:/Users/hp/.codex/attachments/4718e976-84eb-446c-9707-e35eb25ada2d/Pasted text.txt')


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

    # Reconcile the generator's incomplete history against the preserved local ledger.
    metadata_changes=[]
    def meta(container,key,value):
        metadata_changes.append(dict(field=key,before=container[key],after=value))
        container[key]=value
    meta(draft['batch'],'previous_last_id','LOCAL-UHS-006__Q000195')
    meta(draft['checkpoint'],'subject_authored_drafts_total',220)
    meta(draft['checkpoint'],'remaining_outcomes',[v for v in draft['checkpoint']['remaining_outcomes'] if not v.startswith('Reconcile missing Batch 8')])
    edit(196,'foundation_to_review','The conventional transverse thoracic plane joins the sternal angle and T4-T5 disc. Tracheal bifurcation and aortic-arch relationships are approximate and can vary with respiration and position.')
    entry(196,'option_explanations',2,'The xiphisternal joint is conventionally near T9; it does not define the superior/inferior mediastinal boundary or the entire thoracic floor.')
    edit(197,'stem','Which set of structures belongs to the superior mediastinum as a region, rather than necessarily appearing together in a single transverse slice?')
    entry(202,'options',2,'External oblique (predominantly inferomedial), internal oblique (predominantly superomedial), transversus abdominis (predominantly transverse); midline linea alba')
    entry(202,'option_explanations',2,'These are the predominant fiber directions; regional fibers, especially inferior internal oblique fibers, differ. Their aponeuroses contribute to the linea alba, a relatively poorly vascularized midline raphe, not a guaranteed avascular structure.')
    edit(202,'foundation_to_review','Superficial to deep: external oblique, internal oblique, transversus abdominis. Fiber directions vary regionally; aponeuroses interlace at the linea alba.')
    edit(203,'stem','The arcuate line marks the lower limit of the posterior aponeurotic rectus sheath, at a variable level below the umbilicus. How does the usual sheath arrangement change below it?')
    entry(203,'option_explanations',3,'Between the costal margin and arcuate line, internal oblique splits around rectus, with external oblique anterior and transversus posterior. Below the arcuate line all three aponeuroses pass anteriorly; transversalis fascia and deeper extraperitoneal tissues remain posterior. The arrangement above the costal margin differs.')
    edit(203,'foundation_to_review','Distinguish three regions: above the costal margin, between costal margin and arcuate line, and below arcuate line. The last lacks a posterior aponeurotic sheath; its level is variable.')
    entry(205,'option_explanations',0,rows[205]['option_explanations'][0]+' The ilioinguinal nerve joins the canal through its wall, not through the deep ring; it is not a constituent of the spermatic cord.')
    edit(205,'foundation_to_review','Deep ring: transversalis fascia, lateral to inferior epigastric vessels. Superficial ring: external oblique aponeurosis. Ilioinguinal nerve enters through the canal wall. Indirect hernia is lateral to the vessels; direct is medial.')
    edit(207,'stem','Which set gives commonly taught approximate anterior trunk dermatome landmarks? These landmarks vary between maps and individuals and do not replace a standardized neurological examination.')
    edit(208,'stem','Which triad gives the commonly taught approximate digit landmarks for C6, C7 and C8 dermatomes?')
    entry(208,'option_explanations',1,'Typical teaching landmarks are C6 at the thumb, C7 at the middle finger and C8 at the little finger. Dermatome territories overlap and vary; a clockwise sequence is viewpoint-dependent and should not be used as an anatomical rule.')
    entry(209,'options',0,'L4: medial lower leg/medial malleolus; L5: dorsum of foot; S1: lateral foot; lower sacral dermatomes: perineal region, with S4-S5 at the perianal sensory test point')
    entry(209,'option_explanations',0,'These are approximate teaching landmarks. Distinguish the broader saddle region from the standardized S4-S5 perianal sensory point; S2-S4 pudendal nerve roots are not a complete skin-dermatome map.')
    edit(209,'foundation_to_review','Use approximate limb landmarks alongside a named dermatome map. For standardized sacral sensory assessment, distinguish the S4-S5 perianal point from the broader perineal region.')
    entry(210,'option_explanations',2,'Plexuses redistribute fibers from spinal segments into named peripheral nerves. Therefore a root territory differs from a peripheral nerve territory. Root contributions vary; the median nerve commonly includes C5-T1 contributions, while the ulnar nerve chiefly includes C8-T1. Most thoracic anterior rami retain a more segmental arrangement; T12 is subcostal, not intercostal.')
    edit(210,'foundation_to_review','Limb plexuses mix segmental fibers. Root and peripheral nerve maps differ and overlap; most thoracic rami have a more segmental distribution, with transition-level exceptions.')
    entry(212,'option_explanations',1,'CN II uses the optic canal. Olfactory nerve fibers pass from nasal olfactory mucosa through the cribriform plate to the olfactory bulb, not from the brain into the nasal cavity.')
    entry(213,'options',1,'CN VII and CN VIII traverse the internal acoustic meatus; CN VIII connects the inner ear with the brainstem, while the main facial motor trunk continues through the facial canal and exits at the stylomastoid foramen')
    entry(213,'option_explanations',0,'Both nerves traverse the internal acoustic meatus. CN VIII connects cochlear and vestibular structures to the brainstem and does not exit the stylomastoid foramen; it is not confined entirely to the temporal bone.')
    entry(213,'option_explanations',1,'The internal acoustic meatus carries CN VII and CN VIII. CN VIII conveys inner-ear sensory information toward the brainstem. The main facial motor trunk follows the facial canal to the stylomastoid foramen; other facial branches leave by other routes.')
    edit(213,'foundation_to_review','Internal acoustic meatus: CN VII and VIII. Stylomastoid foramen: main facial motor trunk. CN VIII links the inner ear and brainstem rather than remaining wholly inside the ear.')
    for k in ('option_explanations','foundation_to_review'):
        if k=='option_explanations':entry(216,k,0,rows[216][k][0].replace('oral cavity','lining oral mucosa'))
        else:edit(216,k,rows[216][k].replace('oral cavity','lining oral mucosa'))
    edit(219,'stem','Using appropriately stained cartilage sections, which comparison distinguishes hyaline, elastic and fibrocartilage? Elastic fibers are best highlighted with an elastic-tissue stain.')
    entry(219,'option_explanations',3,'Hyaline cartilage has a relatively glassy matrix; elastic cartilage contains an elastic-fiber network best demonstrated by a suitable stain. Fibrocartilage has prominent collagen bundles with chondrocytes in lacunae and generally lacks perichondrium. Staining and section quality affect visibility.')
    edit(219,'foundation_to_review','Compare matrix and cells, accounting for stain: hyaline glassy matrix; elastic cartilage elastic-fiber network; fibrocartilage prominent collagen bundles and lacunar chondrocytes. Do not expect dark elastic fibers on every routine H&E slide.')
    edit(220,'stem','Comparing a transverse peripheral nerve section with longitudinal sections of tendon and smooth muscle, which set of microscopic features supports identification?')
    entry(220,'option_explanations',2,'Transverse nerve sections show perineurial fascicles and nerve-fiber profiles; routine processing may leave pale myelin spaces. Longitudinal tendon shows collagen bundles and sparse flattened nuclei, whereas longitudinal smooth muscle shows cellular bundles with elongated central nuclei. In transverse smooth muscle, profiles and nuclei are rounder and not every cell profile contains a nucleus.')
    entry(220,'option_explanations',3,'Architecture, cell density, section direction and stain together aid identification; no single appearance guarantees identification in every preparation.')
    for source in draft['sources']:
        source['verification_status']='verified' if source['source_id']=='S24' else 'unverified'
        source['verified_on']='2026-12-02' if source['source_id']=='S24' else None
        source['scope_note']='Publisher skull page accessed; not exhaustive academic verification.' if source['source_id']=='S24' else 'Supplied source claim retained for follow-up; full source and every associated claim were not verified in this intake.'
    references=[
        ('B9-S28','https://asia-spinalinjury.org/expedited-isncsci-exam/','ASIA E-ISNCSCI','verified',[209]),
        ('B9-S29','https://histology.leeds.ac.uk/home/bone/cartilage_types/','University of Leeds cartilage types','unverified',[219]),
        ('B9-S30','https://anatomy.ttuhscep.edu/gastrointestinal_system/abdo_wall.html','Texas Tech abdominal wall laboratory','unverified',[203,205]),
        ('B9-S31','https://histology.oit.duke.edu/MoleculesCells/Review/Tissues%20Distinguishing%20Features.pdf','Duke distinguishing tissue features','unverified',[220])]
    for sid,url,title,status,numbers in references:
        draft['sources'].append(dict(source_id=sid,url=url,title=title,locator=None,verification_status=status,verified_on='2026-12-02' if status=='verified' else None,scope_note='Page opened; not academic approval.' if status=='verified' else 'Search excerpt inspected; full source verification pending.'))
        for n in numbers:rows[n]['source_ids'].append(sid)
    for n in (207,208,209,210):rows[n]['clinical_review_required']=True
    for n in (216,217,218,219,220):rows[n]['quality_flags'].append('concept_overlap_review_required')
    for row in rows.values():row['quality_flags'].extend(['lesson_depth_gap','independent_academic_review_pending'])
    draft['checkpoint']['blocked_items']=[dict(id=r['id'],reasons=r['quality_flags']) for r in rows.values()]
    prior=[json.loads((BASE/f'bsn-anatomy-batch-{n:03}/review-draft.json').read_text(encoding='utf-8')) for n in range(1,9)]
    items=draft['items'];allq=[q for d in prior for q in d['items']]+items
    norm=lambda s:' '.join(s.casefold().split())
    assert draft['format']=='prepvault-bsn-editorial-review-v1' and draft['curriculum_id']==prior[0]['curriculum_id']
    assert len(items)==draft['batch']['actual_item_count']==25
    assert [q['id'] for q in items]==[f'LOCAL-UHS-006__Q{n:06}' for n in range(196,221)]
    assert draft['batch']['previous_last_id']==prior[-1]['items'][-1]['id']
    assert draft['batch']['next_id']==draft['checkpoint']['next_item_id']=='LOCAL-UHS-006__Q000221'
    assert len({q['id'] for q in allq})==len({norm(q['stem']) for q in allq})==220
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
    audit=dict(date='2026-12-02',submission_sha256=hashlib.sha256(raw).hexdigest(),item_count=25,edited_items=len({c['id'] for c in changes}),changes=changes,metadata_changes=metadata_changes,mapped_count=sum(q['lesson_title'] is not None for q in items),combined_count=220,combined_missing_mapping_count=sum(q['lesson_title'] is None for q in allq),exact_existing_stem_duplicates=duplicates,global_semantic_deduplication_verified=False,database_writes=0)
    out=BASE/'bsn-anatomy-batch-009';out.mkdir(exist_ok=True)
    (out/'submission.txt').write_bytes(raw)
    for name,data in [('submitted.json',original),('review-draft.json',draft),('audit.json',audit)]:
        (out/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({k:v for k,v in audit.items() if k!='changes'}))

if __name__=='__main__':main()
