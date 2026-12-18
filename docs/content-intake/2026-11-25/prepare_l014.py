"""Reproduce L014 draft intake without changing the submitted document or database."""
import json
import sys
from pathlib import Path
P = Path(__file__).resolve().parent
sys.path.insert(0, str(P.parents[2] / 'backend'))
from validate_study_pack import validate
def read(n): return json.loads((P/n).read_text(encoding='utf-8'))
def write(n,d): (P/n).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
d=read('L014.submitted.json')
replacements={
 'peristalsis** (unidirectional forward propulsion)':'peristalsis** (usually forward propulsion)',
 'involuntary smooth-muscle **peristalsis**':'coordinated **peristalsis** (the upper esophagus also contains skeletal muscle)',
 'strictly required for':'required for efficient receptor-mediated',
 'strictly required to bind':'needed for efficient receptor-mediated absorption of',
 'losing parietal cells prevents B12 absorption despite adequate dietary intake':'losing parietal cells greatly reduces efficient B12 absorption from an ordinary diet',
 'micelles** $\\to$ diffuse into enterocytes':'micelles** deliver lipids to the surface; lipids leave micelles and enter enterocytes',
 'enter enterocytes via bile-salt micelles':'leave bile-salt micelles at the brush border and enter enterocytes',
 'NO villi, NO enzymes':'NO villi; no secreted human digestive enzymes',
 'contains **ZERO enzymes**':'contains **no digestive enzymes**',
 'form micelles for pancreatic lipase':'form micelles that deliver lipid digestion products for absorption',
 'Chemical digestion begins here (carbohydrates ONLY — starch/glycogen)':'Starch/glycogen digestion begins here',
 'prevents backflow of colonic bacteria':'helps limit backflow of colonic contents',
 'preventing fecal bacteria from refluxing':'helping limit reflux of colonic contents',
}
def edit(x):
 if isinstance(x,str):
  for a,b in replacements.items(): x=x.replace(a,b)
  return x
 if isinstance(x,list):return [edit(v) for v in x]
 if isinstance(x,dict):return {k:edit(v) for k,v in x.items()}
 return x
d=edit(d)
b12='Intrinsic factor supports efficient receptor-mediated B12 absorption in the terminal ileum. Its loss increases deficiency risk, but does not abolish all oral absorption. Post-gastrectomy deficiency is not automatically autoimmune pernicious anemia; replacement route requires clinical assessment.'
lipid='Micelles deliver lipid products to the brush border; the lipids leave micelles before uptake. Long-chain fatty acids and monoglycerides are reassembled into triglycerides; fat-soluble vitamins are carried with lipids but are not converted into triglycerides. Chylomicrons enter lymph; short-chain fatty acids can enter portal blood.'
protein='Enterocytes absorb amino acids and also dipeptides/tripeptides, which are usually hydrolyzed inside the cell before amino acids enter portal blood.'
lines=[]
for line in d['notes_markdown'].splitlines():
 if '*Scientific precision note:*' in line:
  line='   - **Model versus measurement:** 300 m² follows from the stipulated multipliers, not a measured universal area. Helander and Fändriks (2014) estimated about 32 m² for the whole digestive tract, including about 2 m² for the large intestine (ED2).'
 elif '**(i) Total gastrectomy:**' in line:
  line='   - **(i) Total gastrectomy:** '+b12+' Pancreatic and intestinal enzymes still support protein digestion.'
 elif '**Lipid-Soluble Nutrients (Long-Chain' in line:
  line='- **Lipid absorption:** '+lipid
 elif 'absence causes pernicious anemia' in line:
  line=line.replace('absence causes pernicious anemia','loss increases B12-deficiency risk; autoimmune intrinsic-factor loss is associated with pernicious anemia')
 elif '**Pharynx:**' in line:
  line='- **Pharynx:** Food traverses the oropharynx and laryngopharynx; the nasopharynx conducts air. Coordinated laryngeal closure and epiglottic movement protect the airway during swallowing.'
 lines.append(line)
d['notes_markdown']='\n'.join(lines)
d['notes_markdown']+='\n\n### Precision notes\n- '+protein+'\n- Salivary amylase can continue acting within a bolus until acid penetrates it; inhibition is not instantaneous on entry into the stomach.\n- Pancreatic amylase produces maltose, maltotriose and limit dextrins; brush-border enzymes, including alpha-dextrinase/isomaltase, complete glucose production.\n- Listed intestinal lengths, secretion volumes and pH values are teaching approximations, not fixed human measurements or universal enzyme optima. Duodenal pH varies with chyme and neutralization.\n- Gut microbes synthesize vitamin K forms, but their quantitative contribution to human requirements is uncertain (ED3). Fermentation of suitable fibers also produces absorbable short-chain fatty acids.\n'
qs={q['id']:q for q in d['mcqs']}
q=qs['L014-Q013'];q['stem']='After total gastrectomy, which vitamin is at increased risk of deficient absorption because intrinsic factor is lost?';q['option_b']='Vitamin B12, whose efficient receptor-mediated absorption in the terminal ileum depends on intrinsic factor';q['explanation']='B is correct. '+b12+' Vitamins C, K and D do not depend on this intrinsic-factor pathway.';q['source_ids'].append('ED1')
q=qs['L014-Q024'];q['stem']='Which vitamin can be synthesized by gut bacteria and is needed for activation of several clotting proteins?';q['explanation']='D is correct: vitamin K supports gamma-carboxylation of several clotting proteins. Gut bacteria produce menaquinones, but their contribution to requirements is uncertain. Vitamins A, C and D do not perform this vitamin-K-dependent role.';q['source_ids'].append('ED3')
q=qs['L014-Q011'];q['explanation']+=' Acid inactivation occurs as gastric acid mixes into the bolus; activity can persist temporarily in its interior.'
d['exercises'][1]['solution_markdown']+=' '+b12
d['exercises'][3]['prompt']=d['exercises'][3]['prompt'].replace('Each day, approximately','In this illustrative daily fluid-balance model,')
d['exercises'][4]['solution_markdown']+=' '+protein+' '+lipid
d['flashcards'][5]['a']=b12
d['flashcards'][6]['a']='Salivary amylase can act temporarily inside a swallowed bolus until acid mixing inactivates it. Pancreatic amylase continues starch digestion in the small intestine.'
d['flashcards'][10]['a']=protein+' Monosaccharides also enter villus capillaries and reach the liver via the portal vein.'
d['flashcards'][13]['a']='Gut bacteria synthesize vitamin K forms and some B vitamins. Their production does not establish how much is absorbed or whether dietary requirements are met.'
d['cheat_sheet_markdown']+='\n\n**Absorption qualifications:** '+b12+' '+protein+' '+lipid+'\n'
d['roman_urdu_support_markdown']+='\n\n**Wazahat:** Intrinsic factor B12 ki efficient absorption mein madad karta hai; us ke baghair tamam oral absorption zero nahin hoti. Micelles khud enterocyte mein nahin jaate: lipids un se nikal kar cell mein daakhil hote hain. Di- aur tripeptides bhi absorb ho sakte hain aur cell ke andar amino acids bante hain.\n'
refs=[('ED1','https://ods.od.nih.gov/factsheets/VitaminB12-HealthProfessional/','NIH ODS Vitamin B12','Groups at risk; gastrointestinal surgery and pernicious anemia'),('ED2','https://pubmed.ncbi.nlm.nih.gov/24694282/','Helander and Fändriks (2014), Surface area of the digestive tract revisited','Indexed abstract; total tract versus large intestine estimate'),('ED3','https://ods.od.nih.gov/factsheets/VitaminK-HealthProfessional/','NIH ODS Vitamin K','Search-indexed introduction; uncertain microbial contribution'),('ED4','https://openstax.org/books/anatomy-and-physiology-2e/pages/23-7-chemical-digestion-and-absorption-a-closer-look','OpenStax A&P 2e 23.7','Protein and lipid absorption')]
for id,url,title,locator in refs:d['sources'].append(dict(id=id,url=url,title=title,locator=locator,role='teaching_reference',checked_on='2026-11-27'))
remaining=['Exact Unit 14 PDF locator remains unverified: official PDF opened, but follow-up unit lookup timed out. O57/O58 checked against existing manifest. Current 2026 applicability not newly verified.','Broad submitted T1/T2 chapter references not fully checked; ED1/ED4 direct excerpts, ED2 abstract and ED3 indexed excerpts checked.','Academic/clinical review required for all distractors, pH/length tables, gastric mucus cell distinctions, gallstone scenarios and Roman Urdu; this is not publication approval.']
d['unresolved_items']+=remaining
d['quality_checks']['independent_review_completed']=False
d['publication_status']='review_required'
d['practice_markdown']='\n\n'.join('## '+e['id']+'\n'+e['prompt']+'\n\n### Solution\n'+e['solution_markdown']+'\n\n### Marking\n'+'\n'.join('- '+r['criterion']+' ('+str(r['marks'])+' marks)' for r in e['rubric']) for e in d['exercises'])
checks=[(3*10*20,600),(.5*600,300),(sum([2,1.5,2,.5,1.5,1.5]),9),(9-7.5-1.4,.1),(round(7.5/9*100,1),83.3),(round(8.9/9*100,1),98.9),(8-6.8-1.1,.1),(6.8/8*100,85),((2+1+2+3)*4,32)]
assert all(abs(a-b)<1e-9 for a,b in checks)
m=read('manifest.reconciled-draft.json')
for o in m['outcomes']:
 if o['id'] in d['outcome_ids']:o['assessment_ids']=[a['id'] for a in d['mcqs']+d['exercises'] if o['id'] in a['outcome_ids']]
lessons=[read('L001.revision2.submitted.json')]+[read(f'L{i:03}.editorial-draft.json') for i in range(2,14)]+[d]
covered=set().union(*(set(l['outcome_ids']) for l in lessons))
m['coverage_audit'].update(outcomes_with_teaching_and_assessment=len(covered),missing_outcome_ids=[o['id'] for o in m['outcomes'] if o['id'] not in covered],independently_reviewed=False)
m['continuation'].update(completed_lesson_ids=[l['lesson_id'] for l in lessons],next_lesson_id='L015',course_finished=False)
result=validate(m,lessons);assert result['structurally_valid'],result
write('L014.editorial-draft.json',d);write('manifest.reconciled-draft.json',m);write('pack-validation.json',result)
write('L014.intake-review.json',dict(status='editorial_draft_not_published',reviewed_on='2026-11-27',repairs=['B12 absorption and post-gastrectomy terminology','Micelle and peptide uptake','Surface-area study scope','Vitamin K contribution uncertainty','Amylase timing and model assumptions','Synchronized exercises and assessment mappings'],numerical_checks_passed=len(checks),remaining=remaining,live_database_changed=False))
print(json.dumps(result,indent=2))
