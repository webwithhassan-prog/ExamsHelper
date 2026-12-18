"""Prepare an unpublished L015 editorial draft and validate the partial pack."""
import json
import sys
from pathlib import Path
P=Path(__file__).resolve().parent
sys.path.insert(0,str(P.parents[2]/'backend'))
from validate_study_pack import validate
def read(n):return json.loads((P/n).read_text(encoding='utf-8'))
def write(n,d):(P/n).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
d=read('L015.submitted.json')
dialysis='Hemodialysis removes small wastes by diffusion across a membrane and excess water by pressure-driven ultrafiltration. Dialysate composition is prescribed to correct electrolyte and acid-base disturbances; it does not simply match every plasma electrolyte or guarantee zero glucose loss. Cells and most large proteins are retained.'
thermal='Body temperature affects reaction rates, protein stability and membrane function. Different enzymes have different temperature responses; there is no universal 37-degree optimum or single denaturation threshold. Severe heat illness can injure multiple organs. Heatstroke involves severe hyperthermia with central nervous system dysfunction and is a medical emergency.'
heat='Skin vasodilation transfers heat toward the surface; net radiation/convection cool the body only when the relevant surroundings are cooler than skin. At 44 degrees C, hot air can add heat, so evaporation is crucial. Sweat must evaporate to cool; humidity limits evaporation.'
tm='In the stipulated sharp-saturation model, filtered glucose = plasma concentration × GFR; reabsorption = min(filtered load, Tm), with zero secretion. Tm/GFR = 375/125 = 3 mg/mL = 300 mg/dL. Actual glucose can appear below that theoretical threshold because nephrons saturate gradually (splay); values vary between people.'
replacements={
 'Non-Selective by Size & Charge':'Selective by Size and Barrier Properties',
 'pass painlessly in urine':'may pass in urine; passage can be painful',
 'ammonia ($\\text{NH}_4^+$)':'ammonium ($\\text{NH}_4^+$)',
 'Uniquely in the body, renal blood passes':'Renal blood passes',
 'near ~$180\\text{\\u2013}200\\text{ mg/dL}$':'near an individually variable threshold',
 'requiring **HLA/MHC matching**':'requiring **donor compatibility assessment, including HLA typing and crossmatching**',
 'Endotherms (Mammals, Birds):** Maintain constant core temperature (**homeothermy**)':'Endotherms (Mammals, Birds):** Generate most heat metabolically; many maintain relatively stable core temperature, but endothermy is distinct from homeothermy',
 'all valuable nutrients':'most filtered nutrients under normal conditions',
 'Glucose-free':'glucose-free',
 'nutrient/$\text{O}_2$':'nutrient/$\\text{O}_2$',
}
def transform(x):
 if isinstance(x,str):
  for a,b in replacements.items():x=x.replace(a,b)
  return x
 if isinstance(x,list):return [transform(v) for v in x]
 if isinstance(x,dict):return {k:transform(v) for k,v in x.items()}
 return x
d=transform(d)
lines=[]
for line in d['notes_markdown'].splitlines():
 if 'death from dehydration would occur within 30 minutes' in line:
  line='Tubular reabsorption prevents the enormous loss of water and solutes that filtration alone would cause. In the illustrative 180 L/day filtered and 1.5 L/day urine model, net water reabsorption is 178.5 L/day.'
 elif '*Transport Maximum' in line:line='  - **Transport maximum and glucose threshold:** '+tm
 elif 'Finding protein [proteinuria]' in line:
  line=line.split('*(Finding')[0]+'Proteinuria or hematuria warrants evaluation but does not by itself localize disease to the glomerulus; urinary tract and transient causes also exist.'
 elif 'Peritubular capillary blood actively transports' in line:
  line='Renal tubular epithelial cells mediate secretion into the lumen. Organic anions/drugs are secreted mainly in the PCT; K+ secretion is prominent in the late distal nephron. H+ secretion and renal production/excretion of ammonium support acid-base regulation. Protein-bound drugs must dissociate before transport; intact protein-drug complexes are not secreted wholesale.'
 elif '**Conservative Management' in line:
  line='1. **Conservative management:** Selected small stones may pass with clinician-directed observation, pain control and appropriate fluids. Management depends on size, location, symptoms and obstruction/infection; forced hydration is not a universal treatment. Obstruction or severe symptoms may require urgent care (ED1).'
 elif '**Chronic Kidney Disease (CKD' in line:
  line='- **Chronic kidney disease (CKD):** Kidney structure/function abnormalities persisting at least three months with health implications. Progression varies; CKD is not synonymous with kidney failure or inevitable rapid decline (ED3).'
 elif '**Hemodialysis:**' in line:line='- **Hemodialysis:** '+dialysis+' Treatment schedule is individualized (ED2).'
 elif 'Because $NFP \\le 0$' in line:
  line='   - The fixed-pressure model gives -3 mmHg and therefore no positive outward filtration drive under its assumptions. It cannot establish a measured whole-kidney GFR of zero or diagnose anuria: pressures, renal blood flow and oncotic pressure change in vivo.'
 elif '**Enzyme Kinetics & Structural Integrity' in line:line='1. **Enzymes and cellular function:** '+thermal
 elif '| **Heat Stress' in line:
  line='| **Heat stress** | Skin vasodilation, sweating and behavioral cooling | '+heat+' |'
 elif '| **Urea** *(Ureotelic)' in line:
  line='| **Urea** (ureotelic) | CO(NH2)2 | Less acutely toxic than ammonia; high accumulation is harmful | Moderate, species-dependent | Requires energy for synthesis | Mammals, adult amphibians, sharks/rays |'
 elif '| **Ammonia** *(Ammonotelic)' in line:
  line='| **Ammonia/ammonium** (ammonotelic) | NH3 / NH4+ | High; depends on concentration and pH | High, species-dependent | No conversion to urea/uric acid; transport can still cost energy | Many aquatic animals |'
 elif '| **Uric Acid** *(Uricotelic)' in line:
  line='| **Uric acid** (uricotelic) | C5H4N4O3 | Low solubility supports low-water excretion; crystals can cause disease | Low, species-dependent | Energetically costly synthesis | Birds, many reptiles and insects |'
 lines.append(line)
d['notes_markdown']='\n'.join(lines)
d['notes_markdown']+='\n\n### Model limits and physiology qualifications\n- GFR and urine volumes here refer to both kidneys together, not a single nephron. Numeric values are illustrative, not diagnostic thresholds. GFR also depends on the filtration coefficient.\n- Glomerular pressure depends on adjustable afferent/efferent resistance and systemic pressure, not permanently fixed vessel widths. Mild efferent constriction can maintain or raise GFR; stronger constriction can reduce it.\n- ADH is synthesized in the hypothalamus and released from the posterior pituitary. Low ADH reduces collecting-duct water permeability; it does not abolish every water flux.\n- Thin descending-limb permeability varies by segment; the thick ascending limb uses secondary active NKCC2 transport driven by basolateral Na+/K+-ATPase.\n- Urine without glucose does not diagnose diabetes insipidus by itself, and diabetes mellitus does not always produce glucosuria.\n- Azotemia is biochemical nitrogenous-waste elevation; uremia is the associated clinical syndrome, not a synonym.\n- '+tm+'\n'
qs={q['id']:q for q in d['mcqs']}
q=qs['L015-Q005'];q['explanation']='C is correct: the intact filtration barrier strongly restricts cells and large proteins. Hematuria/proteinuria alone cannot prove glomerular damage; other urinary tract causes and transient findings exist. Small unbound solutes and water are filtered much more readily.'
q=qs['L015-Q008'];q['option_b']='To move selected solutes through tubular epithelial cells into the lumen, supporting acid-base balance, potassium balance and drug elimination';q['explanation']='B is correct. Secretion is mediated by renal epithelial transport, with segment-specific pathways. Ammonium is also produced by tubular metabolism. A describes reabsorption; the other alternatives do not describe secretion.'
q=qs['L015-Q012'];q['stem']='Using a sharp-saturation model with no glucose secretion, total GFR 125 mL/min, Tm 375 mg/min and plasma glucose 4.0 mg/mL, what is urinary glucose excretion?';q['explanation']+=' This idealization ignores splay.'
q=qs['L015-Q013'];q['option_d']='Resistance across the efferent arteriole helps maintain glomerular pressure and produces a pressure drop before the peritubular capillaries';q['explanation']='D is correct: adjustable arteriolar resistances support high glomerular and lower downstream capillary pressures. Vessel widths are not fixed anatomical constants.'
q=qs['L015-Q015'];q['stem']='In a simplified hemodynamic comparison with other factors initially held constant, what effects are expected from afferent constriction versus mild efferent constriction?';q['explanation']+=' Strong efferent constriction may instead reduce GFR; the mild case is not a universal rule.'
q=qs['L015-Q016'];q['stem']='Which common kidney-stone composition is promoted by low urine volume and supersaturation?';q['explanation']='C is correct: calcium oxalate is a common stone component and low urine volume promotes supersaturation. Composition frequencies vary by population; dehydration is one of several risk factors.'
q=qs['L015-Q019'];q['stem']='Which pair comprises major causes of chronic kidney disease?';q['explanation']='A is correct: diabetes and hypertension are major causes of CKD. Their relative contribution varies by population.'
q=qs['L015-Q020'];q['explanation']='C is correct: severe hemorrhage can reduce renal perfusion and cause prerenal AKI. A simple pressure calculation alone cannot establish clinical anuria or zero GFR.'
q=qs['L015-Q021'];q['stem']='Which statement correctly explains hemodialysis and dialysate composition?';q['option_b']='Small wastes diffuse into dialysate, whose composition is prescribed to correct fluid and electrolyte disturbances; excess water is removed by ultrafiltration';q['explanation']='B is correct. '+dialysis;q['source_ids'].append('ED2')
q=qs['L015-Q022'];q['option_d']='Temperature regulation supports suitable reaction rates, protein stability and membrane function';q['explanation']='D is correct. '+thermal
q=qs['L015-Q023'];q['option_a']='Skin vasodilation and sweating, with evaporation providing essential cooling when air is hotter than skin';q['explanation']='A is correct. '+heat
q=qs['L015-Q025'];q['stem']='In the conventional comparative-biology model, which order runs from high water-demand ammonia excretion to lower-water urea and uric-acid excretion?';q['explanation']='B is correct: ammonia, urea, then uric acid is the standard qualitative order. Water requirements and toxic effects depend on concentration, species and conditions; these are not fixed numerical ratios.'
d['exercises'][1]['prompt']=d['exercises'][1]['prompt'].replace('A nephron operates','An illustrative renal model operates')
e=d['exercises'][3];e['solution_markdown']=e['solution_markdown'].split('Hemodialysis exposes')[0]+dialysis;e['rubric'][-1]['criterion']='Explains diffusion of small wastes and prescribed dialysate composition, with pressure-driven fluid removal'
e=d['exercises'][4];e['solution_markdown']='(a) '+thermal+' '+heat+' Cold defenses include skin vasoconstriction and shivering; non-shivering metabolism also produces heat. (b) Ammonia excretion generally has high water demand; conversion to urea reduces toxicity and water demand at an energy cost. Uric-acid excretion conserves water but is energetically costly and crystals are not harmless. These are qualitative animal comparisons. Human urine contains urea, creatinine, uric acid and ammonium.'
d['flashcards'][3]['a']=tm
d['flashcards'][7]['a']='Diabetes insipidus involves deficient ADH secretion or renal response, often causing dilute polyuria. Diabetes mellitus involves hyperglycemia from insulin defects; glucosuria depends on glucose level, renal handling and medication. These urine findings alone do not establish diagnosis.'
d['flashcards'][10]['q']='How does hemodialysis remove waste and adjust fluid/electrolyte balance?';d['flashcards'][10]['a']=dialysis
d['flashcards'][11]['a']=thermal
d['flashcards'][12]['a']=heat+' Cold responses include vasoconstriction and shivering.'
d['flashcards'][4]['a']='The descending limb generally permits water movement; permeability varies by segment. The thick ascending limb is water-impermeable and reabsorbs salt through secondary active NKCC2 transport.'
d['cheat_sheet_markdown']+='\n\n**Important qualifications:** '+tm+' '+dialysis+' '+heat+'\n\nCKD requires persistent abnormalities for at least three months. Proteinuria/hematuria do not alone identify a glomerular cause. Stone management is individualized; fragments may pass painfully.\n'
d['roman_urdu_support_markdown']+='\n\n**Wazahat:** Arterioles ki resistance badalti rehti hai; un ki chaudai hamesha fixed nahin hoti. Dialysate ke electrolytes patient ki zaroorat ke mutabiq set hote hain. 44°C hawa jism ko garmi de sakti hai; paseenay ka evaporate hona cooling ke liye zaroori hai. ESWL ke baad tukray nikalte waqt dard ho sakta hai.\n'
refs=[('ED1','https://www.niddk.nih.gov/health-information/urologic-diseases/kidney-stones/treatment','NIDDK Kidney Stones Treatment','Treatment by size/location; obstruction and procedures, directly read'),('ED2','https://www.niddk.nih.gov/health-information/kidney-disease/kidney-failure/hemodialysis','NIDDK Hemodialysis','Filter and individualized dialysate sections, directly read'),('ED3','https://www.kidney.org/what-criteria-ckd','National Kidney Foundation CKD Criteria','Search-indexed duration and definition'),('ED4','https://openstax.org/books/anatomy-and-physiology-2e/pages/25-6-tubular-reabsorption','OpenStax Tubular Reabsorption','PCT transport and saturation, directly read; submitted whole chapter not verified'),('ED5','https://www.cdc.gov/niosh/heat-stress/about/illnesses.html','CDC Heat-related Illnesses','Search-indexed heatstroke signs')]
for id,url,title,locator in refs:d['sources'].append(dict(id=id,url=url,title=title,locator=locator,role='teaching_reference',checked_on='2026-11-27'))
remaining=['Official Unit 15 PDF retrieval timed out. O59-O66 checked against existing manifest; exact locators and current curriculum applicability not reverified.','Full T1/T3 chapters not verified. ED1/ED2/ED4 direct excerpts and ED3/ED5 search-indexed claims checked.','Qualified academic/clinical review remains required for renal anatomy, barrier charge selectivity, acid-base handling, stone proportions, transplantation and comparative nitrogen metabolism.','Review condensed tables, distractors and Roman Urdu for remaining simplifications. Eight mapped outcomes with this assessment count does not establish adequate practice depth.']
d['unresolved_items']+=remaining;d['quality_checks']['independent_review_completed']=False;d['publication_status']='review_required'
d['practice_markdown']='\n\n'.join('## '+e['id']+'\n'+e['prompt']+'\n\n### Solution\n'+e['solution_markdown']+'\n\n### Marking\n'+'\n'.join('- '+r['criterion']+' ('+str(r['marks'])+' marks)' for r in e['rubric']) for e in d['exercises'])
checks=[(55-15-30,10),(125*1440/1000,180),(180-1.5,178.5),(round(178.5/180*100,2),99.17),(42-15-30,-3),(1*125,125),(4*125,500),(500-375,125),(375/125*100,300),(60-18-30,12),(120*1440/1000,172.8),(172.8-1.8,171),(round(171/172.8*100,1),99)]
assert all(abs(a-b)<1e-9 for a,b in checks)
m=read('manifest.reconciled-draft.json')
for o in m['outcomes']:
 if o['id'] in d['outcome_ids']:o['assessment_ids']=[a['id'] for a in d['mcqs']+d['exercises'] if o['id'] in a['outcome_ids']]
lessons=[read('L001.revision2.submitted.json')]+[read(f'L{i:03}.editorial-draft.json') for i in range(2,15)]+[d]
covered=set().union(*(set(l['outcome_ids']) for l in lessons))
m['coverage_audit'].update(outcomes_with_teaching_and_assessment=len(covered),missing_outcome_ids=[o['id'] for o in m['outcomes'] if o['id'] not in covered],independently_reviewed=False)
m['continuation'].update(completed_lesson_ids=[l['lesson_id'] for l in lessons],next_lesson_id='L016',course_finished=False)
result=validate(m,lessons);assert result['structurally_valid'],result
write('L015.editorial-draft.json',d);write('manifest.reconciled-draft.json',m);write('pack-validation.json',result)
write('L015.intake-review.json',dict(status='editorial_draft_not_published',reviewed_on='2026-11-27',repairs=['Dialysate composition and stone management','CKD definition and filtration-model limits','Glucose transport threshold versus splay','Heat transfer at 44 C and temperature thresholds','Secretion, ADH and diagnostic qualifications','Synchronized exercises and assessment mappings'],numerical_checks_passed=len(checks),remaining=remaining,live_database_changed=False))
print(json.dumps(result,indent=2))
