"""Stage the supplied anatomy ZIP, with no code execution or database writes.

Run from backend: python prepare_bsn_anatomy_bulk.py
Original archive members are retained separately from editorial working copies.
"""
import sys as _sys; _sys.path[:0] = [str(__import__("pathlib").Path(__file__).resolve().parents[2]), str(__import__("pathlib").Path(__file__).resolve().parent)]
import copy
import hashlib
import json
import re
import zipfile
from pathlib import Path, PurePosixPath
from app.database import SessionLocal
from app.models import Subject, StudyUnit, MCQQuestion

BASE = Path(__file__).resolve().parents[3] / 'docs/content-intake/2026-12-02'
ZIP = Path('D:/Downloads/prepvault_bsn_LOCAL-UHS-006_Q000221-Q000270_package_v1.zip')
OUT = BASE / 'bsn-anatomy-package-221-270'

def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')

def main():
    with zipfile.ZipFile(ZIP) as archive:
        infos=archive.infolist()
        assert len({i.filename for i in infos}) == len(infos)
        assert sum(i.file_size for i in infos) < 10_000_000
        for info in infos:
            p=PurePosixPath(info.filename)
            assert not p.is_absolute() and '..' not in p.parts and '\\' not in info.filename and ':' not in info.filename
            assert p.suffix in ('.json','.md') and not info.is_dir()
        members={i.filename:archive.read(i) for i in infos}
    originals={n:json.loads(v) for n,v in members.items() if n.endswith('.json')}
    registry=copy.deepcopy(originals['sources/source_registry.json'])
    sources={s['source_id']:s for s in registry['sources']}
    assert len(sources)==len(registry['sources'])==46
    # These identifiers are scoped only to this package, never merged by ID alone.
    for source in sources.values():
        source['submitted_verification_status']=source['verification_status']
        source['verification_status']='unverified';source['verified_on']=None
        source['scope_note']='Generator claim preserved in originals; independent claim verification pending.'
    sources['S43'].update(verification_status='verified',verified_on='2026-12-02',scope_note='Publisher section accessed; not exhaustive claim verification or academic approval.')
    registry['note']='Source IDs are package-local. Do not apply this registry to previous batches or the old Python fragment by ID alone.'
    batches=[copy.deepcopy(originals[n]) for n in sorted(originals) if n.startswith('questions/')]
    items=[q for b in batches for q in b['items']]
    rows={int(q['id'].split('Q')[-1]):q for q in items}
    assert list(rows)==list(range(221,271)) and len(items)==50
    changes=[]
    def edit(n,k,value):
        old=rows[n][k]
        if old!=value:
            changes.append(dict(id=rows[n]['id'],field=k,before=old,after=value));rows[n][k]=value
    def answer(n,text,feedback):
        index=ord(rows[n]['correct_option'])-65
        for key,value in [('options',text),('option_explanations',feedback)]:
            values=rows[n][key].copy();values[index]=value;edit(n,key,values)
    edit(232,'stem',rows[232]['stem'].replace('cleanly separate','predominantly organize'))
    edit(236,'stem',rows[236]['stem'].replace('bifurcation near the knee','division into terminal components'))
    answer(236,rows[236]['options'][3].replace('divides near the superior popliteal fossa','divides at a variable level, commonly near the upper popliteal fossa'),'The sciatic nerve usually exits below piriformis and supplies the posterior thigh. Tibial and common fibular components may separate at different levels, including higher in the pelvis or thigh.')
    edit(236,'foundation_to_review','Sciatic nerve: L4-S3, usually below piriformis, posterior thigh supply, tibial/common fibular division at a variable level.')
    answer(239,rows[239]['options'][2].replace('scant Brunner glands or Peyer patches','no Brunner glands and less prominent aggregated lymphoid tissue'),'Brunner glands characterize duodenal submucosa. Jejunum lacks Brunner glands; prominent aggregated lymphoid tissue favors ileum. Use several features together and account for section orientation.')
    edit(239,'foundation_to_review','Duodenum: submucosal Brunner glands. Jejunum: prominent folds and villi, no Brunner glands. Ileum: prominent Peyer patches; lymphoid tissue is not exclusive to ileum.')
    edit(240,'stem','Small-intestinal crypt stem cells produce lineages with different lifespans. Which pairing matches Paneth and microfold M cells with their locations and functions?')
    edit(249,'stem',rows[249]['stem'].replace('Both divisions of the autonomic nervous system use','Typical autonomic pathways use'))
    edit(249,'foundation_to_review',rows[249]['foundation_to_review']+' Fiber-length patterns are generalizations; the adrenal medulla is an exception to the ordinary two-neuron efferent chain.')
    edit(251,'stem',rows[251]['stem'].replace('thoracic/lumbar splanchnic nerves','abdominopelvic thoracic (greater, lesser, least) and lumbar splanchnic nerves'))
    edit(252,'stem',rows[252]['stem'].replace('composed of three major anatomical regions','including the thalamus, hypothalamus, epithalamus and subthalamus'))
    answer(252,'Thalamus relays most sensory information to cortex, with initial olfactory pathways bypassing it; hypothalamus regulates homeostasis; epithalamus includes pineal and habenular structures','The diencephalon also includes the subthalamus. Initial olfactory cortical input bypasses a thalamic relay, but later olfactory processing has thalamic connections.')
    edit(252,'foundation_to_review','Diencephalon includes thalamus, hypothalamus, epithalamus and subthalamus. Epithalamus includes pineal and habenular structures; avoid defining it solely by choroid plexus.')
    edit(258,'stem','Which description identifies the principal cellular blood-brain barrier and explains the specialized capillaries of circumventricular organs?')
    answer(258,'Brain endothelial tight junctions and regulated transport form the principal barrier, supported by basement membrane, pericytes and astrocytes; specialized circumventricular capillaries permit sensing or secretion','The endothelial barrier functions within a neurovascular unit. Pericytes and astrocytes support it; basement membrane thickness alone does not define it. Circumventricular organs have specialized local barriers and blood interfaces.')
    edit(258,'foundation_to_review','BBB: specialized endothelium with tight junctions and regulated transport, supported by pericytes, basement membrane and astrocytes. Circumventricular organs have specialized interfaces, not unrestricted access to the whole brain.')
    edit(259,'stem',rows[259]['stem'].replace('Supportive neuroglial cells outnumber neurons in nervous tissue and differ','Neuroglial populations vary by region and differ'))
    answer(262,'Intramembranous ossification forms bone directly in mesenchyme; endochondral ossification replaces a cartilage model. Many cranial vault regions are intramembranous, while long bones are predominantly endochondral','Some bones, including the clavicle and mandible, have contributions from both processes. Avoid treating a named bone as exclusively one pathway in every region.')
    edit(262,'foundation_to_review','Intramembranous: direct bone formation in mesenchyme. Endochondral: replacement of a cartilage template. Individual bones can have mixed developmental contributions.')
    answer(265,'Tracheal cartilage rings become bronchial plates and are absent in bronchioles; distal epithelium becomes lower, with fewer goblet cells and increasing club-cell prominence','In normal distal conducting airways, club cells become prominent and cilia persist into smaller airways. Goblet-cell distribution varies with level and disease; avoid claiming a universal protective cutoff or absence of all distal mucus.')
    edit(265,'foundation_to_review','Airway gradient: tracheal rings, bronchial plates, no bronchiolar cartilage; lower distal epithelium with club cells and variable ciliation. Pathology can alter goblet-cell distribution.')
    edit(269,'foundation_to_review',rows[269]['foundation_to_review']+' The JGA also includes extraglomerular mesangial cells; the two listed populations are not an exhaustive inventory.')
    overlaps={231:[181],235:[182],236:[182],246:[175],247:[179],248:[176],249:[183,184],252:[171],253:[172],254:[173],255:[174],259:[187],260:[193],261:[194]}
    mapping=copy.deepcopy(originals['lessons/lesson_mapping.json'])
    links={}
    for lesson in mapping['lessons']:
        assert lesson['filename'] in members and set(lesson['source_ids'])<=sources.keys()
        assert lesson['publication_status']=='review_required' and lesson['independent_review_completed'] is False
        for qid in lesson['covered_question_ids']:
            assert qid not in links;links[qid]=lesson['lesson_id']
        lesson['intake_status']='draft_link_validated_content_review_pending'
    assert set(links)=={q['id'] for q in items}
    prior=[q for n in range(1,10) for q in json.loads((BASE/f'bsn-anatomy-batch-{n:03}/review-draft.json').read_text(encoding='utf-8'))['items']]
    norm=lambda s:' '.join(s.casefold().split())
    assert len({q['id'] for q in prior+items})==270
    exact=[q['id'] for q in items if norm(q['stem']) in {norm(p['stem']) for p in prior}]
    assert len({norm(q['stem']) for q in items})==50
    with SessionLocal() as db:
        subject=db.query(Subject).filter_by(curriculum_id='UHS_BSN_COMPASS_2025',code='LOCAL-UHS-006').one()
        lessons={u.title for u in db.query(StudyUnit).filter_by(subject_id=subject.id)}
        existing={norm(s) for s, in db.query(MCQQuestion.stem)}
    for q in items:
        assert len(q['options'])==len(set(q['options']))==len(q['option_explanations'])==4
        assert q['correct_option'] in 'ABCD' and len(q['correct_option'])==1 and all(q['option_explanations'])
        assert q['publication_status']=='review_required' and q['independent_review_completed'] is False
        assert set(q['source_ids'])<=sources.keys()
        assert q['lesson_title'] is None or q['lesson_title'] in lessons
        q['proposed_lesson_id']=links[q['id']]
        q['quality_flags']=list(dict.fromkeys(q['quality_flags']+['independent_academic_review_pending','proposed_lesson_not_live','claim_verification_pending']))
        n=int(q['id'].split('Q')[-1])
        if n in overlaps:
            q['quality_flags'].append('concept_overlap_review_required')
            q['related_prior_question_ids']=[f'LOCAL-UHS-006__Q{i:06}' for i in overlaps[n]]
    OUT.mkdir(exist_ok=True)
    (OUT/'original.zip').write_bytes(ZIP.read_bytes())
    for name,data in members.items():
        p=OUT/'original'/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data)
    write(OUT/'review/source_registry.json',registry)
    write(OUT/'review/lesson_mapping.json',mapping)
    lesson_notes={
        'L01':'Anatomical relationships do not establish a safe puncture or biopsy corridor. Axillary lymph can bypass central nodes. Sciatic division level varies. The nerve to vastus medialis has a variable relationship to the canal and its fascial compartments.',
        'L02':'T12 is subcostal, not intercostal. Plexus roots, terminal division levels and injury patterns vary. Clinical cases are teaching examples, not sufficient grounds for diagnosis.',
        'L03':'Normal jejunum lacks Brunner glands. Enterocyte turnover does not describe the lifespan of every epithelial lineage; Paneth cells are longer-lived. Histology identification requires multiple features and appropriate section orientation.',
        'L04':'The ordinary two-neuron autonomic model has an adrenal-medulla exception. Fiber lengths are typical patterns. CN XI has spinal origins; cranial nerves do not all arise only from forebrain/brainstem. Abdominopelvic splanchnics must be distinguished from cardiopulmonary splanchnic nerves.',
        'L05':'Diencephalon includes subthalamus as well as thalamus, hypothalamus and epithalamus. The BBB is principally specialized endothelium supported by pericytes, astrocytes and basement membrane. Language and clinical localization examples simplify distributed networks.',
        'L06':'Clavicle and mandible have mixed developmental contributions. Animal lineage-tracing studies show that some hypertrophic chondrocytes contribute to bone-cell lineages; universal claims that all must die are incorrect. The JGA also includes extraglomerular mesangial cells. Distinguish Kupffer macrophages from hepatic stellate cells. Lymphatic anchoring fibers should not be reduced to an unverified collagen-only composition.'}
    lesson_changes=[]
    for lesson in mapping['lessons']:
        name=lesson['filename'];text=members[name].decode('utf-8');before=text
        short=Path(name).name[:3]
        text=re.sub(r'\(verified 2026-12-02\)', '(generator verification claim; independent verification pending)',text)
        text=text.replace('Depth and fascial sheaths create clinical safety zones.','Depth and fascial sheaths explain anatomical relationships and procedural risk.')
        text=text.replace('All three peripheral inflow groups converge sequentially into **central** nodes and finally into **apical** nodes at the axillary apex.','Many peripheral groups drain through central to apical nodes, but direct and alternative lymphatic routes also occur.')
        text=text.replace('scant Brunner glands / Peyer patches','no Brunner glands; less prominent aggregated lymphoid tissue')
        text=text.replace('Thick continuous **basement membrane (basal lamina)**','Continuous **basement membrane (basal lamina)** with associated **pericytes**')
        text=text.replace('thick basal lamina + astrocyte feet','basal lamina + pericytes + astrocyte support')
        text=re.sub(r'\*\(Crucial: chondrocytes do NOT transform.*?\)\*','The classical replacement model is simplified: some hypertrophic chondrocytes contribute to bone-cell lineages in animal lineage-tracing studies.',text)
        text=re.sub(r'^\*   \*\*Mistake 2 .*chondrocytes turn into bone cells.*$', '*   **Growth-plate caution:** Do not teach an absolute prohibition on chondrocyte contribution to bone-cell lineages; experimental lineage tracing demonstrates such contributions.',text,flags=re.M)
        text='> Editorial draft; not published. Source and academic review remain pending.\n> '+lesson_notes[short]+'\n\n'+text
        p=OUT/'review'/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(text,encoding='utf-8')
        lesson_changes.append(dict(file=name,before_sha256=hashlib.sha256(before.encode()).hexdigest(),after_sha256=hashlib.sha256(text.encode()).hexdigest(),review_note=lesson_notes[short]))
    write(OUT/'lesson-audit.json',lesson_changes)
    for b in batches:
        n=b['batch']['batch_number'];assert n in (10,11)
        assert len(b['items'])==b['batch']['actual_item_count']==25
        assert b['batch']['previous_last_id']==f'LOCAL-UHS-006__Q{220 if n==10 else 245:06}'
        b['sources']=[copy.deepcopy(sources[s['source_id']]) for s in b['sources']]
        b['checkpoint']['subject_authored_drafts_total']=245 if n==10 else 270
        b['checkpoint']['global_deduplication_verified']=False
        b['checkpoint']['blocked_items']=[dict(id=q['id'],reasons=q['quality_flags']) for q in b['items']]
        folder=BASE/f'bsn-anatomy-batch-{n:03}'
        source_name=next(k for k in originals if k.startswith('questions/') and originals[k]['batch']['batch_number']==n)
        write(folder/'submitted.json',originals[source_name]);write(folder/'review-draft.json',b)
        write(folder/'audit.json',dict(item_count=25,edited_items=len({c['id'] for c in changes if c['id'] in {q['id'] for q in b['items']}}),changes=[c for c in changes if c['id'] in {q['id'] for q in b['items']}],mapped_count=sum(q['lesson_title'] is not None for q in b['items']),database_writes=0,source_package=str(OUT)))
    audit=dict(question_count=50,lesson_count=6,total_drafts=270,edited_items=len({c['id'] for c in changes}),changes=changes,existing_catalog_mappings=sum(q['lesson_title'] is not None for q in items),proposed_lesson_links=len(links),total_missing_live_mapping=sum(q['lesson_title'] is None for q in prior+items),exact_prior_stem_duplicates=exact,exact_database_stem_duplicates=[q['id'] for q in items if norm(q['stem']) in existing],concept_overlap_candidates=overlaps,global_semantic_deduplication_verified=False,archive_sha256=hashlib.sha256(ZIP.read_bytes()).hexdigest(),member_sha256={k:hashlib.sha256(v).hexdigest() for k,v in members.items()},database_writes=0)
    write(OUT/'audit.json',audit)
    print(json.dumps({k:v for k,v in audit.items() if k not in ['changes','member_sha256','concept_overlap_candidates']}))

if __name__=='__main__':main()
