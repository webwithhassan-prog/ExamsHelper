"""Editorial staging of batch 8; does not execute submitted code or write DB rows."""
import sys as _sys; _sys.path[:0] = [str(__import__("pathlib").Path(__file__).resolve().parents[2]), str(__import__("pathlib").Path(__file__).resolve().parent)]
import copy
import hashlib
import json
import re
from pathlib import Path
from app.database import SessionLocal
from app.models import Subject, StudyUnit, MCQQuestion

BASE = Path(__file__).resolve().parents[3] / 'docs/content-intake/2026-12-02'
SOURCE = Path('C:/Users/hp/.codex/attachments/427547b6-7c7f-4b78-bfab-d042d7ce0358/Pasted text.txt')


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

    edit(175,'stem','In the standard functional classification of cranial nerves, which group consists of the three purely special-sensory nerves?')
    entry(178,'options',3,rows[178]['options'][3]+' (except palatoglossus, supplied through the vagus nerve)')
    entry(180,'options',2,'Anterior rami form the major cervical and limb plexuses; most thoracic anterior rami retain a segmental course as intercostal or subcostal nerves')
    entry(180,'option_explanations',0,'Posterior rami supply deep back muscles and dorsal skin rather than the major limb plexuses. Thoracic spinal nerves do not become the vagus nerve.')
    entry(180,'option_explanations',2,'Major limb plexuses arise from anterior rami. Most thoracic rami follow the body wall; T1 contributes to the brachial plexus and T12 can contribute to the lumbar plexus. Avoid treating the segmental pattern as an absolute absence of communications.')
    entry(180,'option_explanations',3,'The major plexuses do not form one continuous network involving every anterior and posterior ramus.')
    edit(180,'foundation_to_review','Major cervical and limb plexuses use anterior rami. Most thoracic anterior rami remain segmental, with contributions and communications at transition levels.')
    entry(182,'option_explanations',3,'Femoral and obturator nerves arise from the lumbar plexus and chiefly serve anterior and medial thigh compartments. The sciatic nerve arises from the sacral plexus and supplies the posterior thigh; its division into tibial and common fibular components occurs at a variable level, commonly near the upper popliteal fossa.')
    entry(184,'options',2,rows[184]['options'][2].replace('have short','typically have relatively short').replace('have long','typically have relatively long'))
    entry(184,'option_explanations',2,'Sympathetic ganglia generally lie nearer the spinal column, whereas parasympathetic ganglia lie near their target organs. Relative axon lengths and divergence differ between pathways; the short/long pattern is a teaching generalization, not a rule for every fiber.')
    edit(184,'foundation_to_review','Typical pattern: sympathetic short preganglionic and longer postganglionic fibers; parasympathetic longer preganglionic and shorter postganglionic fibers. Individual pathways vary.')
    entry(185,'option_explanations',1,rows[185]['option_explanations'][1]+' The adrenal medulla is an exception to the ordinary two-neuron autonomic pathway: preganglionic fibers contact chromaffin cells.')
    entry(185,'options',1,rows[185]['options'][1].replace('autonomic pathways use','typical autonomic pathways use'))
    entry(185,'option_explanations',3,'Somatic motor output targets skeletal muscle. Autonomic output targets visceral effectors; enteric circuits chiefly regulate local gut muscle, secretion and blood flow, not cardiac muscle directly.')
    for k in ('options','option_explanations'):
        idx=3
        entry(186,k,idx,rows[186][k][idx].replace('oral cavity, esophagus','lining mucosa of the oral cavity, esophagus').replace('mouth, esophagus','lining oral mucosa, esophagus'))
    edit(186,'foundation_to_review','Nonkeratinized stratified squamous epithelium covers lining oral mucosa, esophagus and vagina; oral masticatory mucosa can be keratinized. Urothelium is characteristic of renal pelvis, ureters and bladder, not the entire urinary tract.')
    entry(189,'options',1,'Elastic arteries have abundant elastic lamellae for pulsatile stretch and recoil; muscular arteries have a greater relative smooth-muscle contribution for regional flow regulation')
    entry(189,'option_explanations',1,'Elastic and muscular describe relative wall composition. Both contain muscle and elastic tissue; elastic lamellae dominate conducting vessels, while smooth muscle is more prominent in distributing vessels. Distinct elastic membranes vary with vessel size.')
    entry(190,'options',3,'Arteriolar smooth muscle adjusts resistance and tissue inflow; in the classic capillary-bed model, precapillary sphincters regulate entry into individual branches')
    entry(190,'option_explanations',3,'Arterioles are key resistance vessels. The metarteriole and discrete sphincter arrangement is a simplified model and is not universal across organs; microvascular organization varies.')
    edit(190,'foundation_to_review','Arteriolar muscle regulates resistance. Capillaries lack a conventional muscular tunica media; associated pericytes and local control vary by tissue. Do not assume every capillary bed has identical metarterioles and sphincters.')
    entry(191,'options',0,'Vasa vasorum supply outer regions beyond effective luminal diffusion; large arteries have a substantial media, while large veins typically have a prominent adventitia')
    entry(191,'option_explanations',0,'Diffusion distance limits nutrition of thick vessel walls. Vasa vasorum supply outer wall regions. Identify vessel type using wall composition and proportions, not a universal smooth-versus-wavy endothelial rule.')
    entry(191,'option_explanations',1,'Vasa vasorum are blood vessels, not lymphatic valves. Large veins generally have a less developed media than comparable arteries; elastic tissue is not categorically absent.')
    entry(191,'option_explanations',2,'The aorta carries oxygenated blood, but diffusion from its lumen alone cannot nourish all outer wall regions. It has an adventitia.')
    entry(191,'option_explanations',3,'Nervi vasorum are nerves; vasa vasorum are vessels. Tunic proportions differ, but endothelial waviness alone is not a reliable universal discriminator.')
    edit(191,'foundation_to_review','Vasa vasorum nourish outer large-vessel walls. Compare media and adventitia; avoid absolute rules about intimal waviness or absence of elastic tissue in veins.')
    accessed={'S18','S19','S22'}
    for source in draft['sources']:
        if source['source_id'] in accessed:
            source['scope_note']='Publisher page accessed during intake; section-level reference, not exhaustive claim verification or academic approval.'
        elif source['verification_status']=='verified':
            source['verification_status']='unverified';source['verified_on']=None
            source['scope_note']='Generator reported access; not independently rechecked in this intake. '+source['scope_note']
    url='https://openstax.org/books/anatomy-and-physiology-2e/pages/10-8-smooth-muscle'
    draft['sources'].append(dict(source_id='B8-S23',url=url,title='10.8 Smooth Muscle',locator='10.8',verification_status='verified',verified_on='2026-12-02',scope_note='Publisher section accessed; not independent academic approval.'))
    edit(195,'source_url',url);edit(195,'source_locator','Section 10.8 Smooth Muscle');edit(195,'source_ids',['S1','B8-S23'])
    for row in rows.values():row['quality_flags'].extend(['lesson_depth_gap','independent_academic_review_pending'])
    draft['checkpoint']['blocked_items']=[dict(id=r['id'],reasons=r['quality_flags']) for r in rows.values()]
    prior=[json.loads((BASE/f'bsn-anatomy-batch-{n:03}/review-draft.json').read_text(encoding='utf-8')) for n in range(1,8)]
    items=draft['items'];allq=[q for d in prior for q in d['items']]+items
    norm=lambda s:' '.join(s.casefold().split())
    assert draft['format']=='prepvault-bsn-editorial-review-v1' and draft['curriculum_id']==prior[0]['curriculum_id']
    assert len(items)==draft['batch']['actual_item_count']==25
    assert [q['id'] for q in items]==[f'LOCAL-UHS-006__Q{n:06}' for n in range(171,196)]
    assert draft['batch']['previous_last_id']==prior[-1]['items'][-1]['id']
    assert draft['batch']['next_id']==draft['checkpoint']['next_item_id']=='LOCAL-UHS-006__Q000196'
    assert len({q['id'] for q in allq})==len({norm(q['stem']) for q in allq})==195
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
    audit=dict(date='2026-12-02',submission_sha256=hashlib.sha256(raw).hexdigest(),item_count=25,edited_items=len({c['id'] for c in changes}),changes=changes,mapped_count=sum(q['lesson_title'] is not None for q in items),combined_count=195,combined_missing_mapping_count=sum(q['lesson_title'] is None for q in allq),exact_existing_stem_duplicates=duplicates,global_semantic_deduplication_verified=False,database_writes=0)
    out=BASE/'bsn-anatomy-batch-008';out.mkdir(exist_ok=True)
    (out/'submission.txt').write_bytes(raw)
    for name,data in [('submitted.json',original),('review-draft.json',draft),('audit.json',audit)]:
        (out/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({k:v for k,v in audit.items() if k!='changes'}))

if __name__=='__main__':main()
