"""Reproducible file-only lesson intake; originals preserved, no database writes."""
import sys as _sys; _sys.path[:0] = [str(__import__("pathlib").Path(__file__).resolve().parents[2]), str(__import__("pathlib").Path(__file__).resolve().parent)]
import copy
import hashlib
import json
import re
import zipfile
from pathlib import Path, PurePosixPath
from prepare_bsn_anatomy_bulk import BASE, write

SOURCE=Path('D:/Downloads/prepvault_bsn_LOCAL-UHS-006_lessons_B1-B9_package_v2.zip')
OUT=BASE/'bsn-anatomy-lessons-v2'

def main():
    with zipfile.ZipFile(SOURCE) as z:
        infos=z.infolist()
        assert len({i.filename for i in infos})==len(infos)
        assert sum(i.file_size for i in infos)<10_000_000
        for i in infos:
            p=PurePosixPath(i.filename)
            assert not p.is_absolute() and '..' not in p.parts and ':' not in i.filename and '\\' not in i.filename
            assert p.suffix in ('.md','.json') and not i.is_dir()
        members={i.filename:z.read(i) for i in infos}
    mapping=json.loads(members['lessons/lesson_mapping.json'])
    registry=json.loads(members['sources/source_registry.json'])
    source_ids={s['source_id'] for s in registry['sources']}
    assert len(source_ids)==len(registry['sources'])==46
    questions={q['id']:q for n in range(1,12) for q in json.loads((BASE/f'bsn-anatomy-batch-{n:03}/review-draft.json').read_text(encoding='utf-8'))['items']}
    supplied={}
    for lesson in mapping['lessons']:
        assert lesson['filename'] in members and set(lesson['source_ids'])<=source_ids
        assert lesson['publication_status']=='review_required' and lesson['independent_review_completed'] is False
        assert lesson['covered_questions_count']==len(lesson['covered_question_ids'])
        for qid in lesson['covered_question_ids']:
            assert qid in questions and qid not in supplied;supplied[qid]=lesson['lesson_id']
    assert len(supplied)==195
    assert set(supplied)=={f'LOCAL-UHS-006__Q{i:06}' for i in list(range(1,171))+list(range(196,221))}
    edits=[]
    # Replace entire affected lines, including repeated summary-table claims.
    rules={
        'L07':[
            ('Contains ONLY the central nervous system','* **Dorsal cavity:** cranial cavity and vertebral canal contain the CNS and associated meninges, fluid, vessels and nerve roots.'),
            ('dorsal cavity contains ONLY','* **Cavity classification:** a posterior entry wound can enter the thoracic cavity; dorsal cavity refers to the cranial and vertebral compartments, not all structures behind the body.'),
            ('*Above the arcuate line:*','   * Between the costal margin and arcuate line, internal oblique splits around rectus. The arrangement above the costal margin differs.'),
            ('**Contents:**','   * **Contents:** spermatic cord or uterine round ligament, with the ilioinguinal nerve joining through the canal wall rather than the deep ring.')],
        'L08':[
            ('*Three Cartilage Slides:*','   * **Cartilage:** hyaline matrix appears glassy; elastic fibers are best shown with an appropriate elastic stain; fibrocartilage has conspicuous collagen bundles and lacunar chondrocytes.'),
            ('moist esophagus/oral/vaginal','   * Nonkeratinized stratified squamous epithelium lines esophagus, vagina and lining oral mucosa; oral masticatory mucosa may be keratinized.')],
        'L09':[
            ('*Sole movable adult skull joint:*','   * **TMJ:** the major freely movable jaw articulation; middle-ear ossicular joints are exceptions to the simplified only-movable-skull-joint claim.'),
            ('**Coxal Bone:**','   * **Coxal bone:** ilium, ischium and pubis unite at the acetabulum. Pelvic shape and subpubic angle vary; sex-associated averages are not absolute cutoffs.'),
            ('**Sternocleidomastoid (SCM):**','2. **SCM:** unilateral contraction produces ipsilateral lateral flexion and contralateral rotation. Bilateral action depends on head position and includes lower cervical flexion with upper cervical extension.'),
            ('**Ventilation Muscles:**','3. **Ventilation:** diaphragm and external intercostals assist inspiration. Interosseous internal intercostals assist forced expiration; interchondral portions can elevate ribs.'),
            ('**Deltoid IM Zone:**','   * **Deltoid anatomy:** the axillary nerve and nearby bursa make individual anatomy and clinical technique important; fixed surface distances do not guarantee safe injection.'),
            ('**Ventrogluteal IM Site:**','   * **Gluteal anatomy:** distinguish gluteal muscles, sciatic nerve and superior gluteal structures. This lesson does not prescribe an injection technique.'),
            ('**Thigh Compartments:**','5. **Thigh:** quadriceps extend the knee; rectus femoris also flexes the hip. Most hamstrings extend the hip and flex the knee; the short head of biceps femoris does not cross the hip.')],
        'L10':[
            ('*external carotid stays outside the cranium*','   * **Cerebral supply:** internal carotid and vertebrobasilar systems supply the brain. External carotid branches can enter the cranium, including the middle meningeal artery.')],
        'L11':[
            ('**Pulmonary Hilum (Typical','   * **Lung root:** superior pulmonary vein is generally anterior, inferior vein lowest. Right pulmonary artery lies anterior to bronchus; left pulmonary artery lies superior to it.'),
            ('**Intercostal Neurovascular Safety Rule:**','3. **Intercostal bundle:** main vein, artery and nerve follow the inferior rib groove. Collateral branches and variation mean neither rib border guarantees a vessel-free procedural corridor.'),
            ('**`T12` Aortic hiatus**','       - **Approximate T12:** aorta and thoracic duct pass through the aortic hiatus; azygos passage varies.'),
            ('safest procedural corridor','* Rib-border anatomy alone does not establish a safe puncture site.'),
            ('safe corridor =','| **Pleura and diaphragm** | Main intercostal bundle follows inferior rib groove; collateral vessels vary. Diaphragm levels T8/T10/T12 are approximate. |')],
        'L12':[
            ('visceral painless above','| **Anal canal** | Sensory and venous territories differ across the pectinate line; visceral tissue is not insensitive to every form of pain. |')],
        'L13':[
            ('**Three Physiological Ureteral Narrowings','1. **Ureteral landmarks (superior to inferior):** These are conventional anatomical landmarks, not three universally established peaks of stone impaction.'),
            ('**Internal urethral sphincter:**','   * **Bladder-neck smooth muscle:** the discrete internal-sphincter description chiefly applies to male anatomy; female continence anatomy differs.'),
            ('**External urethral sphincter:**','   * **External urethral sphincter complex:** striated muscle with sex-specific organization; avoid treating the older urogenital-diaphragm model as a complete description.'),
            ('**Male:** Long','   * **Male urethra:** often described as prostatic, membranous and spongy; four-part schemes also distinguish an intramural/preprostatic region.'),
            ('**Mammary gland:**','   * **Breast:** supported by fibrous ligaments, with branching ducts and variable lobular anatomy. Most lymph drains toward axillary nodes, with additional routes including parasternal nodes.')],
        'L15':[
            ('*Adult Termination:*','   * **Adult cord:** conus usually near L1-L2, with individual variation. Lower lumbar CSF access depends on clinical assessment and technique, not an anatomical guarantee of safety.'),
            ('**Lower Limb & Perineum:**','   * **Approximate sensory landmarks:** L4 medial malleolus, L5 dorsum of foot, S1 lateral foot. Distinguish the broader saddle region from the standardized S4-S5 perianal sensory point.'),
            ('**CN VIII** terminates completely','    1. CN VIII connects the inner-ear sensory apparatus to the brainstem through the internal acoustic meatus; it is not confined to the inner ear.'),
            ('spares hearing completely','    2. An isolated facial motor-trunk lesion at the stylomastoid foramen affects facial movement; injury extent determines whether other structures are also involved.'),
            ('Thinking foramen spinosum carries a cranial nerve','* **Foramen spinosum:** carries middle meningeal vessels and the recurrent meningeal branch of V3; it does not carry a major cranial-nerve trunk.')]
    }
    OUT.mkdir(exist_ok=True);(OUT/'original.zip').write_bytes(SOURCE.read_bytes())
    for name,data in members.items():
        p=OUT/'original'/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data)
    for lesson in mapping['lessons']:
        name=lesson['filename'];short=Path(name).name[:3];text=members[name].decode('utf-8')
        lines=[]
        for line in text.splitlines():
            new=line
            for needle,replacement in rules.get(short,[]):
                if needle in new:new=replacement;break
            new=new.replace('CN VIII ends inside inner ear','CN VIII connects inner ear and brainstem')
            new=new.replace('Shoulder & Safe IM Sites','Shoulder and Gluteal Anatomical Relationships')
            new=new.replace('(verified 2026-12-02)','(generator verification claim; independently unverified)')
            if new!=line:edits.append(dict(file=name,before=line,after=new))
            lines.append(new)
        text='\n'.join(lines)+'\n'
        replacements={
            'selecting safe **deltoid** and **ventrogluteal** intramuscular injection zones':'understanding deltoid and gluteal anatomical relationships',
            'allowing safe thoracic wall navigation':'explaining thoracic procedural risk',
            '(safe rationale for L3–L4/L4–L5 lumbar puncture)':'(clinical access requires individual assessment)',
            'S2–S4 perineum':'lower sacral perineal territories; S4-S5 perianal test point',
            'Elastic (dark branching web)':'Elastic (fibers highlighted with a suitable stain)',
            '3 ureteral narrowings:':'conventional ureteral landmarks:',
            'only transversalis fascia remains posterior':'transversalis fascia and deeper extraperitoneal tissues remain posterior',
        }
        for old,new in replacements.items():
            if old in text:
                edits.append(dict(file=name,before=old,after=new));text=text.replace(old,new)
        if short in ('L09','L11'):
            number=2 if short=='L09' else 1
            pattern=rf'### Worked Example {number}:.*?(?=### Worked Example|\n---|\Z)'
            replacement=('### Worked Example 2: Comparing Gluteal Structures\n\nThe sciatic nerve usually passes below piriformis and deep to gluteus maximus. Gluteus medius and minimus occupy the lateral pelvis. Identify these relationships on a diagram; they do not establish an injection site without clinical assessment.\n\n' if short=='L09' else '### Worked Example 1: Intercostal Bundle and Pleural Recess\n\nThe main intercostal bundle follows the inferior groove of a rib. Collateral vessels and anatomical variation prevent assuming the opposite rib border is vessel-free. The costodiaphragmatic recess is a potential space between pleural reflections, not a fixed puncture target.\n\n')
            text,count=re.subn(pattern,lambda m:replacement,text,flags=re.S);assert count==1
            edits.append(dict(file=name,field=f'worked_example_{number}',after=replacement))
        text='> Editorial draft. Selected corrections applied; full academic and clinical review remains pending. Proposed question links do not establish complete outcome coverage.\n\n'+text
        p=OUT/'review'/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(text,encoding='utf-8')
        lesson['intake_status']='draft_links_validated_academic_review_pending'
        lesson['clinical_review_required']=True
    for source in registry['sources']:
        source['submitted_verification_status']=source['verification_status']
        source.update(verification_status='unverified',verified_on=None,scope_note='Package-local reference. Generator access claims do not establish independent verification or valid mappings to earlier source registries.')
    write(OUT/'review/source_registry.json',registry)
    write(OUT/'review/lesson_mapping.json',mapping)
    # Local Batch 8 is available: add topic-level candidates, with explicit depth flags.
    candidates={**dict.fromkeys(range(171,175),'L05'),**dict.fromkeys(range(175,180),'L04'),**dict.fromkeys(range(180,183),'L02'),**dict.fromkeys(range(183,186),'L04'),186:'L08',187:'L05',188:'L08',189:'L08',190:'L08',191:'L08',192:'L06',193:'L06',194:'L06',195:'L08'}
    v1=BASE/'bsn-anatomy-package-221-270'
    first=json.loads((v1/'review/lesson_mapping.json').read_text(encoding='utf-8'))
    all_lessons={l['lesson_id']:{'path':str(v1/'review'/l['filename']),'source_namespace':'package-v1'} for l in first['lessons']}
    all_lessons.update({l['lesson_id']:{'path':str(OUT/'review'/l['filename']),'source_namespace':'package-v2'} for l in mapping['lessons']})
    links=[dict(question_id=q,lesson_id=l,status='supplied_topic_link_content_depth_unverified') for q,l in supplied.items()]
    links += [dict(question_id=q,lesson_id=l['lesson_id'],status='supplied_topic_link_content_depth_unverified') for l in first['lessons'] for q in l['covered_question_ids']]
    for n,l in candidates.items():
        links.append(dict(question_id=f'LOCAL-UHS-006__Q{n:06}',lesson_id='LOCAL-UHS-006__'+l,status='local_topic_candidate_depth_review_required',question_objective=questions[f'LOCAL-UHS-006__Q{n:06}']['objective']))
    assert len(links)==len({l['question_id'] for l in links})==270
    assert all(l['lesson_id'] in all_lessons for l in links)
    assert all(Path(l['path']).is_file() for l in all_lessons.values())
    write(OUT/'review/combined-proposed-crosswalk.json',dict(format='prepvault-proposed-crosswalk-v1',publication_status='review_required',live_catalog_updated=False,lessons=all_lessons,links=sorted(links,key=lambda l:l['question_id'])))
    audit=dict(lesson_count=9,total_proposed_lessons=15,supplied_question_links=195,batch8_local_candidate_links=25,total_proposed_question_links=270,complete_teaching_coverage_verified=False,edited_lessons=len({e['file'] for e in edits}),line_changes=edits,archive_sha256=hashlib.sha256(SOURCE.read_bytes()).hexdigest(),member_sha256={n:hashlib.sha256(v).hexdigest() for n,v in members.items()},database_writes=0,next_question_id='LOCAL-UHS-006__Q000271',next_lesson_id='LOCAL-UHS-006__L16')
    write(OUT/'audit.json',audit)
    print(json.dumps({k:v for k,v in audit.items() if k not in ('line_changes','member_sha256')}))

if __name__=='__main__':main()
