"""Preserve batch 5 and stage editorial corrections without live imports."""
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
SOURCE = Path('C:/Users/hp/.codex/attachments/a4b8a035-8496-41e2-bdf8-2314d1cca3dd/Pasted text.txt')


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

    entry(97,'option_explanations',1,'Fontanelles are temporary fibrous gaps that narrow as adjacent skull bones grow. Their closure does not mean all adjacent sutures fuse in infancy; sutures continue to accommodate skull growth.')
    edit(98,'foundation_to_review','Among the standard 22 cranial and facial bones, the mandible moves at the paired temporomandibular joints. This simplified classification excludes middle-ear ossicles and does not mean every cranial-base articulation is a suture.')
    edit(103,'foundation_to_review','A disc has an outer annulus fibrosus and inner nucleus pulposus. Herniation may affect a nearby root; which root depends on spinal level and herniation location. Do not assume that every posterolateral herniation affects the exiting root.')
    entry(104,'option_explanations',2,'The fifth costal cartilage is lower on the sternal body. An intercostal space extends between adjacent ribs; it is not confined to the midclavicular line.')
    edit(106,'stem',rows[106]['stem'].replace('fuses tightly to the sacrum','articulates firmly with the sacrum'))
    entry(110,'options',3,'Ilium, ischium, and pubis; a generally broader, shallower pelvis with a wider outlet and subpubic angle')
    entry(110,'option_explanations',3,'Each hip bone combines ilium, ischium and pubis at the acetabulum. Female pelvic morphology is generally broader and shallower with a wider subpubic angle, but individual variation and overlap preclude using one angle cutoff as a universal rule.')
    edit(110,'foundation_to_review','Hip bone = ilium, ischium and pubis. Typical female pelvic morphology has a wider inlet, outlet and subpubic angle than typical male morphology, with substantial individual variation.')
    edit(112,'foundation_to_review','The tibia is the main weight-bearing leg bone and forms the medial malleolus. The lateral fibula bears a smaller share of load, provides muscle attachments and forms the lateral malleolus; it does not articulate with the femur.')
    entry(115,'option_explanations',3,'Isolated right sternocleidomastoid action is not purely midline flexion: it produces ipsilateral lateral flexion and contralateral rotation. Bilateral action depends on posture and can combine lower cervical flexion with upper cervical extension.')
    edit(115,'foundation_to_review','Unilateral sternocleidomastoid action produces ipsilateral lateral flexion and contralateral rotation. Bilateral action depends on head and neck position; it is not simply flexion at every cervical joint.')
    entry(116,'options',2,'Quiet inspiration: diaphragm and external intercostals; forced expiration: interosseous portions of internal intercostals and abdominal muscles')
    entry(116,'option_explanations',0,'The diaphragm is the principal inspiratory muscle. Abdominal muscles and the interosseous internal intercostals assist forced expiration; the interchondral portion of internal intercostals can assist inspiration.')
    entry(116,'option_explanations',2,'Diaphragm contraction enlarges the thorax during inspiration. Abdominal muscles and interosseous internal intercostals can assist active expiration. Internal intercostal function differs by portion, so the whole muscle group should not be classified as uniformly expiratory.')
    edit(116,'foundation_to_review','Quiet inspiration is active, chiefly through the diaphragm; quiet expiration is largely elastic recoil. Forced expiration recruits abdominal muscles and interosseous internal intercostals. Avoid an unqualified percentage or treating every internal intercostal portion identically.')
    edit(118,'stem','On an anatomy model of the deltoid region, which relationship explains why nearby structures must be considered during later supervised intramuscular-injection training?')
    entry(118,'options',3,'The subacromial bursa and shoulder capsule are near the upper deltoid region, while important nerves lie deep to or near the humerus')
    entry(118,'option_explanations',3,'The upper deltoid region is close to the bursa and shoulder capsule, and neurovascular structures lie nearby. A fixed distance below the acromion cannot guarantee safety across patients. This question identifies anatomy; actual site selection requires patient assessment, current local guidance and supervised clinical competency.')
    edit(118,'foundation_to_review','Deltoid attachments: lateral clavicle, acromion and scapular spine to humeral deltoid tuberosity. Nearby joint, bursal and neurovascular structures matter; a surface landmark alone does not certify an injection site as safe.')
    edit(119,'stem','On a lateral pelvic anatomy model, which set correctly identifies ventrogluteal surface landmarks, underlying muscles and the large nerve lying more posteriorly?')
    entry(119,'options',1,'Greater trochanter, anterior superior iliac spine and iliac crest; gluteus medius over gluteus minimus; sciatic nerve lies more posteriorly')
    entry(119,'option_explanations',1,'These landmarks orient the lateral gluteal region. Gluteus medius overlies minimus, while the sciatic nerve is more posterior. Superior gluteal neurovascular branches supply this region, so it is incorrect to label it free of those structures or automatically safe for injection.')
    edit(119,'foundation_to_review','The greater trochanter, ASIS and iliac crest orient the lateral gluteal region. Gluteus medius and minimus have their own neurovascular supply. Anatomical recognition does not replace supervised procedural training.')
    entry(120,'options',1,'Quadriceps extend the knee through the patella and patellar ligament; semitendinosus, semimembranosus and the long head of biceps femoris cross hip and knee, whereas the short head of biceps femoris crosses only the knee')
    entry(120,'option_explanations',1,'Quadriceps converge on the patella through the quadriceps tendon, with force transmitted to the tibial tuberosity through the patellar ligament. The long head of biceps femoris, semitendinosus and semimembranosus cross hip and knee; the femoral-origin short head of biceps femoris cannot extend the hip.')
    edit(120,'foundation_to_review','Quadriceps extend the knee; rectus femoris also flexes the hip. The short head of biceps femoris is an important exception to the two-joint posterior-thigh pattern: it crosses the knee but not the hip.')

    checked = [
        ('B5-S15','7-2-the-skull','7.2 The Skull',[96,98,99]),
        ('B5-S16','7-3-the-vertebral-column','7.3 The Vertebral Column',[100,101,102,103]),
        ('B5-S17','8-1-the-pectoral-girdle','8.1 The Pectoral Girdle',[106]),
        ('B5-S18','8-3-the-pelvic-girdle-and-pelvis','8.3 The Pelvic Girdle and Pelvis',[110]),
        ('B5-S19','8-4-bones-of-the-lower-limb','8.4 Bones of the Lower Limb',[111,112,113]),
        ('B5-S20','11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs','11.6 Pelvic Girdle and Lower Limb Muscles',[119,120]),
    ]
    for sid,slug,title,numbers in checked:
        url = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/' + slug
        draft['sources'].append(dict(source_id=sid,url=url,title=title,locator=title,verification_status='verified',verified_on='2026-12-02',scope_note='Publisher page accessed. This is not claim-by-claim approval or verification of official UHS outcomes.'))
        for n in numbers:
            rows[n]['source_url'] = url
            rows[n]['source_locator'] = title
            rows[n]['source_ids'].append(sid)
    draft['sources'].append(dict(source_id='B5-S21',url='https://www.rch.org.au/rchcpg/hospital_clinical_guideline_index/Intramuscular_Injections/',title='Royal Children\'s Hospital: Intramuscular Injections',locator='Introduction; Assessment',verification_status='verified',verified_on='2026-12-02',scope_note='Hospital guideline accessed to assess safety overclaims. Pediatric Australian context; not a UHS or Pakistan procedural standard.'))
    for n in (118,119):
        rows[n]['source_ids'].append('B5-S21')
        rows[n]['clinical_review_required'] = True
        rows[n]['quality_flags'].append('clinical_scope_revised_to_anatomy')
    for row in rows.values():
        row['quality_flags'].extend(['lesson_depth_gap','independent_academic_review_pending'])
    rows[103]['quality_flags'].append('concept_overlap_with_Q000024_requires_review')
    draft['checkpoint']['blocked_items'] = [dict(id=r['id'],reasons=r['quality_flags']) for r in rows.values()]
    draft['checkpoint']['remaining_outcomes'].insert(0,'Unit I remains incompletely audited; this musculoskeletal depth sample does not prove full outcome coverage.')
    prior = [json.loads((BASE/f'bsn-anatomy-batch-{n:03}/review-draft.json').read_text(encoding='utf-8')) for n in range(1,5)]
    items = draft['items']
    assert draft['format'] == 'prepvault-bsn-editorial-review-v1'
    assert draft['curriculum_id'] == prior[0]['curriculum_id']
    assert len(items) == draft['batch']['actual_item_count'] == 25
    assert [r['id'] for r in items] == [f'LOCAL-UHS-006__Q{n:06}' for n in range(96,121)]
    assert draft['batch']['previous_last_id'] == prior[-1]['items'][-1]['id']
    assert draft['batch']['next_id'] == draft['checkpoint']['next_item_id'] == 'LOCAL-UHS-006__Q000121'
    assert draft['checkpoint']['subject_authored_drafts_total'] == 120
    combined = [r for d in prior for r in d['items']] + items
    norm = lambda s: ' '.join(s.casefold().split())
    assert len({r['id'] for r in combined}) == len({norm(r['stem']) for r in combined}) == 120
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
                 exact_existing_stem_duplicates=duplicates,combined_count=120,
                 combined_missing_mapping_count=sum(r['lesson_title'] is None for r in combined),
                 global_semantic_deduplication_verified=False,database_writes=0,answer_key_letters_changed=False)
    out = BASE/'bsn-anatomy-batch-005'
    out.mkdir(parents=True,exist_ok=True)
    (out/'submission.txt').write_bytes(raw)
    for name,data in [('submitted.json',original),('review-draft.json',draft),('audit.json',audit)]:
        (out/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({k:v for k,v in audit.items() if k!='changes'}))


if __name__ == '__main__':
    main()
