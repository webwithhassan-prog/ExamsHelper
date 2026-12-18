"""Preserve and editorially stage batch 4. Application DB access is read-only."""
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
SOURCE = Path('C:/Users/hp/.codex/attachments/5d604a07-fe72-4c78-83f9-1fd87279fbe2/Pasted text.txt')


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

    def entry(n, field, index, value):
        values = rows[n][field].copy()
        values[index] = value
        edit(n, field, values)

    edit(71, 'stem', rows[71]['stem'].replace('crossing directly above it', 'normally located superior to it'))
    entry(71, 'option_explanations', 2, 'The pituitary occupies the hypophyseal fossa in the sphenoid sella turcica and connects to the hypothalamus by the infundibulum. The optic chiasm lies superiorly, with positional variation; an enlarging pituitary mass can affect crossing visual fibers.')
    entry(72, 'option_explanations', 1, 'In its usual position, the thyroid lies anterior and lateral to the upper trachea, rather than as the posterior spherical mass described.')
    entry(75, 'option_explanations', 0, 'Pancreatic islets are endocrine cell clusters among predominantly exocrine pancreatic tissue. The pineal gland is an unpaired structure projecting posteriorly from the epithalamus near the roof of the third ventricle.')
    entry(76, 'option_explanations', 0, 'The lateral sulcus separates the temporal lobe below from the frontal and parietal lobes above. The longitudinal fissure separates the cerebral hemispheres; neither substitutes for the central sulcus between frontal and parietal lobes.')
    edit(79, 'stem', 'Which sequence describes the conventional ventricular-to-dural-venous pathway of cerebrospinal fluid starting in the lateral ventricles?')
    entry(79, 'options', 0, rows[79]['options'][0] + ' → dural venous sinuses')
    entry(79, 'option_explanations', 3, 'This reverses the usual ventricular sequence and misplaces the aqueduct. The question asks specifically for the conventional route to dural venous sinuses; it does not claim that all CSF clearance occurs by that route.')
    entry(80, 'option_explanations', 2, 'In most adults, the conus medullaris lies around L1-L2. Below it, the lumbar cistern contains CSF and cauda equina roots within the dural sac, which extends approximately to S2. This explains the anatomical rationale for lower lumbar access, but level variation and procedural risks still require clinical assessment.')
    entry(80, 'option_explanations', 3, 'C7 is not the usual adult termination level of the spinal cord. Below the conus, the filum terminale is accompanied by cauda equina nerve roots rather than being the sole structure in the canal.')
    entry(81, 'option_explanations', 3, 'Spinal gray matter contains neuronal cell bodies, dendrites, synapses, axons and glia; it is not simply a collection of unmyelinated cell bodies. It forms the central H-shaped region, surrounded by white matter rich in myelinated axons. Dorsal roots carry sensory input and ventral roots carry motor output.')
    edit(82, 'foundation_to_review', 'The vagus (CN X) extends into the thorax and abdomen and carries parasympathetic and visceral sensory fibers. Its digestive distribution does not include the entire gastrointestinal tract.')
    entry(88, 'option_explanations', 0, 'Tight-junction proteins create a selective barrier between adjacent cells. Desmosomes anchor intermediate-filament networks through membrane adhesion complexes, resisting mechanical stress. Gap-junction channels permit regulated exchange of ions and small molecules. These junctions do not fuse the cells into one continuous cell.')
    entry(90, 'option_explanations', 1, 'Erythroblasts expel their nuclei during maturation. Enucleated reticulocytes normally enter blood and complete maturation there. Mature erythrocytes cannot divide; platelets are cytoplasmic fragments of megakaryocytes.')
    entry(90, 'option_explanations', 2, 'Blood contains formed elements suspended in plasma: erythrocytes, leukocytes and platelet fragments. White adipocytes have a dominant lipid droplet and a peripheral nucleus; routine processing commonly removes the lipid, leaving an apparently empty space. Circulating blood cells should not be called mesenchymal cells.')
    edit(91, 'stem', 'A compact-bone preparation shows osteons. Which description correctly identifies their lamellae, central canals and osteocyte connections, and the canals linking the vascular network?')
    entry(91, 'options', 1, 'Concentric lamellae surround a central canal; osteocytes occupy lacunae connected by canaliculi; perforating canals connect central canals with other vascular channels')
    entry(92, 'option_explanations', 0, 'Osteoblasts secrete osteoid, osteocytes maintain bone tissue, and osteoclasts resorb matrix. Typical thin trabeculae lack central-canal osteons; nutrients diffuse from nearby marrow capillaries through tissue fluid and the lacunocanalicular network. Canaliculi do not join directly to capillary lumens.')
    entry(93, 'options', 3, 'Mature cartilage is avascular, so nutrients reach chondrocytes by diffusion through matrix and direct vascular access for repair is limited')
    entry(93, 'option_explanations', 3, 'Avascularity limits direct vascular delivery and contributes to poor repair. Nutrients diffuse through the matrix, from surrounding tissues or synovial fluid at articular surfaces. Matrix properties and limited cell responses also matter; lack of nerves alone does not explain healing capacity.')
    entry(94, 'option_explanations', 2, 'Continuous capillaries have an unbroken endothelial lining, but permeability varies by organ: CNS endothelium has specialized barrier junctions. Fenestrated capillaries have endothelial pores, and discontinuous sinusoids have larger gaps. These are structural categories, not a uniform permeability ranking for every substance.')
    entry(94, 'option_explanations', 3, 'Capillaries lack the muscular tunica media and valves of larger vessels. Endothelium forms the wall, with basal-lamina structure varying by subtype; associated pericytes can also be present.')

    checked = [
        ('B4-S14','17-3-the-pituitary-gland-and-hypothalamus','17.3 The Pituitary Gland and Hypothalamus',[71]),
        ('B4-S15','13-2-the-central-nervous-system','13.2 The Central Nervous System',[76,77,80,81]),
        ('B4-S16','13-3-circulation-and-the-central-nervous-system','13.3 Circulation and the Central Nervous System',[78,79]),
        ('B4-S17','14-1-sensory-perception','14.1 Sensory Perception',[83,84,85]),
        ('B4-S18','4-2-epithelial-tissue','4.2 Epithelial Tissue',[87,88]),
        ('B4-S19','6-3-bone-structure','6.3 Bone Structure',[91,92]),
        ('B4-S20','20-1-structure-and-function-of-blood-vessels','20.1 Structure and Function of Blood Vessels',[94]),
    ]
    for sid,slug,title,numbers in checked:
        url = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/' + slug
        draft['sources'].append(dict(source_id=sid,url=url,title=title,locator=title,verification_status='verified',verified_on='2026-12-02',scope_note='Publisher page opened in editorial review. Access verified, not every item claim; independent academic review and official outcome alignment remain pending.'))
        for n in numbers:
            rows[n]['source_url'] = url
            rows[n]['source_locator'] = title
            rows[n]['source_ids'].append(sid)
    for row in rows.values():
        row['quality_flags'].extend(['lesson_depth_gap','independent_academic_review_pending'])
    draft['checkpoint']['blocked_items'] = [dict(id=r['id'],reasons=r['quality_flags']) for r in rows.values()]
    draft['checkpoint']['remaining_outcomes'].insert(0, 'All ten unit headings have only sampled draft coverage; full official outcome coverage has not been established.')

    prior = [json.loads((BASE/f'bsn-anatomy-batch-{n:03}/review-draft.json').read_text(encoding='utf-8')) for n in (1,2,3)]
    items = draft['items']
    assert draft['format'] == 'prepvault-bsn-editorial-review-v1'
    assert draft['curriculum_id'] == prior[0]['curriculum_id']
    assert len(items) == draft['batch']['actual_item_count'] == 25
    assert [r['id'] for r in items] == [f'LOCAL-UHS-006__Q{n:06}' for n in range(71,96)]
    assert draft['batch']['previous_last_id'] == prior[-1]['items'][-1]['id']
    assert draft['batch']['next_id'] == draft['checkpoint']['next_item_id'] == 'LOCAL-UHS-006__Q000096'
    assert draft['checkpoint']['subject_authored_drafts_total'] == 95
    combined = [r for d in prior for r in d['items']] + items
    norm = lambda s: ' '.join(s.casefold().split())
    assert len({r['id'] for r in combined}) == len({norm(r['stem']) for r in combined}) == 95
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
                 exact_existing_stem_duplicates=duplicates,combined_count=95,
                 combined_missing_mapping_count=sum(r['lesson_title'] is None for r in combined),
                 global_semantic_deduplication_verified=False,database_writes=0,answer_key_letters_changed=False)
    out = BASE/'bsn-anatomy-batch-004'
    out.mkdir(parents=True,exist_ok=True)
    (out/'submission.txt').write_bytes(raw)
    for name,data in [('submitted.json',original),('review-draft.json',draft),('audit.json',audit)]:
        (out/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({k:v for k,v in audit.items() if k!='changes'}))


if __name__ == '__main__':
    main()
